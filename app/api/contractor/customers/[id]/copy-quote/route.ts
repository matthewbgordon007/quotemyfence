import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: sessionId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: userRow } = await supabase
    .from('users')
    .select('contractor_id')
    .eq('auth_id', user.id)
    .eq('is_active', true)
    .single();
  if (!userRow?.contractor_id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = (await request.json().catch(() => ({}))) as { source_quote_id?: unknown };
  const sourceId = typeof body.source_quote_id === 'string' ? body.source_quote_id.trim() : '';
  if (!sourceId) return NextResponse.json({ error: 'Pick a quote to copy' }, { status: 400 });

  const { data: target } = await supabase
    .from('quote_sessions')
    .select('id')
    .eq('id', sessionId)
    .eq('contractor_id', userRow.contractor_id)
    .single();
  if (!target) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const { data: source } = await supabase
    .from('saved_quotes')
    .select('id, quote_session_id, quote_text, grand_total, calculator_state')
    .eq('id', sourceId)
    .single();
  if (!source) return NextResponse.json({ error: 'That quote was not found' }, { status: 404 });

  const { data: sourceSession } = await supabase
    .from('quote_sessions')
    .select('id')
    .eq('id', source.quote_session_id)
    .eq('contractor_id', userRow.contractor_id)
    .single();
  if (!sourceSession) return NextResponse.json({ error: 'That quote was not found' }, { status: 404 });

  const [{ data: customer }, { data: property }] = await Promise.all([
    supabase.from('customers').select('first_name, last_name').eq('quote_session_id', sessionId).maybeSingle(),
    supabase.from('properties').select('formatted_address').eq('quote_session_id', sessionId).maybeSingle(),
  ]);

  const homeowner = customer ? `${customer.first_name} ${customer.last_name}`.trim() : '';
  const address = property?.formatted_address || '';
  const previous = (source.calculator_state || {}) as Record<string, unknown>;
  const calculator_state = {
    ...previous,
    ...(homeowner ? { homeownerName: homeowner } : {}),
    ...(address ? { quoteAddress: address } : {}),
  };

  const { data: saved, error } = await supabase
    .from('saved_quotes')
    .insert({
      quote_session_id: sessionId,
      quote_text: source.quote_text,
      grand_total: source.grand_total,
      calculator_state,
    })
    .select('id')
    .single();

  if (error || !saved) return NextResponse.json({ error: error?.message || 'Could not copy' }, { status: 500 });

  return NextResponse.json({ ok: true, quote_id: saved.id });
}
