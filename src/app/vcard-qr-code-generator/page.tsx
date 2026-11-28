import type { Metadata } from 'next';
import { HomeStudio } from '../../components/HomeStudio';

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
    />
  );
}
