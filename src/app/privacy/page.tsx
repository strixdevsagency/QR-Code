import Link from 'next/link';
import { buildPageMetadata } from '../../utils/seo';

export const metadata = buildPageMetadata({
  title: 'Privacy Policy | Strix QR',
  description: 'Privacy Policy for Strix QR by StrixDevs.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-200 px-4 py-16">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link href="/" className="text-xs text-[#38bdf8] hover:underline font-medium">
          ← Back to Strix QR
        </Link>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Privacy Policy</h1>
        <p className="text-xs text-zinc-400">Last updated: November 2026 · Operated by StrixDevs</p>

        <section className="space-y-2 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-base font-bold text-white">1. Static QR Codes & Client-Side Processing</h2>
          <p>
            Static QR codes (URL, Wi-Fi, vCard, WhatsApp, SMS, Email, Text, Crypto) are generated 100% locally in your browser. Strix QR does not log, store, or track scans of static QR codes.
          </p>
        </section>

        <section className="space-y-2 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-base font-bold text-white">2. Accounts, Saved Vault & Dynamic QR Codes</h2>
          <p>
            When you create an account or save QR codes/logos to your Vault, we store your email, profile, and saved QR configurations securely via Supabase. Dynamic QR scan events record anonymized country, device type, OS, browser, and timestamp solely to provide scan analytics to the QR owner.
          </p>
        </section>

        <section className="space-y-2 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-base font-bold text-white">3. Advertising (Google AdSense)</h2>
          <p>
            Free-tier users may be shown advertisements served by Google AdSense. Google may use cookies or device identifiers to serve relevant ads. Pro subscribers receive a 100% ad-free experience with AdSense scripts disabled.
          </p>
        </section>

        <section className="space-y-2 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-base font-bold text-white">4. Contact & Data Deletion</h2>
          <p>
            For data access, deletion, or privacy inquiries, contact{' '}
            <a href="mailto:strixdevs1.0@gmail.com" className="text-[#38bdf8] hover:underline">
              strixdevs1.0@gmail.com
            </a>.
          </p>
        </section>
      </div>
    </main>
  );
}
