'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { BUSINESS_CAPABILITIES } from '@/lib/software/capabilities';
import { SOFTWARE_CATEGORY_IDS } from '@/lib/software/links';
import type { SoftwareCategoryId } from '@/lib/software/types';
import { SoftwareIcon } from './software-icon';
import { CATEGORY_THEME } from './category-theme';
import { cn } from '@/lib/utils';

type Filter = 'all' | SoftwareCategoryId;

/**
 * Section 10 — "Powerful Capabilities. Built Around Your Business."
 * Each capability lists the product categories it applies to, so no capability
 * is presented as part of every product.
 */
export function CapabilitiesSection({ initialFilter = 'all' }: { initialFilter?: Filter }) {
  const t = useTranslations('SoftwareSections.capabilities');
  const tNav = useTranslations('Navigation');
  const [filter, setFilter] = useState<Filter>(initialFilter);

  const items = useMemo(
    () => (filter === 'all' ? BUSINESS_CAPABILITIES : BUSINESS_CAPABILITIES.filter((c) => c.categories.includes(filter))),
    [filter],
  );

  const filters: { id: Filter; label: string }[] = [
    { id: 'all', label: t('all') },
    ...SOFTWARE_CATEGORY_IDS.map((id) => ({ id: id as Filter, label: tNav(`softwareCategories.${id}`) })),
  ];

  return (
    <section
      data-section-theme="light"
      aria-labelledby="capabilities-heading"
      className="relative w-full max-w-full min-w-0 overflow-x-clip border-b landing-divider-light bg-white text-[#08162D]"
    >
      <div className="relative mx-auto max-w-[90rem] min-w-0 px-5 py-14 sm:px-8 sm:py-16 lg:px-12 lg:py-20 xl:px-16">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-3xl">
            <p className="landing-eyebrow landing-eyebrow-light">
              <span className="mr-2 text-[#B0BAC8]">//</span>
              {t('eyebrow')}
            </p>
            <h2 id="capabilities-heading" className="mt-5 landing-headline text-[#08162D]">
              {t('title')}
            </h2>
            <p className="mt-5 max-w-[40rem] landing-lead text-[#5A6578]">{t('description')}</p>
          </div>
          <div role="group" aria-label={t('filterLabel')} className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={cn(
                  'min-h-[40px] rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue focus-visible:ring-offset-2',
                  filter === f.id
                    ? 'border-[#08162D] bg-[#08162D] text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900',
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
          {items.map((cap) => (
            <li key={cap.title} className="flex min-w-0 items-start gap-3 rounded-xl border border-slate-200 bg-[#FBFCFE] p-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#145BFF]">
                <SoftwareIcon name={cap.icon} size={18} />
              </span>
              <div className="min-w-0">
                <h3 className="text-[0.9375rem] font-semibold leading-snug text-slate-900">{cap.title}</h3>
                <p className="mt-1.5 flex flex-wrap gap-1">
                  <span className="sr-only">{t('relevantFor')}: </span>
                  {cap.categories.map((id) => (
                    <span
                      key={id}
                      className="rounded px-1.5 py-0.5 text-[0.6875rem] font-semibold"
                      style={{ background: CATEGORY_THEME[id].soft, color: CATEGORY_THEME[id].accent }}
                    >
                      {tNav(`softwareCategories.${id}`)}
                    </span>
                  ))}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-6 max-w-4xl text-[0.8125rem] leading-relaxed text-slate-500">{t('note')}</p>
      </div>
    </section>
  );
}
