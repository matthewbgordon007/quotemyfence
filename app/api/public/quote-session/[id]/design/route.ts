import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await params;
    const body = await request.json();
    const {
      product_option_id,
      colour_option_id,
      fence_style_id: rawFenceStyleId,
      subtotal_low,
      subtotal_high,
      total_low,
      total_high,
    } = body;
    const fence_style_id = typeof rawFenceStyleId === 'string' ? rawFenceStyleId.trim() : '';

    const optionId = colour_option_id || product_option_id || fence_style_id;
    if (!sessionId || !optionId) {
      return NextResponse.json(
        { error: 'Missing session id or product/colour/style selection' },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    if (colour_option_id) {
      const { data: selectedColour } = await supabase
        .from('colour_options')
        .select('id, fence_style_id, is_active')
        .eq('id', colour_option_id)
        .eq('is_active', true)
        .single();
      if (!selectedColour) {
        return NextResponse.json({ error: 'Selected colour is unavailable' }, { status: 400 });
      }
      const { data: selectedStyle } = await supabase
        .from('fence_styles')
        .select('*')
        .eq('id', selectedColour.fence_style_id)
        .eq('is_active', true)
        .single();
      if (
        !selectedStyle ||
        (selectedStyle as { is_hidden?: boolean | null }).is_hidden === true ||
        (selectedStyle as { visibility_target?: string | null }).visibility_target === 'contractors_only'
      ) {
        return NextResponse.json({ error: 'Selected style is hidden' }, { status: 400 });
      }
    } else if (fence_style_id) {
      const { data: selectedStyle } = await supabase
        .from('fence_styles')
        .select('*')
        .eq('id', fence_style_id)
        .eq('is_active', true)
        .single();
      if (
        !selectedStyle ||
        (selectedStyle as { is_hidden?: boolean | null }).is_hidden === true ||
        (selectedStyle as { visibility_target?: string | null }).visibility_target === 'contractors_only'
      ) {
        return NextResponse.json({ error: 'Selected style is hidden or invalid' }, { status: 400 });
      }
    }

    const { data: fence, error: fenceLookupError } = await supabase
      .from('fences')
      .select('id')
      .eq('quote_session_id', sessionId)
      .limit(1)
      .maybeSingle();
    if (fenceLookupError) {
      return NextResponse.json({ error: 'Could not load the drawing for this quote' }, { status: 500 });
    }
    if (!fence) {
      return NextResponse.json({ error: 'Draw the fence before choosing a style' }, { status: 400 });
    }

    const fenceUpdate: Record<string, unknown> = {
      subtotal_low: Number(subtotal_low) || 0,
      subtotal_high: Number(subtotal_high) || 0,
    };
    if (colour_option_id) {
      fenceUpdate.selected_colour_option_id = colour_option_id;
      fenceUpdate.selected_product_option_id = null;
      fenceUpdate.selected_fence_style_id = null;
    } else if (fence_style_id) {
      fenceUpdate.selected_fence_style_id = fence_style_id;
      fenceUpdate.selected_colour_option_id = null;
      fenceUpdate.selected_product_option_id = null;
    } else {
      fenceUpdate.selected_product_option_id = product_option_id;
      fenceUpdate.selected_colour_option_id = null;
      fenceUpdate.selected_fence_style_id = null;
    }

    const { error: fenceUpdateError } = await supabase.from('fences').update(fenceUpdate).eq('id', fence.id);
    if (fenceUpdateError) {
      return NextResponse.json({ error: 'Could not save the fence you picked' }, { status: 500 });
    }

    await supabase.from('quote_totals').upsert(
      {
        quote_session_id: sessionId,
        subtotal_low: Number(subtotal_low) || 0,
        subtotal_high: Number(subtotal_high) || 0,
        tax_low: 0,
        tax_high: 0,
        total_low: Number(total_low) || 0,
        total_high: Number(total_high) || 0,
      },
      { onConflict: 'quote_session_id' }
    );

    await supabase
      .from('quote_sessions')
      .update({
        status: 'design_saved',
        current_step: 'review',
        last_active_at: new Date().toISOString(),
      })
      .eq('id', sessionId);

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('design POST error:', e);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
