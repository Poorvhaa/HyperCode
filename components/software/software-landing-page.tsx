import Image from 'next/image';
import { ArrowRight, Check, ChevronDown, Monitor, Globe, Smartphone, Wrench, BookOpen, Layers3, MessageSquare } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { articles } from '@/lib/insights';
import {
  FEATURE_STATUS_PUBLIC_LABEL,
  HEALTHCARE_PMS_MODULES,
  SOFTWARE_CATEGORIES,
  getCategoryHref,
  getDemoSoftwareOptions,
  publicCapabilities,
  resolveRelated,
  type SoftwareListItem,
} from '@/lib/software/catalog';
import type { SoftwareCapability, SoftwareCategory, SoftwareDetail, SoftwareProduct } from '@/lib/software/types';
import type { Crumb } from '@/lib/software/seo';
import { SoftwareBreadcrumbs } from './software-breadcrumbs';
import { DashboardMock } from './dashboard-mock';
import { SoftwareIcon } from './software-icon';
import { SoftwareProductCard } from './software-product-card';
import { DemoRequestForm } from './demo-request-form';
import { CATEGORY_THEME } from './category-theme';
import { cn } from '@/lib/utils';

export interface SoftwareLandingPageProps {
  variant: 'category' | 'product' | 'pms';
  category: SoftwareCategory;
  product?: SoftwareProduct;
  detail: SoftwareDetail;
  brandName: string;
  displayName: string;
  capabilities: SoftwareCapability[];
  crumbs: Crumb[];
  demoPreselect: string;
  /** Category pages list the solutions in the category. */
  categoryItems?: SoftwareListItem[];
}

const PMS_GROUPS = [
  { id: 'patients', title: 'Patient information', text: 'Register patients once and keep profiles, documents and alerts together.' },
  { id: 'appointments', title: 'Appointments', text: 'Schedule by provider, room and visit type, and book follow-ups before patients leave.' },
  { id: 'clinic-operations', title: 'Clinic operations', text: 'Run the front desk, encounters, analytics and user access across one or many clinics.' },
  { id: 'billing', title: 'Billing', text: 'Generate visit-linked invoices and deliver them automatically.' },
] as const;

function SectionHeader({
  eyebrow,
  title,
  intro,
  id,
  align = 'left',
  tone = 'light',
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  id: string;
  align?: 'left' | 'center';
  tone?: 'light' | 'dark';
}) {
  return (
    <div className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center')}>
      <p className={cn('landing-eyebrow', tone === 'dark' ? 'landing-eyebrow-dark' : 'landing-eyebrow-light')}>
        <span className={cn('mr-2', tone === 'dark' ? 'text-white/30' : 'text-[#B0BAC8]')}>//</span>
        {eyebrow}
      </p>
      <h2 id={id} className={cn('mt-4 font-[family-name:var(--font-display)] text-[clamp(1.75rem,1.1vw+1.2rem,2.625rem)] font-bold leading-[1.12] tracking-[-0.025em]', tone === 'dark' ? 'text-white' : 'text-[#08162D]')}>
        {title}
      </h2>
      {intro && <p className={cn('mt-4 text-[1.0625rem] leading-relaxed', tone === 'dark' ? 'text-[#B5C3D6]' : 'text-[#5A6578]')}>{intro}</p>}
    </div>
  );
}

const container = 'mx-auto max-w-[90rem] min-w-0 px-5 sm:px-8 lg:px-12 xl:px-16';
const sectionPad = 'py-14 sm:py-16 lg:py-20';

