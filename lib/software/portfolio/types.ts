/**
 * HyperCode software portfolio — shared types.
 * Client-safe: no data in this file. The full catalog lives in ./data.ts and is
 * read on the server only (header menu model, future AI consultant).
 */

/** Approved product status vocabulary. */
export type PortfolioStatus =
  | 'flagship'
  | 'available'
  | 'demo-available'
  | 'under-development'
  | 'custom-solution'
  | 'integration'
  | 'coming-soon';

export const PORTFOLIO_STATUS_LABEL: Record<PortfolioStatus, string> = {
  flagship: 'Flagship Product',
  available: 'Available Product',
  'demo-available': 'Demo Available',
  'under-development': 'Under Development',
  'custom-solution': 'Custom Solution',
  integration: 'Integration',
  'coming-soon': 'Coming Soon',
};

export type PortfolioCategoryId =
  | 'retail'
  | 'distribution'
  | 'manufacturing'
  | 'healthcare'
  | 'hospitality'
  | 'real-estate'
  | 'education'
  | 'logistics'
  | 'finance'
  | 'agriculture'
  | 'energy'
  | 'professional-services'
  | 'enterprise';

/** Services offered by the existing /consultation form (its `service` query parameter). */
export type ConsultationService = 'Software Development' | 'AI & Automation' | 'Data & Analytics' | 'E-commerce';

/** Where an entry leads. Only existing routes are used: nothing here creates a page. */
export type PortfolioDestination =
  /** An existing /software page or a section of one. */
  | { kind: 'software-page'; href: string; catalogSlug: string }
  /** An existing /solutions service page. */
  | { kind: 'service-page'; href: string }
  /** No page yet: the existing consultation workflow, prefilled. */
  | { kind: 'consultation'; service: ConsultationService };

/**
 * Demo eligibility.
 * - available: a working demo is offered (shows "Request a Free Demo")
 * - unconfirmed: an existing page offers the demo form, but a working demo is not confirmed
 * - none: custom capability (shows "Discuss Your Requirements")
 */
export type DemoEligibility = 'available' | 'unconfirmed' | 'none';

export interface PortfolioFeature {
  text: string;
  verified: boolean;
}

export interface PortfolioEntry {
  /** Unique, stable id (kebab-case). */
  id: string;
  /** Full, search-friendly name. */
  name: string;
  /** Short label for menus. */
  menuLabel: string;
  category: PortfolioCategoryId;
  /** Short description. null = to be written and approved. */
  description: string | null;
  features: PortfolioFeature[];
  integrations: string[];
  destination: PortfolioDestination;
  /** null = awaiting business confirmation (no status is shown or claimed). */
  status: PortfolioStatus | null;
  /** true only after management confirms the status. */
  statusVerified: boolean;
  demo: DemoEligibility;
  /** A product family rather than a single product. */
  family?: boolean;
  /** Ids of related entries (any category). */
  related: string[];
  /** Approved SEO information: only entries with an existing page have it. */
  seo: { source: 'existing-page'; path: string } | null;
  /** Existing catalog slugs merged into this entry (duplicates removed). */
  mergedSlugs?: string[];
}

export interface PortfolioCategory {
  id: PortfolioCategoryId;
  name: string;
  shortName: string;
  description: string;
  /** Existing category page, if any. */
  href?: string;
  featuredId?: string;
  /** Entries from other categories shown as contextual recommendations. */
  relatedIds: string[];
}

/* ------------------------------------------------------------------ */
/* Light menu model (server → client via SoftwareNavProvider)          */
/* ------------------------------------------------------------------ */

export type PortfolioAction = 'demo' | 'consult';

export interface PortfolioNavItem {
  id: string;
  label: string;
  name: string;
  href: string;
  /** page = existing page, consult = consultation workflow */
  kind: 'page' | 'consult';
  status: PortfolioStatus | null;
  family?: boolean;
  /** Action for this entry: demo only when a working demo is confirmed. */
  action: PortfolioAction;
  actionHref: string;
  description: string | null;
}

export interface PortfolioNavCategory {
  id: PortfolioCategoryId;
  name: string;
  shortName: string;
  description: string;
  href?: string;
  items: PortfolioNavItem[];
  featured?: PortfolioNavItem;
  related: (PortfolioNavItem & { categoryName: string })[];
}

export interface PortfolioNav {
  categories: PortfolioNavCategory[];
  demoHref: string;
  consultHref: string;
  hubHref: string;
}
