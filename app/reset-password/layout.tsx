import type { Metadata } from 'next';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: 'Choose a new password',
};

export default function ResetPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
