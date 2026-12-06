import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { MATERIAL_QUOTE_REQUEST_SELECT } from '@/lib/supplier-material-quote-request-fields';
import { enrichMaterialQuoteRequests, materialQuoteRequestTitle } from '@/lib/supplier-material-quote-requests-enrich';
import { requireSupplierDashboard } from '@/lib/supplier-dashboard-guard';
import { loadSupplyProducts } from '@/lib/supply-catalog';
import { SITE_URL } from '@/lib/seo';
import { CopySupplyLink } from '@/components/dashboard/CopySupplyLink';

function formatDateShort(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

type SupplyLeadRow = {
  id: string;
  contact_name: string;
  company_name: string | null;
  fence_type_name: string;
  fence_style_name: string;
  colour_name: string;
  linear_ft: number;
  single_gate_qty: number;
  double_gate_qty: number;
  status: string;
  created_at: string;
};

function gateLine(single: number, double: number): string {
  const bits = [single ? `${single} single` : null, double ? `${double} double` : null].filter(Boolean);
  return bits.length ? bits.join(' · ') : 'No gates';
}

export default async function SupplierDashboardHomePage() {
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

  const supplierId = userRow?.contractor_id;
  if (!supplierId) redirect('/dashboard');

  const [{ data: supplierCo }, linksResult, recentRowsResult, pendingHead, supplyResult, supplyNewHead] =
    await Promise.all([
      supabase.from('contractors').select('company_name, slug, logo_url').eq('id', supplierId).single(),
      supabase
        .from('contractor_supplier_links')
        .select('id', { count: 'exact', head: true })
        .eq('supplier_contractor_id', supplierId),
      supabase
        .from('material_quote_requests')
        .select(MATERIAL_QUOTE_REQUEST_SELECT)
        .eq('supplier_contractor_id', supplierId)
        .order('created_at', { ascending: false })
        .limit(4),
      supabase
        .from('material_quote_requests')
        .select('id', { count: 'exact', head: true })
        .eq('supplier_contractor_id', supplierId)
        .eq('status', 'pending'),
      supabase
        .from('supply_leads')
        .select('id, contact_name, company_name, fence_type_name, fence_style_name, colour_name, linear_ft, single_gate_qty, double_gate_qty, status, created_at')
        .eq('supplier_contractor_id', supplierId)
        .order('created_at', { ascending: false })
        .limit(6),
      supabase
        .from('supply_leads')
        .select('id', { count: 'exact', head: true })
        .eq('supplier_contractor_id', supplierId)
        .eq('status', 'new'),
    ]);

  const recentRows = recentRowsResult.data ?? [];
  const recentLayouts = recentRows.length > 0 ? await enrichMaterialQuoteRequests(supabase, recentRows) : [];
  const supplyLeads = (supplyResult.error ? [] : supplyResult.data ?? []) as SupplyLeadRow[];
  const newSupplyCount = supplyNewHead.error ? 0 : supplyNewHead.count ?? 0;
  const pendingLayouts = pendingHead.count ?? 0;
  const linkedCount = linksResult.count ?? 0;
  const slug = supplierCo?.slug || '';
  const shareUrl = slug ? `${SITE_URL.replace(/\/$/, '')}/supply/${slug}` : '';
  const catalogCount = slug ? (await loadSupplyProducts(supplierId)).length : 0;

  return (
    <div className="mx-auto w-full max-w-6xl pb-16">
      <section className="overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-8 text-white shadow-2xl shadow-slate-900/20 sm:px-10 sm:py-12">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/45">The link you send</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl sm:leading-[1.05]">
          Contractors send you the job.
          <span className="block text-white/50">You price it your way.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/65">
          They open your page, pick a product from your catalog, and type the feet and the gates. The lead lands here. You run the numbers on your own sheet and call them back.
        </p>
        {shareUrl ? (
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <p className="min-w-0 flex-1 truncate rounded-2xl bg-white/10 px-4 py-3 font-mono text-sm text-white/90">{shareUrl}</p>
            <div className="flex gap-2">
              <CopySupplyLink url={shareUrl} />
              <a
                href={`/supply/${slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-xl border border-white/20 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                Preview
              </a>
            </div>
          </div>
        ) : null}
        <ol className="mt-8 grid gap-3 sm:grid-cols-3">
          {[
            ['01', 'Share the link', 'Text it, put it on your site, hand it to every contractor you sell.'],
            ['02', 'They build the job', 'Product, feet, gates, and a phone number. One screen.'],
            ['03', 'You call them', 'Price materials on your sheet. A custom calculator is a separate add-on.'],
          ].map(([n, title, body]) => (
            <li key={n} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
              <p className="text-xs font-semibold text-white/40">{n}</p>
              <p className="mt-2 font-semibold">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-white/55">{body}</p>
            </li>
          ))}
        </ol>
        {catalogCount === 0 ? (
          <p className="mt-6 text-sm text-amber-200">
            The page is live, and the catalog is empty.{' '}
            <Link href="/dashboard/products" className="font-semibold underline">
              Add products
            </Link>{' '}
            so contractors have something to pick.
          </p>
        ) : (
          <p className="mt-6 text-sm text-white/45">{catalogCount} products on the page · {linkedCount} contractors already linked</p>
        )}
      </section>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link href="/dashboard/supplier/supply-leads" className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Supply leads</p>
          <p className="mt-2 text-5xl font-semibold tabular-nums tracking-tight text-slate-900">{newSupplyCount}</p>
          <p className="mt-1 text-sm text-slate-500">New jobs from the link</p>
        </Link>
        <Link href="/dashboard/supplier/contractor-quotes" className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Layouts</p>
          <p className="mt-2 text-5xl font-semibold tabular-nums tracking-tight text-slate-900">{pendingLayouts}</p>
          <p className="mt-1 text-sm text-slate-500">Drawings still waiting on a list</p>
        </Link>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-5">
        <section className="lg:col-span-3">
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">Latest supply leads</h2>
            <Link href="/dashboard/supplier/supply-leads" className="text-sm font-semibold text-slate-900">All leads</Link>
          </div>
          <div className="mt-4 space-y-3">
            {supplyLeads.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 px-6 py-14 text-center">
                {recentLayouts.length > 0 ? (
                  <>
                    <p className="text-lg font-semibold text-slate-900">No short-form jobs yet.</p>
                    <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">Drawings from linked contractors are under Layouts. This list is only the jobs sent from your supply link.</p>
                  </>
                ) : (
                  <>
                    <p className="text-lg font-semibold text-slate-900">No one has sent a job yet.</p>
                    <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">Copy the link above and send it to one contractor. The first job shows up here.</p>
                  </>
                )}
              </div>
            ) : (
              supplyLeads.map((lead) => (
                <Link
                  key={lead.id}
                  href={`/dashboard/supplier/supply-leads/${lead.id}`}
                  className="flex items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white px-5 py-4 shadow-sm transition hover:border-slate-400"
                >
                  <div className="min-w-0">
                    <p className="text-2xl font-semibold tabular-nums tracking-tight text-slate-900">{Math.round(Number(lead.linear_ft))} ft</p>
                    <p className="truncate text-sm font-medium text-slate-700">{lead.colour_name} · {lead.fence_type_name} · {lead.fence_style_name}</p>
                    <p className="mt-1 truncate text-sm text-slate-500">
                      {lead.contact_name}{lead.company_name ? ` · ${lead.company_name}` : ''} · {gateLine(lead.single_gate_qty, lead.double_gate_qty)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{lead.status}</p>
                    <p className="mt-1 text-xs text-slate-400">{formatDateShort(lead.created_at)}</p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>

        <aside className="space-y-4 lg:col-span-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-slate-900">Layouts</h2>
            <p className="mt-1 text-sm text-slate-500">When a linked contractor sends a drawing instead of the short form.</p>
            <ul className="mt-4 space-y-3">
              {recentLayouts.length === 0 ? (
                <li className="text-sm text-slate-500">None waiting.</li>
              ) : recentLayouts.map((row) => (
                <li key={row.id}>
                  <Link href={`/dashboard/supplier/contractor-quotes/${row.id}`} className="block rounded-2xl bg-slate-50 px-3 py-3 hover:bg-slate-100">
                    <p className="text-sm font-semibold text-slate-900">{row.contractor.company_name}</p>
                    <p className="truncate text-sm text-slate-500">{materialQuoteRequestTitle(row.project, row.description)}</p>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/dashboard/supplier/contractor-quotes" className="mt-4 inline-flex text-sm font-semibold text-slate-900">Open layouts</Link>
          </div>
          <div className="rounded-3xl bg-slate-950 p-5 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/40">Optional add-on</p>
            <h2 className="mt-2 text-lg font-semibold">A calculator built for your sheet</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/65">
              This app does not guess posts and screws. If you want a calculator that matches your own specs, we build that separately. The leads stay here either way.
            </p>
            <a
              href="mailto:info@quotemyfence.ca?subject=Material%20calculator%20add-on"
              className="mt-4 inline-flex text-sm font-semibold text-white underline decoration-white/30 underline-offset-4"
            >
              Ask about a calculator
            </a>
          </div>
          <Link href="/dashboard/supplier/contractor-management" className="block rounded-3xl border border-slate-200 bg-white p-5 hover:border-slate-400">
            <p className="text-sm text-slate-500">Contractors linked to you</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums text-slate-900">{linkedCount}</p>
          </Link>
        </aside>
      </div>
    </div>
  );
}
