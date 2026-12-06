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
import { FenceBackdrop } from '@/components/FenceBackdrop';
import { SITE_URL, canonical, SEO_DEFAULTS } from '@/lib/seo';
import { getSeoGuide } from '@/lib/seo-guides';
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
  title: { absolute: 'Fence Estimate Software for Contractors | QuoteMyFence' },
  description:
    'Fence estimate software for contractors in Canada. Homeowners draw the fence on a satellite map and see your price. You get the name, phone, footage, and drawing, then send the quote from the same account.',
  keywords: [...SEO_DEFAULTS.keywords, ...HOME_SECTION_KEYWORDS],
  openGraph: {
    ...SEO_DEFAULTS.openGraph,
    url: canonical('/'),
    title: 'QuoteMyFence | Fence Estimate Software for Contractors',
    description: SEO_DEFAULTS.description,
  },
  twitter: {
    ...SEO_DEFAULTS.twitter,
    title: 'Fence Estimate Software for Contractors | QuoteMyFence',
    description:
      'Homeowners draw the fence on a satellite map and see your price. You get the lead with footage and a layout.',
  },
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
      'Most contractors publish a branded quote page the same day. Add your styles, heights, and prices, then put the link on your website, Google profile, truck, and ads.',
  },
  {
    question: 'What does a contractor receive from each lead?',
    answer:
      'Name, phone, email, property address, fence footage, gate count, the style they picked, the price range they saw, and the drawing from the satellite map.',
  },
  {
    question: 'Does QuoteMyFence work with Canadian addresses?',
    answer:
      'Yes. Homeowners search a Canadian address, land on a satellite view of the lot, and draw the fence in feet. Pricing is in CAD.',
  },
  {
    question: 'How is this different from a contact form?',
    answer:
      'A contact form collects a name. QuoteMyFence collects a measured job. The homeowner has already seen a price from your catalog before anyone calls them back.',
  },
  {
    question: 'Can a fence supplier use QuoteMyFence?',
    answer:
      'Yes. Suppliers give contractors a link. The contractor sends the product, the footage, the gates, and a phone number. The supplier prices materials on their own sheet.',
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
  areaServed: { '@type': 'Country', name: 'Canada' },
};

const softwareJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'QuoteMyFence',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  url: SITE_URL,
  description: SEO_DEFAULTS.description,
  offers: {
    '@type': 'Offer',
    price: '199.99',
    priceCurrency: 'CAD',
    url: canonical('/signup'),
  },
  provider: { '@id': `${SITE_URL}/#organization` },
  review: testimonials.map((item) => ({
    '@type': 'Review',
    author: { '@type': 'Organization', name: item.name },
    reviewBody: item.quote,
  })),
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
  'inline-flex min-h-12 items-center justify-center rounded-full bg-slate-950 px-6 text-base font-semibold text-white shadow-[0_12px_30px_-14px_rgba(15,18,24,0.55)] transition hover:bg-slate-800 lg:min-h-14 lg:px-8 lg:text-lg';
const ghostBtn =
  'inline-flex min-h-12 items-center justify-center rounded-full bg-white/80 px-6 text-base font-semibold text-slate-800 shadow-[0_10px_30px_-18px_rgba(15,23,42,0.45)] backdrop-blur transition hover:bg-white lg:min-h-14 lg:px-8 lg:text-lg';
