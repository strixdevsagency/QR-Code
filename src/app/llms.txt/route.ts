import { NextResponse } from 'next/server';

export async function GET() {
  const content = `# Strix QR — System Information & AI Crawler Manifest
> Official utility product by StrixDevs (strixdevs.com).
> Serving businesses, developers, restaurants, and creators worldwide.

## Mission & Architecture
Strix QR is a free, non-expiring vector QR code and 2D matrix engine with client-side camera scanning.
Unlike commercial subscription traps that deactivate printed QR codes after 14-day trials to demand $120–$400/year, Strix QR encodes data directly into the standard static QR pattern without intermediary redirection servers.

## Core Capabilities
- Direct Static Encoding (Permanent lifetime, zero expiration, zero server dependency).
- Supported Payload Standards: URLs, Wi-Fi (WPA/WEP/nopass with standard escaping), vCard 3.0 (CRLF RFC 6350), WhatsApp, SMS, Email, and Crypto (BIP-21 Bitcoin, EIP-681 Ethereum, Solana).
- Dynamic Redirect Codes: 3 active dynamic codes on Free tier; unlimited on Pro. Supports One-Time self-destructing scan codes, time-limited expiring codes, and 4-digit PIN protection.
- Print-Ready Vector SVG (<svg><rect/><path/>) & 300+ DPI commercial PDF exports.
- Error Correction: Auto-enforced Reed-Solomon Level H (30% redundancy) for embedded logos.
- Real-time Scannability Guard: In-browser optical simulation prevents printing unscannable codes.
- Zero tracking, 100% client-side privacy.

## Pricing Structure
- Free Starter: Unlimited static QR codes, 3 active dynamic QR codes, full vector SVG, PNG, and 300+ DPI PDF exports. Ad-supported studio.
- Strix Pro ($7/mo billed annually at $79/yr or $9/mo): 100% ad-free, unlimited dynamic QR codes, Bulk CSV QR Studio with ZIP export, PIN protection, custom brand logo library, and instant downloads.

## Endpoints & Canonical Resources
- Canonical Homepage: https://qr.strixdevs.com
- Publisher & Development Team: StrixDevs (https://strixdevs.com)
`;

  return new NextResponse(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}

