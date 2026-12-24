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
  const title = `HyperCode | Business Intelligence Consulting | ${tc('solutions')}`;
  const description = "Enterprise Business Intelligence consulting, Power BI/Tableau dashboard creation, self-service BI setups, and data visualization. Headquartered in Schaumburg, IL.";
  const path = `solutions/${canonicalServiceSlug('business-intelligence-consulting')}`;

  return {
    title,
    description,
    alternates: buildAlternates(locale, path),
    ...buildSocialMetadata({ locale, path, title, description }),
  };
}

export default async function BusinessIntelligenceConsultingPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  
  return (
    <SolutionDetailPage locale={locale} pageKey="business-intelligence-consulting"  />
  );
}
