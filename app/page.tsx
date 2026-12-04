import type { Metadata } from 'next';
import Link from 'next/link';
import { AutoplayOnViewVideo } from '@/components/AutoplayOnViewVideo';
import { FAQAccordion } from '@/components/FAQAccordion';
import { JsonLd } from '@/components/JsonLd';
import { SiteNav } from '@/components/SiteNav';
import { FloatingScreenshot } from '@/components/FloatingScreenshot';
import { FadeInScreenshot } from '@/components/FadeInScreenshot';
import { RotatingScreenshots } from '@/components/RotatingScreenshots';
import { TestimonialsCarousel } from '@/components/TestimonialsCarousel';
import { DesktopCTARail } from '@/components/DesktopCTARail';
import { StickyMobileCTA } from '@/components/StickyMobileCTA';
import { SITE_URL, canonical, SEO_DEFAULTS } from '@/lib/seo';
import { publicDemoEstimateContactUrl } from '@/lib/public-demo';

const SCHEDULE_CALL_URL = 'https://calendar.app.google/vuWD6xi7CfNptAon9';
const DEMO_URL = publicDemoEstimateContactUrl();
const CONTACT_EMAIL = 'info@quotemyfence.ca';

const HOME_SECTION_KEYWORDS = [
  'fence estimate software',
  'instant fence quote calculator',
  'satellite fence mapping tool',
  'fence lead generation software',
];

export const metadata: Metadata = {
  title: 'Fence Estimate Software for Contractors | QuoteMyFence',
  description:
    'Turn website visitors into qualified fence leads with instant estimates, satellite drawing, and branded quote flow.',
  keywords: [...SEO_DEFAULTS.keywords, ...HOME_SECTION_KEYWORDS],
  openGraph: {
    ...SEO_DEFAULTS.openGraph,
    url: canonical('/'),
    title: 'QuoteMyFence | Fence Estimate Software for Contractors',
    description: SEO_DEFAULTS.description,
  },
  twitter: SEO_DEFAULTS.twitter,
  alternates: { canonical: canonical('/') },
};

const testimonials = [
  {
    quote:
      'Customers love drawing their fence on the map. We get cleaner leads and close jobs faster.',
    name: 'Gordon Landscaping',
    role: 'Contractor',
    avatar: 'G',
  },
  {
    quote:
      'QuoteMyFence has removed the back-and-forth. Most leads come in ready to buy.',
    name: 'Cura Construction',
    role: 'Contractor',
    avatar: 'C',
  },
  {
    quote:
      'Simple setup, strong branding, and way better lead quality than our old quote form.',
    name: 'Canadian Fence Material Supply',
    role: 'Supplier',
    avatar: 'C',
  },
];

const faqs = [
  {
    question: 'How does QuoteMyFence work?',
    answer:
      'Homeowners enter their address, draw fence lines on satellite imagery, and get an instant estimate. You control products, pricing, and branding, and receive qualified leads with measurements.',
  },
  {
    question: 'Can I use my own branding and pricing?',
    answer:
      'Yes. Your logo, your link, your products, your prices. The experience is fully branded for your company.',
  },
  {
    question: 'How much does it cost?',
    answer:
      'Current promotional pricing is $199.99 CAD/month. It includes lead capture, quote flow, product/pricing setup, and dashboard access.',
  },
  {
    question: 'Is setup difficult?',
    answer:
      'No. Most contractors can publish their first quote page quickly, and onboarding help is available if needed.',
  },
];

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: SEO_DEFAULTS.organization.name,
  url: SEO_DEFAULTS.organization.url,
  logo: SEO_DEFAULTS.organization.logo,
  description: SEO_DEFAULTS.organization.description,
  email: SEO_DEFAULTS.organization.email,
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: SEO_DEFAULTS.siteName,
  url: SITE_URL,
  description: SEO_DEFAULTS.description,
  publisher: { '@id': `${SITE_URL}/#organization` },
};

const lightBtn =
  'inline-flex min-h-12 items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200';
const ghostBtn =
  'inline-flex min-h-12 items-center justify-center rounded-full border border-white/15 px-6 text-sm font-semibold text-white transition hover:bg-white/10';
const inkBtn =
  'inline-flex min-h-12 items-center justify-center rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white transition hover:bg-zinc-800';
