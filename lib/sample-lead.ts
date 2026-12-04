import type { SupabaseClient } from '@supabase/supabase-js';

const PRACTICE_SOURCE = 'Practice';

/**
 * One finished practice job so a new company can open a lead and press send.
 * A second call returns the same lead.
 */
export async function ensurePracticeLead(
  supabase: SupabaseClient,
  contractorId: string,
  notifyEmail: string
): Promise<{ id: string; created: boolean } | { error: string }> {
  const { data: existing } = await supabase
    .from('customers')
    .select('quote_session_id')
    .eq('contractor_id', contractorId)
    .eq('lead_source', PRACTICE_SOURCE)
    .limit(1)
    .maybeSingle();

  if (existing?.quote_session_id) {
    return { id: existing.quote_session_id as string, created: false };
  }

  const email = notifyEmail.trim() || 'practice@quotemyfence.ca';
  const { data: session, error: sessionError } = await supabase
    .from('quote_sessions')
    .insert({
      contractor_id: contractorId,
      status: 'submitted',
      current_step: 'complete',
      lead_status: 'new',
    })
    .select('id')
    .single();

  if (sessionError || !session) {
    return { error: sessionError?.message || 'Could not create the practice lead' };
  }

  const sessionId = session.id as string;
  const { error: customerError } = await supabase.from('customers').insert({
    quote_session_id: sessionId,
    contractor_id: contractorId,
    first_name: 'Practice',
    last_name: 'Job',
    email,
    phone: '6135550199',
    lead_source: PRACTICE_SOURCE,
  });

  if (customerError) {
    await supabase.from('quote_sessions').delete().eq('id', sessionId);
    return { error: customerError.message };
  }

  await supabase.from('properties').insert({
    quote_session_id: sessionId,
    formatted_address: '123 Practice Street, Ottawa, ON',
    street_address: '123 Practice Street',
    city: 'Ottawa',
    province_state: 'ON',
    postal_zip: 'K1A 0A6',
    country: 'CA',
    latitude: 45.4215,
    longitude: -75.6972,
  });

  const { data: fence, error: fenceError } = await supabase
    .from('fences')
    .insert({
      quote_session_id: sessionId,
      label: 'Main',
      total_length_ft: 140,
      has_removal: false,
    })
    .select('id')
    .single();

  if (fenceError || !fence) {
    return { id: sessionId, created: true };
  }

  const fenceId = fence.id as string;
  await supabase.from('fence_segments').insert([
    {
      fence_id: fenceId,
      sort_order: 0,
      start_lat: 45.4215,
      start_lng: -75.6972,
      end_lat: 45.421719,
      end_lng: -75.6972,
      length_ft: 80,
    },
    {
      fence_id: fenceId,
      sort_order: 1,
      start_lat: 45.421719,
      start_lng: -75.6972,
      end_lat: 45.421719,
      end_lng: -75.696966,
      length_ft: 60,
    },
  ]);
  await supabase.from('gates').insert({
    fence_id: fenceId,
    gate_type: 'single',
    quantity: 1,
    lat: 45.4216,
    lng: -75.6972,
  });

  const { data: rule } = await supabase
    .from('style_pricing_rules')
    .select('fence_style_id')
    .eq('contractor_id', contractorId)
    .limit(1)
    .maybeSingle();

  const styleId = (rule as { fence_style_id?: string } | null)?.fence_style_id;
  if (styleId) {
    const { data: colour } = await supabase
      .from('colour_options')
      .select('id')
      .eq('fence_style_id', styleId)
      .limit(1)
      .maybeSingle();
    if (colour?.id) {
      await supabase.from('fences').update({ selected_colour_option_id: colour.id }).eq('id', fenceId);
    }
  }

  return { id: sessionId, created: true };
}
