import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { SiteNav } from '@/components/SiteNav';
import { seoGuides } from '@/lib/seo-guides';
import { SITE_URL, canonical } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Fence estimating guides',
  description:
    'Guides for Canadian fence contractors: estimating software, how to quote a job, sales tax on the quote, and what changes the price in Toronto, Calgary, Vancouver, and Montreal.',
  alternates: { canonical: canonical('/guides') },
  openGraph: {
    url: canonical('/guides'),
    title: 'Fence estimating guides | QuoteMyFence',
    description:
      'How to quote a fence, how sales tax sits on the number, and what Toronto, Calgary, Vancouver, Edmonton, Ottawa, and Montreal jobs actually involve.',
  },
};

const groups = [
  { id: 'software', label: 'Estimating' },
  { id: 'pricing', label: 'Price and tax' },
  { id: 'city', label: 'Cities' },
] as const;

export default function GuidesPage() {
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Fence estimating guides',
    url: canonical('/guides'),
    isPartOf: { '@id': `${SITE_URL}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: seoGuides.map((guide, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: guide.title,
        url: canonical(`/guides/${guide.slug}`),
      })),
    },
  };

  return (
    <div className="relative min-h-screen bg-[#e4e7ee] text-slate-900">
      <JsonLd data={itemList} />
      <SiteNav />
      <main id="main-content" className="mx-auto w-full max-w-[1600px] px-4 pb-24 pt-28 sm:px-6 lg:px-8 lg:pt-32">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">Guides</p>
        <h1 className="mt-3 max-w-3xl font-serif text-4xl font-extrabold tracking-[-0.045em] text-slate-950 sm:text-6xl">
          What fence contractors get asked, answered in public.
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          Estimating software, the tax line on a Canadian quote, and the cities where the drive costs more than a bad lead.
        </p>
        <div className="mt-12 space-y-12">
          {groups.map((group) => (
            <section key={group.id}>
              <h2 className="font-serif text-2xl font-extrabold tracking-[-0.03em] text-slate-950">{group.label}</h2>
              <ul className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {seoGuides
                  .filter((guide) => guide.group === group.id)
                  .map((guide) => (
                    <li key={guide.slug}>
                      <Link
                        href={`/guides/${guide.slug}`}
                        className="block h-full rounded-2xl bg-white/80 p-5 transition hover:bg-white"
                      >
                        <h3 className="text-lg font-semibold text-slate-950">{guide.title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">{guide.description}</p>
                      </Link>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
