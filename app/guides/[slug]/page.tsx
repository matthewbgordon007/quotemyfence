import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { SiteNav } from '@/components/SiteNav';
import { getSeoGuide, seoGuides } from '@/lib/seo-guides';
import { SITE_URL, canonical } from '@/lib/seo';
import { publicDemoEstimateContactUrl } from '@/lib/public-demo';

const DEMO_URL = publicDemoEstimateContactUrl();
const DEMO_LABEL = 'https://www.quotemyfence.ca/estimate/gordonlandscaping/contact?demo=1';

function GuideParagraph({ text }: { text: string }) {
  if (!text.includes(DEMO_LABEL)) {
    return <p className="mt-3 text-base leading-relaxed text-slate-700">{text}</p>;
  }
  const [before, after] = text.split(DEMO_LABEL);
  return (
    <p className="mt-3 text-base leading-relaxed text-slate-700">
      {before}
      <a href={DEMO_URL} className="font-medium text-slate-950 underline underline-offset-2">
        {DEMO_LABEL}
      </a>
      {after}
    </p>
  );
}

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return seoGuides.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getSeoGuide(slug);
  if (!guide) return { title: 'Guide' };
  const url = canonical(`/guides/${guide.slug}`);
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      title: guide.title,
      description: guide.description,
      publishedTime: guide.date,
      modifiedTime: guide.date,
    },
    twitter: {
      card: 'summary_large_image',
      title: guide.title,
      description: guide.description,
    },
  };
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = getSeoGuide(slug);
  if (!guide) notFound();

  const url = canonical(`/guides/${guide.slug}`);
  const related = guide.related
    .map((relatedSlug) => getSeoGuide(relatedSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.description,
    datePublished: guide.date,
    dateModified: guide.date,
    mainEntityOfPage: url,
    author: { '@type': 'Organization', name: 'QuoteMyFence', url: SITE_URL },
    publisher: { '@id': `${SITE_URL}/#organization` },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: canonical('/guides') },
      { '@type': 'ListItem', position: 3, name: guide.title, item: url },
    ],
  };

  const faqJsonLd =
    guide.faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: guide.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
          })),
        }
      : null;

  return (
    <div className="relative min-h-screen bg-[#e4e7ee] text-slate-900">
      <JsonLd data={articleJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      {faqJsonLd ? <JsonLd data={faqJsonLd} /> : null}
      <SiteNav />
      <main id="main-content" className="mx-auto w-full max-w-3xl px-4 pb-24 pt-28 sm:px-6 lg:pt-32">
        <nav className="text-sm text-slate-500">
          <Link href="/guides" className="font-medium text-slate-700 hover:text-slate-950">
            Guides
          </Link>
          <span aria-hidden> / </span>
          <span>{guide.title}</span>
        </nav>
        <h1 className="mt-4 font-serif text-4xl font-extrabold tracking-[-0.045em] text-slate-950 sm:text-5xl">
          {guide.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-slate-600">{guide.description}</p>
        <p className="mt-3 text-sm text-slate-500">
          QuoteMyFence · <time dateTime={guide.date}>December 5, 2026</time>
        </p>

        <article className="mt-10 space-y-10">
          {guide.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-serif text-2xl font-extrabold tracking-[-0.03em] text-slate-950">{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <GuideParagraph key={paragraph} text={paragraph} />
              ))}
              {section.bullets ? (
                <ul className="mt-4 space-y-2 pl-5 text-slate-700">
                  {section.bullets.map((bullet) => (
                    <li key={bullet} className="list-disc leading-relaxed">
                      {bullet}
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </article>

        {guide.faqs.length > 0 ? (
          <section className="mt-12">
            <h2 className="font-serif text-2xl font-extrabold tracking-[-0.03em] text-slate-950">Questions</h2>
            <div className="mt-4 space-y-4">
              {guide.faqs.map((faq) => (
                <div key={faq.question} className="rounded-2xl bg-white/80 p-5">
                  <h3 className="font-semibold text-slate-950">{faq.question}</h3>
                  <p className="mt-2 leading-relaxed text-slate-700">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <aside className="mt-12 rounded-[1.6rem] bg-[#1c1f26] px-6 py-8 text-white">
          <h2 className="font-serif text-2xl font-extrabold tracking-[-0.03em]">See it on a real lot</h2>
          <p className="mt-2 text-slate-300">
            The demo is the homeowner side. Draw a fence, pick a style, and see a range. A contractor account is $199.99 CAD per month.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <a href={DEMO_URL} className="inline-flex min-h-12 items-center justify-center rounded-full bg-white px-5 font-semibold text-slate-950">
              Try the demo
            </a>
            <Link href="/signup" className="inline-flex min-h-12 items-center justify-center rounded-full bg-white/15 px-5 font-semibold text-white">
              Create your quote link
            </Link>
          </div>
        </aside>

        {related.length > 0 ? (
          <section className="mt-12">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">Keep reading</h2>
            <ul className="mt-4 space-y-3">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link href={`/guides/${item.slug}`} className="font-semibold text-slate-900 hover:underline">
                    {item.title}
                  </Link>
                  <p className="text-sm text-slate-600">{item.description}</p>
                </li>
              ))}
              <li>
                <Link href="/blog/how-to-follow-up-fence-leads" className="font-semibold text-slate-900 hover:underline">
                  How to follow up a fence lead the same day
                </Link>
              </li>
            </ul>
          </section>
        ) : null}
      </main>
    </div>
  );
}
