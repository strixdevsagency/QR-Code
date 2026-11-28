import type { Metadata } from 'next';
import { HomeStudio } from '../../components/HomeStudio';
import { PAGE_FAQS } from '../../constants/faqs';

export const metadata: Metadata = {
  title: 'Free vCard QR Code Generator — Digital Business Card SVG | Strix QR',
  description:
    'Generate permanent vCard 3.0 contact QR codes for business cards. Save name, phone, email, company, and address directly to iOS and Android contacts with zero expiration.',
  alternates: { canonical: 'https://qr.strixdevs.com/vcard-qr-code-generator' },
};

export default function VCardQRPage() {
  return (
    <HomeStudio
      initialPayloadType="vcard"
      customHero={{
        badge: 'vCard 3.0 Business Card QR • Never Expires',
        title: 'Free vCard QR Code Generator',
        subtitle:
          'Create print-ready contact QR codes for business cards and badges. Scanners save your phone, email, and company directly with zero middleman redirects.',
      }}
      pageContent={{
        useCases: {
          title: 'vCards That Replace Paper Cards',
          subtitle:
            'Trade shows, executive intros, and networking events — one scan drops your full contact profile into any modern phone.',
          keys: ['vcard', 'dining', 'packaging', 'bulk', 'wifi', 'crypto'],
        },
        faqs: PAGE_FAQS.vcard,
        faqSubtitle:
          'vCard QR specifics — supported contact fields, re-printing when details change, and device compatibility.',
      }}
    />
  );
}