const lineBtn =
  'inline-flex min-h-12 items-center justify-center rounded-full border border-zinc-300 bg-white px-6 text-sm font-semibold text-zinc-900 transition hover:border-zinc-900';

export default function HomePage() {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };

  return (
    <div className="relative min-h-screen bg-[#07080c] text-zinc-100">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, black, transparent 72%)',
        }}
      />
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-[36rem] w-[56rem] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(150,170,255,0.16),transparent_68%)]"
        aria-hidden
      />
      <JsonLd data={organizationJsonLd} />
      <JsonLd data={websiteJsonLd} />
      <JsonLd data={faqJsonLd} />
      <SiteNav />

      <main id="main-content" className="relative z-10 w-full pb-24 pt-28 sm:pt-32">
        <section id="hero" className="scroll-mt-28">
          <div className="mx-auto grid w-full max-w-6xl items-end gap-14 px-4 pb-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:pb-24">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-zinc-400">Fence quote software</p>
              <h1 className="mt-5 font-serif text-[2.7rem] leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-[4.4rem]">
                Instant estimates.
                <span className="block text-zinc-400">Leads that already want the job.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
                Homeowners draw the fence on a satellite map, pick styles and heights, and see a real price from your
                catalog. You get the name, the phone, and the footage.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href={DEMO_URL} className={lightBtn}>
                  Try the demo
                </a>
                <a href={SCHEDULE_CALL_URL} target="_blank" rel="noopener noreferrer" className={ghostBtn}>
                  Book a call
                </a>
              </div>
              <p className="mt-4 text-xs tracking-wide text-zinc-500">No signup. The demo is the product.</p>
            </div>
            <div className="relative">
              <div className="overflow-hidden rounded-[1.6rem] border border-white/10 bg-zinc-950 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.8)]">
                <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
                  <span className="h-2 w-2 rounded-full bg-white/20" />
                  <span className="h-2 w-2 rounded-full bg-white/20" />
                  <span className="h-2 w-2 rounded-full bg-white/20" />
                  <span className="ml-2 font-mono text-[11px] text-zinc-500">quotemyfence.ca</span>
                </div>
                <img src="/images/screenshots/app-10.png" alt="Quote review in QuoteMyFence" className="block w-full" />
              </div>
            </div>
          </div>
        </section>

        <section id="stats" className="scroll-mt-28 border-y border-white/10">
          <div className="mx-auto grid max-w-6xl sm:grid-cols-3">
            {[
              ['03', 'Fast setup', 'Add the link, load your styles and prices, go live. No IT project.'],
              ['24/7', 'Quotes while you sleep', 'Homeowners price the job nights and weekends. The pipeline keeps filling.'],
              ['$199.99', 'CAD / month', 'Promo pricing. No long contract. Cancel when you want.'],
            ].map(([kicker, title, body]) => (
              <div key={title} className="border-white/10 px-6 py-10 sm:border-l sm:first:border-l-0">
                <p className="font-serif text-4xl text-white sm:text-5xl">{kicker}</p>
                <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.22em] text-zinc-500">{title}</p>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-zinc-400">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="spotlight" className="scroll-mt-28">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-28">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-zinc-500">The website, working</p>
              <h2 className="mt-4 font-serif text-4xl leading-tight tracking-tight text-white sm:text-5xl">
                Your site becomes a desk that never closes.
              </h2>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-zinc-400 sm:text-lg">
                Satellite drawing, your styles, your gates, your prices. They leave with a range. You open a lead that
                already shows the job.
              </p>
              <a href={DEMO_URL} className={`${lightBtn} mt-8`}>
                See the live demo
              </a>
            </div>
            <FloatingScreenshot
              src="/images/screenshots/app-02.png"
              alt="Customer contact step in the quote flow"
              delay={0}
              className="w-full max-w-sm justify-self-center lg:justify-self-end"
            />
          </div>
        </section>

        <section id="pitch" className="scroll-mt-28 bg-[#f6f5f2] text-zinc-950">
          <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 sm:py-24">
            <h2 className="font-serif text-4xl tracking-tight sm:text-5xl">Stop chasing empty forms.</h2>
            <p className="mt-5 text-lg leading-relaxed text-zinc-600">
              Homeowners show the job on the map and see a price range first. Estimators spend time on serious fence
              jobs.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a href={DEMO_URL} className={inkBtn}>
                Try the demo
              </a>
              <a href={SCHEDULE_CALL_URL} target="_blank" rel="noopener noreferrer" className={lineBtn}>
                Talk to sales
              </a>
            </div>
          </div>
        </section>

        <section id="setup" className="scroll-mt-28 bg-[#f6f5f2] text-zinc-950">
          <div className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-zinc-500">How it works</p>
            <h2 className="mt-3 max-w-xl font-serif text-4xl tracking-tight sm:text-5xl">Live in three steps.</h2>
            <ol className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-200 sm:grid-cols-3">
              {[
                ['01', 'Add your branded link', 'Website, ads, truck, email. One link opens your quote tool.'],
                ['02', 'Load the catalog', 'Vinyl, wood, chain link, gates, heights, and the prices you already bid.'],
                ['03', 'Go live', 'Drawings, contact info, and footage land in the dashboard.'],
              ].map(([n, title, body]) => (
                <li key={n} className="bg-[#f6f5f2] p-8">
                  <p className="font-serif text-3xl text-zinc-400">{n}</p>
                  <h3 className="mt-6 text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="homeowner" className="scroll-mt-28 border-t border-zinc-200 bg-white text-zinc-950">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-zinc-500">For the homeowner</p>
              <h2 className="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">Find the yard. Draw the line. See the price.</h2>
            </div>
            <ol className="mt-12 grid gap-8 sm:grid-cols-3">
              {[
                ['Address', 'They type the property and land on a satellite view of the lot.'],
                ['Draw', 'They trace the fence, the gates, the whole job.'],
                ['Price', 'They see a range from your pricing before they ever call.'],
              ].map(([title, body], i) => (
                <li key={title} className="border-t border-zinc-200 pt-6">
                  <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-zinc-400">0{i + 1}</p>
                  <h3 className="mt-3 text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="demo" className="scroll-mt-28 bg-[#07080c] py-20 sm:py-28">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex items-end justify-between gap-6">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-zinc-500">Demo video</p>
                <h2 className="mt-3 font-serif text-4xl tracking-tight text-white sm:text-5xl">Watch the quote happen.</h2>
              </div>
            </div>
            <div className="overflow-hidden rounded-[1.6rem] border border-white/10 bg-black">
              <AutoplayOnViewVideo src="/videos/QuoteProcess.mp4" className="w-full" />
            </div>
          </div>
        </section>

        <section id="value-prop" className="scroll-mt-28 border-t border-white/10 bg-[#07080c]">
          <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6">
            <h2 className="font-serif text-4xl tracking-tight text-white sm:text-5xl">
              The call starts after they have already seen the job.
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-zinc-400">
              A drawn fence and a price range means less back-and-forth, more site visits, more sold jobs.
            </p>
            <a href={DEMO_URL} className={`${lightBtn} mt-8`}>
              Open the demo
            </a>
          </div>
        </section>

        <section id="dashboard" className="scroll-mt-28 bg-[#f6f5f2] text-zinc-950">
          <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-zinc-500">Dashboard</p>
            <h2 className="mt-3 max-w-2xl font-serif text-4xl tracking-tight sm:text-5xl">The actual product. Not a mockup.</h2>
            <p className="mt-4 max-w-xl text-zinc-600">Leads, quotes, and the catalog live in one place. These are screens from the app.</p>
            <div className="mt-12 grid gap-4 sm:grid-cols-2">
              {[
                ['/images/screenshots/app-01.png', 'Leads dashboard'],
                ['/images/screenshots/app-06.png', 'Quote calculator'],
                ['/images/screenshots/app-15.png', 'Fence segments'],
                ['/images/screenshots/app-03.png', 'Products and catalog'],
              ].map(([src, alt]) => (
                <div key={src} className="overflow-hidden rounded-3xl border border-zinc-200 bg-white">
                  <FadeInScreenshot src={src} alt={alt} />
                </div>
              ))}
            </div>
            <div className="mt-14 border-t border-zinc-200 pt-10">
              <h3 className="text-sm font-medium uppercase tracking-[0.2em] text-zinc-500">More of the product</h3>
              <RotatingScreenshots count={6} className="mt-6 justify-center" />
            </div>
          </div>
        </section>

        <section id="features" className="scroll-mt-28 border-t border-zinc-200 bg-white text-zinc-950">
          <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-zinc-500">Why fence companies use it</p>
            <h2 className="mt-3 max-w-2xl font-serif text-4xl tracking-tight sm:text-5xl">Built for fence sales.</h2>
            <div className="mt-12 divide-y divide-zinc-200 border-y border-zinc-200">
              {[
                ['Satellite drawing', 'They draw on the map. You get real footage and a layout.'],
                ['Your brand, your prices', 'Logo, colors, and catalog. Customers see your company.'],
                ['Hotter leads', 'Name, phone, email, and the drawing, so the follow-up is short.'],
              ].map(([title, body]) => (
                <div key={title} className="grid gap-2 py-6 sm:grid-cols-[16rem_1fr] sm:items-baseline sm:gap-10">
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="text-zinc-600">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="get-started" className="scroll-mt-28 bg-[#07080c] text-white">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
            <h2 className="font-serif text-4xl tracking-tight sm:text-5xl">From signup to a live quote page.</h2>
            <ol className="mt-12 grid gap-10 md:grid-cols-3">
              {[
                ['01', 'Get set up', 'Load styles, gates, heights, and pricing so the first quotes look right.'],
                ['02', 'Put the link up', 'Homepage, ads, or email. One door for every homeowner.'],
                ['03', 'Start winning jobs', 'Leads arrive with drawings and measurements.'],
              ].map(([n, title, body]) => (
                <li key={n}>
                  <p className="font-serif text-3xl text-zinc-500">{n}</p>
                  <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">{body}</p>
                </li>
              ))}
            </ol>
            <div className="mt-12 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup" className={lightBtn}>
                Create an account
              </Link>
              <a href={DEMO_URL} className={ghostBtn}>
                Try the demo first
              </a>
            </div>
          </div>
        </section>

        <section id="testimonials" className="scroll-mt-28 bg-[#f6f5f2] text-zinc-950">
          <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-zinc-500">Testimonials</p>
            <h2 className="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">What crews say.</h2>
            <TestimonialsCarousel items={testimonials} />
          </div>
        </section>

        <section id="pricing" className="scroll-mt-28 bg-[#07080c]">
          <div className="mx-auto grid w-full max-w-6xl items-end gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_auto] lg:px-8">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-zinc-500">Pricing</p>
              <h2 className="mt-3 font-serif text-5xl tracking-tight text-white sm:text-6xl">$199.99</h2>
              <p className="mt-2 text-sm uppercase tracking-[0.22em] text-zinc-500">CAD / month</p>
              <p className="mt-5 max-w-md text-zinc-400">
                The quote tool and the dashboard. Promo pricing. Cancel anytime.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Link href="/signup" className={lightBtn}>
                Start now
              </Link>
              <Link href="/login" className={ghostBtn}>
                Member login
              </Link>
            </div>
          </div>
        </section>

        <section id="faq" className="scroll-mt-28 bg-[#f6f5f2] text-zinc-950">
          <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-zinc-500">FAQ</p>
            <h2 className="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">Questions, answered.</h2>
            <div className="mt-10">
              <FAQAccordion items={faqs} />
            </div>
          </div>
        </section>

        <section id="contact" className="scroll-mt-28 border-t border-white/10 bg-[#07080c]">
          <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-zinc-500">Contact</p>
            <h2 className="mt-3 max-w-xl font-serif text-4xl tracking-tight text-white sm:text-5xl">
              Want a walkthrough before you put it on the site?
            </h2>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href={SCHEDULE_CALL_URL} target="_blank" rel="noopener noreferrer" className={lightBtn}>
                Book a call
              </a>
              <a href={`mailto:${CONTACT_EMAIL}`} className={ghostBtn}>
                Email us
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/10 bg-[#07080c] py-8 text-sm text-zinc-500">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© <span suppressHydrationWarning>{new Date().getFullYear()}</span> QuoteMyFence</p>
          <div className="flex items-center gap-5">
            <Link href="/blog" className="transition hover:text-white">
              Blog
            </Link>
            <Link href="/partners" className="transition hover:text-white">
              Partners
            </Link>
            <a href="/#faq" className="transition hover:text-white">
              FAQ
            </a>
          </div>
        </div>
      </footer>
      <DesktopCTARail />
      <StickyMobileCTA />
    </div>
  );
}
