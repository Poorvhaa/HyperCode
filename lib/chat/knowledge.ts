/**
 * Server-only knowledge for the AI Business Consultant. Everything the
 * assistant may say about HyperCode products, services and contact details is
 * built from the site's own data, so the chatbot never drifts from the pages.
 * Import only from API routes: the product data is too large for client bundles.
 */
import {
  SOFTWARE_CATEGORIES,
  SOFTWARE_PRODUCTS,
  HEALTHCARE_PMS_MODULES,
  FEATURE_STATUS_PUBLIC_LABEL,
  getCategoryHref,
  getProduct,
  getProductsByCategory,
  publicCapabilities,
  toListItem,
} from '@/lib/software/catalog';
import type { SoftwareProduct } from '@/lib/software/types';
import { CATEGORY_NAMES, SERVICE_REGISTRY } from '@/lib/services-details';
import { GENERAL_CONTACT, OFFICIAL_OFFICES } from '@/lib/offices';
import type { ChatCatalogCategory, ChatProductCard } from './shared';

export const USA_BUSINESS_HOURS = 'Monday–Friday, 8:00 AM–6:00 PM CST (USA business hours)';
export const WHATSAPP_NUMBER_DISPLAY = '+91 90231 24162';

function capabilityLine(product: SoftwareProduct): string {
  const caps = publicCapabilities(product.capabilities).slice(0, 6);
  if (caps.length === 0) return '';
  const labels = new Set(caps.map((c) => FEATURE_STATUS_PUBLIC_LABEL[c.status] ?? 'Included'));
  if (labels.size === 1) {
    const [only] = [...labels];
    return ` Capabilities: ${caps.map((c) => c.title).join('; ')}. Capability status: ${only}.`;
  }
  return ` Capabilities: ${caps
    .map((c) => {
      const label = FEATURE_STATUS_PUBLIC_LABEL[c.status];
      return label ? `${c.title} (${label})` : c.title;
    })
    .join('; ')}.`;
}

let knowledgeCache: string | null = null;

/** Compact, factual context for the system prompt (about 3k tokens). */
export function buildKnowledge(): string {
  if (knowledgeCache) return knowledgeCache;

  const offices = OFFICIAL_OFFICES.map(
    (o) => `- ${o.designation.en}: ${o.addressLines.join(' ')} Phone ${o.phoneDisplay}.`,
  ).join('\n');

  const software = SOFTWARE_CATEGORIES.map((cat) => {
    const products = getProductsByCategory(cat.id)
      .map((p) => {
        const delivered = p.page.kind === 'section' ? ` (delivered through ${p.brandName})` : '';
        return `- slug "${p.slug}": ${p.name}${delivered}. ${p.summary}${capabilityLine(p)}`;
      })
      .join('\n');
    return `### ${cat.name} (flagship: ${cat.flagshipName}). ${cat.tagline}\n${products}`;
  }).join('\n');

  const services = Object.entries(CATEGORY_NAMES)
    .map(([id, names]) => {
      const list = [...new Set(Object.values(SERVICE_REGISTRY).filter((s) => s.categoryId === id).map((s) => s.enName))];
      return list.length ? `- ${names.en}: ${list.join(', ')}` : '';
    })
    .filter(Boolean)
    .join('\n');

  knowledgeCache = `## Company
HyperCode (hypercodeit.com) is a technology company with two offices:
${offices}
Email ${GENERAL_CONTACT.email}. WhatsApp ${WHATSAPP_NUMBER_DISPLAY}. Website ${GENERAL_CONTACT.website}.
Team availability: ${USA_BUSINESS_HOURS}; the team replies within 24 hours. India office hours are not published.
Tagline: "We solve. We build. You grow."

## HyperCode software products (only these exist; use the slug in "products")
${software}
HyperCode Healthcare PMS modules: ${HEALTHCARE_PMS_MODULES.map((m) => m.title).join(', ')}.

## HyperCode services (by category)
${services}`;
  return knowledgeCache;
}

/** Capability titles for a product card, with the public status they share (if any). */
function cardCapabilities(product: SoftwareProduct): Pick<ChatProductCard, 'capabilities' | 'capabilityNote'> {
  const caps = publicCapabilities(product.capabilities).slice(0, 6);
  if (!caps.length) return { capabilities: [], capabilityNote: null };
  const labels = new Set(caps.map((c) => FEATURE_STATUS_PUBLIC_LABEL[c.status] ?? ''));
  if (labels.size === 1) return { capabilities: caps.map((c) => c.title), capabilityNote: [...labels][0] || null };
  return {
    capabilities: caps.map((c) => {
      const label = FEATURE_STATUS_PUBLIC_LABEL[c.status];
      return label ? `${c.title} (${label.toLowerCase()})` : c.title;
    }),
    capabilityNote: null,
  };
}

export function getProductCards(slugs: string[], limit = 3): ChatProductCard[] {
  const seen = new Set<string>();
  const cards: ChatProductCard[] = [];
  for (const slug of slugs) {
    if (seen.has(slug)) continue;
    seen.add(slug);
    const product = getProduct(slug);
    if (!product) continue;
    const item = toListItem(product);
    cards.push({
      slug: item.slug,
      name: item.name,
      summary: item.summary,
      href: item.href,
      icon: item.icon,
      category: item.category,
      categoryName: item.categoryName,
      includedIn: item.includedIn,
      ...cardCapabilities(product),
    });
    if (cards.length >= limit) break;
  }
  return cards;
}

const GENERIC_WORDS = new Set(['software', 'management', 'system', 'systems', 'solutions', 'store', 'industry', 'hypercode', 'and', 'the', 'for']);

/** Keyword match used when the AI model is unavailable. */
export function matchProducts(text: string, limit = 3): string[] {
  const query = text.toLowerCase();
  const scored = SOFTWARE_PRODUCTS.map((p) => {
    let score = 0;
    for (const kw of p.keywords) if (query.includes(kw.toLowerCase())) score += 3;
    for (const ind of p.industries) if (query.includes(ind.toLowerCase())) score += 2;
    for (const token of p.name.toLowerCase().split(/[^a-z]+/)) {
      if (token.length > 3 && !GENERIC_WORDS.has(token) && query.includes(token)) score += 1;
    }
    return { slug: p.slug, score };
  })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.slug);
}

let catalogCache: ChatCatalogCategory[] | null = null;

export function getChatCatalog(): ChatCatalogCategory[] {
  if (catalogCache) return catalogCache;
  catalogCache = SOFTWARE_CATEGORIES.map((cat) => ({
    id: cat.id,
    name: cat.name,
    flagshipName: cat.flagshipName,
    href: getCategoryHref(cat),
    products: getProductsByCategory(cat.id).map((p) => {
      const item = toListItem(p);
      return {
        slug: item.slug,
        name: item.name,
        summary: item.summary,
        href: item.href,
        icon: item.icon,
        category: item.category,
        categoryName: item.categoryName,
        includedIn: item.includedIn,
        demoValue: item.demoValue,
      };
    }),
  }));
  return catalogCache;
}
