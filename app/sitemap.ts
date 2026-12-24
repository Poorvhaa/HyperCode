import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { SERVICE_REGISTRY, ALIAS_MAP, canonicalServiceSlug } from '@/lib/services-details';
import { articles } from '@/lib/insights';
import { getArticleLocales } from '@/lib/insights-localizer';
import { localeUrl } from '@/lib/site-url';
import { getSoftwarePageSlugs } from '@/lib/software/catalog';
import { SOFTWARE_INDEXED_LOCALES } from '@/lib/software/seo';

const STATIC_PATHS = [
  '',
  'about',
  'careers',
  'contact',
  'consultation',
  'insights',
  'solutions',
  'staffing',
  'PP',
  'TnC',
  'cookie-policy',
];

function buildUrl(locale: string, path: string): string {
  return localeUrl(locale, path);
}

export default function sitemap(): MetadataRoute.Sitemap {
  // lastmod is only sent where a real content date exists. Stamping every URL with the
  // build time told crawlers the whole site changed on each deploy.
  const articleDates = articles
    .map((article) => article.modifiedIso || article.publishedIso)
    .filter((date): date is string => Boolean(date))
    .sort();
  const latestArticle = articleDates.at(-1);
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of routing.locales) {
    for (const path of STATIC_PATHS) {
      entries.push({
        url: buildUrl(locale, path),
        ...(path === 'insights' && latestArticle ? { lastModified: new Date(`${latestArticle}T12:00:00Z`) } : {}),
        changeFrequency: path === '' ? 'weekly' : 'monthly',
        priority: path === '' ? 1 : path === 'solutions' ? 0.9 : 0.8,
      });
    }
  }

  const solutionSlugs = new Set(
    [...Object.keys(SERVICE_REGISTRY), ...Object.keys(ALIAS_MAP)].filter(
      (slug) => canonicalServiceSlug(slug) === slug
    )
  );

  for (const locale of routing.locales) {
    for (const slug of solutionSlugs) {
      entries.push({
        url: buildUrl(locale, `solutions/${slug}`),
        changeFrequency: 'monthly',
        priority: 0.85,
      });
    }
  }

  // Software pages: only locales with approved software copy (English for now).
  for (const locale of SOFTWARE_INDEXED_LOCALES) {
    entries.push({ url: buildUrl(locale, 'software'), changeFrequency: 'weekly', priority: 0.9 });
    entries.push({ url: buildUrl(locale, 'software/request-demo'), changeFrequency: 'monthly', priority: 0.6 });
    for (const slug of getSoftwarePageSlugs()) {
      entries.push({
        url: buildUrl(locale, `software/${slug}`),
        changeFrequency: 'monthly',
        priority: slug === 'healthcare-pms' ? 0.9 : 0.8,
      });
    }
  }

  for (const locale of routing.locales) {
    for (const article of articles) {
      if (!getArticleLocales(article.slug).includes(locale)) continue;
      const articleDate = article.modifiedIso || article.publishedIso;
      entries.push({
        url: buildUrl(locale, `insights/${article.slug}`),
        ...(articleDate ? { lastModified: new Date(`${articleDate}T12:00:00Z`) } : {}),
        changeFrequency: 'monthly',
        priority: 0.7,
      });
    }
  }

  return entries;
}
