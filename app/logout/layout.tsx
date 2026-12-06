import type { Metadata } from 'next';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: 'Log out',
};

export default function LogoutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
