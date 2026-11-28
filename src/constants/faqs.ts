export interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

export const FAQS: FAQItem[] = [
  {
    category: 'Permanence & Pricing',
    question: 'Are Strix QR codes truly 100% permanent and free forever?',
    answer:
      'Yes. Standard static QR codes created on Strix QR encode your raw destination data (URL, Wi-Fi credentials, vCard, Bitcoin address, etc.) directly into the 2D optical matrix modules. Because there are no intermediary proxy redirect servers or recurring billing checkpoints, the code is self-contained and will function forever without expiration.',
  },
  {
    category: 'Architecture & Reliability',
    question: 'Why do other online QR services stop working after commercial printing?',
    answer:
      'Most commercial QR services secretly encode an intermediary redirect link (e.g. qr.co/xyz123) rather than your direct URL. When their 14-day trial concludes or subscription lapses, the redirect server cuts off traffic and serves an upgrade paywall, rendering thousands of dollars of printed menus, packaging, or business cards completely useless. Strix QR uses direct matrix encoding with zero middleman dependencies.',
  },
  {
    category: 'Commercial Print & Vectors',
    question: 'What file formats should I use for commercial packaging and billboards?',
    answer:
      'For commercial print runs, always export as Vector SVG or 300+ DPI PDF. Vector SVG graphics are mathematically defined paths that scale infinitely without pixelation, whether printed on a 1-inch business card or a 50-foot highway billboard. For digital screens and web embedding, high-resolution PNG raster exports are also provided.',
  },
  {
    category: 'Optical Quality & Logos',
    question: 'Can I safely put my company logo in the center of the QR code?',
    answer:
      'Yes. Strix QR automatically enforces Reed-Solomon Level H error correction (30% optical recovery redundancy) whenever a center brand badge is added. Furthermore, our built-in Scannability Guard tests finder pattern ratios in real time to verify that camera sensors can lock onto the code before you download.',
  },
  {
    category: 'Privacy & Security',
    question: 'Does Strix QR track scans or harvest customer telemetry?',
    answer:
      'No. Direct static matrix codes are generated 100% client-side inside your browser engine. When customers scan your printed code, their camera reads the data directly on-device without contacting any Strix server. Zero cookies, zero visitor tracking, and zero data logging.',
  },
  {
    category: 'Security & Dynamic Policies',
    question: 'How do One-Time Scan and Time-Limited QR codes work?',
    answer:
      'When selecting One-Time Scan or Time-Limited expiry modes, Strix QR generates an ephemeral cryptographic redirect endpoint with a dynamic burn policy. Once the scan threshold is reached or duration elapses, the code self-destructs and automatically serves a secure revoked tombstone state.',
  },
  {
    category: 'High-Volume & Automation',
    question: 'Can I generate thousands of QR codes in bulk for inventory or dining tables?',
    answer:
      'Yes. Navigate to the "Bulk Batch" studio tab in the navigation bar to import CSV files, configure design parameters, and export zip archives containing hundreds of production-ready vector QR codes in seconds.',
  },
];
