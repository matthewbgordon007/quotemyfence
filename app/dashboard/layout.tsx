import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { isBillingActive } from '@/lib/billing';
import { DashboardNav } from './DashboardNav';
import { FreeContractorOnboarding } from '@/components/dashboard/FreeContractorOnboarding';
import { HelpAssistant } from '@/components/dashboard/HelpAssistant';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: 'Dashboard',
};

function hexToRgb(hex: string | null | undefined): string {
  const raw = String(hex || '').trim().replace('#', '');
  const normalized = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw;
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return '37 99 235';
  const int = Number.parseInt(normalized, 16);
  return `${(int >> 16) & 255} ${(int >> 8) & 255} ${int & 255}`;
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: master } = await supabase
    .from('master_admins')
    .select('id')
    .eq('auth_id', user.id)
    .single();
  if (master) redirect('/master');

  const { data: userRow } = await supabase
    .from('users')
    .select('contractor_id, role')
    .eq('auth_id', user.id)
    .eq('is_active', true)
    .single();

  const contractor = userRow?.contractor_id
    ? await supabase
        .from('contractors')
        .select('id, company_name, slug, logo_url, primary_color, account_type, stripe_subscription_status, billing_access_override')
        .eq('id', userRow.contractor_id)
        .single()
    : { data: null };

  const c = contractor.data;
  const isSupplier = c?.account_type === 'supplier';
  const billingActive =
    isSupplier || c?.billing_access_override === true || isBillingActive(c?.stripe_subscription_status);
  const primary = c?.primary_color || '#2563eb';
  const brandRgb = hexToRgb(primary);

  return (
    <div
      className="fixed inset-0 flex h-[100dvh] w-full flex-col overflow-hidden bg-[#f4f3ef] md:flex-row"
      style={
        {
          ['--dashboard-brand' as string]: primary,
          ['--dashboard-brand-rgb' as string]: brandRgb,
          ['--dashboard-soft' as string]: `rgb(${brandRgb} / 0.10)`,
          ['--dashboard-soft-strong' as string]: `rgb(${brandRgb} / 0.18)`,
          ['--dashboard-line' as string]: `rgb(${brandRgb} / 0.18)`,
          ['--dashboard-ink' as string]: `rgb(${brandRgb} / 0.92)`,
        } as React.CSSProperties
      }
    >
      {/* Mobile Header - More app-like */}
      <div className="z-40 shrink-0 border-b border-white/60 bg-white/80 px-4 pb-3 pt-[max(env(safe-area-inset-top),0.875rem)] backdrop-blur-xl md:hidden">
        <div className="flex items-center justify-center gap-2">
          {c?.logo_url ? (
            <img
              src={c.logo_url}
              alt={c.company_name}
              className="h-7 w-7 rounded-md object-contain"
            />
          ) : null}
          <div className="flex min-w-0 items-center gap-2">
            <div className="truncate text-base font-semibold tracking-tight text-slate-900">
              {c?.company_name || 'QuoteMyFence'}
            </div>
            {isSupplier && (
              <span className="shrink-0 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-slate-700">
                Supplier
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden min-h-0 w-[16.5rem] shrink-0 flex-col border-r border-white/70 bg-white/75 text-slate-700 backdrop-blur-xl md:flex">
        <div className="relative flex shrink-0 items-center gap-3 overflow-hidden border-b border-slate-200/80 bg-white p-4">
          {c?.logo_url ? (
            <img
              src={c.logo_url}
              alt=""
              className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rotate-[-12deg] object-contain opacity-[0.08]"
            />
          ) : null}
          {c?.logo_url ? (
            <img
              src={c.logo_url}
              alt={c.company_name}
              className="h-10 w-10 rounded-lg object-contain"
            />
          ) : (
            <div
              className="h-10 w-10 rounded-lg"
              style={{
                background: c?.primary_color || '#f4f4f5',
              }}
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-2">
              <span className="truncate font-semibold tracking-tight text-slate-900">{c?.company_name}</span>
              {isSupplier && (
                <span className="shrink-0 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-slate-700">
                  Supplier
                </span>
              )}
            </div>
            <div className="truncate font-mono text-[11px] text-slate-500">/{c?.slug}</div>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-none">
          <DashboardNav
            slug={c?.slug ?? ''}
            userRole={userRow?.role ?? null}
            accountType={c?.account_type ?? 'contractor'}
            billingActive={billingActive}
            isMobile={false}
          />
        </div>
        <div className="px-4 pb-4">
          {!billingActive && !isSupplier ? (
            <FreeContractorOnboarding variant="sidebar" />
          ) : (
            <div className="rounded-2xl bg-white p-3 text-xs text-slate-600 shadow-sm">
              <p className="font-medium text-slate-900">{c?.company_name || 'QuoteMyFence'}</p>
              <p className="mt-1">Workspace live</p>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main
        id="main-content"
        className="relative min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-none bg-[#e4e7ee] p-4 pb-32 [-webkit-overflow-scrolling:touch] md:p-8 md:pb-8"
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-40"
          style={{ background: 'linear-gradient(180deg, rgb(var(--dashboard-brand-rgb) / 0.08), transparent 80%)' }}
        />
        {c?.logo_url ? (
          <img
            src={c.logo_url}
            alt=""
            className="pointer-events-none absolute right-8 top-6 hidden h-28 w-28 object-contain opacity-[0.04] md:block"
          />
        ) : null}
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <div
        className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/70 bg-white/90 pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_40px_-24px_rgba(20,24,32,0.28)] backdrop-blur-xl md:hidden"
      >
        <DashboardNav
          slug={c?.slug ?? ''}
          userRole={userRow?.role ?? null}
          accountType={c?.account_type ?? 'contractor'}
          billingActive={billingActive}
          isMobile={true}
        />
      </div>
      <HelpAssistant
        accountType={c?.account_type}
        isAdmin={userRow?.role === 'owner' || userRow?.role === 'admin'}
      />
    </div>
  );
}