const inkBtn = lightBtn;
const lineBtn = ghostBtn;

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
    <div className="relative min-h-screen overflow-hidden bg-[#e4e7ee] text-slate-900">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -left-24 top-[-8rem] h-[36rem] w-[36rem] rounded-full bg-[#b7c3d4]/80 blur-3xl" />
        <div className="absolute right-[-10rem] top-10 h-[30rem] w-[30rem] rounded-full bg-[#c5cedb]/90 blur-3xl" />
        <div className="absolute left-1/3 top-[46rem] h-[28rem] w-[28rem] rounded-full bg-white/70 blur-3xl" />
        <div className="absolute bottom-0 right-[-4rem] h-[32rem] w-[32rem] rounded-full bg-[#aebaca]/70 blur-3xl" />
      </div>
      <FenceBackdrop />
      <JsonLd data={organizationJsonLd} />
      <JsonLd data={websiteJsonLd} />
      <JsonLd data={faqJsonLd} />
      <JsonLd data={softwareJsonLd} />
      <SiteNav />

      <main id="main-content" className="relative z-10 w-full pb-24 pt-28 sm:pt-32">
        <section id="hero" className="scroll-mt-28">
          <div className="mx-auto grid w-full max-w-[1600px] items-end gap-14 px-4 pb-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:pb-24">
            <div>
              <p className="inline-flex rounded-full bg-white/80 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] lg:text-sm text-slate-500 shadow-sm backdrop-blur">For fence contractors in Canada</p>
              <h1 className="mt-5 font-serif font-extrabold tracking-[-0.045em] text-5xl leading-[0.95] text-slate-950 sm:text-6xl lg:text-7xl xl:text-[5.5rem]">
                Fence estimate software.
                <span className="block text-[#2c3e56]">The lead shows up with the fence already drawn.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 lg:text-xl">
                A homeowner finds the lot, traces the fence, and sees a range from your prices. You get the name, the phone, the footage, and the drawing. The office still sends the real quote from the same account.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href={DEMO_URL} className={lightBtn}>
                  Try the demo
                </a>
                <a href={SCHEDULE_CALL_URL} target="_blank" rel="noopener noreferrer" className={ghostBtn}>
                  Book a call
                </a>
              </div>
              <p className="mt-4 text-xs tracking-wide text-slate-500">No signup. The demo is the product.</p>
            </div>
            <div className="relative">
              <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-[#8fa0b8]/50 blur-2xl" aria-hidden />
              <div className="overflow-hidden rounded-[2rem] bg-white/85 p-3 shadow-[0_30px_70px_-36px_rgba(20,22,28,0.35)] backdrop-blur">
                <img src="/images/screenshots/app-02.png" alt="A lead with the address, the footage, and the price range" className="block w-full rounded-[1.4rem]" />
              </div>
            </div>
          </div>
        </section>

        <section id="stats" className="scroll-mt-28">
          <div className="mx-auto grid max-w-[1600px] gap-4 px-4 sm:grid-cols-3 sm:px-6 lg:px-8">
            {[
              ['03', 'Fast setup', 'Add the link, load your styles and prices, go live. No IT project.'],
              ['24/7', 'Quotes while you sleep', 'Homeowners price the job nights and weekends. The pipeline keeps filling.'],
              ['$199.99', 'CAD / month', 'Promo pricing. No long contract. Cancel when you want.'],
            ].map(([kicker, title, body]) => (
              <div key={title} className="rounded-[1.8rem] bg-white/80 px-7 py-9 shadow-[0_18px_40px_-28px_rgba(20,22,28,0.28)] backdrop-blur lg:px-9 lg:py-11">
                <p className="font-serif font-extrabold tracking-[-0.045em] text-5xl text-slate-950 lg:text-6xl">{kicker}</p>
                <p className="mt-4 text-xs font-medium uppercase tracking-[0.22em] text-slate-500">{title}</p>
                <p className="mt-3 max-w-sm text-base leading-relaxed text-slate-600 lg:text-lg">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="spotlight" className="scroll-mt-28">
          <div className="mx-auto grid max-w-[1600px] items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-28">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] lg:text-sm text-slate-500">The website, working</p>
              <h2 className="mt-4 font-serif font-extrabold tracking-[-0.045em] text-4xl leading-tight text-slate-950 sm:text-5xl lg:text-6xl">
                Your site becomes a desk that never closes.
              </h2>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600 lg:text-xl">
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
              className="w-full max-w-xl justify-self-center lg:justify-self-end"
            />
          </div>
        </section>

        <section id="pitch" className="scroll-mt-28">
          <div className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 sm:py-28">
            <h2 className="font-serif font-extrabold tracking-[-0.045em] text-4xl text-slate-950 sm:text-5xl lg:text-6xl">Stop chasing empty forms.</h2>
            <p className="mt-5 text-lg leading-relaxed text-slate-600 lg:text-xl">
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

        <section id="setup" className="scroll-mt-28">
          <div className="mx-auto max-w-[1600px] px-4 pb-8 sm:px-6 lg:px-8">
            <p className="text-xs font-medium uppercase tracking-[0.18em] lg:text-sm text-slate-500">How it works</p>
            <h2 className="mt-3 max-w-3xl font-serif font-extrabold tracking-[-0.045em] text-4xl text-slate-950 sm:text-5xl lg:text-6xl">Live in three steps.</h2>
            <ol className="mt-10 grid gap-4 sm:grid-cols-3">
              {[
                ['01', 'Add your branded link', 'Website, ads, truck, email. One link opens your quote tool.'],
                ['02', 'Load the catalog', 'Vinyl, wood, chain link, gates, heights, and the prices you already bid.'],
                ['03', 'Go live', 'Drawings, contact info, and footage land in the dashboard.'],
              ].map(([n, title, body]) => (
                <li key={n} className="rounded-[1.8rem] bg-white/85 p-8 shadow-[0_18px_40px_-28px_rgba(20,22,28,0.2)] lg:p-10">
                  <p className="font-serif font-extrabold tracking-[-0.045em] text-4xl text-[#5c6d84] lg:text-5xl">{n}</p>
                  <h3 className="mt-6 text-xl font-semibold text-slate-950 lg:text-2xl">{title}</h3>
                  <p className="mt-3 text-base leading-relaxed text-slate-600 lg:text-lg">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="homeowner" className="scroll-mt-28">
          <div className="mx-auto max-w-[1600px] px-4 py-16 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-[0.18em] lg:text-sm text-slate-500">For the homeowner</p>
              <h2 className="mt-3 font-serif font-extrabold tracking-[-0.045em] text-4xl text-slate-950 sm:text-5xl lg:text-6xl">Find the yard. Draw the line. See the price.</h2>
            </div>
            <ol className="mt-10 grid gap-4 sm:grid-cols-3">
              {[
                ['Address', 'They type the property and land on a satellite view of the lot.'],
                ['Draw', 'They trace the fence, the gates, the whole job.'],
                ['Price', 'They see a range from your pricing before they ever call.'],
              ].map(([title, body], i) => (
                <li key={title} className="rounded-[1.8rem] bg-white/80 p-8 shadow-[0_18px_40px_-28px_rgba(20,22,28,0.2)] backdrop-blur lg:p-10">
                  <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#5c6d84]">0{i + 1}</p>
                  <h3 className="mt-4 text-xl font-semibold lg:text-2xl">{title}</h3>
                  <p className="mt-3 text-base leading-relaxed text-slate-600 lg:text-lg">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="demo" className="scroll-mt-28 py-10 sm:py-16">
          <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8">
            <div className="overflow-hidden rounded-[2.2rem] bg-[#1c1f26] p-6 shadow-[0_30px_70px_-36px_rgba(15,18,24,0.55)] sm:p-10">
              <p className="text-xs font-medium uppercase tracking-[0.18em] lg:text-sm text-slate-400">Demo video</p>
              <h2 className="mt-3 font-serif font-extrabold tracking-[-0.045em] text-4xl text-white sm:text-5xl lg:text-6xl">Watch the quote happen.</h2>
              <div className="mt-8 overflow-hidden rounded-[1.6rem] bg-white/15 p-2 shadow-inner">
                <AutoplayOnViewVideo src="/videos/QuoteProcess.mp4" className="w-full rounded-[1.2rem]" />
              </div>
            </div>
          </div>
        </section>

        <section id="value-prop" className="scroll-mt-28">
          <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6">
            <h2 className="font-serif font-extrabold tracking-[-0.045em] text-4xl text-slate-950 sm:text-5xl lg:text-6xl">
              The call starts after they have already seen the job.
            </h2>
            <p className="mx-auto mt-5 max-w-3xl text-lg leading-relaxed text-slate-600 lg:text-xl">
              A drawn fence and a price range means less back-and-forth, more site visits, more sold jobs.
            </p>
            <a href={DEMO_URL} className={`${lightBtn} mt-8`}>
              Open the demo
            </a>
          </div>
        </section>

        <section id="dashboard" className="scroll-mt-28">
          <div className="mx-auto w-full max-w-[1600px] px-4 py-12 sm:px-6 lg:px-8">
            <p className="text-xs font-medium uppercase tracking-[0.18em] lg:text-sm text-slate-500">Dashboard</p>
            <h2 className="mt-3 max-w-3xl font-serif font-extrabold tracking-[-0.045em] text-4xl text-slate-950 sm:text-5xl lg:text-6xl">The actual product. Not a mockup.</h2>
            <p className="mt-4 max-w-2xl text-lg text-slate-600">Leads, quotes, and the catalog live in one place. These are screens from the app.</p>
            <div className="mt-12 grid gap-5 sm:grid-cols-2">
              {[
                ['/images/screenshots/app-01.png', 'Leads dashboard'],
                ['/images/screenshots/app-06.png', 'Quote calculator'],
                ['/images/screenshots/app-15.png', 'Fence segments'],
                ['/images/screenshots/app-03.png', 'Products and catalog'],
              ].map(([src, alt]) => (
                <div key={src} className="overflow-hidden rounded-[1.8rem] bg-white/85 p-3 shadow-[0_20px_50px_-30px_rgba(20,22,28,0.28)]">
                  <FadeInScreenshot src={src} alt={alt} />
                </div>
              ))}
            </div>
            <div className="mt-14 pt-4">
              <h3 className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">More of the product</h3>
              <RotatingScreenshots count={6} className="mt-6 justify-center" />
            </div>
          </div>
        </section>

        <section id="features" className="scroll-mt-28">
          <div className="mx-auto w-full max-w-[1600px] px-4 py-12 sm:px-6 lg:px-8">
            <p className="text-xs font-medium uppercase tracking-[0.18em] lg:text-sm text-slate-500">The software</p>
            <h2 className="mt-3 max-w-4xl font-serif font-extrabold tracking-[-0.045em] text-4xl text-slate-950 sm:text-5xl lg:text-6xl">Simple for the homeowner. The whole job for the office.</h2>
            <p className="mt-4 max-w-2xl text-lg text-slate-600">
              The public page is a short path: name, address, drawing, price. The dashboard keeps the catalog, the letter, the leads, and the follow-up.
            </p>
            <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {[
                ['They draw it', 'A satellite photo of their lot. They trace the run and the gates. You get the feet.', '/guides/measure-a-fence-on-a-satellite-map'],
                ['They see your price', 'Styles, heights, and the range you entered. Not a national price book.', '/guides/instant-fence-quote'],
                ['You get a real lead', 'Name, phone, email, address, footage, and the drawing, in one place.', '/guides/fence-lead-follow-up'],
                ['You send your letter', 'The quote you already use, with this job’s name and price filled in.', '/guides/how-to-quote-a-fence-job'],
                ['You text them the same day', 'The follow-up already knows the street and the length.', '/blog/how-to-follow-up-fence-leads'],
                ['A supplier can price it', 'Contractors send the product, the footage, and a phone number. Materials stay on the supplier’s sheet.', '/supplier'],
              ].map(([title, body, href]) => (
                <Link key={title} href={href} className="rounded-[1.8rem] bg-white/85 p-8 shadow-[0_18px_40px_-28px_rgba(20,22,28,0.2)] transition hover:bg-white lg:p-10">
                  <h3 className="text-xl font-semibold text-slate-950 lg:text-2xl">{title}</h3>
                  <p className="mt-3 text-base leading-relaxed text-slate-600 lg:text-lg">{body}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section id="get-started" className="scroll-mt-28">
          <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8">
            <div className="rounded-[2.2rem] bg-[#1c1f26] p-8 text-white shadow-[0_30px_70px_-36px_rgba(15,18,24,0.5)] sm:p-12">
            <h2 className="font-serif font-extrabold tracking-[-0.045em] text-4xl sm:text-5xl lg:text-6xl">From signup to a live quote page.</h2>
            <ol className="mt-10 grid gap-4 md:grid-cols-3">
              {[
                ['01', 'Get set up', 'Load styles, gates, heights, and pricing so the first quotes look right.'],
                ['02', 'Put the link up', 'Homepage, ads, or email. One door for every homeowner.'],
                ['03', 'Start winning jobs', 'Leads arrive with drawings and measurements.'],
              ].map(([n, title, body]) => (
                <li key={n} className="rounded-[1.5rem] bg-white/10 p-7 backdrop-blur lg:p-9">
                  <p className="font-serif font-extrabold tracking-[-0.045em] text-4xl text-[#9aabbf] lg:text-5xl">{n}</p>
                  <h3 className="mt-4 text-xl font-semibold lg:text-2xl">{title}</h3>
                  <p className="mt-3 text-base leading-relaxed text-slate-300 lg:text-lg">{body}</p>
                </li>
              ))}
            </ol>
            <div className="mt-12 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup" className="inline-flex min-h-14 items-center justify-center rounded-full bg-white px-8 text-lg font-semibold text-slate-950 shadow-lg transition hover:bg-slate-100">
                Create an account
              </Link>
              <a href={DEMO_URL} className="inline-flex min-h-14 items-center justify-center rounded-full bg-white/15 px-8 text-lg font-semibold text-white backdrop-blur transition hover:bg-white/25">
                Try the demo first
              </a>
            </div>
            </div>
          </div>
        </section>

        <section id="testimonials" className="scroll-mt-28">
          <div className="mx-auto w-full max-w-[1600px] px-4 py-16 sm:px-6 lg:px-8">
            <p className="text-xs font-medium uppercase tracking-[0.18em] lg:text-sm text-slate-500">Testimonials</p>
            <h2 className="mt-3 font-serif font-extrabold tracking-[-0.045em] text-4xl text-slate-950 sm:text-5xl lg:text-6xl">What crews say.</h2>
            <TestimonialsCarousel items={testimonials} />
          </div>
        </section>

        <section id="pricing" className="scroll-mt-28 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto grid w-full max-w-[1600px] items-end gap-10 rounded-[2.2rem] bg-white/85 px-6 py-12 shadow-[0_24px_50px_-36px_rgba(20,22,28,0.28)] backdrop-blur sm:px-10 lg:grid-cols-[1fr_auto] lg:px-12">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] lg:text-sm text-slate-500">Pricing</p>
              <h2 className="mt-3 font-serif font-extrabold tracking-[-0.045em] text-6xl text-slate-950 lg:text-7xl">$199.99</h2>
              <p className="mt-3 text-sm uppercase tracking-[0.22em] text-slate-500 lg:text-base">CAD / month</p>
              <p className="mt-5 max-w-lg text-lg text-slate-600">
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

        <section id="guides" className="scroll-mt-28">
          <div className="mx-auto w-full max-w-[1600px] px-4 py-16 sm:px-6 lg:px-8">
            <p className="text-xs font-medium uppercase tracking-[0.18em] lg:text-sm text-slate-500">Guides</p>
            <h2 className="mt-3 max-w-3xl font-serif font-extrabold tracking-[-0.045em] text-4xl text-slate-950 sm:text-5xl lg:text-6xl">
              The searches contractors and homeowners actually type.
            </h2>
            <p className="mt-4 max-w-2xl text-lg text-slate-600">
              How to quote a fence, what tax sits on the number, and what changes the job in the cities you drive to.
            </p>
            <ul className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {[
                'fence-estimating-software',
                'measure-a-fence-on-a-satellite-map',
                'instant-fence-quote',
                'fence-lead-follow-up',
                'how-to-quote-a-fence-job',
                'sales-tax-on-fence-quotes',
                'fence-cost-ontario',
                'fence-cost-alberta',
                'fence-estimating-software-toronto',
                'fence-estimating-software-calgary',
                'fence-estimating-software-vancouver',
                'fence-estimating-software-montreal',
              ].map((slug) => {
                const guide = getSeoGuide(slug);
                if (!guide) return null;
                return (
                  <li key={slug}>
                    <Link href={`/guides/${slug}`} className="block h-full rounded-2xl bg-white/75 p-5 transition hover:bg-white">
                      <span className="font-semibold text-slate-950">{guide.title}</span>
                      <span className="mt-2 block text-sm leading-relaxed text-slate-600">{guide.description}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Link href="/guides" className="mt-6 inline-flex font-semibold text-slate-800 underline-offset-4 hover:underline">
              All guides
            </Link>
          </div>
        </section>

        <section id="faq" className="scroll-mt-28">
          <div className="mx-auto w-full max-w-[1600px] px-4 py-16 sm:px-6 lg:px-8">
            <p className="text-xs font-medium uppercase tracking-[0.18em] lg:text-sm text-slate-500">FAQ</p>
            <h2 className="mt-3 font-serif font-extrabold tracking-[-0.045em] text-4xl text-slate-950 sm:text-5xl lg:text-6xl">Questions, answered.</h2>
            <div className="mt-10">
              <FAQAccordion items={faqs} />
            </div>
          </div>
        </section>

        <section id="contact" className="scroll-mt-28 px-4 pb-8 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1600px] rounded-[2.2rem] bg-[#1c1f26] px-6 py-14 shadow-[0_30px_70px_-36px_rgba(15,18,24,0.5)] sm:px-10">
            <p className="text-xs font-medium uppercase tracking-[0.18em] lg:text-sm text-slate-400">Contact</p>
            <h2 className="mt-3 max-w-3xl font-serif font-extrabold tracking-[-0.045em] text-4xl text-white sm:text-5xl lg:text-6xl">
              Want a walkthrough before you put it on the site?
            </h2>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href={SCHEDULE_CALL_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-14 items-center justify-center rounded-full bg-white px-8 text-lg font-semibold text-slate-950 shadow-lg transition hover:bg-slate-100">
                Book a call
              </a>
              <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex min-h-14 items-center justify-center rounded-full bg-white/20 px-8 text-lg font-semibold text-white backdrop-blur transition hover:bg-white/30">
                Email us
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 py-8 text-sm text-slate-500">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© <span suppressHydrationWarning>{new Date().getFullYear()}</span> QuoteMyFence</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/guides" className="transition hover:text-slate-900">
              Guides
            </Link>
            <Link href="/guides/fence-estimating-software" className="transition hover:text-slate-900">
              Fence estimating software
            </Link>
            <Link href="/blog" className="transition hover:text-slate-900">
              Blog
            </Link>
            <Link href="/blog/fence-cost-guide-canada-2025" className="transition hover:text-slate-900">
              Fence cost guide
            </Link>
            <Link href="/blog/how-to-follow-up-fence-leads" className="transition hover:text-slate-900">
              Follow up a fence lead
            </Link>
            <Link href="/supplier" className="transition hover:text-slate-900">
              Suppliers
            </Link>
            <Link href="/partners" className="transition hover:text-slate-900">
              Partners
            </Link>
            <a href="/#faq" className="transition hover:text-slate-900">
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
