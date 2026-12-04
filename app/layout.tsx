import type { Metadata, Viewport } from 'next';
import { Instrument_Sans, Instrument_Serif } from 'next/font/google';
import { SEO_DEFAULTS } from '@/lib/seo';
import './globals.css';

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-serif',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#eef3fb',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.quotemyfence.ca';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'QuoteMyFence | #1 Fence Estimate Software for Contractors | Instant Quotes & Lead Capture',
    template: '%s | QuoteMyFence',
  },
  description:
    'The #1 fence estimate software for contractors. Turn tire-kickers into ready-to-buy leads. Instant quotes, satellite mapping, 24/7 lead capture. Trusted across Canada. Try free.',
  keywords: SEO_DEFAULTS.keywords,
  openGraph: {
    type: 'website',
    locale: 'en_CA',
    url: siteUrl,
    siteName: 'QuoteMyFence',
    title: 'QuoteMyFence | #1 Fence Estimate Software for Contractors | Instant Quotes & Lead Capture',
    description:
      'The #1 fence estimate software. Turn tire-kickers into ready-to-buy leads. Instant quotes, satellite mapping, 24/7 lead capture. Trusted by fence contractors across Canada.',
    images: [
      {
        url: '/QuoteMyFence.png',
        width: 1200,
        height: 630,
        alt: 'QuoteMyFence fence estimate software',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@quotemyfence',
    title: 'QuoteMyFence | #1 Fence Estimate Software for Contractors',
    description:
      'Instant quotes, satellite mapping, 24/7 lead capture. Trusted by fence contractors across Canada. Try free.',
    images: ['/QuoteMyFence.png'],
  },
  alternates: {
    canonical: '/',
  },
  authors: [{ name: 'QuoteMyFence Team', url: siteUrl }],
  creator: 'QuoteMyFence',
  publisher: 'QuoteMyFence',
  robots: { index: true, follow: true },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'QuoteMyFence',
  },
  category: 'technology',
  applicationName: 'QuoteMyFence',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`h-full ${instrumentSans.variable} ${instrumentSerif.variable}`}>
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="preload" href="/videos/QuoteProcess.mp4" as="video" type="video/mp4" />
      </head>
      <body
        className={`${instrumentSans.className} min-h-screen antialiased selection:bg-zinc-900 selection:text-white`}
        style={{
          color: '#141416',
          backgroundColor: '#f6f5f2',
        }}
      >
        {children}
      </body>
    </html>
  );
}
