import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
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

  const { data: sessions } = await supabase
    .from('quote_sessions')
    .select('id')
    .eq('contractor_id', userRow.contractor_id)
    .order('last_active_at', { ascending: false })
    .limit(200);

  const sessionIds = (sessions || []).map((s) => s.id);
  if (!sessionIds.length) return NextResponse.json({ quotes: [] });

  const { data: quotes, error } = await supabase
    .from('saved_quotes')
    .select('id, quote_session_id, grand_total, created_at, calculator_state')
    .in('quote_session_id', sessionIds)
    .order('created_at', { ascending: false })
    .limit(40);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const quoteSessionIds = Array.from(new Set((quotes || []).map((q) => q.quote_session_id)));
  const { data: customers } = await supabase
    .from('customers')
    .select('quote_session_id, first_name, last_name')
    .in('quote_session_id', quoteSessionIds);

  const nameBySession = new Map(
    (customers || []).map((c) => [c.quote_session_id, `${c.first_name} ${c.last_name}`.trim()])
  );

  return NextResponse.json({
    quotes: (quotes || []).map((q) => {
      const state = (q.calculator_state || {}) as { quoteAddress?: string };
      return {
        id: q.id,
        quote_session_id: q.quote_session_id,
        grand_total: q.grand_total,
        created_at: q.created_at,
        homeowner: nameBySession.get(q.quote_session_id) || 'Quote',
        address: typeof state.quoteAddress === 'string' ? state.quoteAddress : '',
      };
    }),
  });
}
