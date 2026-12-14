/**
 * HyperCode software portfolio — server helpers.
 * One source for the header Software menu today and, later, the AI Business
 * Consultant (plain JSON-serialisable data; no UI code here).
 */
import { getCategory, getProduct, getProductDemoHref, SOFTWARE_DEMO_PATH, SOFTWARE_HUB_PATH } from '@/lib/software/catalog';
import { PORTFOLIO_CATEGORIES, PORTFOLIO_ENTRIES } from './data';
import type { PortfolioEntry, PortfolioNav, PortfolioNavCategory, PortfolioNavItem } from './types';

export * from './types';
export { PORTFOLIO_CATEGORIES, PORTFOLIO_ENTRIES };

const BY_ID = new Map(PORTFOLIO_ENTRIES.map((e) => [e.id, e]));
const CATEGORY_NAME = new Map(PORTFOLIO_CATEGORIES.map((c) => [c.id, c.name]));

export function getPortfolioEntry(id: string): PortfolioEntry | undefined {
  return BY_ID.get(id);
}

export function getPortfolioEntries(categoryId?: string): PortfolioEntry[] {
  return categoryId ? PORTFOLIO_ENTRIES.filter((e) => e.category === categoryId) : PORTFOLIO_ENTRIES;
}

/** Description: approved copy from the existing page when there is one, else the entry's own (null until approved). */
export function getEntryDescription(entry: PortfolioEntry): string | null {
  if (entry.description) return entry.description;
  if (entry.destination.kind !== 'software-page') return null;
  const product = getProduct(entry.destination.catalogSlug);
  if (product) return product.summary;
  return getCategory(entry.destination.catalogSlug)?.tagline ?? null;
}

export function getConsultationHref(entry: Pick<PortfolioEntry, 'id' | 'destination'>): string {
  const serviceName = entry.destination.kind === 'consultation' ? entry.destination.service : 'Software Development';
  return `/consultation?${new URLSearchParams({ service: serviceName, solution: entry.id }).toString()}`;
}

function getDemoHrefFor(entry: PortfolioEntry): string {
  if (entry.destination.kind === 'software-page') {
    const product = getProduct(entry.destination.catalogSlug);
    if (product) return getProductDemoHref(product);
  }
  return SOFTWARE_DEMO_PATH;
}

function toNavItem(entry: PortfolioEntry): PortfolioNavItem {
  const consultHref = getConsultationHref(entry);
  const href = entry.destination.kind === 'consultation' ? consultHref : entry.destination.href;
  const action = entry.demo === 'available' ? 'demo' : 'consult';
  return {
    id: entry.id,
    label: entry.menuLabel,
    name: entry.name,
    href,
    kind: entry.destination.kind === 'consultation' ? 'consult' : 'page',
    status: entry.status,
    family: entry.family,
    action,
    actionHref: action === 'demo' ? getDemoHrefFor(entry) : consultHref,
    description: getEntryDescription(entry),
  };
}

/** Header Software menu model (built on the server, passed via SoftwareNavProvider). */
export function getPortfolioNav(): PortfolioNav {
  const categories: PortfolioNavCategory[] = PORTFOLIO_CATEGORIES.map((cat) => {
    const featured = cat.featuredId ? BY_ID.get(cat.featuredId) : undefined;
    return {
      id: cat.id,
      name: cat.name,
      shortName: cat.shortName,
      description: cat.description,
      href: cat.href,
      items: getPortfolioEntries(cat.id).map(toNavItem),
      featured: featured ? toNavItem(featured) : undefined,
      related: cat.relatedIds
        .map((id) => BY_ID.get(id))
        .filter((e): e is PortfolioEntry => Boolean(e))
        .map((e) => ({ ...toNavItem(e), categoryName: CATEGORY_NAME.get(e.category) ?? '' })),
    };
  });
  return {
    categories,
    demoHref: SOFTWARE_DEMO_PATH,
    consultHref: `/consultation?${new URLSearchParams({ service: 'Software Development', solution: 'custom' }).toString()}`,
    hubHref: SOFTWARE_HUB_PATH,
  };
}

/** Integrity checks (used by tests and the catalog report). */
export function validatePortfolio(): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  const names = new Map<string, string>();
  for (const e of PORTFOLIO_ENTRIES) {
    if (ids.has(e.id)) problems.push(`duplicate id: ${e.id}`);
    ids.add(e.id);
    const key = e.name.toLowerCase();
    if (names.has(key)) problems.push(`duplicate name: ${e.name} (${names.get(key)}, ${e.id})`);
    names.set(key, e.id);
    for (const r of e.related) if (!BY_ID.has(r)) problems.push(`${e.id}: unknown related id ${r}`);
    if (e.destination.kind === 'software-page') {
      const slug = e.destination.catalogSlug;
      if (!getProduct(slug) && !getCategory(slug)) problems.push(`${e.id}: unknown catalog slug ${slug}`);
    }
  }
  for (const c of PORTFOLIO_CATEGORIES) {
    if (c.featuredId && !BY_ID.has(c.featuredId)) problems.push(`${c.id}: unknown featured id ${c.featuredId}`);
    for (const r of c.relatedIds) {
      const e = BY_ID.get(r);
      if (!e) problems.push(`${c.id}: unknown related id ${r}`);
      else if (e.category === c.id) problems.push(`${c.id}: related ${r} is already listed in the category`);
    }
  }
  return problems;
}
