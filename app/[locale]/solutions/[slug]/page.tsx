import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SolutionDetailPage } from '@/components/solution-detail-page';
import { getServiceDetails, SERVICE_REGISTRY, canonicalServiceSlug } from '@/lib/services-details';
import { routing } from '@/i18n/routing';
import { notFound } from 'next/navigation';
import { localeUrl, localeAlternates, absoluteUrl } from '@/lib/site-url';
import { breadcrumbSchema, buildSocialMetadata, homeCrumb, organizationRef, webPageSchema } from '@/lib/seo';
import { OFFICIAL_OFFICES } from '@/lib/offices';
import { JsonLd } from '@/components/json-ld';

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export function generateStaticParams() {
  const paths: Array<{ locale: string; slug: string }> = [];
  const slugs = Object.keys(SERVICE_REGISTRY);

  for (const locale of routing.locales) {
    for (const slug of slugs) {
      paths.push({ locale, slug });
    }
  }

  return paths;
}

/** The page copy lowercases the service name ("ai consulting"); search snippets keep the proper form. */
function serviceDescription(details: { title: string; description: string; metaDescription?: string }): string {
  return (details.metaDescription || details.description).replace(details.title.toLowerCase(), () => details.title);
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const tc = await getTranslations({ locale, namespace: 'Common' });
  const details = getServiceDetails(slug, locale);

  if (!details) {
    return {
      title: 'HyperCode | Solution Not Found',
    };
  }

  const pageTitle = slug === 'local-seo'
    ? (locale === 'es' ? 'Servicios de SEO, AEO y GEO | HyperCode' : 'SEO, AEO & GEO Services | HyperCode')
    : `HyperCode | ${details.title}`;
  const pageDescription = serviceDescription(details);
  const canonicalPath = `solutions/${canonicalServiceSlug(slug)}`;
  return {
    title: pageTitle,
    description: pageDescription,
    alternates: {
      canonical: localeUrl(locale, canonicalPath),
      languages: localeAlternates(canonicalPath),
    },
    ...buildSocialMetadata({
      locale,
      path: canonicalPath,
      title: pageTitle,
      description: pageDescription,
      image: {
        url: details.heroImage.startsWith('/') ? absoluteUrl(details.heroImage) : details.heroImage,
        // Local service artwork is 1200x900.
        ...(details.heroImage.startsWith('/images/services/') ? { width: 1200, height: 900 } : {}),
        alt: details.title,
      },
    }),
  };
}

export default async function DynamicServicePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const details = getServiceDetails(slug, locale);

  if (!details) {
    notFound();
  }

  const canonicalPath = `solutions/${canonicalServiceSlug(slug)}`;
  const crumbs = [
    homeCrumb(locale),
    { name: locale === 'es' ? 'Soluciones' : 'Solutions', path: 'solutions' },
    { name: details.title, path: canonicalPath },
  ];
  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${localeUrl(locale, canonicalPath)}#service`,
    name: details.title,
    serviceType: details.title,
    url: localeUrl(locale, canonicalPath),
    provider: organizationRef,
    areaServed: OFFICIAL_OFFICES.map((office) => ({ '@type': 'Country', name: office.countryLabel.en })),
    description: serviceDescription(details),
  };

  return (
    <>
      <JsonLd
        schemas={[
          breadcrumbSchema(locale, crumbs),
          webPageSchema(locale, canonicalPath, details.title, serviceDescription(details)),
          serviceSchema,
        ]}
      />
      <SolutionDetailPage locale={locale} pageKey={slug} />
    </>
  );
}
