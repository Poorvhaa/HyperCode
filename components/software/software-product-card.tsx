import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { getDemoHref, type SoftwareListItem } from '@/lib/software/links';
import { SoftwareIcon } from './software-icon';
import { CATEGORY_THEME } from './category-theme';

type HeadingTag = 'h2' | 'h3' | 'h4';

/** Directory / related-software card. Client-safe: takes the light SoftwareListItem model. */
export function SoftwareProductCard({
  item,
  as: Heading = 'h3',
  showDemo = true,
}: {
  item: SoftwareListItem;
  as?: HeadingTag;
  showDemo?: boolean;
}) {
  const theme = CATEGORY_THEME[item.category];

  return (
    <article
      className="software-card group relative flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5"
      style={{ ['--card-accent' as string]: theme.accent }}
    >
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={{ background: theme.soft, color: theme.accent }}>
          <SoftwareIcon name={item.icon} size={21} />
        </span>
        <div className="min-w-0">
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-slate-400">{item.categoryName}</p>
          <Heading className="mt-0.5 text-base font-bold leading-snug text-slate-900">{item.name}</Heading>
        </div>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.summary}</p>
      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={`${item.name} capabilities`}>
        {item.capabilities.map((cap) => (
          <li key={cap} className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[0.75rem] font-medium text-slate-600">
            {cap}
          </li>
        ))}
      </ul>
      {item.includedIn && <p className="mt-3 text-[0.75rem] font-medium text-slate-500">Included in {item.includedIn}</p>}
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-4">
        <Link
          href={item.href}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue focus-visible:ring-offset-2"
          style={{ color: theme.accent }}
          aria-label={`Learn more about ${item.name}`}
        >
          Learn More
          <ArrowRight size={14} aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
        {showDemo && (
          <Link
            href={getDemoHref(item.demoValue)}
            className="inline-flex min-h-[40px] items-center rounded text-sm font-semibold text-slate-600 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue focus-visible:ring-offset-2"
            aria-label={`Request a demo of ${item.name}`}
          >
            Request Demo
          </Link>
        )}
      </div>
    </article>
  );
}
