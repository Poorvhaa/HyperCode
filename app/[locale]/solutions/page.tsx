import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SolutionsClient } from '@/components/solutions/solutions-client';
import { buildAlternates } from '@/lib/site-url';
import { breadcrumbSchema, buildSocialMetadata, homeCrumb, webPageSchema } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const tc = await getTranslations({ locale, namespace: 'Common' });

  const metadataMap = {
    en: {
      title: `HyperCode | Enterprise Technology Consulting & Solutions | ${tc('solutions')}`,
      description: "Accelerating business value through Custom Software Engineering, Generative AI, cloud scaling, and IT & Non-IT staffing services. Headquartered in Schaumburg, IL.",
    },
    es: {
      title: `HyperCode | Consultoría Tecnológica Empresarial y Soluciones | ${tc('solutions')}`,
      description: "Ingeniería de software personalizada, IA generativa, escalabilidad en la nube y dotación de personal de TI y No TI. Con sede en Schaumburg, IL.",
    },
  };

  const currentSeo = metadataMap[locale as 'en' | 'es'] || metadataMap.en;

  return {
    title: currentSeo.title,
    description: currentSeo.description,
    alternates: buildAlternates(locale, 'solutions'),
    ...buildSocialMetadata({ locale, path: 'solutions', title: currentSeo.title, description: currentSeo.description }),
  };
}

export default async function SolutionsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const meta = await generateMetadata({ params });

  return (
    <>
      <JsonLd
        schemas={[
          webPageSchema(locale, 'solutions', meta.title, meta.description, 'CollectionPage'),
          breadcrumbSchema(locale, [homeCrumb(locale), { name: locale === 'es' ? 'Soluciones' : 'Solutions', path: 'solutions' }]),
        ]}
      />
      <SolutionsClient />
    </>
  );
}
