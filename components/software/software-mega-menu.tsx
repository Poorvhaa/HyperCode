'use client';

import { useState, type KeyboardEvent } from 'react';
import { useTranslations } from 'next-intl';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronDown, Sparkles } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { HEALTHCARE_PMS_SLUG, SOFTWARE_DEMO_PATH } from '@/lib/software/links';
import { SoftwareIcon } from './software-icon';
import { useSoftwareNav } from './software-nav-context';
import { CATEGORY_THEME } from './category-theme';
import { cn } from '@/lib/utils';

function isHrefActive(pathname: string, href: string) {
  const path = href.split('#')[0];
  return pathname === path;
}

/** Arrow-key movement between links inside a menu container. */
export function handleMenuArrowKeys(event: KeyboardEvent<HTMLElement>) {
  const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
  if (!keys.includes(event.key)) return;
  const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>('a[href]'));
  if (!links.length) return;
  const index = links.indexOf(document.activeElement as HTMLAnchorElement);
  let next = index;
  if (event.key === 'ArrowDown') next = index < 0 ? 0 : (index + 1) % links.length;
  if (event.key === 'ArrowUp') next = index <= 0 ? links.length - 1 : index - 1;
  if (event.key === 'Home') next = 0;
  if (event.key === 'End') next = links.length - 1;
  event.preventDefault();
  links[next]?.focus();
}

