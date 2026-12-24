import type { Metadata } from 'next';
import { OFFICIAL_OFFICES } from '@/lib/offices';
import { SITE_URL, absoluteUrl, localeUrl } from '@/lib/site-url';

/**
 * Shared, non-visible SEO helpers: social metadata and JSON-LD.
 * Business facts come from lib/offices.ts; nothing here is invented.
 */

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
const LOGO_URL = absoluteUrl('/hypercodeit.logo.png');

const inLanguage = (locale: string) => (locale === 'es' ? 'es' : 'en');

interface SocialImage {
  url: string;
  width?: number;
  height?: number;
  alt: string;
}

/** Branded 1200x630 image from app/[locale]/opengraph-image.tsx. */
function defaultSocialImage(locale: string): SocialImage {
  return { url: localeUrl(locale, 'opengraph-image'), width: 1200, height: 630, alt: 'HyperCode' };
}

/**
 * Next.js replaces (does not merge) openGraph and twitter objects between
 * layout and page, so every page must set both or it inherits homepage text.
 */
export function buildSocialMetadata({
  locale,
  path = '',
  title,
  description,
  image = defaultSocialImage(locale),
}: {
  locale: string;
  path?: string;
  title: string;
  description: string;
  image?: SocialImage;
}): Pick<Metadata, 'openGraph' | 'twitter'> {
  return {
    openGraph: {
      title,
      description,
      url: localeUrl(locale, path),
      siteName: 'HyperCode',
      locale: locale === 'es' ? 'es_ES' : 'en_US',
      type: 'website',
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ url: image.url, alt: image.alt }],
    },
  };
}

/** Short reference used wherever another schema points at the company. */
export const organizationRef = {
  '@type': 'Organization',
  '@id': ORGANIZATION_ID,
  name: 'HyperCode LLC',
  url: SITE_URL,
} as const;

export function organizationSchema(description: string) {
  const [headquarters] = OFFICIAL_OFFICES;
  return {
    '@context': 'https://schema.org',
    '@type': 'Corporation',
    '@id': ORGANIZATION_ID,
    name: 'HyperCode LLC',
    alternateName: 'HyperCode',
    legalName: 'HyperCode LLC',
    foundingDate: '2014',
    url: SITE_URL,
    logo: LOGO_URL,
    description,
    address: { '@type': 'PostalAddress', ...headquarters.structuredAddress },
    contactPoint: OFFICIAL_OFFICES.map((office) => ({
      '@type': 'ContactPoint',
      telephone: office.structuredTelephone,
      contactType: 'customer service',
      areaServed: office.areaServed,
      availableLanguage: office.availableLanguages,
    })),
    sameAs: ['https://www.linkedin.com/company/hypercode-llc/', 'https://www.instagram.com/hypercodeit'],
    knowsAbout: [
      'AI Solutions',
      'IT & Non-IT Staffing',
      'Web Development',
      'Custom Software Development',
      'Digital Transformation',
      'Enterprise AI',
      'Technology Consulting',
      'Recruitment Services',
    ],
  };
}

/** Homepage only. */
export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: 'HyperCode',
    alternateName: 'HyperCode LLC',
    url: SITE_URL,
    inLanguage: ['en', 'es'],
    publisher: { '@id': ORGANIZATION_ID },
  };
}

/** One LocalBusiness per office; rendered on the contact page, where both addresses are visible. */
export function officeSchemas() {
  return OFFICIAL_OFFICES.map((office) => ({
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${SITE_URL}/#office-${office.id}`,
    name: `HyperCode - ${office.designation.en}`,
    url: localeUrl('en', 'contact'),
    image: LOGO_URL,
    telephone: office.structuredTelephone,
    address: { '@type': 'PostalAddress', ...office.structuredAddress },
    parentOrganization: { '@id': ORGANIZATION_ID },
  }));
}

export function webPageSchema(
  locale: string,
  path: string,
  name: string,
  description: string,
  type: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage' = 'WebPage',
) {
  const url = localeUrl(locale, path);
  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${url}#webpage`,
    name,
    description,
    url,
    inLanguage: inLanguage(locale),
    isPartOf: { '@type': 'WebSite', '@id': WEBSITE_ID, name: 'HyperCode', url: SITE_URL },
    publisher: organizationRef,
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

export const homeCrumb = (locale: string): Crumb => ({ name: locale === 'es' ? 'Inicio' : 'Home', path: '/' });

/** Serialises JSON-LD safely for a <script> tag. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
