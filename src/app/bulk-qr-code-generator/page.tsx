import type { Metadata } from 'next';
import { HomeStudio } from '../../components/HomeStudio';

export const metadata: Metadata = {
  title: 'Bulk QR Code Generator — CSV Batch to ZIP Download | Strix QR',
  description:
    'Generate hundreds of branded QR codes in seconds from a CSV or URL list. Export all codes in a single ZIP archive with custom colors and logos.',
  alternates: { canonical: 'https://qr.strixdevs.com/bulk-qr-code-generator' },
};

export default function BulkQRPage() {
  return <HomeStudio initialView="bulk" />;
}
