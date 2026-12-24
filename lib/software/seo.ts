import type { Metadata } from 'next';
import { localeUrl, localeAlternates } from '@/lib/site-url';
import { organizationRef } from '@/lib/seo';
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
  images,
}: {
  locale: string;
  path: string;
  title: string;
  description: string;
  keywords?: string[];
  /** Only for pages without their own opengraph-image file; an `images` key, even undefined, disables that file. */
  images?: Array<{ url: string; width: number; height: number; alt: string }>;
}): Metadata {
  const indexed = isSoftwareLocaleIndexed(locale);
  return {
    title,
    description,
    keywords: keywords?.length ? keywords : undefined,
    alternates: {
      // Non-indexed pages keep a self canonical: noindex combined with a canonical
      // to another URL sends search engines two conflicting instructions.
      canonical: localeUrl(locale, path),
      languages: indexed ? localeAlternates(path, [...SOFTWARE_INDEXED_LOCALES]) : undefined,
    },
    robots: indexed ? undefined : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url: localeUrl(locale, path),
      siteName: 'HyperCode',
      locale: locale === 'es' ? 'es_ES' : 'en_US',
      type: 'website',
      ...(images ? { images } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(images ? { images } : {}),
    },
  };
}

export { breadcrumbSchema, jsonLd, webPageSchema, type Crumb } from '@/lib/seo';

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
    publisher: organizationRef,
  };
}
