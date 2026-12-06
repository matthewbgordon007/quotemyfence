import type { Metadata } from 'next';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: 'Create a supplier account',
};

export default function SupplierSignupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
