import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { SiteNav } from '@/components/SiteNav';
import { FenceBackdrop } from '@/components/FenceBackdrop';
import { canonical, SEO_DEFAULTS } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Fence Supplier Lead Link | QuoteMyFence',
  description:
    'Give every fence contractor a link that sends you the job: product, footage, gates, and a phone number. Price materials on your own sheet.',
  keywords: [
    'fence supplier software',
    'fence material leads',
    'contractor to supplier fence orders',
    ...SEO_DEFAULTS.keywords.slice(0, 4),
  ],
  openGraph: {
    ...SEO_DEFAULTS.openGraph,
    url: canonical('/supplier'),
    title: 'Fence Supplier Lead Link | QuoteMyFence',
    description:
      'Contractors send you the product, the footage, the gates, and a phone number. You price the materials.',
  },
  alternates: { canonical: canonical('/supplier') },
};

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
    <div className="rounded-[1.6rem] bg-white/80 p-8 shadow-[0_18px_40px_-28px_rgba(20,24,32,0.22)] backdrop-blur lg:p-10">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-950 text-white">
        {icon}
      </div>
      <p className="mt-5 text-xl font-medium text-slate-950">{title}</p>
      <p className="mt-3 text-base leading-relaxed text-slate-600 lg:text-lg">{description}</p>
    </div>
  );
}

export default function SupplierLandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#e4e7ee] text-slate-900">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -left-24 top-[-6rem] h-[32rem] w-[32rem] rounded-full bg-[#b7c3d4]/80 blur-3xl" />
        <div className="absolute right-[-6rem] top-16 h-[26rem] w-[26rem] rounded-full bg-[#c5cedb]/90 blur-3xl" />
      </div>
      <FenceBackdrop sparse />
      <SiteNav />

      <main className="relative mx-auto max-w-[1600px] px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <p className="inline-flex rounded-full bg-white/80 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.22em] text-slate-500 shadow-sm">Supplier portal</p>
        <h1 className="mt-5 max-w-4xl font-serif font-extrabold tracking-[-0.045em] text-5xl leading-[0.95] text-slate-950 sm:text-6xl lg:text-7xl">
          Give every contractor a link that sends you the job.
        </h1>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-slate-600 lg:text-xl">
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
            className="inline-flex min-h-14 items-center justify-center rounded-full bg-slate-950 px-8 text-lg font-semibold text-white transition hover:bg-slate-800"
          >
            Create supplier account
          </Link>
          <Link
            href="/supplier/login"
            className="inline-flex min-h-14 items-center justify-center rounded-full bg-white/80 px-8 text-lg font-semibold text-slate-800 shadow-sm transition hover:bg-white"
          >
            Supplier login
          </Link>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 rounded-[1.6rem] bg-white/70 px-5 py-4 shadow-[0_16px_40px_-28px_rgba(37,99,235,0.45)]">
          <p className="text-sm text-slate-600">
            <span className="font-medium text-slate-950">Fence contractor?</span> Use the company dashboard.
          </p>
          <Link href="/login" className="text-sm font-medium text-slate-950 underline decoration-slate-300 underline-offset-4 hover:decoration-slate-950">
            Contractor login
          </Link>
        </div>
      </main>
    </div>
  );
}
