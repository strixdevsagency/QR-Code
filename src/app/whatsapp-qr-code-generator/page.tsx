import type { Metadata } from 'next';
import { HomeStudio } from '../../components/HomeStudio';
import { PAGE_FAQS } from '../../constants/faqs';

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
      pageContent={{
        useCases: {
          title: 'WhatsApp Codes That Start Conversations',
          subtitle:
            'Storefront windows, product packaging, and support desks — one scan opens a chat with your message already typed.',
          keys: ['dining', 'vcard', 'packaging', 'wifi', 'bulk', 'crypto'],
        },
        faqs: PAGE_FAQS.whatsapp,
        faqSubtitle:
          'WhatsApp QR specifics — wa.me links, pre-filled messages, and what scanning reveals about your number.',
      }}
    />
  );
}
