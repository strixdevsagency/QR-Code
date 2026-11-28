export type InquiryCategory = 'general' | 'sponsor' | 'enterprise' | 'support';

export interface CategoryOption {
  id: InquiryCategory;
  label: string;
  placeholderText: string;
}

export const CATEGORIES: CategoryOption[] = [
  {
    id: 'general',
    label: 'General Inquiry',
    placeholderText: 'How can we help you? Ask about features, product roadmap, or partnerships...',
  },
  {
    id: 'sponsor',
    label: 'Sponsorship & Ads',
    placeholderText: 'Tell us about your brand, target geographic region, and preferred sponsorship placement...',
  },
  {
    id: 'enterprise',
    label: 'Enterprise & API',
    placeholderText: 'Describe your volume requirements, custom API integration, or white-label needs...',
  },
  {
    id: 'support',
    label: 'Technical Support',
    placeholderText: 'Describe any technical questions regarding vector printing, scannability, or payload format...',
  },
];
