/**
 * HyperCode software catalog — single entry point for every /software page,
 * the Software mega menu, homepage showcase, sitemap and demo form.
 *
 * To add a product: append it to the right file in lib/software/products/ and
 * it appears in the menu, directory, sitemap and demo form automatically.
 */
import type {
  BusinessType,
  FeatureStatus,
  ReviewPlatformProfile,
  SoftwareCapability,
  SoftwareCategory,
  SoftwareCategoryId,
  SoftwareIconKey,
  SoftwareProduct,
} from './types';
import { SOFTWARE_CATEGORIES, CATEGORY_BY_ID } from './categories';
import { RETAIL_PRODUCTS } from './products/retail';
import { DISTRIBUTION_PRODUCTS } from './products/distribution';
import { MANUFACTURING_PRODUCTS } from './products/manufacturing';
import { HEALTHCARE_PRODUCTS, HEALTHCARE_PMS_MODULES } from './products/healthcare';
import {
  HEALTHCARE_PMS_SLUG,
  getDemoHref,
  type DemoSoftwareGroup,
  type SoftwareListItem,
  type SoftwareNavCategory,
} from './links';

export { SOFTWARE_CATEGORIES, CATEGORY_BY_ID, HEALTHCARE_PMS_MODULES };
export * from './links';
export * from './capabilities';
export type * from './types';

export const SOFTWARE_PRODUCTS: SoftwareProduct[] = [
  ...RETAIL_PRODUCTS,
  ...DISTRIBUTION_PRODUCTS,
  ...MANUFACTURING_PRODUCTS,
  ...HEALTHCARE_PRODUCTS,
];

const PRODUCT_BY_SLUG = new Map(SOFTWARE_PRODUCTS.map((p) => [p.slug, p]));
const CATEGORY_BY_SLUG = new Map(SOFTWARE_CATEGORIES.map((cat) => [cat.slug, cat]));


export function getCategory(idOrSlug: string): SoftwareCategory | undefined {
  return CATEGORY_BY_SLUG.get(idOrSlug) ?? CATEGORY_BY_ID[idOrSlug as SoftwareCategoryId];
}

export function getProduct(slug: string): SoftwareProduct | undefined {
  return PRODUCT_BY_SLUG.get(slug);
}

export function getProductsByCategory(id: SoftwareCategoryId): SoftwareProduct[] {
  return SOFTWARE_PRODUCTS.filter((p) => p.category === id);
}

/** Where a product's "Learn More" link goes: its own page, or the section it was consolidated into. */
export function getProductHref(product: SoftwareProduct): string {
  return product.page.kind === 'dedicated' ? `/software/${product.slug}` : product.page.href;
}

export function getCategoryHref(category: SoftwareCategory): string {
  return `/software/${category.slug}`;
}


/** Every slug that renders a page at /software/{slug}. */
export function getSoftwarePageSlugs(): string[] {
  return [
    ...SOFTWARE_CATEGORIES.map((cat) => cat.slug),
    ...SOFTWARE_PRODUCTS.filter((p) => p.page.kind === 'dedicated').map((p) => p.slug),
  ];
}

/**
 * Slugs that must permanently redirect: consolidated (section) entries and
 * declared aliases. Keeps menu destinations valid without thin doorway pages.
 */
export function getSoftwareRedirect(slug: string): string | undefined {
  const product = PRODUCT_BY_SLUG.get(slug);
  if (product && product.page.kind === 'section') return product.page.href;
  for (const p of SOFTWARE_PRODUCTS) {
    if (p.aliases?.includes(slug)) return getProductHref(p);
  }
  return undefined;
}

/** Planned items are never shown publicly. */
export function publicCapabilities(items: SoftwareCapability[]): SoftwareCapability[] {
  return items.filter((item) => item.status !== 'planned');
}

export const FEATURE_STATUS_PUBLIC_LABEL: Record<FeatureStatus, string | null> = {
  verified: null,
  'in-development': 'In development',
  customization: 'Available through custom development',
  planned: null,
};

export interface RelatedLink {
  slug: string;
  name: string;
  summary: string;
  href: string;
  icon: SoftwareIconKey;
  category: SoftwareCategoryId;
  categoryName: string;
}

export function resolveRelated(slugs: string[]): RelatedLink[] {
  return slugs
    .map((slug): RelatedLink | null => {
      const category = CATEGORY_BY_SLUG.get(slug);
      if (category) {
        return {
          slug,
          name: category.flagshipName,
          summary: category.description,
          href: getCategoryHref(category),
          icon: category.icon,
          category: category.id,
          categoryName: category.name,
        };
      }
      const product = PRODUCT_BY_SLUG.get(slug);
      if (!product) return null;
      return {
        slug,
        name: product.name,
        summary: product.summary,
        href: getProductHref(product),
        icon: product.icon,
        category: product.category,
        categoryName: CATEGORY_BY_ID[product.category].name,
      };
    })
    .filter((item): item is RelatedLink => item !== null);
}

export const BUSINESS_TYPE_LABELS: Record<BusinessType, string> = {
  retailer: 'Retailer',
  distributor: 'Distributor / Wholesaler',
  manufacturer: 'Manufacturer',
  'healthcare-provider': 'Clinic / Healthcare provider',
  'multi-location': 'Multi-location business',
  'small-business': 'Small business',
};

