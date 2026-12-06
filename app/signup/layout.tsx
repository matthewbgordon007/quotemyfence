import type { Metadata } from 'next';
import { canonical, SEO_DEFAULTS } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Create your fence quote link',
  description:
    'Create your QuoteMyFence contractor account and publish a branded fence quote link. Supplier material lists are free. A trial unlocks quotes and leads. $199.99 CAD per month.',
  keywords: ['fence contractor signup', 'fence estimate software trial', ...SEO_DEFAULTS.keywords.slice(0, 4)],
  openGraph: {
    ...SEO_DEFAULTS.openGraph,
    url: canonical('/signup'),
    title: 'Start Free Trial | Fence Estimate Software | QuoteMyFence',
    description: 'Create your contractor account. Set products, pricing, and your quote link. Capture leads 24/7.',
  },
  twitter: {
    ...SEO_DEFAULTS.twitter,
    title: 'Start Free Trial | Fence Estimate Software | QuoteMyFence',
    description: 'Create your contractor account, set pricing, and capture fence leads 24/7. No credit card required.',
  },
  alternates: { canonical: canonical('/signup') },
};

export default function SignupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
