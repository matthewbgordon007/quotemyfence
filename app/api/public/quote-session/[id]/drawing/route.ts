import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { edgesFromFlatPoints, edgesFromRuns, type DrawingEdge } from '@/lib/fence-drawing-runs';

function roundUpFeet(feet: number): number {
  if (!Number.isFinite(feet) || feet <= 0) return 0;
  return Math.ceil(feet);
}

function distanceFeet(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)) * R * 3.28084;
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await params;
    const body = await request.json();
    const { segments, gates, total_length_ft, has_removal, draft } = body;
    const isDraft = draft === true;
    const isReset = body.reset === true;

    const runEdges = edgesFromRuns(body.runs);
    const edges: DrawingEdge[] = runEdges.length > 0 ? runEdges : edgesFromFlatPoints(body.points);

    if (!sessionId || (!isReset && edges.length < 1)) {
      return NextResponse.json(
        { error: 'Missing session id or invalid drawing (need at least one fence line)' },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: session, error: sessionError } = await supabase
      .from('quote_sessions')
      .select('status, current_step')
      .eq('id', sessionId)
      .single();

    if (sessionError || !session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    if (session.status === 'submitted' || session.current_step === 'complete') {
      return NextResponse.json({ error: 'This quote was already sent.' }, { status: 409 });
    }

    const segs = Array.isArray(segments) ? segments : [];
    const normalizedSegmentLengths = edges.map((edge, i) => {
      const provided = roundUpFeet(Number(segs[i]?.length_ft));
      if (provided > 0) return provided;
      return roundUpFeet(distanceFeet(edge.start, edge.end));
    });
    const normalizedTotalLength = normalizedSegmentLengths.reduce((sum, ft) => sum + ft, 0);
    const fallbackTotalLength = roundUpFeet(Number(total_length_ft));
    const fenceTotalLength = normalizedTotalLength > 0 ? normalizedTotalLength : fallbackTotalLength;

    // Re-draws replace the previous drawing — delete prior fences for this session
    // (segments + gates cascade) so retries don't accumulate duplicate fences.
    // Copy the style and price onto the new row. Opening the map autosaves the
    // same line, and that save must not wipe the colour the homeowner already picked.
    const { data: previous, error: previousError } = await supabase
      .from('fences')
      .select(
        'total_length_ft, has_removal, selected_colour_option_id, selected_fence_style_id, selected_product_option_id, subtotal_low, subtotal_high'
      )
      .eq('quote_session_id', sessionId)
      .limit(1)
      .maybeSingle();
    if (previousError) {
      console.error('fences lookup before replace:', previousError);
      return NextResponse.json({ error: 'Could not load the current drawing' }, { status: 500 });
    }

    await supabase.from('fences').delete().eq('quote_session_id', sessionId);

    if (isReset) {
      const step = session.current_step as string | null;
      const keepStep = step === 'design' || step === 'review' || step === 'design-preload';
      await supabase
        .from('quote_sessions')
        .update({
          current_step: keepStep ? step : 'draw',
          last_active_at: new Date().toISOString(),
        })
        .eq('id', sessionId);
      return NextResponse.json({ ok: true, reset: true });
    }

    const previousLength = Number(previous?.total_length_ft);
    const lengthChanged =
      !!previous && Number.isFinite(previousLength) && previousLength !== fenceTotalLength;

    const { data: fence, error: fenceError } = await supabase
      .from('fences')
      .insert({
        quote_session_id: sessionId,
        label: 'Main',
        total_length_ft: fenceTotalLength,
        has_removal: has_removal == null ? !!previous?.has_removal : !!has_removal,
        selected_colour_option_id: previous?.selected_colour_option_id ?? null,
        selected_fence_style_id: previous?.selected_fence_style_id ?? null,
        selected_product_option_id: previous?.selected_product_option_id ?? null,
        subtotal_low: lengthChanged ? 0 : Number(previous?.subtotal_low) || 0,
        subtotal_high: lengthChanged ? 0 : Number(previous?.subtotal_high) || 0,
      })
      .select('id')
      .single();

    if (fenceError || !fence) {
      console.error('fences insert error:', fenceError);
      return NextResponse.json({ error: 'Failed to save fence' }, { status: 500 });
    }

    for (let i = 0; i < edges.length; i++) {
      const edge = edges[i];
      await supabase.from('fence_segments').insert({
        fence_id: fence.id,
        sort_order: i,
        start_lat: edge.start.lat,
        start_lng: edge.start.lng,
        end_lat: edge.end.lat,
        end_lng: edge.end.lng,
        length_ft: normalizedSegmentLengths[i] ?? 0,
      });
    }

    const gateList = Array.isArray(gates) ? gates : [];
    for (const g of gateList) {
      if (g.quantity > 0) {
        await supabase.from('gates').insert({
          fence_id: fence.id,
          gate_type: g.type === 'double' ? 'double' : 'single',
          quantity: g.quantity,
          lat: g.lat ?? null,
          lng: g.lng ?? null,
        });
      }
    }

    const step = session.current_step as string | null;
    const keepStep = step === 'design' || step === 'review' || step === 'design-preload';
    const nextStep = isDraft ? (keepStep ? step : 'draw') : keepStep && step === 'review' ? 'review' : 'design';
    const nextStatus =
      isDraft && session.status === 'design_saved' ? 'design_saved' : isDraft && keepStep ? session.status : 'drawing_saved';

    await supabase
      .from('quote_sessions')
      .update({
        status: nextStatus,
        current_step: nextStep,
        last_active_at: new Date().toISOString(),
      })
      .eq('id', sessionId);

    if (lengthChanged) {
      await supabase
        .from('quote_totals')
        .update({
          subtotal_low: 0,
          subtotal_high: 0,
          tax_low: 0,
          tax_high: 0,
          total_low: 0,
          total_high: 0,
        })
        .eq('quote_session_id', sessionId);
    }

    return NextResponse.json({ ok: true, fenceId: fence.id, draft: isDraft });
  } catch (e) {
    console.error('drawing POST error:', e);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