/** Distinct industries used by the directory "Filter by industry" control. */
export function getIndustryOptions(): string[] {
  return Array.from(new Set(SOFTWARE_PRODUCTS.flatMap((p) => p.industries))).sort((a, b) => a.localeCompare(b));
}

/** Options for the "Software Interested In" field, grouped by category. */
export function getDemoSoftwareOptions(): DemoSoftwareGroup[] {
  return SOFTWARE_CATEGORIES.map((cat) => ({
    group: cat.name,
    options: [
      cat.flagshipName,
      ...getProductsByCategory(cat.id)
        .filter((p) => p.slug !== HEALTHCARE_PMS_SLUG && p.name !== cat.flagshipName)
        .map((p) => p.name),
    ],
  })).concat([{ group: 'Other', options: ['Custom ERP / Custom Software', 'Not sure yet — need guidance'] }]);
}

/** All selectable "Software Interested In" values (for validation). */
export function getDemoSoftwareValues(): string[] {
  return getDemoSoftwareOptions().flatMap((g) => g.options);
}

/** Value to preselect in the demo form for a product or category page. */
export function getDemoPreselect(product?: SoftwareProduct, category?: SoftwareCategory): string | undefined {
  if (product) {
    if (product.slug === HEALTHCARE_PMS_SLUG) return CATEGORY_BY_ID.healthcare.flagshipName;
    return product.name;
  }
  return category?.flagshipName;
}

/* ------------------------------------------------------------------ */
/* Recommendations (hub "Where to start")                               */
/* ------------------------------------------------------------------ */

export interface SoftwareRecommendation {
  id: string;
  title: string;
  description: string;
  icon: SoftwareIconKey;
  category: SoftwareCategoryId;
  slugs: string[];
}

export const SOFTWARE_RECOMMENDATIONS: SoftwareRecommendation[] = [
  {
    id: 'store',
    title: 'I run a shop or showroom',
    description: 'Billing, inventory and customer tools for stores, pharmacies, jewellers and restaurants.',
    icon: 'store',
    category: 'retail',
    slugs: ['pos-software', 'pharmacy-software', 'grocery-store-software'],
  },
  {
    id: 'distributor',
    title: 'I distribute or wholesale products',
    description: 'Order, warehouse, route and receivables control for distributors and stockists.',
    icon: 'truck',
    category: 'distribution',
    slugs: ['pharma-distribution-software', 'fmcg-distribution-software', 'warehouse-billing-software'],
  },
  {
    id: 'factory',
    title: 'I manufacture products',
    description: 'Production, materials, quality and costing for discrete and process manufacturers.',
    icon: 'factory',
    category: 'manufacturing',
    slugs: ['erp-software', 'process-manufacturing-software', 'pharmaceutical-manufacturing-software'],
  },
  {
    id: 'clinic',
    title: 'I run a clinic or practice',
    description: 'Appointments, patient information, encounters and billing on one platform.',
    icon: 'stethoscope',
    category: 'healthcare',
    slugs: ['healthcare-pms', 'clinic-billing-software'],
  },
];

/* ------------------------------------------------------------------ */
/* Trust (Section 14)                                                   */
/* ------------------------------------------------------------------ */

/**
 * Verified third-party review profiles. Intentionally empty: add an entry only
 * when HyperCode has a verified profile, accurate current figures and
 * permission to display the platform's branding. Review cards render
 * automatically once entries exist.
 */
export const VERIFIED_REVIEW_PROFILES: ReviewPlatformProfile[] = [];

/* ------------------------------------------------------------------ */
/* Light models for client components (keep client bundles small)      */
/* ------------------------------------------------------------------ */

/** Header Software menu model, built on the server and passed via SoftwareNavProvider. */
export function getSoftwareNav(): SoftwareNavCategory[] {
  return SOFTWARE_CATEGORIES.map((cat) => ({
    id: cat.id,
    href: getCategoryHref(cat),
    flagshipName: cat.flagshipName,
    icon: cat.icon,
    products: getProductsByCategory(cat.id).map((p) => ({
      slug: p.slug,
      label: p.name.replace(/\s+Software$/, ''),
      href: getProductHref(p),
    })),
  }));
}

export function toListItem(product: SoftwareProduct): SoftwareListItem {
  return {
    slug: product.slug,
    name: product.name,
    summary: product.summary,
    category: product.category,
    categoryName: CATEGORY_BY_ID[product.category].name,
    icon: product.icon,
    href: getProductHref(product),
    capabilities: publicCapabilities(product.capabilities).slice(0, 5).map((c) => c.title),
    businessTypes: product.businessTypes,
    industries: product.industries,
    keywords: product.keywords,
    featured: Boolean(product.featured),
    includedIn: product.page.kind === 'section' ? product.brandName : undefined,
    demoValue: getDemoPreselect(product) ?? product.name,
  };
}

export function getSoftwareListItems(): SoftwareListItem[] {
  return SOFTWARE_PRODUCTS.map(toListItem);
}

/** Demo link for a product or category, using the preselect value the form accepts. */
export function getProductDemoHref(product: SoftwareProduct): string {
  return getDemoHref(getDemoPreselect(product) ?? product.name);
}
