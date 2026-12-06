import type { Metadata } from 'next';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: 'Set your password',
};

export default function SetupPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
