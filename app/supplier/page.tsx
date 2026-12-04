import type { ReactNode } from 'react';
import Link from 'next/link';
import { SiteNav } from '@/components/SiteNav';

function FeatureCard({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white">
        {icon}
      </div>
      <p className="mt-5 font-medium text-white">{title}</p>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">{description}</p>
    </div>
  );
}

export default function SupplierLandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07080c] text-zinc-100">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'radial-gradient(ellipse 70% 50% at 50% 0%, black, transparent 70%)',
        }}
      />
      <SiteNav />

      <main className="relative mx-auto max-w-5xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-zinc-500">Supplier portal</p>
        <h1 className="mt-5 max-w-3xl font-serif text-5xl leading-[1.02] tracking-tight text-white sm:text-6xl">
          Give every contractor a link that sends you the job.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-zinc-400">
          They pick a product from your catalog, type the feet and the gates, and leave their number. You price
          materials on your own sheet. A calculator built to your specs is a separate add-on.
        </p>

        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          <FeatureCard
            title="A link they will use"
            description="Product, feet, gates, and a phone number. The job lands on your desk the same day."
            icon={
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            }
          />
          <FeatureCard
            title="Your catalog, their order"
            description="The page uses the products you already keep. Adobe PVC, chain link, whatever you sell."
            icon={
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            }
          />
          <FeatureCard
            title="Your sheet stays yours"
            description="Price the job the way you already do. A calculator matched to your specs is optional, and separate."
            icon={
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            }
          />
        </div>

        <div className="mt-12 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/supplier/signup"
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
          >
            Create supplier account
          </Link>
          <Link
            href="/supplier/login"
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/15 px-6 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Supplier login
          </Link>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8">
          <p className="text-sm text-zinc-400">
            <span className="text-white">Fence contractor?</span> Use the company dashboard.
          </p>
          <Link href="/login" className="text-sm font-medium text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">
            Contractor login
          </Link>
        </div>
      </main>
    </div>
  );
}
