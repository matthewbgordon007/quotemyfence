import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { canonical } from '@/lib/seo';
import { loadSupplyCompany, loadSupplyProducts } from '@/lib/supply-catalog';
import { SupplyQuoteForm } from './SupplyQuoteForm';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const company = await loadSupplyCompany(slug);
  if (!company) return { title: 'Supplier' };
  return {
    title: `Send a material job to ${company.companyName}`,
    description: `Pick a ${company.companyName} fence product, enter the footage and gates, and send the job for material pricing.`,
    alternates: { canonical: canonical(`/supply/${slug}`) },
  };
}

export default async function SupplyQuotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const company = await loadSupplyCompany(slug);
  if (!company) notFound();
  const products = await loadSupplyProducts(company.id);
  const accent = company.primaryColor || '#2563eb';

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070b14] text-white">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[32rem]"
        style={{
          background: `radial-gradient(60% 80% at 80% 0%, ${accent}55, transparent 70%), radial-gradient(40% 50% at 10% 10%, rgba(255,255,255,0.08), transparent 60%)`,
        }}
        aria-hidden
      />
      <header className="relative mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <div className="flex items-center gap-3">
          {company.logoUrl ? (
            <img src={company.logoUrl} alt="" className="h-12 w-12 rounded-2xl bg-white object-contain p-1" />
          ) : (
            <span
              className="flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-bold"
              style={{ background: accent }}
            >
              {company.companyName.slice(0, 2).toUpperCase()}
            </span>
          )}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/50">Supply desk</p>
            <p className="text-base font-semibold">{company.companyName}</p>
          </div>
        </div>
        {company.phone ? (
          <a href={`tel:${company.phone}`} className="text-sm font-semibold text-white/80 hover:text-white">
            {company.phone}
          </a>
        ) : null}
      </header>

      <main className="relative mx-auto max-w-6xl px-5 pb-28 pt-6 sm:px-8 sm:pt-10">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-white/45">For fencing contractors</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl sm:leading-[1.05]">
          Send the job.
          <span className="block text-white/55">They price the materials.</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/65">
          Pick the product, type the feet and the gates, leave your number. {company.companyName} runs it through their own sheet and calls you back.
        </p>
        <div className="mt-10">
          <SupplyQuoteForm
            slug={company.slug}
            companyName={company.companyName}
            accent={accent}
            products={products}
          />
        </div>
      </main>
    </div>
  );
}
