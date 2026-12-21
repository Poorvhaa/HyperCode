import { setRequestLocale } from 'next-intl/server';
import { ArrowRight } from 'lucide-react';
import { Navigation } from '@/components/navigation';
import { Footer } from '@/components/footer';
import { Link } from '@/i18n/routing';
import {
  BUSINESS_TYPE_LABELS,
  SOFTWARE_CATEGORIES,
  SOFTWARE_RECOMMENDATIONS,
  getCategoryHref,
  getIndustryOptions,
  getProduct,
  getProductHref,
  getProductsByCategory,
  getSoftwareListItems,
} from '@/lib/software/catalog';
import { breadcrumbSchema, buildSoftwareMetadata, jsonLd, webPageSchema, type Crumb } from '@/lib/software/seo';
import { SoftwareBreadcrumbs } from '@/components/software/software-breadcrumbs';
import { FlagshipSoftwareCard } from '@/components/software/software-cards';
import { SoftwareDirectory } from '@/components/software/software-directory';
import { SoftwareIcon } from '@/components/software/software-icon';
import { CATEGORY_THEME } from '@/components/software/category-theme';
import { CapabilitiesSection } from '@/components/software/capabilities-section';
import { TechnologyTrustSection } from '@/components/software/technology-trust-section';
import { SoftwareDemoStage } from '@/components/software/demo-engine/SoftwareDemoStage';

interface Props {
  params: Promise<{ locale: string }>;
}

const TITLE = 'Business Software Solutions — Retail, Distribution, Manufacturing & Healthcare | HyperCode';
const DESCRIPTION =
  'Explore HyperCode business software: Retail ERP and POS, Distribution ERP, Manufacturing ERP and Healthcare PMS. Industry-specific solutions configured around your operations.';

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return buildSoftwareMetadata({
    locale,
    path: 'software',
    title: TITLE,
    description: DESCRIPTION,
    keywords: ['business software', 'ERP software', 'retail ERP', 'distribution ERP', 'manufacturing ERP', 'healthcare PMS software'],
  });
}

