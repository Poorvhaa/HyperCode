import { ArrowRight, Check } from 'lucide-react';
import { Link } from '@/i18n/routing';
import type { SoftwareCategory } from '@/lib/software/types';
import { getDemoHref, publicCapabilities } from '@/lib/software/catalog';
import { SoftwareIcon } from './software-icon';
import { DashboardMock } from './dashboard-mock';
import { CATEGORY_THEME } from './category-theme';
import { cn } from '@/lib/utils';

type HeadingTag = 'h2' | 'h3' | 'h4';

/** Flagship product card (Retail ERP, Distribution ERP, Manufacturing ERP, Healthcare PMS). */
export function FlagshipSoftwareCard({
  category,
  as: Heading = 'h3',
  maxCapabilities = 8,
  className,
}: {
  category: SoftwareCategory;
  as?: HeadingTag;
  maxCapabilities?: number;
  className?: string;
}) {
  const theme = CATEGORY_THEME[category.id];
  const caps = publicCapabilities(category.flagshipCapabilities);
  const shown = caps.slice(0, maxCapabilities);
  const remaining = caps.length - shown.length;
  const isHealthcare = category.id === 'healthcare';

  return (
    <article
      className={cn(
        'software-card group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-slate-200 bg-white',
        className,
      )}
      style={{ ['--card-accent' as string]: theme.accent }}
    >
      <div className="relative overflow-hidden px-5 pt-5 sm:px-6 sm:pt-6" style={{ background: `linear-gradient(180deg, ${theme.soft} 0%, #FFFFFF 100%)` }}>
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-25 blur-3xl"
          style={{ background: theme.gradient }}
          aria-hidden="true"
        />
        <div className="software-card-visual relative">
          <DashboardMock mock={category.detail.mock} category={category.id} variant="compact" label={category.visualAlt} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
            style={{ background: theme.gradient }}
          >
            <SoftwareIcon name={category.icon} size={20} />
          </span>
          <div className="min-w-0">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em]" style={{ color: theme.accent }}>
              {isHealthcare ? 'Flagship · Healthcare' : category.name}
            </p>
            <Heading className="mt-0.5 text-xl font-bold leading-tight tracking-tight text-slate-900">{category.flagshipName}</Heading>
            {category.flagshipFullName && (
              <p className="mt-0.5 text-[0.8125rem] font-medium text-slate-500">{category.flagshipFullName}</p>
            )}
          </div>
        </div>

        <p className="text-[0.9375rem] leading-relaxed text-slate-600">{category.description}</p>

        <ul className="grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2" aria-label={`${category.flagshipName} capabilities`}>
          {shown.map((cap) => (
            <li key={cap.title} className="flex items-start gap-2 text-[0.8125rem] font-medium text-slate-700">
              <Check size={14} className="mt-0.5 shrink-0" style={{ color: theme.accent }} aria-hidden="true" />
              <span>{cap.title}</span>
            </li>
          ))}
          {remaining > 0 && (
            <li className="text-[0.8125rem] font-semibold" style={{ color: theme.accent }}>
              +{remaining} more capabilities
            </li>
          )}
        </ul>

        <div className="mt-auto flex flex-col gap-2.5 pt-2 sm:flex-row sm:flex-wrap">
          <Link
            href={category.flagshipHref}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold text-white transition-[filter,transform] duration-200 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue focus-visible:ring-offset-2"
            style={{ background: theme.gradient }}
          >
            {category.exploreLabel}
            <ArrowRight size={15} aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
          <Link
            href={getDemoHref(category.flagshipName)}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue focus-visible:ring-offset-2"
          >
            {category.demoLabel}
          </Link>
        </div>
      </div>
    </article>
  );
}
