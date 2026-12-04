import type { ReactNode } from 'react';
import Link from 'next/link';
import { SiteNav } from '@/components/SiteNav';
import { FenceBackdrop } from '@/components/FenceBackdrop';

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
    <div className="rounded-[1.6rem] bg-white/75 p-6 shadow-[0_18px_40px_-28px_rgba(37,99,235,0.5)] backdrop-blur">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 text-white shadow-md shadow-blue-500/30">
        {icon}
      </div>
      <p className="mt-5 font-medium text-slate-950">{title}</p>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
    </div>
  );
}

export default function SupplierLandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#eef3fb] text-slate-900">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -left-24 top-[-6rem] h-[32rem] w-[32rem] rounded-full bg-sky-300/70 blur-3xl" />
        <div className="absolute right-[-6rem] top-16 h-[26rem] w-[26rem] rounded-full bg-indigo-300/55 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-[22rem] w-[22rem] rounded-full bg-amber-200/50 blur-3xl" />
      </div>
      <FenceBackdrop sparse />
      <SiteNav />

      <main className="relative mx-auto max-w-5xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <p className="inline-flex rounded-full bg-white/70 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.22em] text-blue-700 shadow-sm">Supplier portal</p>
        <h1 className="mt-5 max-w-3xl font-serif text-5xl leading-[1.02] tracking-tight text-slate-950 sm:text-6xl">
          Give every contractor a link that sends you the job.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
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
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-blue-600 px-6 text-sm font-semibold text-white shadow-[0_12px_30px_-12px_rgba(37,99,235,0.8)] transition hover:bg-blue-500"
          >
            Create supplier account
          </Link>
          <Link
            href="/supplier/login"
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-white/80 px-6 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-white"
          >
            Supplier login
          </Link>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 rounded-[1.6rem] bg-white/70 px-5 py-4 shadow-[0_16px_40px_-28px_rgba(37,99,235,0.45)]">
          <p className="text-sm text-slate-600">
            <span className="font-medium text-slate-950">Fence contractor?</span> Use the company dashboard.
          </p>
          <Link href="/login" className="text-sm font-medium text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-800">
            Contractor login
          </Link>
        </div>
      </main>
    </div>
  );
}
