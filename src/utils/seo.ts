import type { Metadata } from 'next';

export const SITE_URL = 'https://qr.strixdevs.com';

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
}

export function buildPageMetadata({ title, description, path }: PageMetadataOptions): Metadata {
  const url = `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      title,
      description,
      siteName: 'Strix QR',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}
