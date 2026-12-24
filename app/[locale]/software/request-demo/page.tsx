import { setRequestLocale, getTranslations } from 'next-intl/server';
import { Mail, Phone, MapPin, ShieldCheck } from 'lucide-react';
import { Navigation } from '@/components/navigation';
import { Footer } from '@/components/footer';
import { getDemoSoftwareOptions } from '@/lib/software/catalog';
import { breadcrumbSchema, buildSoftwareMetadata, jsonLd, webPageSchema, type Crumb } from '@/lib/software/seo';
import { GENERAL_CONTACT, OFFICIAL_OFFICES } from '@/lib/offices';
import { localeUrl } from '@/lib/site-url';
import { SoftwareBreadcrumbs } from '@/components/software/software-breadcrumbs';
import { DemoRequestForm } from '@/components/software/demo-request-form';

interface Props {
  params: Promise<{ locale: string }>;
}

const TITLE = 'Request a Free Software Demo | HyperCode';
const DESCRIPTION =
  'Request a free demo of HyperCode Retail ERP, Distribution ERP, Manufacturing ERP, Healthcare PMS or industry-specific business software, tailored to your workflows.';

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return buildSoftwareMetadata({
    locale,
    path: 'software/request-demo',
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: localeUrl(locale, 'software/opengraph-image'), width: 1200, height: 630, alt: 'HyperCode business software solutions' }],
  });
}

export default async function RequestDemoPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'SoftwareDemoForm' });
  const crumbs: Crumb[] = [
    { name: locale === 'es' ? 'Inicio' : 'Home', path: '/' },
    { name: 'Software', path: '/software' },
    { name: t('pageCrumb'), path: '/software/request-demo' },
  ];
  const container = 'mx-auto max-w-[90rem] min-w-0 px-5 sm:px-8 lg:px-12 xl:px-16';

  return (
    <main className="relative w-full max-w-full min-w-0 overflow-x-hidden bg-[#F8FAFC]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema(locale, crumbs)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(webPageSchema(locale, 'software/request-demo', TITLE, DESCRIPTION)) }} />
      <Navigation />

      <section aria-labelledby="request-demo-title" className="relative overflow-hidden bg-[#030A14] text-white">
        <div className="pointer-events-none absolute inset-0 landing-grid-dark opacity-40" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-32 -top-20 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,rgba(37,181,255,0.35),transparent_70%)] blur-2xl" aria-hidden="true" />
        <div className={`${container} relative pb-12 pt-28 sm:pt-32 lg:pb-14 lg:pt-36`}>
          <SoftwareBreadcrumbs crumbs={crumbs} />
          <h1 id="request-demo-title" className="mt-6 max-w-3xl font-[family-name:var(--font-display)] text-[clamp(2rem,2vw+1rem,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em]">
            {t('pageTitle')}
          </h1>
          <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-[#A9B9CC]">{t('pageSubtitle')}</p>
        </div>
      </section>

      <section className="py-12 sm:py-14 lg:py-16">
        <div className={`${container} grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:gap-12`}>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">{t('formTitle')}</h2>
            <p className="mt-1 text-[0.9375rem] text-slate-600">{t('formSubtitle')}</p>
            <DemoRequestForm className="mt-6" softwareGroups={getDemoSoftwareOptions()} readSoftwareFromQuery idPrefix="request-demo" />
          </div>

          <aside className="space-y-5" aria-label={t('asideLabel')}>
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-bold text-slate-900">{t('nextStepsTitle')}</h2>
              <ol className="mt-4 space-y-3 text-[0.9375rem] text-slate-600">
                {(['step1', 'step2', 'step3'] as const).map((key, i) => (
                  <li key={key} className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-royal-blue text-xs font-bold text-white">{i + 1}</span>
                    {t(`nextSteps.${key}`)}
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-bold text-slate-900">{t('contactTitle')}</h2>
              <ul className="mt-4 space-y-4 text-[0.9375rem]">
                {OFFICIAL_OFFICES.map((office) => (
                  <li key={office.id}>
                    <p className="flex items-center gap-2 font-semibold text-slate-900">
                      <MapPin size={15} className="text-royal-blue" aria-hidden="true" />
                      {office.designation[locale === 'es' ? 'es' : 'en']}
                    </p>
                    <a href={office.phoneHref} className="mt-1 flex items-center gap-2 text-slate-600 hover:text-royal-blue">
                      <Phone size={14} aria-hidden="true" />
                      {office.phoneDisplay}
                    </a>
                  </li>
                ))}
                <li>
                  <a href={GENERAL_CONTACT.emailHref} className="flex items-center gap-2 font-semibold text-slate-900 hover:text-royal-blue">
                    <Mail size={15} className="text-royal-blue" aria-hidden="true" />
                    {GENERAL_CONTACT.email}
                  </a>
                </li>
              </ul>
            </div>
            <div className="flex gap-3 rounded-2xl border border-[#009640]/20 bg-[#ECF9F1] p-5 text-sm leading-relaxed text-slate-700">
              <ShieldCheck size={20} className="shrink-0 text-[#009640]" aria-hidden="true" />
              {t('privacyNote')}
            </div>
          </aside>
        </div>
      </section>

      <Footer />
    </main>
  );
}
