/**
 * HyperCode software catalog — shared types.
 *
 * Every product, category, capability, image and SEO field for the /software
 * section lives in lib/software/*. Pages and components only render this data,
 * so new software can be added without touching layout code.
 */

export type SoftwareCategoryId = 'retail' | 'distribution' | 'manufacturing' | 'healthcare';

/**
 * Internal readiness classification for every capability and integration.
 *
 * - verified        Available and verified by the HyperCode product owner.
 * - in-development  Being built; shown publicly with an "In development" label.
 * - customization   Delivered through configuration or custom development.
 * - planned         Roadmap only; never rendered publicly.
 *
 * Until product owners confirm availability, everything defaults to
 * `customization` (see docs/software-feature-readiness.md).
 */
export type FeatureStatus = 'verified' | 'in-development' | 'customization' | 'planned';

export type SoftwareIconKey =
  | 'pill'
  | 'basket'
  | 'barcode'
  | 'gem'
  | 'utensils'
  | 'shirt'
  | 'store'
  | 'scissors'
  | 'stethoscope'
  | 'receipt'
  | 'truck'
  | 'warehouse'
  | 'boxes'
  | 'package'
  | 'car'
  | 'network'
  | 'building'
  | 'factory'
  | 'flask'
  | 'leaf'
  | 'cog'
  | 'layers'
  | 'beaker'
  | 'wheat'
  | 'heart-pulse'
  | 'users'
  | 'calendar'
  | 'clipboard'
  | 'chart'
  | 'cloud'
  | 'bot'
  | 'smartphone'
  | 'message'
  | 'credit-card'
  | 'file-text'
  | 'calculator'
  | 'map-pin'
  | 'shield'
  | 'bell'
  | 'folder'
  | 'user-cog'
  | 'link'
  | 'scan'
  | 'route';

export type BusinessType =
  | 'retailer'
  | 'distributor'
  | 'manufacturer'
  | 'healthcare-provider'
  | 'multi-location'
  | 'small-business';

export interface SoftwareCapability {
  title: string;
  description?: string;
  status: FeatureStatus;
  icon?: SoftwareIconKey;
}

export interface SoftwareIntegration {
  name: string;
  status: FeatureStatus;
  note?: string;
}

export interface SoftwareFaq {
  q: string;
  a: string;
}

export interface TitledText {
  title: string;
  text: string;
}

/** Data for the code-rendered product concept illustration (sample data only). */
export interface DashboardMock {
  title: string;
  modules: string[];
  kpis: { label: string; value: string; trend?: string }[];
  table: { caption: string; columns: string[]; rows: string[][] };
  chartLabel: string;
}

export interface SoftwareSeo {
  title: string;
  description: string;
  keywords: string[];
}

/** Long-form page content for a software landing page. */
export interface SoftwareDetail {
  heroTitle: string;
  heroSubtitle: string;
  intro: string[];
  problems: TitledText[];
  workflow: TitledText[];
  benefits: TitledText[];
  integrations: SoftwareIntegration[];
  platforms: { desktop: string; web: string; mobile: string };
  customization: string[];
  faqs: SoftwareFaq[];
  related: string[];
  mock: DashboardMock;
  seo: SoftwareSeo;
  /** Existing article slugs on /insights that support this page. */
  insights?: string[];
  /** Existing service pages on /solutions that support this page. */
  services?: { label: string; href: string }[];
}

export type SoftwarePagePlacement =
  /** Has its own landing page at /software/{slug}. */
  | { kind: 'dedicated'; detail: SoftwareDetail }
  /** Consolidated into a section of another page to avoid thin/duplicate pages. */
  | { kind: 'section'; href: string; reason: string };

export interface SoftwareProduct {
  slug: string;
  category: SoftwareCategoryId;
  name: string;
  /** Full HyperCode-branded name used in headings. */
  brandName: string;
  icon: SoftwareIconKey;
  summary: string;
  capabilities: SoftwareCapability[];
  businessTypes: BusinessType[];
  industries: string[];
  keywords: string[];
  featured?: boolean;
  page: SoftwarePagePlacement;
  /** Slugs that should permanently redirect to this product's page. */
  aliases?: string[];
}

export interface SoftwareCategory {
  id: SoftwareCategoryId;
  slug: string;
  name: string;
  nameEs: string;
  /** Flagship product name for the category landing page. */
  flagshipName: string;
  flagshipFullName?: string;
  icon: SoftwareIconKey;
  /** One-line category description for menus and filters. */
  tagline: string;
  /** Flagship card description (homepage + hub). */
  description: string;
  flagshipCapabilities: SoftwareCapability[];
  exploreLabel: string;
  demoLabel: string;
  /** Where the flagship card "Explore" CTA points. */
  flagshipHref: string;
  visualAlt: string;
  detail: SoftwareDetail;
}

/** Third-party review profile — rendered only when verified and approved. */
export interface ReviewPlatformProfile {
  platform: 'Google Reviews' | 'SoftwareSuggest' | 'Capterra' | 'G2';
  profileUrl: string;
  rating: number;
  reviewCount: number;
  verifiedOn: string;
  brandUsageApproved: boolean;
}
