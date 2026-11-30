import { HomeStudio } from '../../components/HomeStudio';
import { FaqSchema } from '../../components/seo/FaqSchema';
import { PAGE_FAQS } from '../../constants/faqs';
import { buildPageMetadata } from '../../utils/seo';

export const metadata = buildPageMetadata({
  title: 'Bulk QR Code Generator — CSV Batch to ZIP Download | Strix QR',
  description:
    'Generate hundreds of branded QR codes in seconds from a CSV or URL list. Export all codes in a single ZIP archive with custom colors and logos.',
  path: '/bulk-qr-code-generator',
});

export default function BulkQRPage() {
  return (
    <>
      <FaqSchema faqs={PAGE_FAQS.bulk} />
      <HomeStudio
        initialView="bulk"
        customHero={{
          badge: 'High-Volume Bulk QR Studio • CSV to ZIP',
          title: 'Bulk QR Code Generator',
          subtitle:
            'Turn CSV spreadsheets and URL lists into hundreds of branded, print-ready vector SVG QR codes in seconds — exported in one organized ZIP archive.',
        }}
        pageContent={{
          useCases: {
            title: 'Built for High-Volume Batches',
            subtitle:
              'Asset tags, table tents, event badges, and product SKUs — generate consistent branded QR batches without manual one-by-one exports.',
            keys: ['bulk', 'packaging', 'dining', 'vcard', 'wifi', 'crypto'],
          },
          faqs: PAGE_FAQS.bulk,
          faqSubtitle:
            'Bulk QR specifics — CSV row formatting, ZIP vector exports, and print-ready batch workflows.',
        }}
      />
    </>
  );
}
