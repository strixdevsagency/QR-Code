import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Social Assets | Strix QR',
  robots: {
    index: false,
    follow: false,
  },
};

export default function SocialAssetsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
