import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { requireSupplierDashboard } from '@/lib/supplier-dashboard-guard';

type Row = {
  id: string;
  contact_name: string;
  company_name: string | null;
  email: string;
  phone: string | null;
  fence_type_name: string;
  fence_style_name: string;
  colour_name: string;
  linear_ft: number;
  single_gate_qty: number;
  double_gate_qty: number;
  status: string;
  created_at: string;
};

export default async function SupplyLeadsPage() {
  await requireSupplierDashboard();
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

  const { data, error } = await supabase
    .from('supply_leads')
    .select('id, contact_name, company_name, email, phone, fence_type_name, fence_style_name, colour_name, linear_ft, single_gate_qty, double_gate_qty, status, created_at')
    .eq('supplier_contractor_id', userRow.contractor_id)
    .order('created_at', { ascending: false })
    .limit(100);

  const leads = (error ? [] : data ?? []) as Row[];

  return (
    <div className="mx-auto w-full max-w-4xl pb-16">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Supply desk</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-900">Jobs they sent you</h1>
      <p className="mt-2 max-w-xl text-slate-500">Each one is a product, a footage, and a person to call. Price it on your own sheet.</p>
      <Link href="/dashboard/supplier" className="mt-4 inline-flex text-sm font-semibold text-slate-900">← Supplier home</Link>
      <ul className="mt-8 space-y-3">
        {leads.length === 0 ? (
          <li className="rounded-3xl border border-dashed border-slate-300 px-6 py-16 text-center text-slate-500">
            Nothing here yet. Share the link on Supplier home.
          </li>
        ) : leads.map((lead) => (
          <li key={lead.id}>
            <Link href={`/dashboard/supplier/supply-leads/${lead.id}`} className="flex flex-col gap-2 rounded-3xl border border-slate-200 bg-white px-5 py-5 shadow-sm transition hover:border-slate-400 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-3xl font-semibold tabular-nums tracking-tight text-slate-900">{Math.round(Number(lead.linear_ft))} ft</p>
                <p className="mt-1 font-medium text-slate-800">{lead.colour_name} · {lead.fence_type_name}</p>
                <p className="text-sm text-slate-500">{lead.fence_style_name} · {lead.single_gate_qty} single · {lead.double_gate_qty} double</p>
              </div>
              <div className="sm:text-right">
                <p className="font-semibold text-slate-900">{lead.contact_name}</p>
                <p className="text-sm text-slate-500">{lead.company_name || lead.email}</p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-400">{lead.status}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
