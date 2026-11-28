import type { Metadata } from 'next';
import { HomeStudio } from '../../components/HomeStudio';

export const metadata: Metadata = {
  title: 'Free Wi-Fi QR Code Generator — Instant WPA/WPA2 Connect | Strix QR',
  description:
    'Create a permanent, non-expiring Wi-Fi QR code for guests, cafes, and offices. Supports WPA, WEP, and hidden networks with Vector SVG and 300+ DPI PDF downloads.',
  alternates: { canonical: 'https://qr.strixdevs.com/wifi-qr-code-generator' },
};

export default function WifiQRPage() {
  return (
    <HomeStudio
      initialPayloadType="wifi"
      customHero={{
        badge: 'Wi-Fi QR Code Generator • Permanent & Offline',
        title: 'Free Wi-Fi QR Code Generator',
        subtitle:
          'Let guests join your Wi-Fi with one camera scan. Encoded directly in your browser with WPA/WEP escaping, custom logo badges, and print-ready Vector SVG & PDF.',
      }}
    />
  );
}