export function SoftwareLandingPage({
  variant,
  category,
  product,
  detail,
  brandName,
  displayName,
  capabilities,
  crumbs,
  demoPreselect,
  categoryItems,
}: SoftwareLandingPageProps) {
  const theme = CATEGORY_THEME[category.id];
  const isPms = variant === 'pms';
  const caps = publicCapabilities(capabilities);
  const integrations = detail.integrations.filter((i) => i.status !== 'planned');
  const related = resolveRelated(detail.related);
  const insights = (detail.insights ?? [])
    .map((slug) => articles.find((a) => a.slug === slug))
    .filter((a): a is (typeof articles)[number] => Boolean(a));
  const otherCategories = SOFTWARE_CATEGORIES.filter((c) => c.id !== category.id);
  const softwareGroups = getDemoSoftwareOptions();
  const visualLabel = isPms
    ? 'HyperCode Healthcare PMS front desk dashboard concept with fictional patient queue and appointment data'
    : `${brandName} dashboard concept showing ${detail.mock.modules.slice(0, 3).join(', ').toLowerCase()} panels`;

  const onThisPage = [
    { href: '#overview', label: 'Overview' },
    ...(categoryItems?.length ? [{ href: '#solutions', label: 'Solutions' }] : []),
    { href: '#features', label: 'Capabilities' },
    { href: '#workflow', label: 'Workflow' },
    ...(isPms ? [{ href: '#modules', label: 'Modules' }] : []),
    { href: '#integrations', label: 'Integrations' },
    { href: '#faqs', label: 'FAQs' },
    { href: '#request-demo', label: isPms ? 'Book a demo' : 'Request a demo' },
  ];

  const primaryCta = isPms ? 'Book a Free Demo' : 'Request a Free Demo';

  return (
    <>
      {/* 1. Hero + 2. Branding */}
      <section aria-labelledby="software-page-title" className="relative overflow-hidden bg-[#030A14] text-white">
        <div className="pointer-events-none absolute inset-0 landing-grid-dark opacity-40" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-40 top-10 h-[30rem] w-[30rem] rounded-full opacity-40 blur-3xl" style={{ background: `radial-gradient(circle, ${theme.accent}66, transparent 70%)` }} aria-hidden="true" />
        <div className="pointer-events-none absolute -right-32 bottom-0 h-[26rem] w-[26rem] rounded-full opacity-35 blur-3xl" style={{ background: `radial-gradient(circle, ${theme.accent2}55, transparent 70%)` }} aria-hidden="true" />

        <div className={cn(container, 'relative pb-14 pt-28 sm:pb-16 sm:pt-32 lg:pb-20 lg:pt-36')}>
          <SoftwareBreadcrumbs crumbs={crumbs} />
          <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex h-11 w-[50px] items-center justify-center rounded-lg bg-white p-1 shadow-sm">
                  <Image src="/hypercodeit.logo-nav.png" alt="HyperCode" width={417} height={368} className="h-full w-full object-contain" priority />
                </span>
                <span className="min-w-0">
                  <span className="block text-[0.6875rem] font-semibold uppercase tracking-[0.16em]" style={{ color: theme.accent2 }}>
                    {category.name}
                    {variant !== 'product' && ' · Flagship'}
                  </span>
                  <span className="block text-base font-bold text-white">{brandName}</span>
                </span>
              </div>
              <h1 id="software-page-title" className="mt-6 font-[family-name:var(--font-display)] text-[clamp(2rem,2.2vw+1rem,3.5rem)] font-bold leading-[1.08] tracking-[-0.035em] text-[#F4F7FB]">
                {detail.heroTitle}
              </h1>
              <p className="mt-5 max-w-[38rem] text-[clamp(1rem,0.3vw+0.92rem,1.1875rem)] leading-relaxed text-[#A9B9CC]">{detail.heroSubtitle}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a
                  href="#request-demo"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg px-6 text-[0.9375rem] font-semibold text-white transition-[filter] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25B5FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#030A14]"
                  style={{ background: theme.gradient }}
                >
                  {primaryCta}
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
                {isPms ? (
                  <Link
                    href="/consultation"
                    className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-white/20 bg-white/[0.04] px-6 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25B5FF]"
                  >
                    Discuss Your Clinic Requirements
                  </Link>
                ) : (
                  <a
                    href="#features"
                    className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-white/20 bg-white/[0.04] px-6 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25B5FF]"
                  >
                    Explore Capabilities
                  </a>
                )}
              </div>
            </div>
            <div className="min-w-0">
              <DashboardMock mock={detail.mock} category={category.id} label={visualLabel} className="lg:ml-auto lg:max-w-[620px]" />
            </div>
          </div>
        </div>
      </section>

      {/* On this page */}
      <nav aria-label="On this page" className="sticky top-[80px] z-30 border-b border-slate-200 bg-white/95 backdrop-blur sm:top-[84px] lg:top-[88px]">
        <div className={cn(container, 'flex gap-1 overflow-x-auto py-2 [scrollbar-width:none]')}>
          {onThisPage.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="shrink-0 rounded-full px-3 py-1.5 text-[0.8125rem] font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue"
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      {/* 3. Introduction */}
      <section id="overview" aria-labelledby="overview-heading" className={cn('scroll-mt-36 bg-white', sectionPad)}>
        <div className={cn(container, 'grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16')}>
          <div>
            <SectionHeader id="overview-heading" eyebrow="Overview" title={isPms ? 'One connected platform for your practice' : `Why businesses choose ${brandName}`} />
            <div className="mt-6 space-y-4 text-[1.0625rem] leading-[1.75] text-[#3E4A5C]">
              {detail.intro.map((p) => (
                <p key={p.slice(0, 32)}>{p}</p>
              ))}
            </div>
          </div>
          <aside className="rounded-2xl border border-slate-200 p-6" style={{ background: `linear-gradient(160deg, ${theme.soft}, #FFFFFF)` }} aria-label="At a glance">
            <p className="text-[0.6875rem] font-bold uppercase tracking-[0.14em]" style={{ color: theme.accent }}>
              At a glance
            </p>
            <dl className="mt-4 space-y-4 text-[0.9375rem]">
              <div>
                <dt className="font-semibold text-slate-900">Built for</dt>
                <dd className="mt-0.5 text-slate-600">{product ? product.industries.join(', ') : category.tagline}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-900">Access</dt>
                <dd className="mt-0.5 text-slate-600">Desktop and web; mobile where included in your scope</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-900">Delivery</dt>
                <dd className="mt-0.5 text-slate-600">Configured and extended for your requirements by HyperCode</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-900">Next step</dt>
                <dd className="mt-0.5">
                  <a href="#request-demo" className="font-semibold text-royal-blue hover:underline">
                    {isPms ? 'Book a free demo' : 'Request a free demo'}
                  </a>
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      {/* Category: solutions in this category */}
      {categoryItems && categoryItems.length > 0 && (
        <section id="solutions" aria-labelledby="solutions-heading" className={cn('scroll-mt-36 border-t border-slate-100 bg-[#F8FAFC]', sectionPad)}>
          <div className={container}>
            <SectionHeader id="solutions-heading" eyebrow="Solutions" title={`${category.name} solutions`} intro={category.tagline} />
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categoryItems.map((item) => (
                <SoftwareProductCard key={item.slug} item={item} as="h3" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Problems */}
      <section aria-labelledby="challenges-heading" className={cn('border-t border-slate-100 bg-white', sectionPad)}>
        <div className={container}>
          <SectionHeader id="challenges-heading" eyebrow="Challenges" title="Problems this solution is designed to solve" />
          <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {detail.problems.map((problem, i) => (
              <li key={problem.title} className="rounded-2xl border border-slate-200 bg-white p-6">
                <span className="text-sm font-bold tabular-nums" style={{ color: theme.accent }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-3 text-lg font-semibold leading-snug text-slate-900">{problem.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-slate-600">{problem.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Features */}
      <section id="features" aria-labelledby="features-heading" className={cn('scroll-mt-36 bg-[#071A3A] text-white', sectionPad)}>
        <div className={container}>
          <SectionHeader
            id="features-heading"
            eyebrow="Capabilities"
            tone="dark"
            title={isPms ? 'Everything your practice runs on' : `Key capabilities of ${brandName}`}
            intro="Capabilities are configured around your operations. Your exact scope is confirmed during a requirements review."
          />
          <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {caps.map((cap) => (
              <li key={cap.title} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full" style={{ background: theme.gradient }}>
                  <Check size={14} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[0.9375rem] font-semibold">{cap.title}</span>
                  {cap.description && <span className="mt-1 block text-sm text-[#B5C3D6]">{cap.description}</span>}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[0.8125rem] text-[#8FA3BA]">
            Availability: each capability is delivered through configuration or custom development for your business. Ask us which items are part of a standard implementation for your industry.
          </p>
        </div>
      </section>

      {/* 6. Workflow */}
      <section id="workflow" aria-labelledby="workflow-heading" className={cn('scroll-mt-36 bg-white', sectionPad)}>
        <div className={container}>
          <SectionHeader
            id="workflow-heading"
            eyebrow="Workflow"
            title={isPms ? 'From registration to follow-up' : 'How the workflow fits together'}
          />
          <ol className={cn('mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2', detail.workflow.length >= 6 ? 'lg:grid-cols-6' : 'lg:grid-cols-5')}>
            {detail.workflow.map((step, i) => (
              <li key={step.title} className="relative rounded-2xl border border-slate-200 bg-[#FBFCFE] p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white" style={{ background: theme.gradient }}>
                  {i + 1}
                </span>
                <h3 className="mt-4 text-base font-semibold leading-snug text-slate-900">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{step.text}</p>
                {i < detail.workflow.length - 1 && (
                  <ArrowRight size={16} aria-hidden="true" className="absolute -right-3 top-7 hidden text-slate-300 lg:block" />
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 7. Product visual / PMS modules */}
      <section id={isPms ? 'modules' : 'product-tour'} aria-labelledby="visual-heading" className={cn('scroll-mt-36 border-t border-slate-100 bg-[#F4F8FF]', sectionPad)}>
        <div className={container}>
          <SectionHeader
            id="visual-heading"
            eyebrow={isPms ? 'Modules' : 'Product tour'}
            title={isPms ? 'Healthcare PMS modules' : `A closer look at ${brandName}`}
            intro={
              isPms
                ? 'Ten connected modules cover the front desk, providers, patient information and billing. All visuals are product concepts that use fictional sample data.'
                : 'The illustration below is a product concept with sample data that shows how the main screens are organised. Your implementation is configured to your workflows.'
            }
          />
          {isPms ? (
            <div className="mt-10 grid gap-5 lg:grid-cols-2">
              {PMS_GROUPS.map((group) => (
                <div key={group.id} id={group.id} className="scroll-mt-40 rounded-2xl border border-slate-200 bg-white p-6">
                  <h3 className="text-lg font-bold text-slate-900">{group.title}</h3>
                  <p className="mt-1 text-[0.9375rem] text-slate-600">{group.text}</p>
                  <ul className="mt-5 space-y-3">
                    {HEALTHCARE_PMS_MODULES.filter((m) => m.group === group.id).map((module) => (
                      <li key={module.id} className="flex items-start gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style={{ background: theme.soft, color: theme.accent }}>
                          <SoftwareIcon name={module.icon} size={18} />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[0.9375rem] font-semibold text-slate-900">{module.title}</span>
                          <span className="block text-sm leading-relaxed text-slate-600">{module.description}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-10 grid items-center gap-8 lg:grid-cols-[1.3fr_0.7fr]">
              <DashboardMock mock={detail.mock} category={category.id} label={visualLabel} />
              <div>
                <h3 className="text-lg font-bold text-slate-900">Screens in this concept</h3>
                <ul className="mt-4 space-y-2.5">
                  {detail.mock.modules.map((m) => (
                    <li key={m} className="flex items-center gap-2.5 text-[0.9375rem] font-medium text-slate-700">
                      <span className="h-2 w-2 rounded-full" style={{ background: theme.accent }} aria-hidden="true" />
                      {m}
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-[0.8125rem] leading-relaxed text-slate-500">
                  Concept illustration, not a screenshot of a live customer system. Figures and names are fictional sample data.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 8. Benefits */}
      <section aria-labelledby="benefits-heading" className={cn('bg-white', sectionPad)}>
        <div className={container}>
          <SectionHeader id="benefits-heading" eyebrow="Benefits" title="What your business gains" />
          <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {detail.benefits.map((benefit) => (
              <li key={benefit.title} className="rounded-2xl p-6" style={{ background: theme.soft }}>
                <h3 className="text-lg font-semibold text-slate-900">{benefit.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-slate-600">{benefit.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 9. Integrations + 10. Platforms */}
      <section id="integrations" aria-labelledby="integrations-heading" className={cn('scroll-mt-36 border-t border-slate-100 bg-[#F8FAFC]', sectionPad)}>
        <div className={cn(container, 'grid gap-12 lg:grid-cols-2')}>
          <div>
            <SectionHeader id="integrations-heading" eyebrow="Integrations" title="Connects with the tools you use" />
            <ul className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
              {integrations.map((integration) => (
                <li key={integration.name} className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <span className="text-[0.9375rem] font-semibold text-slate-900">{integration.name}</span>
                  <span className="shrink-0 text-[0.75rem] font-semibold text-slate-500">
                    {FEATURE_STATUS_PUBLIC_LABEL[integration.status]}
                    {integration.note ? ` · ${integration.note}` : ''}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[0.8125rem] text-slate-500">Third-party integrations depend on the provider’s available interfaces and your account access.</p>
          </div>
          <div>
            <SectionHeader id="platforms-heading" eyebrow="Availability" title="Desktop, web and mobile access" />
            <ul className="mt-8 space-y-3">
              {[
                { icon: Monitor, label: 'Desktop', text: detail.platforms.desktop },
                { icon: Globe, label: 'Web', text: detail.platforms.web },
                { icon: Smartphone, label: 'Mobile', text: detail.platforms.mobile },
              ].map(({ icon: Icon, label, text }) => (
                <li key={label} className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ background: theme.soft, color: theme.accent }}>
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-semibold text-slate-900">{label}</span>
                    <span className="mt-0.5 block text-[0.9375rem] text-slate-600">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 11. Customization */}
      <section aria-labelledby="customization-heading" className={cn('bg-white', sectionPad)}>
        <div className={cn(container, 'grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr]')}>
          <SectionHeader
            id="customization-heading"
            eyebrow="Customization"
            title={isPms ? 'Request customized healthcare software' : 'Tailored to your business'}
            intro="HyperCode is a software engineering company first. When your process needs something different, we build it."
          />
          <div>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {detail.customization.map((item) => (
                <li key={item} className="flex items-start gap-3 rounded-xl border border-slate-200 p-4 text-[0.9375rem] font-medium text-slate-700">
                  <Wrench size={17} className="mt-0.5 shrink-0" style={{ color: theme.accent }} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <Link href="/solutions/custom-software-development" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-royal-blue hover:underline">
              About our custom software development services
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 12. FAQs */}
      <section id="faqs" aria-labelledby="faqs-heading" className={cn('scroll-mt-36 border-t border-slate-100 bg-[#F8FAFC]', sectionPad)}>
        <div className={cn(container, 'max-w-4xl')}>
          <SectionHeader id="faqs-heading" eyebrow="FAQs" title="Frequently asked questions" align="center" />
          <div className="mt-10 space-y-3">
            {detail.faqs.map((faq) => (
              <details key={faq.q} className="group rounded-xl border border-slate-200 bg-white open:shadow-sm">
                <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left text-[1rem] font-semibold text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-royal-blue [&::-webkit-details-marker]:hidden">
                  {faq.q}
                  <ChevronDown size={18} className="shrink-0 text-slate-400 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="px-5 pb-5 text-[0.9375rem] leading-relaxed text-slate-600">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 13. Related software */}
      {related.length > 0 && (
        <section aria-labelledby="related-heading" className={cn('bg-white', sectionPad)}>
          <div className={container}>
            <SectionHeader id="related-heading" eyebrow="Related software" title="You may also be interested in" />
            <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => {
                const relTheme = CATEGORY_THEME[item.category];
                return (
                  <li key={item.slug}>
                    <Link
                      href={item.href}
                      className="software-card group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue focus-visible:ring-offset-2"
                      style={{ ['--card-accent' as string]: relTheme.accent }}
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: relTheme.soft, color: relTheme.accent }}>
                        <SoftwareIcon name={item.icon} size={20} />
                      </span>
                      <span className="mt-3 text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-slate-400">{item.categoryName}</span>
                      <span className="mt-0.5 font-bold leading-snug text-slate-900">{item.name}</span>
                      <span className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">{item.summary}</span>
                      <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold" style={{ color: relTheme.accent }}>
                        Learn More
                        <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* 14. Demo CTA */}
      <section aria-labelledby="cta-heading" className="relative overflow-hidden" style={{ background: theme.gradient }}>
        <div className="pointer-events-none absolute inset-0 landing-grid-dark opacity-20" aria-hidden="true" />
        <div className={cn(container, 'relative flex flex-col items-start gap-6 py-12 text-white sm:py-14 lg:flex-row lg:items-center lg:justify-between')}>
          <div className="max-w-2xl">
            <h2 id="cta-heading" className="font-[family-name:var(--font-display)] text-[clamp(1.5rem,1vw+1.1rem,2.25rem)] font-bold leading-tight">
              {isPms ? 'See HyperCode Healthcare PMS in action' : `See ${displayName} in action`}
            </h2>
            <p className="mt-2 text-white/85">A HyperCode specialist will walk you through the workflows that matter to your business, using sample data.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a href="#request-demo" className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-white px-6 text-[0.9375rem] font-semibold text-slate-900 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent">
              {primaryCta}
              <ArrowRight size={16} aria-hidden="true" />
            </a>
            {isPms ? (
              <>
                <Link href="/consultation" className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-white/50 px-6 text-[0.9375rem] font-semibold text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                  Discuss Your Clinic Requirements
                </Link>
                <Link href="/solutions/custom-software-development" className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-white/50 px-6 text-[0.9375rem] font-semibold text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                  Request Customized Healthcare Software
                </Link>
              </>
            ) : (
              <Link href="/consultation" className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-white/50 px-6 text-[0.9375rem] font-semibold text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                Schedule a Free Consultation
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* 15. Form */}
      <section id="request-demo" aria-labelledby="request-demo-heading" className={cn('scroll-mt-36 bg-white', sectionPad)}>
        <div className={cn(container, 'grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16')}>
          <div>
            <SectionHeader
              id="request-demo-heading"
              eyebrow={isPms ? 'Book a demo' : 'Request a demo'}
              title={isPms ? 'Book a free Healthcare PMS demo' : `Request a free ${displayName} demo`}
              intro="Tell us about your business. We will tailor the walkthrough to your workflows and answer your questions."
            />
            <ol className="mt-8 space-y-4">
              {[
                ['Share your requirements', 'Complete the form with your business details and priorities.'],
                ['Talk to a specialist', 'We confirm your needs and the right product scope.'],
                ['See a tailored demo', 'A walkthrough using sample data, focused on your workflows.'],
              ].map(([title, text], i) => (
                <li key={title} className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white" style={{ background: theme.gradient }}>
                    {i + 1}
                  </span>
                  <span>
                    <span className="block font-semibold text-slate-900">{title}</span>
                    <span className="block text-sm text-slate-600">{text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-[#FBFCFE] p-5 shadow-sm sm:p-8">
            <DemoRequestForm softwareGroups={softwareGroups} defaultSoftware={demoPreselect} idPrefix={`demo-${product?.slug ?? category.slug}`} />
          </div>
        </div>
      </section>

      {/* 16. Internal links */}
      <section aria-labelledby="learn-more-heading" className={cn('border-t border-slate-100 bg-[#F8FAFC]', sectionPad)}>
        <div className={container}>
          <SectionHeader id="learn-more-heading" eyebrow="Keep exploring" title="Learn more" />
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.1em] text-slate-500">
                <Layers3 size={16} aria-hidden="true" />
                Other software categories
              </h3>
              <ul className="mt-4 space-y-2">
                {otherCategories.map((c) => (
                  <li key={c.id}>
                    <Link href={getCategoryHref(c)} className="font-semibold text-slate-800 hover:text-royal-blue">
                      {c.flagshipName}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/software" className="font-semibold text-royal-blue hover:underline">
                    All software solutions
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.1em] text-slate-500">
                <Wrench size={16} aria-hidden="true" />
                Related services
              </h3>
              <ul className="mt-4 space-y-2">
                {(detail.services ?? [{ label: 'Custom Software Development', href: '/solutions/custom-software-development' }]).map((s) => (
                  <li key={s.href}>
                    <Link href={s.href} className="font-semibold text-slate-800 hover:text-royal-blue">
                      {s.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/consultation" className="font-semibold text-slate-800 hover:text-royal-blue">
                    Schedule a consultation
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.1em] text-slate-500">
                {insights.length ? <BookOpen size={16} aria-hidden="true" /> : <MessageSquare size={16} aria-hidden="true" />}
                {insights.length ? 'Articles' : 'Talk to us'}
              </h3>
              <ul className="mt-4 space-y-2">
                {insights.length ? (
                  insights.map((a) => (
                    <li key={a.slug}>
                      <Link href={`/insights/${a.slug}`} className="font-semibold text-slate-800 hover:text-royal-blue">
                        {a.title}
                      </Link>
                    </li>
                  ))
                ) : (
                  <>
                    <li>
                      <Link href="/contact" className="font-semibold text-slate-800 hover:text-royal-blue">
                        Contact HyperCode
                      </Link>
                    </li>
                    <li>
                      <Link href="/insights" className="font-semibold text-slate-800 hover:text-royal-blue">
                        Read our articles
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
