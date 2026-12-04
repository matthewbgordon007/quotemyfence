import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { ensurePracticeLead } from '@/lib/sample-lead';

export async function POST() {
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

  const { data: contractor } = await supabase
    .from('contractors')
    .select('email')
    .eq('id', userRow.contractor_id)
    .single();

  const result = await ensurePracticeLead(
    supabase,
    userRow.contractor_id,
    contractor?.email || user.email || ''
  );
  if ('error' in result) return NextResponse.json({ error: result.error }, { status: 500 });
  return NextResponse.json({ ok: true, id: result.id, created: result.created });
}
