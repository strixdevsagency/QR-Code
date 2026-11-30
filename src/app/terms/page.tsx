import Link from 'next/link';
import { buildPageMetadata } from '../../utils/seo';

export const metadata = buildPageMetadata({
  title: 'Terms of Service | Strix QR',
  description: 'Terms of Service for Strix QR by StrixDevs.',
  path: '/terms',
});

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-200 px-4 py-16">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link href="/" className="text-xs text-[#38bdf8] hover:underline font-medium">
          ← Back to Strix QR
        </Link>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Terms of Service</h1>
        <p className="text-xs text-zinc-400">Last updated: November 2026 · Operated by StrixDevs</p>

        <section className="space-y-2 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-base font-bold text-white">1. Acceptable Use</h2>
          <p>
            You may not use Strix QR to generate malicious, phishing, or illegal redirect destinations. We reserve the right to revoke dynamic QR tokens that violate safety checks or applicable laws.
          </p>
        </section>

        <section className="space-y-2 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-base font-bold text-white">2. Free & Pro Plans</h2>
          <p>
            Free Starter includes unlimited static QR codes and up to 3 active dynamic QR codes. Strix Pro is activated via manual billing and license key redemption, unlocking unlimited dynamic codes, smart routing, 90-day analytics, bulk CSV generation, and an ad-free studio for the purchased duration.
          </p>
        </section>

        <section className="space-y-2 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-base font-bold text-white">3. Liability</h2>
          <p>
            Static QR codes contain your direct payload and have no server dependency. Always verify scannability before large commercial print runs. For support, email{' '}
            <a href="mailto:strixdevs1.0@gmail.com" className="text-[#38bdf8] hover:underline">
              strixdevs1.0@gmail.com
            </a>.
          </p>
        </section>
      </div>
    </main>
  );
}
