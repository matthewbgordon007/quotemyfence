import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSupplierContractorSession } from '@/lib/supplier-auth-helpers';

const STATUSES = new Set(['new', 'contacted', 'quoted', 'closed']);

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const session = await getSupplierContractorSession(supabase);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const status = String(body.status || '').trim();
  if (!STATUSES.has(status)) {
    return NextResponse.json({ error: 'Pick a status.' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('supply_leads')
    .update({ status, seen_at: new Date().toISOString() })
    .eq('id', id)
    .eq('supplier_contractor_id', session.contractorId)
    .select('id, status')
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ ok: true, status: data.status });
}
