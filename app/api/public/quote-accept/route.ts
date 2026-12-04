import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as { quote_id?: unknown };
  const quoteId = typeof body.quote_id === 'string' ? body.quote_id.trim() : '';
  if (!quoteId) return NextResponse.json({ error: 'Missing quote' }, { status: 400 });

  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data: quote } = await admin
    .from('saved_quotes')
    .select('id, quote_session_id')
    .eq('id', quoteId)
    .maybeSingle();
  if (!quote) return NextResponse.json({ error: 'Quote not found' }, { status: 404 });

  const { data: session } = await admin
    .from('quote_sessions')
    .select('id, lead_status')
    .eq('id', quote.quote_session_id)
    .maybeSingle();
  if (!session) return NextResponse.json({ error: 'Quote not found' }, { status: 404 });

  if (session.lead_status === 'lost') {
    return NextResponse.json({ error: 'This quote is closed' }, { status: 409 });
  }

  if (session.lead_status !== 'won') {
    const { error } = await admin
      .from('quote_sessions')
      .update({ lead_status: 'won', last_active_at: new Date().toISOString() })
      .eq('id', session.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
