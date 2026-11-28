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

const SHARED_PRINT_FAQ: FAQItem = FAQS[2];
const SHARED_LOGO_FAQ: FAQItem = FAQS[3];

export const PAGE_FAQS: Record<string, FAQItem[]> = {
  wifi: [
    {
      category: 'Wi-Fi Basics',
      question: 'How do I share my Wi-Fi password with a QR code?',
      answer:
        'Select the Wi-Fi payload type, enter your network name (SSID), password, and encryption type (WPA/WPA2, WEP, or open). Strix QR encodes the standard WIFI: string with proper escaping of special characters like semicolons, colons, and quotes, so phone cameras parse it correctly on the first scan.',
    },
    {
      category: 'Device Compatibility',
      question: 'Will the Wi-Fi QR code work on both iPhone and Android?',
      answer:
        'Yes. Modern iOS (11+) and Android (10+) camera apps natively recognize Wi-Fi QR payloads and offer one-tap network joining — no app install required. Older Android versions may need their built-in scanner from the quick settings panel.',
    },
    {
      category: 'Guest Networks',
      question: 'Can guests connect without ever typing my password?',
      answer:
        'Exactly. Guests scan the printed code with their default camera, see the network name, and tap Join. The password stays embedded in the matrix — you never read it aloud, and you can re-print with changed credentials anytime for free.',
    },
    SHARED_PRINT_FAQ,
    SHARED_LOGO_FAQ,
  ],
  vcard: [
    {
      category: 'vCard Content',
      question: 'What contact details can a vCard QR code store?',
      answer:
        'Name, company, job title, phone, email, website, and full address encode into the standard vCard 3.0 format with proper CRLF line endings. When scanned, the phone offers to save the contact directly to the address book — no manual typing.',
    },
    {
      category: 'Re-Printing',
      question: 'If I change my phone number, do business cards become useless?',
      answer:
        'Yes — and that is by design. vCard data is embedded directly in the matrix, so a printed card always carries exactly the contact it was printed with. For numbers that change often, use a dynamic QR code so the same print can point to updated details.',
    },
    {
      category: 'Compatibility',
      question: 'Which devices support vCard QR codes?',
      answer:
        'Virtually all modern iPhones and Android devices recognize vCard payloads natively and open a contact card with a Save action. Exchange and CRM tools can also ingest scanned vCards, making them useful at conferences and trade shows.',
    },
    SHARED_PRINT_FAQ,
    SHARED_LOGO_FAQ,
  ],
  whatsapp: [
    {
      category: 'WhatsApp Basics',
      question: 'How does a WhatsApp QR code work?',
      answer:
        'Strix QR encodes the official wa.me short-link with your phone number in international format and an optional pre-filled message. Scanning opens the WhatsApp chat with that number instantly — customers never type your number or search for it.',
    },
    {
      category: 'Pre-Filled Messages',
      question: 'Can I pre-fill the first message the customer sends?',
      answer:
        'Yes. Provide a message template such as "Hi! I would like to order a table for tonight" and it appears pre-written in the chat input when the code is scanned, dramatically increasing response rates for restaurants, salons, and support lines.',
    },
    {
      category: 'Privacy',
      question: 'Is my phone number exposed publicly in the QR code?',
      answer:
        'The number is encoded in the matrix itself, so anyone who scans can see it — the same as having it printed on a flyer. If you need a hideable number, use a dynamic QR code so you can revoke the redirect without re-printing.',
    },
    SHARED_PRINT_FAQ,
    SHARED_LOGO_FAQ,
  ],
  'non-expiring': [
    {
      category: 'Permanence Guarantee',
      question: 'What exactly makes a Strix QR code non-expiring?',
      answer:
        'Static codes carry your destination data inside the printed matrix itself — there is no redirect server to lapse, no trial clock, and no subscription checkpoint. A code printed today will scan identically in ten years, offline, at zero cost.',
    },
    {
      category: 'Dynamic Caveat',
      question: 'What happens to dynamic QR codes if I stop paying?',
      answer:
        'Dynamic codes route through the qr.strixdevs.com resolver and pause when their license window ends — that is why we display the duration on every dynamic code before download. Static codes are never affected. This honesty is the core of our Zero Hostage Guarantee: you always know which type you are printing.',
    },
    SHARED_PRINT_FAQ,
    SHARED_LOGO_FAQ,
  ],
  bulk: [
    {
      category: 'Bulk Import',
      question: 'Which file formats does bulk import accept?',
      answer:
        'CSV and plain-text rows in the form Title,Content. Paste directly or upload a file — each row becomes one configured QR code sharing your chosen design, ready for vector SVG or print-ready export.',
    },
    {
      category: 'Batch Output',
      question: 'How do I download hundreds of codes at once?',
      answer:
        'After generation, export the entire batch as a ZIP archive of vector SVG files plus a CSV manifest, or render a print-ready PDF sheet. Every code keeps its row title, so asset tags and table numbers stay matched to inventory.',
    },
    SHARED_PRINT_FAQ,
    SHARED_LOGO_FAQ,
  ],
  scanner: [
    {
      category: 'Camera Scanning',
      question: 'Do I need to install an app to scan QR codes?',
      answer:
        'No. The Strix QR scanner runs entirely in your browser using the device camera API — open the Scanner tab, grant camera permission, and scan. You can also decode QR images from your photo library without any install.',
    },
    {
      category: 'Privacy & Security',
      question: 'Is my camera feed or scanned data uploaded anywhere?',
      answer:
        'No. Decoding happens fully on-device in your browser — frames never leave the camera pipeline. For safety, scanned URLs are previewed before opening, and the scanner flags dangerous schemes like javascript: or data: payloads.',
    },
    SHARED_PRINT_FAQ,
    SHARED_LOGO_FAQ,
  ],
};