/** Desktop Software mega-menu panel content (positioning handled by Navigation). */
export function SoftwareMegaMenuPanel({
  id,
  pathname,
  onNavigate,
}: {
  id: string;
  pathname: string;
  onNavigate: () => void;
}) {
  const t = useTranslations('Navigation');
  const categories = useSoftwareNav();

  return (
    <div
      id={id}
      role="region"
      aria-label={t('softwareMenu')}
      onKeyDown={handleMenuArrowKeys}
      className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-[0_18px_50px_-18px_rgba(8,22,45,0.28)]"
    >
      <div className="flex max-h-[calc(100vh-88px-20px)]">
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto custom-menu-scrollbar">
          <div className="grid grid-cols-4 items-start gap-x-5 px-5 pb-3 pt-4 xl:gap-x-6 xl:px-6">
            {categories.map((category) => {
              const theme = CATEGORY_THEME[category.id];
              const isHealthcare = category.id === 'healthcare';
              const listed = isHealthcare ? category.products.filter((p) => p.slug !== HEALTHCARE_PMS_SLUG) : category.products;
              const categoryHref = category.href;
              return (
                <div key={category.id} className="min-w-0">
                  <Link
                    href={categoryHref}
                    onClick={onNavigate}
                    className="group mb-2 flex items-center gap-2 border-b border-slate-100 pb-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue focus-visible:ring-offset-1 rounded-sm"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white" style={{ background: theme.gradient }}>
                      <SoftwareIcon name={category.icon} size={15} />
                    </span>
                    <span className="min-w-0 text-[0.6875rem] font-bold uppercase tracking-[0.1em] text-slate-800 group-hover:text-royal-blue">
                      {t(`softwareCategories.${category.id}`)}
                    </span>
                    <ArrowRight size={12} aria-hidden="true" className="ml-auto shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-royal-blue" />
                  </Link>

                  {isHealthcare && (
                    <Link
                      href={`/software/${HEALTHCARE_PMS_SLUG}`}
                      onClick={onNavigate}
                      aria-current={isHrefActive(pathname, `/software/${HEALTHCARE_PMS_SLUG}`) ? 'page' : undefined}
                      className="group mb-2 block rounded-lg border border-[#009640]/25 bg-[linear-gradient(135deg,#ECF9F1_0%,#EAF6FF_100%)] p-3 transition-shadow hover:shadow-[0_8px_24px_-12px_rgba(0,150,64,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009640] focus-visible:ring-offset-1"
                    >
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#009640] px-1.5 py-px text-[0.5625rem] font-bold uppercase tracking-[0.08em] text-white">
                        <Sparkles size={9} aria-hidden="true" />
                        {t('flagship')}
                      </span>
                      <span className="mt-1.5 block text-[0.875rem] font-bold leading-snug text-slate-900 group-hover:text-[#008A3B]">
                        HyperCode Healthcare PMS
                      </span>
                      <span className="mt-0.5 block text-[0.75rem] leading-snug text-slate-600">Practice Management System</span>
                    </Link>
                  )}

                  <ul className="space-y-0">
                    {listed.map((product) => {
                      const href = product.href;
                      const active = isHrefActive(pathname, href);
                      return (
                        <li key={product.slug}>
                          <Link
                            href={href}
                            onClick={onNavigate}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                              'group -mx-1.5 flex items-center gap-1.5 rounded-md px-1.5 py-[0.3125rem] text-[0.8125rem] font-medium leading-snug transition-[color,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue focus-visible:ring-offset-1 xl:text-[0.84375rem]',
                              active ? 'bg-royal-blue/[0.06] font-semibold text-royal-blue' : 'text-slate-700 hover:bg-slate-50 hover:text-royal-blue',
                            )}
                          >
                            <span className="min-w-0 flex-1">{product.label}</span>
                            <ArrowRight
                              size={12}
                              aria-hidden="true"
                              className="shrink-0 text-royal-blue opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:opacity-100 group-focus-visible:opacity-100"
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-slate-100 bg-slate-50/70 px-5 py-2.5 xl:px-6">
            <Link
              href="/software"
              onClick={onNavigate}
              className="group inline-flex min-h-[36px] items-center gap-1.5 text-[0.875rem] font-semibold text-royal-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue focus-visible:ring-offset-1 rounded-sm"
            >
              {t('viewAllSoftware')}
              <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <span className="hidden text-[0.75rem] text-slate-500 xl:inline">Retail · Distribution · Manufacturing · Healthcare</span>
          </div>
        </div>

        <aside className="relative flex w-[14rem] shrink-0 flex-col overflow-hidden bg-[#071A3A] p-5 text-white xl:w-[15.5rem]">
          <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(37,181,255,0.45),transparent_70%)]" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(72,185,0,0.35),transparent_70%)]" aria-hidden="true" />
          <p className="relative text-[1.0625rem] font-bold leading-snug">{t('softwarePromoTitle')}</p>
          <p className="relative mt-2 text-[0.8125rem] leading-relaxed text-[#B5C3D6]">{t('softwarePromoText')}</p>
          <Link
            href={SOFTWARE_DEMO_PATH}
            onClick={onNavigate}
            className="relative mt-auto inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#145BFF] to-[#009640] px-4 text-[0.8125rem] font-semibold text-white transition-[filter] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#071A3A]"
          >
            {t('softwarePromoCta')}
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </div>
  );
}

/** Mobile Software accordion with category sub-accordions. */
export function MobileSoftwareAccordion({
  onNavigate,
  isActive,
}: {
  onNavigate: () => void;
  isActive: boolean;
}) {
  const t = useTranslations('Navigation');
  const categories = useSoftwareNav();
  const [open, setOpen] = useState(false);
  const [openCategory, setOpenCategory] = useState<string | null>('healthcare');

  return (
    <div className="border-b border-slate-100">
      <div className="flex items-center">
        <Link
          href="/software"
          onClick={onNavigate}
          className={cn('flex-1 py-3.5 text-[0.9375rem] font-semibold', isActive ? 'text-royal-blue' : 'text-slate-900')}
          aria-current={isActive ? 'page' : undefined}
        >
          {t('software')}
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-software-categories"
          aria-label={t('showSoftwareCategories')}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue"
        >
          <ChevronDown size={18} className={cn('transition-transform duration-150', open && 'rotate-180')} aria-hidden="true" />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="mobile-software-categories"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="space-y-1 pb-3 pl-1">
              <Link
                href={`/software/${HEALTHCARE_PMS_SLUG}`}
                onClick={onNavigate}
                className="mb-1 flex min-h-[44px] items-center gap-3 rounded-lg border border-[#009640]/25 bg-[linear-gradient(135deg,#ECF9F1_0%,#EAF6FF_100%)] px-3 py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009640]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#009640] text-white">
                  <SoftwareIcon name="heart-pulse" size={16} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[0.875rem] font-bold text-slate-900">HyperCode Healthcare PMS</span>
                  <span className="block text-[0.75rem] text-slate-600">{t('flagship')} · Practice Management System</span>
                </span>
              </Link>

              {categories.map((category) => {
                const isCategoryOpen = openCategory === category.id;
                const isHealthcare = category.id === 'healthcare';
                // Healthcare leads with the PMS flagship itself, so the PMS product entry is not listed twice.
                const products = isHealthcare ? category.products.filter((p) => p.slug !== HEALTHCARE_PMS_SLUG) : category.products;
                const leadHref = isHealthcare ? `/software/${HEALTHCARE_PMS_SLUG}` : category.href;
                const panelId = `mobile-software-${category.id}`;
                return (
                  <div key={category.id}>
                    <button
                      type="button"
                      onClick={() => setOpenCategory(isCategoryOpen ? null : category.id)}
                      aria-expanded={isCategoryOpen}
                      aria-controls={panelId}
                      className={cn(
                        'flex w-full min-h-[44px] items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-[0.875rem] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-royal-blue',
                        isCategoryOpen ? 'bg-royal-blue/5 text-royal-blue' : 'text-slate-700',
                      )}
                    >
                      <span className="flex min-w-0 flex-1 items-center gap-2">
                        <SoftwareIcon name={category.icon} size={16} className="shrink-0" style={{ color: CATEGORY_THEME[category.id].accent }} />
                        {t(`softwareCategories.${category.id}`)}
                        <span className="text-[0.75rem] font-medium text-slate-400">({category.products.length})</span>
                      </span>
                      <ChevronDown size={16} className={cn('shrink-0 transition-transform duration-150', isCategoryOpen && 'rotate-180')} aria-hidden="true" />
                    </button>
                    <AnimatePresence initial={false}>
                      {isCategoryOpen && (
                        <motion.div
                          id={panelId}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.18 }}
                          className="overflow-hidden"
                        >
                          <div className="space-y-0.5 pb-2 pl-3">
                            <Link
                              href={leadHref}
                              onClick={onNavigate}
                              className="block min-h-[44px] rounded-lg px-3 py-2.5 text-[0.875rem] font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue"
                            >
                              {category.flagshipName}
                            </Link>
                            {products.map((product) => (
                              <Link
                                key={product.slug}
                                href={product.href}
                                onClick={onNavigate}
                                className="block min-h-[44px] rounded-lg px-3 py-2.5 text-[0.875rem] font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-royal-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue"
                              >
                                {product.label}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}

              <Link href="/software" onClick={onNavigate} className="mt-1 block min-h-[44px] px-3 py-2.5 text-[0.875rem] font-semibold text-royal-blue">
                {t('viewAllSoftware')}
              </Link>
              <Link
                href={SOFTWARE_DEMO_PATH}
                onClick={onNavigate}
                className="mx-3 flex min-h-[44px] items-center justify-center rounded-lg bg-gradient-to-r from-[#145BFF] to-[#009640] px-4 text-[0.875rem] font-semibold text-white"
              >
                {t('softwarePromoCta')}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
