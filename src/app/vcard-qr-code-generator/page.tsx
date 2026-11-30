import { HomeStudio } from '../../components/HomeStudio';
import { FaqSchema } from '../../components/seo/FaqSchema';
import { PAGE_FAQS } from '../../constants/faqs';
import { buildPageMetadata } from '../../utils/seo';

export const metadata = buildPageMetadata({
  title: 'Free vCard QR Code Generator — Digital Business Card SVG | Strix QR',
  description:
    'Generate permanent vCard 3.0 contact QR codes for business cards. Save name, phone, email, company, and address directly to iOS and Android contacts with zero expiration.',
  path: '/vcard-qr-code-generator',
});

export default function VCardQRPage() {
  return (
    <>
      <FaqSchema faqs={PAGE_FAQS.vcard} />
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
    </>
  );
}
