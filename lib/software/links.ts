/**
 * Client-safe software constants and link helpers.
 * Keep this file free of product data imports so client components stay small.
 */
import type { SoftwareCategoryId, SoftwareIconKey } from './types';

export const SOFTWARE_HUB_PATH = '/software';
export const SOFTWARE_DEMO_PATH = '/software/request-demo';
export const HEALTHCARE_PMS_SLUG = 'healthcare-pms';

export const SOFTWARE_CATEGORY_IDS: SoftwareCategoryId[] = ['retail', 'distribution', 'manufacturing', 'healthcare'];

/** Demo-form deep link with the software preselected. */
export function getDemoHref(softwareName: string): string {
  return `${SOFTWARE_DEMO_PATH}?${new URLSearchParams({ software: softwareName }).toString()}`;
}

/** Industry → software links (Section 13). Keys match components/homepage/industry-showcase.tsx ids. */
export const INDUSTRY_SOFTWARE_LINKS: Record<string, { label: string; href: string }[]> = {
  healthcare: [{ label: 'HyperCode Healthcare PMS', href: '/software/healthcare-pms' }],
  retail: [
    { label: 'HyperCode Retail ERP', href: '/software/retail' },
    { label: 'POS Software', href: '/software/pos-software' },
  ],
  manufacturing: [{ label: 'HyperCode Manufacturing ERP', href: '/software/manufacturing' }],
  logistics: [{ label: 'HyperCode Distribution ERP', href: '/software/distribution' }],
  pharma: [
    { label: 'Pharmacy Software', href: '/software/pharmacy-software' },
    { label: 'Pharma Distribution', href: '/software/pharma-distribution-software' },
    { label: 'Pharma Manufacturing', href: '/software/pharmaceutical-manufacturing-software' },
  ],
  hospitality: [{ label: 'Restaurant Management Software', href: '/software/restaurant-management-software' }],
};

/** Light navigation model passed from the server to the header (see SoftwareNavProvider). */
export interface SoftwareNavProduct {
  slug: string;
  label: string;
  href: string;
}

export interface SoftwareNavCategory {
  id: SoftwareCategoryId;
  href: string;
  flagshipName: string;
  icon: SoftwareIconKey;
  products: SoftwareNavProduct[];
}

/** Light product model for client-side directory cards. */
export interface SoftwareListItem {
  slug: string;
  name: string;
  summary: string;
  category: SoftwareCategoryId;
  categoryName: string;
  icon: SoftwareIconKey;
  href: string;
  capabilities: string[];
  businessTypes: string[];
  industries: string[];
  keywords: string[];
  featured: boolean;
  /** Set when the entry is delivered inside another product page. */
  includedIn?: string;
  demoValue: string;
}

export interface DemoSoftwareGroup {
  group: string;
  options: string[];
}

/** Footer "Software" column. */
export const FOOTER_SOFTWARE_LINKS: { label: string; href: string }[] = [
  { label: 'HyperCode Retail ERP', href: '/software/retail' },
  { label: 'HyperCode Distribution ERP', href: '/software/distribution' },
  { label: 'HyperCode Manufacturing ERP', href: '/software/manufacturing' },
  { label: 'HyperCode Healthcare PMS', href: '/software/healthcare-pms' },
  { label: 'POS Software', href: '/software/pos-software' },
  { label: 'Pharmacy Software', href: '/software/pharmacy-software' },
];
