import type { Metadata } from 'next';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: 'Your quote',
};

export default function QuoteTokenLayout({ children }: { children: React.ReactNode }) {
  return children;
}