export default async function SoftwareHubPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const crumbs: Crumb[] = [
    { name: locale === 'es' ? 'Inicio' : 'Home', path: '/' },
    { name: 'Software', path: '/software' },
  ];
  const items = getSoftwareListItems();
  const container = 'mx-auto max-w-[90rem] min-w-0 px-5 sm:px-8 lg:px-12 xl:px-16';

  return (
    <main className="relative w-full max-w-full min-w-0 overflow-x-hidden bg-[#F8FAFC]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema(locale, crumbs)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(webPageSchema(locale, 'software', TITLE, DESCRIPTION)) }} />
      <Navigation />

      {/* Banner */}
      <section aria-labelledby="software-hub-title" className="relative overflow-hidden bg-[#030A14] text-white">
        <div className="pointer-events-none absolute inset-0 landing-grid-dark opacity-40" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-40 top-0 h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,rgba(20,91,255,0.45),transparent_70%)] blur-2xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-40 bottom-0 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(72,185,0,0.25),transparent_70%)] blur-2xl" aria-hidden="true" />
        <div className={`${container} relative pb-14 pt-28 sm:pt-32 lg:pb-16 lg:pt-36`}>
          <SoftwareBreadcrumbs crumbs={crumbs} />
          <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#25B5FF]">
                <span className="h-px w-6 bg-gradient-to-r from-[#25B5FF] to-[#48B900]" aria-hidden="true" />
                HyperCode Software Solutions
              </p>
              <h1 id="software-hub-title" className="mt-5 font-[family-name:var(--font-display)] text-[clamp(2.125rem,2.3vw+1rem,3.75rem)] font-bold leading-[1.06] tracking-[-0.035em]">
                Find the Right Software for <span className="text-gradient-brand">Your Business</span>
              </h1>
              <p className="mt-5 max-w-[38rem] text-[1.0625rem] leading-relaxed text-[#A9B9CC]">
                Explore HyperCode&apos;s industry-specific software solutions — from billing and inventory to distribution, manufacturing and healthcare practice management — designed around your business requirements.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#directory" className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#145BFF] to-[#0E7FD6] px-6 font-semibold text-white hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25B5FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#030A14]">
                  Browse All Solutions
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
                <Link href="/software/request-demo" className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-white/20 bg-white/[0.04] px-6 font-semibold text-white hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25B5FF]">
                  Request a Free Demo
                </Link>
              </div>
              <ul className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {SOFTWARE_CATEGORIES.map((cat) => (
                  <li key={cat.id}>
                    <Link href={getCategoryHref(cat)} className="flex min-h-[44px] items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25B5FF]">
                      <SoftwareIcon name={cat.icon} size={16} style={{ color: CATEGORY_THEME[cat.id].accent2 }} />
                      {cat.name.replace(' Software', '')}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="min-w-0">
              <SoftwareDemoStage
                demoId="__hub__"
                surface="dark"
                label="HyperCode Software Ecosystem live interactive demonstration"
                className="lg:ml-auto lg:max-w-[660px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured flagship products */}
      <section aria-labelledby="featured-heading" className="py-14 sm:py-16 lg:py-20">
        <div className={container}>
          <div className="max-w-3xl">
            <p className="landing-eyebrow landing-eyebrow-light">
              <span className="mr-2 text-[#B0BAC8]">//</span>Featured
            </p>
            <h2 id="featured-heading" className="mt-4 landing-headline text-[#08162D]">
              Flagship software platforms
            </h2>
            <p className="mt-4 landing-lead text-[#5A6578]">Four platforms that cover the core operations of retail, distribution, manufacturing and healthcare businesses.</p>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
            {SOFTWARE_CATEGORIES.map((cat) => (
              <FlagshipSoftwareCard key={cat.id} category={cat} as="h3" />
            ))}
          </div>
        </div>
      </section>

      {/* Recommendations */}
      <section aria-labelledby="recommend-heading" className="border-y border-slate-200 bg-white py-14 sm:py-16 lg:py-20">
        <div className={container}>
          <div className="max-w-3xl">
            <p className="landing-eyebrow landing-eyebrow-light">
              <span className="mr-2 text-[#B0BAC8]">//</span>Recommended
            </p>
            <h2 id="recommend-heading" className="mt-4 landing-headline text-[#08162D]">
              Where should you start?
            </h2>
            <p className="mt-4 landing-lead text-[#5A6578]">Choose the description closest to your business to see a recommended starting point.</p>
          </div>
          <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SOFTWARE_RECOMMENDATIONS.map((rec) => {
              const theme = CATEGORY_THEME[rec.category];
              return (
                <li key={rec.id} className="flex flex-col rounded-2xl border border-slate-200 p-6" style={{ background: `linear-gradient(170deg, ${theme.soft}, #FFFFFF 60%)` }}>
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl text-white" style={{ background: theme.gradient }}>
                    <SoftwareIcon name={rec.icon} size={22} />
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">{rec.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{rec.description}</p>
                  <ul className="mt-4 space-y-1.5">
                    {rec.slugs.map((slug) => {
                      const product = getProduct(slug);
                      if (!product) return null;
                      return (
                        <li key={slug}>
                          <Link href={getProductHref(product)} className="group inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold hover:underline" style={{ color: theme.accent }}>
                            {product.name}
                            <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Directory */}
      <section id="directory" aria-labelledby="directory-heading" className="scroll-mt-24 py-14 sm:py-16 lg:py-20">
        <div className={container}>
          <div className="max-w-3xl">
            <p className="landing-eyebrow landing-eyebrow-light">
              <span className="mr-2 text-[#B0BAC8]">//</span>All software
            </p>
            <h2 id="directory-heading" className="mt-4 landing-headline text-[#08162D]">
              All software solutions
            </h2>
            <p className="mt-4 landing-lead text-[#5A6578]">Search by name or filter by industry, business type and category.</p>
          </div>
          <div className="mt-8">
            <SoftwareDirectory
              items={items}
              categories={SOFTWARE_CATEGORIES.map((c) => ({ id: c.id, name: c.name }))}
              industries={getIndustryOptions()}
              businessTypes={Object.entries(BUSINESS_TYPE_LABELS).map(([value, label]) => ({ value, label }))}
            />
          </div>
          <p className="mt-6 text-[0.8125rem] text-slate-500">
            Category totals: {SOFTWARE_CATEGORIES.map((c) => `${c.name.replace(' Software', '')} ${getProductsByCategory(c.id).length}`).join(' · ')}. Some entries are delivered as modules of a flagship platform.
          </p>
        </div>
      </section>

      <CapabilitiesSection />
      <TechnologyTrustSection />

      {/* CTA */}
      <section aria-labelledby="hub-cta-heading" className="bg-gradient-to-r from-[#145BFF] via-[#0E7FD6] to-[#009640] text-white">
        <div className={`${container} flex flex-col items-start gap-6 py-12 sm:py-14 lg:flex-row lg:items-center lg:justify-between`}>
          <div className="max-w-2xl">
            <h2 id="hub-cta-heading" className="font-[family-name:var(--font-display)] text-[clamp(1.5rem,1vw+1.1rem,2.25rem)] font-bold leading-tight">
              Not sure which solution fits?
            </h2>
            <p className="mt-2 text-white/85">Share your requirements and a HyperCode specialist will recommend the right software — or a custom build.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/software/request-demo" className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-white px-6 font-semibold text-slate-900 hover:bg-slate-100">
              Request a Free Demo
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/consultation" className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-white/50 px-6 font-semibold text-white hover:bg-white/10">
              Schedule a Free Consultation
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
