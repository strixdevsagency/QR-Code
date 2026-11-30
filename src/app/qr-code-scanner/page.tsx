import { HomeStudio } from '../../components/HomeStudio';
import { FaqSchema } from '../../components/seo/FaqSchema';
import { PAGE_FAQS } from '../../constants/faqs';
import { buildPageMetadata } from '../../utils/seo';

export const metadata = buildPageMetadata({
  title: 'Online QR Code Scanner — Camera & Image Upload | Strix QR',
  description:
    'Scan any QR code directly in your browser using your webcam, phone camera, or uploaded image. Includes URL safety inspection, batch scan history, and vCard/Wi-Fi parsing.',
  path: '/qr-code-scanner',
});

export default function QRScannerPage() {
  return (
    <>
      <FaqSchema faqs={PAGE_FAQS.scanner} />
      <HomeStudio
        initialView="scanner"
        customHero={{
          badge: 'On-Device Optical Scanner • Zero Uploads',
          title: 'Online QR Code Scanner',
          subtitle:
            'Decode any QR code using your webcam, phone camera, or uploaded image directly in your browser — with URL safety checks and instant vCard or Wi-Fi parsing.',
        }}
        pageContent={{
          useCases: {
            title: 'Verify & Inspect Any QR Matrix',
            subtitle:
              'Test printed proofs before commercial runs, inspect unknown links safely, and extract contact or Wi-Fi payloads without installing an app.',
            keys: ['packaging', 'wifi', 'vcard', 'dining', 'bulk', 'crypto'],
          },
          faqs: PAGE_FAQS.scanner,
          faqSubtitle:
            'Scanner specifics — camera permissions, image decoding, and on-device URL safety checks.',
        }}
      />
    </>
  );
}
