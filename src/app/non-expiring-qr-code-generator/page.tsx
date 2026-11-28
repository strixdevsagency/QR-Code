import type { Metadata } from 'next';
import { HomeStudio } from '../../components/HomeStudio';
import { PAGE_FAQS } from '../../constants/faqs';

export const metadata: Metadata = {
  title: 'Non-Expiring QR Code Generator — No 14-Day Trial Trap | Strix QR',
  description:
    'Generate permanent QR codes that never expire or get held hostage behind subscription paywalls. Direct matrix encoding with Vector SVG and 300+ DPI PDF export.',
  alternates: { canonical: 'https://qr.strixdevs.com/non-expiring-qr-code-generator' },
};

export default function NonExpiringQRPage() {
  return (
    <HomeStudio
      initialPayloadType="url"
      customHero={{
        badge: 'Zero 14-Day Trial Traps • 100% Permanent',
        title: 'QR Code Generator That Never Expires',
        subtitle:
          'Unlike proxy-redirect services that deactivate your printed menus and flyers after 14 days, Strix QR encodes your destination directly into the QR matrix forever.',
      }}
      pageContent={{
        useCases: {
          title: 'Prints That Outlive Any Subscription',
          subtitle:
            'Packaging, menus, and signage built to scan for a decade — no renewal invoices, no deactivated batches, no reprint emergencies.',
          keys: ['packaging', 'dining', 'bulk', 'wifi', 'vcard', 'crypto'],
        },
        faqs: PAGE_FAQS['non-expiring'],
        faqSubtitle:
          'Permanence explained — what makes a code non-expiring, and exactly how dynamic codes differ.',
      }}
    />
  );
}
