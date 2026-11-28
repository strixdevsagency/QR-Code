import type { Metadata } from 'next';
import { HomeStudio } from '../../components/HomeStudio';

export const metadata: Metadata = {
  title: 'Free WhatsApp QR Code Generator — Direct Chat Link | Strix QR',
  description:
    'Create a permanent WhatsApp QR code with a pre-filled message. Ideal for storefronts, customer support, and flyers. Instant SVG, PNG, and 300+ DPI PDF export.',
  alternates: { canonical: 'https://qr.strixdevs.com/whatsapp-qr-code-generator' },
};

export default function WhatsAppQRPage() {
  return (
    <HomeStudio
      initialPayloadType="whatsapp"
      customHero={{
        badge: 'WhatsApp Direct Chat QR • Zero Sign-Up',
        title: 'Free WhatsApp QR Code Generator',
        subtitle:
          'Turn any phone number and pre-filled message into a permanent WhatsApp QR code with custom brand colors and print-ready vector exports.',
      }}
    />
  );
}
