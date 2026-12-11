import { ChevronRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import type { Crumb } from '@/lib/software/seo';
import { cn } from '@/lib/utils';

/** Visible breadcrumb trail; pair with breadcrumbSchema() for structured data. */
export function SoftwareBreadcrumbs({ crumbs, tone = 'dark' }: { crumbs: Crumb[]; tone?: 'dark' | 'light' }) {
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[0.8125rem]">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <li key={crumb.path} className="flex min-w-0 items-center gap-1.5">
              {last ? (
                <span aria-current="page" className={cn('truncate font-semibold', tone === 'dark' ? 'text-white' : 'text-slate-900')}>
                  {crumb.name}
                </span>
              ) : (
                <>
                  <Link
                    href={crumb.path}
                    className={cn(
                      'rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25B5FF]',
                      tone === 'dark' ? 'text-[#8FA3BA] hover:text-white' : 'text-slate-500 hover:text-royal-blue',
                    )}
                  >
                    {crumb.name}
                  </Link>
                  <ChevronRight size={13} aria-hidden="true" className={tone === 'dark' ? 'text-[#4A5D75]' : 'text-slate-300'} />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
