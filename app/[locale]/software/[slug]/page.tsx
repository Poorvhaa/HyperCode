import { notFound, permanentRedirect } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { Navigation } from '@/components/navigation';
import { Footer } from '@/components/footer';
import { routing } from '@/i18n/routing';
import { localePath } from '@/lib/site-url';
import {
  CATEGORY_BY_ID,
  HEALTHCARE_PMS_SLUG,
  getCategory,
  getCategoryHref,
  getDemoPreselect,
  getProduct,
  getProductsByCategory,
  getSoftwarePageSlugs,
  getSoftwareRedirect,
  toListItem,
} from '@/lib/software/catalog';
import { breadcrumbSchema, buildSoftwareMetadata, faqSchema, jsonLd, webPageSchema, type Crumb } from '@/lib/software/seo';
import { SoftwareLandingPage, type SoftwareLandingPageProps } from '@/components/software/software-landing-page';

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => getSoftwarePageSlugs().map((slug) => ({ locale, slug })));
}

function resolvePage(slug: string, locale: string): SoftwareLandingPageProps | null {
  const home: Crumb = { name: locale === 'es' ? 'Inicio' : 'Home', path: '/' };
  const hub: Crumb = { name: 'Software', path: '/software' };

  const category = getCategory(slug);
  if (category && category.slug === slug) {
    return {
      variant: 'category',
      category,
      detail: category.detail,
      brandName: category.flagshipName,
      displayName: category.flagshipName,
      capabilities: category.flagshipCapabilities,
      crumbs: [home, hub, { name: category.name, path: getCategoryHref(category) }],
      demoPreselect: getDemoPreselect(undefined, category) ?? category.flagshipName,
      categoryItems: getProductsByCategory(category.id).map(toListItem),
    };
  }

  const product = getProduct(slug);
  if (!product || product.page.kind !== 'dedicated') return null;
  const productCategory = CATEGORY_BY_ID[product.category];
  const isPms = product.slug === HEALTHCARE_PMS_SLUG;
  return {
    variant: isPms ? 'pms' : 'product',
    category: productCategory,
    product,
    detail: product.page.detail,
    brandName: product.brandName,
    displayName: isPms ? product.brandName : product.name,
    capabilities: product.capabilities,
    crumbs: [
      home,
      hub,
      { name: productCategory.name, path: getCategoryHref(productCategory) },
      { name: isPms ? 'Healthcare PMS' : product.name, path: `/software/${product.slug}` },
    ],
    demoPreselect: getDemoPreselect(product) ?? product.name,
  };
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const page = resolvePage(slug, locale);
  if (!page) return { title: 'Software | HyperCode' };
  const { seo } = page.detail;
  return buildSoftwareMetadata({
    locale,
    path: `software/${slug}`,
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
  });
}

export default async function SoftwarePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const page = resolvePage(slug, locale);
  if (!page) {
    // Consolidated entries and aliases point to the page that covers them (no thin doorway pages).
    const target = getSoftwareRedirect(slug);
    if (target) permanentRedirect(localePath(locale, target) + (target.includes('#') ? `#${target.split('#')[1]}` : ''));
    notFound();
  }

  const path = `software/${slug}`;
  return (
    <main className="relative w-full max-w-full min-w-0 overflow-x-hidden bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema(locale, page.crumbs)) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(webPageSchema(locale, path, page.detail.seo.title, page.detail.seo.description)) }}
      />
      {page.detail.faqs.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema(page.detail.faqs)) }} />
      )}
      <Navigation />
      <SoftwareLandingPage {...page} />
      <Footer />
    </main>
  );
}
