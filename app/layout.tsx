import type { Metadata, Viewport } from 'next';
import { Inter, Inter_Tight } from 'next/font/google';
import { SEO_DEFAULTS } from '@/lib/seo';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const interTight = Inter_Tight({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-serif',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#e4e7ee',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.quotemyfence.ca';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Fence Estimate Software for Contractors | QuoteMyFence',
    template: '%s | QuoteMyFence',
  },
  description:
    'Fence estimate software for contractors in Canada. Homeowners draw the fence on a satellite map and see your price. You get the name, phone, footage, and layout.',
  keywords: SEO_DEFAULTS.keywords,
  openGraph: {
    type: 'website',
    locale: 'en_CA',
    url: siteUrl,
    siteName: 'QuoteMyFence',
    title: 'Fence Estimate Software for Contractors | QuoteMyFence',
    description:
      'Homeowners draw the fence on a satellite map and see your price. You get the name, phone, footage, and layout.',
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
    title: 'Fence Estimate Software for Contractors | QuoteMyFence',
    description:
      'Homeowners draw the fence on a satellite map and see your price. You get the lead with footage and a layout.',
    images: ['/QuoteMyFence.png'],
  },
  alternates: {
    types: {
      'application/rss+xml': `${siteUrl.replace(/\/$/, '')}/rss.xml`,
    },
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
    <html lang="en" className={`h-full ${inter.variable} ${interTight.variable}`}>
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="preload" href="/videos/QuoteProcess.mp4" as="video" type="video/mp4" />
      </head>
      <body
        className={`${inter.className} min-h-screen antialiased selection:bg-zinc-900 selection:text-white`}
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
