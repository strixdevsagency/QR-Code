import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Resolving Secure QR | Strix QR',
  robots: {
    index: false,
    follow: false,
  },
};

export default function ResolverLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
