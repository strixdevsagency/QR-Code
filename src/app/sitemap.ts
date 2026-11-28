import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://qr.strixdevs.com';
  const lastModified = new Date('2026-11-28');

  const routes: Array<{ path: string; priority: number; changeFrequency: 'weekly' | 'monthly' }> = [
    { path: '', priority: 1.0, changeFrequency: 'weekly' },
    { path: '/wifi-qr-code-generator', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/vcard-qr-code-generator', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/whatsapp-qr-code-generator', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/non-expiring-qr-code-generator', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/qr-code-scanner', priority: 0.85, changeFrequency: 'weekly' },
    { path: '/bulk-qr-code-generator', priority: 0.85, changeFrequency: 'weekly' },
    { path: '/privacy', priority: 0.4, changeFrequency: 'monthly' },
    { path: '/terms', priority: 0.4, changeFrequency: 'monthly' },
  ];

  return routes.map((r) => ({
    url: `${baseUrl}${r.path}`,
    lastModified,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
