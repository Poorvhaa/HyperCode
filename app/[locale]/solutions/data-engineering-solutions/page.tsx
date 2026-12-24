import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SolutionDetailPage } from '@/components/solution-detail-page';
import { buildAlternates } from '@/lib/site-url';
import { buildSocialMetadata } from '@/lib/seo';
import { canonicalServiceSlug } from '@/lib/services-details';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const tc = await getTranslations({ locale, namespace: 'Common' });
  const title = `HyperCode | Data Engineering Solutions | ${tc('solutions')}`;
  const description = "Enterprise Data Engineering solutions, ETL/ELT data pipelines, database integration, Fivetran/dbt modeling, and stream processing. Headquartered in Schaumburg, IL.";
  const path = `solutions/${canonicalServiceSlug('data-engineering-solutions')}`;

  return {
    title,
    description,
    alternates: buildAlternates(locale, path),
    ...buildSocialMetadata({ locale, path, title, description }),
  };
}

export default async function DataEngineeringSolutionsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  
  return (
    <SolutionDetailPage locale={locale} pageKey="data-engineering-solutions"  />
  );
}
