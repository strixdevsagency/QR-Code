import type { Metadata } from 'next';
import './globals.css';
import { AppProviders } from '../components/providers/AppProviders';
import { FAQS } from '../constants/faqs';

export const metadata: Metadata = {
  title: 'Free QR Code Generator — Permanent, Vector SVG & PDF | Strix QR',
  description: 'Free QR code generator with zero expiration traps. Create custom, print-ready permanent vector SVG and 300+ DPI PDF QR codes for URLs, Wi-Fi, vCard, WhatsApp, and crypto with no sign-up required.',
  authors: [{ name: 'StrixDevs', url: 'https://strixdevs.com' }],
  metadataBase: new URL('https://qr.strixdevs.com'),
  alternates: {
    canonical: 'https://qr.strixdevs.com',
  },
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
  openGraph: {
    type: 'website',
    url: 'https://qr.strixdevs.com',
    title: 'Free QR Code Generator — Permanent, Vector SVG & PDF | Strix QR',
    description: 'Free QR code generator with zero expiration traps. Create custom, print-ready permanent vector SVG and 300+ DPI PDF QR codes with no sign-up required.',
    siteName: 'Strix QR',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free QR Code Generator — Permanent, Vector SVG & PDF | Strix QR',
    description: 'Free QR code generator with zero expiration traps. Permanent vector SVG & 300+ DPI PDF exports with no sign-up required.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: 'StrixDevs',
        url: 'https://strixdevs.com',
        logo: 'https://qr.strixdevs.com/favicon.svg',
        sameAs: ['https://strixdevs.com', 'https://github.com/strix-devs'],
      },
      {
        '@type': 'WebSite',
        name: 'Strix QR',
        url: 'https://qr.strixdevs.com',
        description: 'Free QR code generator for permanent vector SVG and 300+ DPI PDF codes with zero expiration traps.',
      },
      {
        '@type': 'SoftwareApplication',
        name: 'Strix QR',
        url: 'https://qr.strixdevs.com',
        operatingSystem: 'All',
        applicationCategory: 'WebApplication',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@type': 'Organization', name: 'StrixDevs', url: 'https://strixdevs.com' },
        description: 'A completely free, non-expiring QR code generator and camera scanner utility built by StrixDevs.',
        featureList: [
          'Direct static permanent QR code generation',
          'Instant vector SVG and 300+ DPI PDF downloads',
          'Wi-Fi, vCard, WhatsApp, URL, Text, and Crypto matrix encoding',
          'Zero tracking and 100% in-browser generation',
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };

    const adsensePubId = process.env.NEXT_PUBLIC_ADSENSE_PUB_ID || 'ca-pub-9387112526186086';

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {/* Google AdSense Ownership Verification Meta Tag (script loaded conditionally by AdSenseAutoManager) */}
        <meta name="google-adsense-account" content={adsensePubId} />
      </head>
      <body className="bg-[#09090b] text-zinc-100 font-sans antialiased min-h-screen selection:bg-zinc-800 selection:text-white">
        <AppProviders>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
