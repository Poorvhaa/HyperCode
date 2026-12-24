import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Navigation } from '@/components/navigation';
import { Footer } from '@/components/footer';
import { AboutClient } from '@/components/about/about-client';
import { buildAlternates } from '@/lib/site-url';
import { breadcrumbSchema, buildSocialMetadata, homeCrumb, webPageSchema } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const tc = await getTranslations({ locale, namespace: 'Common' });
  const t = await getTranslations({ locale, namespace: 'About' });
  const pageTitle = `HyperCode | ${tc('about')}`;
  // Shorter than the on-page subtitle so search results do not cut it off.
  const pageDescription = locale === 'es'
    ? 'Consultoría y tecnología con sede en Schaumburg, Illinois, fundada en 2014: soluciones basadas en datos, tecnología moderna y talento especializado.'
    : 'Technology consulting and engineering company based in Schaumburg, Illinois, founded in 2014: data-driven solutions, modern technology and specialized talent.';
  
  return {
    title: pageTitle,
    description: pageDescription,
    alternates: buildAlternates(locale, 'about'),
    ...buildSocialMetadata({ locale, path: 'about', title: pageTitle, description: pageDescription }),
  };
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const meta = await generateMetadata({ params });

  const t = await getTranslations('About');
  const tc = await getTranslations('Common');

  // Serialize the required translation keys into a dictionary object for the client component
  const keysToSerialize = [
    'pillars',
    'title',
    'titleHighlight',
    'subtitle',
    'historyEyebrow',
    'historyFoundedYear',
    'historyFoundedTitle',
    'historyTodayLabel',
    'historyTodayTitle',
    'storyTitle',
    'storyP1',
    'storyP2',
    'mission',
    'missionDesc',
    'vision',
    'visionDesc',
    'valuesTitle',
    'approachTitle',
    'approachDesc',
    'presenceTitle',
    'presenceDesc',
    'stats.projectsLabel',
    'stats.projects',
    'stats.satisfactionLabel',
    'stats.satisfaction',
    'stats.consultantsLabel',
    'stats.consultants',
    'stats.experienceLabel',
    'stats.experience',
    'values.innovation.title',
    'values.innovation.desc',
    'values.integrity.title',
    'values.integrity.desc',
    'values.partnership.title',
    'values.partnership.desc',
    'values.excellence.title',
    'values.excellence.desc'
  ];

  const serializedAbout: Record<string, string> = {};
  keysToSerialize.forEach((key) => {
    serializedAbout[key] = t(key);
  });

  const serializedCommon: Record<string, string> = {
    consultation: tc('consultation')
  };

  return (
    <main className="relative w-full bg-white text-left min-h-screen flex flex-col justify-between">
      <JsonLd
        schemas={[
          webPageSchema(locale, 'about', meta.title, meta.description, 'AboutPage'),
          breadcrumbSchema(locale, [homeCrumb(locale), { name: locale === 'es' ? 'Nosotros' : 'About Us', path: 'about' }]),
        ]}
      />
      <Navigation />
      <div className="flex-grow">
        <AboutClient 
          locale={locale} 
          tAbout={serializedAbout} 
          tCommon={serializedCommon} 
        />
      </div>
      <Footer />
    </main>
  );
}
