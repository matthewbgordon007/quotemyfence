import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { requireSupplierDashboard } from '@/lib/supplier-dashboard-guard';
import { SupplyLeadActions } from './SupplyLeadActions';

type Lead = {
  id: string;
  contact_name: string;
  company_name: string | null;
  email: string;
  phone: string | null;
  job_address: string | null;
  fence_type_name: string;
  fence_style_name: string;
  colour_name: string;
  linear_ft: number;
  single_gate_qty: number;
  double_gate_qty: number;
  notes: string | null;
  status: string;
  created_at: string;
  seen_at: string | null;
};

export default async function SupplyLeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSupplierDashboard();
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: userRow } = await supabase
    .from('users')
    .select('contractor_id')
    .eq('auth_id', user.id)
    .eq('is_active', true)
    .single();
  if (!userRow?.contractor_id) redirect('/dashboard');

  const { data } = await supabase
    .from('supply_leads')
    .select('id, contact_name, company_name, email, phone, job_address, fence_type_name, fence_style_name, colour_name, linear_ft, single_gate_qty, double_gate_qty, notes, status, created_at, seen_at')
    .eq('id', id)
    .eq('supplier_contractor_id', userRow.contractor_id)
    .maybeSingle();
  if (!data) notFound();
  const lead = data as Lead;

  if (!lead.seen_at) {
    await supabase
      .from('supply_leads')
      .update({ seen_at: new Date().toISOString() })
      .eq('id', lead.id)
      .eq('supplier_contractor_id', userRow.contractor_id);
  }

  const feet = Math.round(Number(lead.linear_ft) * 100) / 100;

  return (
    <div className="mx-auto w-full max-w-3xl pb-16">
      <Link href="/dashboard/supplier/supply-leads" className="text-sm font-semibold text-slate-500 hover:text-slate-900">
        ← Supply leads
      </Link>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
        {new Date(lead.created_at).toLocaleString()}
      </p>
      <h1 className="mt-2 text-6xl font-semibold tabular-nums tracking-tight text-slate-900 sm:text-7xl">{feet} ft</h1>
      <p className="mt-3 text-2xl font-semibold text-slate-800">
        {lead.colour_name}
      </p>
      <p className="mt-1 text-lg text-slate-500">
        {lead.fence_type_name} · {lead.fence_style_name}
      </p>
      <p className="mt-4 text-lg text-slate-700">
        {lead.single_gate_qty} single gate{lead.single_gate_qty === 1 ? '' : 's'} · {lead.double_gate_qty} double gate{lead.double_gate_qty === 1 ? '' : 's'}
      </p>
      {lead.job_address ? <p className="mt-2 text-slate-600">{lead.job_address}</p> : null}
      {lead.notes ? <p className="mt-4 max-w-xl rounded-2xl bg-slate-50 px-4 py-3 text-slate-700">{lead.notes}</p> : null}

      <div className="mt-8 rounded-[2rem] bg-slate-950 p-6 text-white">
        <p className="text-2xl font-semibold">{lead.contact_name}</p>
        {lead.company_name ? <p className="text-white/60">{lead.company_name}</p> : null}
        <div className="mt-4 flex flex-wrap gap-2">
          <a href={`mailto:${lead.email}`} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-950">{lead.email}</a>
          {lead.phone ? (
            <a href={`tel:${lead.phone}`} className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/20">{lead.phone}</a>
          ) : null}
        </div>
      </div>

      <div className="mt-8">
        <p className="mb-3 text-sm font-semibold text-slate-500">Where this job stands</p>
        <SupplyLeadActions id={lead.id} status={lead.status} />
      </div>
      <p className="mt-8 max-w-lg text-sm leading-relaxed text-slate-500">
        Take these numbers to your own material sheet. QuoteMyFence does not count posts or screws. If you want a calculator built to your specs, that is a separate add-on.
      </p>
    </div>
  );
}
