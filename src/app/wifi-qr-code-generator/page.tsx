import { HomeStudio } from '../../components/HomeStudio';
import { FaqSchema } from '../../components/seo/FaqSchema';
import { PAGE_FAQS } from '../../constants/faqs';
import { buildPageMetadata } from '../../utils/seo';

export const metadata = buildPageMetadata({
  title: 'Free Wi-Fi QR Code Generator — Instant WPA/WPA2 Connect | Strix QR',
  description:
    'Create a permanent, non-expiring Wi-Fi QR code for guests, cafes, and offices. Supports WPA, WEP, and hidden networks with Vector SVG and 300+ DPI PDF downloads.',
  path: '/wifi-qr-code-generator',
});

export default function WifiQRPage() {
  return (
    <>
      <FaqSchema faqs={PAGE_FAQS.wifi} />
      <HomeStudio
      initialPayloadType="wifi"
      customHero={{
        badge: 'Wi-Fi QR Code Generator • Permanent & Offline',
        title: 'Free Wi-Fi QR Code Generator',
        subtitle:
          'Let guests join your Wi-Fi with one camera scan. Encoded directly in your browser with WPA/WEP escaping, custom logo badges, and print-ready Vector SVG & PDF.',
      }}
      pageContent={{
        useCases: {
          title: 'Wi-Fi Codes Built for Real Venues',
          subtitle:
            'From cafe counters to hotel suites, see where one printed Wi-Fi QR code replaces password cards, sticky notes, and front-desk interruptions.',
          keys: ['wifi', 'dining', 'packaging', 'vcard', 'bulk', 'crypto'],
        },
        faqs: PAGE_FAQS.wifi,
        faqSubtitle:
          'Wi-Fi QR specifics — payload escaping, device compatibility, guest network practice, and print preparation.',
      }}
      />
    </>
  );
}
