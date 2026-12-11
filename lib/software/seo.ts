import type { Metadata } from 'next';
import { localeUrl, localeAlternates } from '@/lib/site-url';
import type { SoftwareFaq } from './types';

/**
 * Software pages are written in English. Until Spanish product copy is
 * translated and approved, /es/software/* renders but is not indexed and is
 * excluded from the sitemap.
 */
export const SOFTWARE_INDEXED_LOCALES = ['en'] as const;

export function isSoftwareLocaleIndexed(locale: string): boolean {
  return (SOFTWARE_INDEXED_LOCALES as readonly string[]).includes(locale);
}

export function buildSoftwareMetadata({
  locale,
  path,
  title,
  description,
  keywords,
}: {
  locale: string;
  path: string;
  title: string;
  description: string;
  keywords?: string[];
}): Metadata {
  const indexed = isSoftwareLocaleIndexed(locale);
  const canonical = localeUrl(indexed ? locale : 'en', path);
  return {
    title,
    description,
    keywords: keywords?.length ? keywords : undefined,
    alternates: {
      canonical,
      languages: localeAlternates(path, [...SOFTWARE_INDEXED_LOCALES]),
    },
    robots: indexed ? undefined : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url: localeUrl(locale, path),
      siteName: 'HyperCode',
      locale: locale === 'es' ? 'es_ES' : 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export interface Crumb {
  name: string;
  /** Locale-less path, e.g. "/software/retail". */
  path: string;
}

export function breadcrumbSchema(locale: string, crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: localeUrl(locale, crumb.path),
    })),
  };
}

export function webPageSchema(locale: string, path: string, name: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name,
    description,
    url: localeUrl(locale, path),
    inLanguage: locale === 'es' ? 'es' : 'en',
    isPartOf: { '@type': 'WebSite', name: 'HyperCode', url: 'https://hypercodeit.com' },
    publisher: { '@type': 'Organization', name: 'HyperCode', url: 'https://hypercodeit.com' },
  };
}

export function faqSchema(faqs: SoftwareFaq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a },
    })),
  };
}

/**
 * SoftwareApplication schema — intentionally NOT rendered yet.
 * Enable per product only once its feature set, platforms and (if any)
 * pricing are verified. Never add aggregateRating/review without genuine,
 * verifiable reviews, and never add offers without approved pricing.
 */
export function softwareApplicationSchema(input: {
  name: string;
  description: string;
  url: string;
  applicationCategory: string;
  operatingSystem: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: input.name,
    description: input.description,
    url: input.url,
    applicationCategory: input.applicationCategory,
    operatingSystem: input.operatingSystem,
    publisher: { '@type': 'Organization', name: 'HyperCode', url: 'https://hypercodeit.com' },
  };
}

/** Serialises JSON-LD safely for a <script> tag. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
