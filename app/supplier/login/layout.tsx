import type { Metadata } from 'next';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: 'Supplier login',
};

export default function SupplierLoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
