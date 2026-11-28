/**
 * Strix QR — Pricing, Plans & Entitlements (Free & Pro)
 */

import { PricingPlan, User, UserTier } from '../types';

export const PRICING_PLANS: Record<UserTier, PricingPlan> = {
  free: {
    id: 'free',
    name: 'Free Starter',
    tagline: 'Essential QR creation for individuals and standard use',
    priceMonthly: 0,
    priceAnnual: 0,
    annualBilledTotal: 0,
    popularBadge: undefined,
    ctaLabel: 'Get Started Free',
    isActive: true,
    features: [
      'Unlimited static QR codes (URL, Wi-Fi, vCard, WhatsApp, etc.)',
      'High-resolution PNG, Vector SVG & 300+ DPI PDF downloads',
      '3 active Dynamic QR codes (one-time or time-limited)',
      'Custom styling (dots, corners, gradients, preset badges)',
      'Real-time ISO scannability verification guard',
      'Ad-Supported Studio Experience',
    ],
    limits: {
      dynamicQRs: 3,
      monthlyScans: 'unlimited',
      bulkGeneration: false,
      customLogos: 0,
      vectorPdf: true,
      smartRouting: false,
      analytics: 'basic',
      adFree: false,
    },
  },
  pro: {
    id: 'pro',
    name: 'Strix Pro',
    tagline: 'For marketers, restaurants, businesses, and power creators',
    priceMonthly: 9,
    priceAnnual: 7, // $7/mo billed annually
    annualBilledTotal: 79, // $79 / yr (Save 27%)
    highlighted: true,
    popularBadge: 'Most Popular',
    ctaLabel: 'Upgrade to Pro',
    isActive: true,
    features: [
      'Unlimited Dynamic QR codes (edit destination, revoke, PIN)',
      'Smart Conditional Routing (iOS / Android / time-scheduled)',
      '90-Day Scan Analytics (charts, country & device breakdown)',
      'Bulk QR Studio: batch CSV generation with ZIP download',
      'Security: PIN code protection & one-time burnable modes',
      'Personal Brand Logo Library (upload unlimited logos)',
      'Instant downloads with zero countdowns',
      'Completely Ad-Free studio experience',
    ],
    limits: {
      dynamicQRs: 'unlimited',
      monthlyScans: 'unlimited',
      bulkGeneration: true,
      customLogos: 'unlimited',
      vectorPdf: true,
      smartRouting: true,
      analytics: 'advanced',
      adFree: true,
    },
  },
  enterprise: {
    id: 'enterprise',
    name: 'Agency & Scale',
    tagline: 'Legacy internal tier (mapped to Pro capabilities)',
    priceMonthly: 29,
    priceAnnual: 22,
    annualBilledTotal: 249,
    ctaLabel: 'Upgrade to Pro',
    isActive: false,
    features: [
      'Everything in Pro tier',
    ],
    limits: {
      dynamicQRs: 'unlimited',
      monthlyScans: 'unlimited',
      bulkGeneration: true,
      customLogos: 'unlimited',
      vectorPdf: true,
      smartRouting: false,
      analytics: 'advanced',
      adFree: true,
    },
  },
};

export type FeatureKey =
  | 'dynamic_qr_unlimited'
  | 'smart_routing'
  | 'pin_protection'
  | 'vector_pdf'
  | 'logo_library'
  | 'bulk_generation'
  | 'analytics'
  | 'ad_free';

/**
 * Check whether a given user has entitlement to access a specific feature.
 * Admin users always have master access.
 */
export function hasFeatureAccess(user: User | null | undefined, feature: FeatureKey): boolean {
  if (!user) return false;

  if (user.role === 'admin') {
    return true;
  }

  const tier = user.tier || 'free';

  switch (feature) {
    case 'vector_pdf':
      return true;

    case 'dynamic_qr_unlimited':
    case 'smart_routing':
    case 'pin_protection':
    case 'logo_library':
    case 'bulk_generation':
    case 'analytics':
    case 'ad_free':
      return tier === 'pro' || tier === 'enterprise';

    default:
      return false;
  }
}

/**
 * Retrieve active pricing plans, prioritizing dynamic Admin packages when available
 */
export function getActivePricingPlans(): PricingPlan[] {
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem('strix_packages_v3');
      if (stored) {
        const parsed: PricingPlan[] = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.filter((p) => p.isActive !== false);
        }
      }
    } catch {}
  }
  return Object.values(PRICING_PLANS).filter((p) => p.isActive !== false);
}
