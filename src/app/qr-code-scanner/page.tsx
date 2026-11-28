import type { Metadata } from 'next';
import { HomeStudio } from '../../components/HomeStudio';

export const metadata: Metadata = {
  title: 'Online QR Code Scanner — Camera & Image Upload | Strix QR',
  description:
    'Scan any QR code directly in your browser using your webcam, phone camera, or uploaded image. Includes URL safety inspection, batch scan history, and vCard/Wi-Fi parsing.',
  alternates: { canonical: 'https://qr.strixdevs.com/qr-code-scanner' },
};

export default function QRScannerPage() {
  return <HomeStudio initialView="scanner" />;
}
