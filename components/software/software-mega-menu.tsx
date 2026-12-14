'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useTranslations } from 'next-intl';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Blocks,
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  Boxes,
  Factory,
  GraduationCap,
  HeartPulse,
  Hotel,
  Landmark,
  MessageSquareText,
  Sparkles,
  Store,
  Tractor,
  Truck,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { Link } from '@/i18n/routing';
import { useSoftwareNav } from './software-nav-context';
import type { PortfolioCategoryId, PortfolioNavCategory, PortfolioNavItem } from '@/lib/software/portfolio/types';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Category presentation                                               */
/* ------------------------------------------------------------------ */

const BLUE = 'linear-gradient(135deg, #145BFF 0%, #25B5FF 100%)';
const TEAL = 'linear-gradient(135deg, #0E7FD6 0%, #2DBD8F 100%)';
const INDIGO = 'linear-gradient(135deg, #1D3FB8 0%, #145BFF 100%)';
const GREEN = 'linear-gradient(135deg, #009640 0%, #48B900 100%)';

const CATEGORY_UI: Record<PortfolioCategoryId, { icon: LucideIcon; gradient: string }> = {
  retail: { icon: Store, gradient: BLUE },
  distribution: { icon: Boxes, gradient: TEAL },
  manufacturing: { icon: Factory, gradient: INDIGO },
  healthcare: { icon: HeartPulse, gradient: GREEN },
  hospitality: { icon: Hotel, gradient: BLUE },
  'real-estate': { icon: Building2, gradient: INDIGO },
  education: { icon: GraduationCap, gradient: TEAL },
  logistics: { icon: Truck, gradient: BLUE },
  finance: { icon: Landmark, gradient: INDIGO },
  agriculture: { icon: Tractor, gradient: GREEN },
  energy: { icon: Zap, gradient: TEAL },
  'professional-services': { icon: BriefcaseBusiness, gradient: INDIGO },
  enterprise: { icon: Blocks, gradient: BLUE },
};

function isHrefActive(pathname: string, href: string) {
  return pathname === href.split(/[#?]/)[0];
}

function initialCategory(categories: PortfolioNavCategory[], pathname: string): PortfolioCategoryId {
  const match = categories.find((c) => c.href === pathname || c.items.some((i) => i.kind === 'page' && isHrefActive(pathname, i.href)));
  return match?.id ?? categories[0]?.id ?? 'retail';
}

/** Arrow-key movement between focusable elements inside one zone. */
function moveWithin(zone: HTMLElement | null, key: string, selector = 'a[href], button') {
  if (!zone) return false;
  const items = Array.from(zone.querySelectorAll<HTMLElement>(selector));
  if (!items.length) return false;
  const index = items.indexOf(document.activeElement as HTMLElement);
  let next = index;
  if (key === 'ArrowDown') next = index < 0 ? 0 : (index + 1) % items.length;
  else if (key === 'ArrowUp') next = index <= 0 ? items.length - 1 : index - 1;
  else if (key === 'Home') next = 0;
  else if (key === 'End') next = items.length - 1;
  else return false;
  items[next]?.focus();
  return true;
}

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

function StatusBadge({ item, tone = 'light' }: { item: PortfolioNavItem; tone?: 'light' | 'dark' }) {
  const t = useTranslations('Navigation.portfolio');
  if (item.status === 'flagship') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#009640] px-1.5 py-px text-[0.5625rem] font-bold uppercase tracking-[0.08em] text-white">
        <Sparkles size={9} aria-hidden="true" />
        {t('badge.flagship')}
      </span>
    );
  }
  if (item.family) {
    return (
      <span
        className={cn(
          'inline-flex shrink-0 items-center rounded-full border px-1.5 py-px text-[0.5625rem] font-bold uppercase tracking-[0.08em]',
          tone === 'dark' ? 'border-[#7FB2FF]/50 text-[#B9D3FF]' : 'border-royal-blue/30 text-royal-blue',
        )}
      >
        {t('badge.family')}
      </span>
    );
  }
  if (item.status === 'integration') {
    return (
      <span
        className={cn(
          'inline-flex shrink-0 items-center rounded-full px-1.5 py-px text-[0.5625rem] font-bold uppercase tracking-[0.08em]',
          tone === 'dark' ? 'bg-white/10 text-[#C9D6E8]' : 'bg-slate-100 text-slate-600',
        )}
      >
        {t('badge.integration')}
      </span>
    );
  }
  return null;
}

function statusLine(item: PortfolioNavItem, t: ReturnType<typeof useTranslations>) {
  if (item.status === null) return t('statusPending');
  return t(`status.${item.status}`);
}

/* ------------------------------------------------------------------ */
/* Desktop panel                                                       */
/* ------------------------------------------------------------------ */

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
  const tp = useTranslations('Navigation.portfolio');
  const nav = useSoftwareNav();
  const [activeId, setActiveId] = useState<PortfolioCategoryId>(() => initialCategory(nav.categories, pathname));
  const [previewId, setPreviewId] = useState<string | null>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const asideRef = useRef<HTMLElement>(null);

  useEffect(() => () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
  }, []);

  const active = nav.categories.find((c) => c.id === activeId) ?? nav.categories[0];
  if (!active) return null;
  const ui = CATEGORY_UI[active.id];
  const ActiveIcon = ui.icon;
  const categoryName = tp(`categories.${active.id}`);
  const preview = previewId
    ? active.items.find((i) => i.id === previewId) ?? active.related.find((i) => i.id === previewId) ?? null
    : null;
  const spotlight = preview ?? active.featured ?? null;
  const half = Math.ceil(active.items.length / 2);
  const columns = active.items.length > 8 ? [active.items.slice(0, half), active.items.slice(half)] : [active.items];

  const select = (next: PortfolioCategoryId) => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    setActiveId(next);
    setPreviewId(null);
  };

  const onTabsKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      listRef.current?.querySelector<HTMLElement>('a[href]')?.focus();
      return;
    }
    if (moveWithin(tabsRef.current, event.key, '[role="tab"]')) event.preventDefault();
  };

  const onListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      tabsRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus();
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      asideRef.current?.querySelector<HTMLElement>('a[href]')?.focus();
      return;
    }
    if (moveWithin(listRef.current, event.key)) event.preventDefault();
  };

  const onAsideKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      listRef.current?.querySelector<HTMLElement>('a[href]')?.focus();
      return;
    }
    if (moveWithin(asideRef.current, event.key)) event.preventDefault();
  };

  return (
    <div
      id={id}
      role="region"
      aria-label={t('softwareMenu')}
      className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-[0_18px_50px_-18px_rgba(8,22,45,0.28)]"
    >
      <div className="flex max-h-[calc(100vh-88px-70px)] min-h-0">
        {/* Left: industries */}
        <div className="flex w-[15.5rem] shrink-0 flex-col border-r border-slate-200/70 bg-slate-50/80 xl:w-[17.25rem]">
          <p className="px-4 pb-1.5 pt-3.5 text-[0.625rem] font-bold uppercase tracking-[0.14em] text-slate-500">{tp('industries')}</p>
          <div
            ref={tabsRef}
            role="tablist"
            aria-orientation="vertical"
            aria-label={tp('industries')}
            onKeyDown={onTabsKeyDown}
            className="custom-menu-scrollbar min-h-0 flex-1 space-y-px overflow-y-auto px-2 pb-3"
          >
            {nav.categories.map((category) => {
              const selected = category.id === active.id;
              const Icon = CATEGORY_UI[category.id].icon;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  id={`${id}-tab-${category.id}`}
                  aria-selected={selected}
                  aria-controls={`${id}-tabpanel`}
                  tabIndex={selected ? 0 : -1}
                  data-software-menu-entry={selected ? '' : undefined}
                  onClick={() => select(category.id)}
                  onFocus={() => {
                    if (!selected) select(category.id);
                  }}
                  onMouseEnter={() => {
                    if (hoverTimer.current) clearTimeout(hoverTimer.current);
                    hoverTimer.current = setTimeout(() => select(category.id), 90);
                  }}
                  onMouseLeave={() => {
                    if (hoverTimer.current) clearTimeout(hoverTimer.current);
                  }}
                  className={cn(
                    'group flex w-full items-center gap-2.5 rounded-lg px-2 py-[0.3125rem] text-left text-[0.8125rem] font-semibold leading-tight transition-[background-color,color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue',
                    selected
                      ? 'bg-white text-royal-blue shadow-[0_1px_3px_rgba(8,22,45,0.08)] ring-1 ring-slate-200/80'
                      : 'text-slate-700 hover:bg-white/80 hover:text-slate-900',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors',
                      selected ? 'text-white' : 'bg-white text-slate-500 ring-1 ring-slate-200/80 group-hover:text-royal-blue',
                    )}
                    style={selected ? { background: CATEGORY_UI[category.id].gradient } : undefined}
                  >
                    <Icon size={15} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">{tp(`categories.${category.id}`)}</span>
                  <span className={cn('shrink-0 text-[0.6875rem] font-medium tabular-nums', selected ? 'text-royal-blue/70' : 'text-slate-400')}>
                    {category.items.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Middle: solutions for the selected industry */}
        <div
          role="tabpanel"
          id={`${id}-tabpanel`}
          aria-labelledby={`${id}-tab-${active.id}`}
          className="flex min-w-0 flex-1 flex-col"
        >
          <div className="flex items-start gap-3 border-b border-slate-100 px-5 pb-3 pt-4 xl:px-6">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white" style={{ background: ui.gradient }}>
              <ActiveIcon size={18} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[0.9375rem] font-bold leading-tight text-slate-900">{categoryName}</p>
              <p className="mt-0.5 text-[0.75rem] leading-snug text-slate-500">{tp(`descriptions.${active.id}`)}</p>
            </div>
            <span className="mt-0.5 shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[0.6875rem] font-semibold text-slate-600">
              {tp('solutionsCount', { count: active.items.length })}
            </span>
          </div>

          <div
            ref={listRef}
            onKeyDown={onListKeyDown}
            onMouseLeave={() => setPreviewId(null)}
            className="custom-menu-scrollbar min-h-0 flex-1 overflow-y-auto px-3 py-2.5 xl:px-4"
          >
            <div className={cn('grid gap-x-3', columns.length > 1 ? 'grid-cols-2' : 'grid-cols-1 max-w-[22rem]')}>
              {columns.map((column, ci) => (
                <ul key={ci} className="space-y-px">
                  {column.map((item) => {
                    const current = item.kind === 'page' && isHrefActive(pathname, item.href);
                    return (
                      <li key={item.id}>
                        <Link
                          href={item.href}
                          onClick={onNavigate}
                          onMouseEnter={() => setPreviewId(item.id)}
                          onFocus={() => setPreviewId(item.id)}
                          aria-current={current ? 'page' : undefined}
                          className={cn(
                            'group flex min-h-[34px] items-center gap-2 rounded-md px-2 py-1.5 text-[0.8125rem] font-medium leading-snug transition-[color,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue',
                            current
                              ? 'bg-royal-blue/[0.06] font-semibold text-royal-blue'
                              : previewId === item.id
                                ? 'bg-slate-50 text-royal-blue'
                                : 'text-slate-700 hover:bg-slate-50 hover:text-royal-blue',
                            item.status === 'flagship' && 'font-semibold text-slate-900',
                          )}
                        >
                          <span className="min-w-0 flex-1">{item.label}</span>
                          <StatusBadge item={item} />
                          {item.kind === 'consult' ? (
                            <>
                              <MessageSquareText
                                size={13}
                                aria-hidden="true"
                                className="shrink-0 text-slate-300 transition-colors group-hover:text-royal-blue group-focus-visible:text-royal-blue"
                              />
                              <span className="sr-only">{tp('consultHint')}</span>
                            </>
                          ) : (
                            <ArrowRight
                              size={12}
                              aria-hidden="true"
                              className="shrink-0 text-royal-blue opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:opacity-100 group-focus-visible:opacity-100"
                            />
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-slate-100 px-5 py-2 xl:px-6">
            <p className="flex items-center gap-3 text-[0.6875rem] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <ArrowRight size={11} aria-hidden="true" className="text-royal-blue" />
                {tp('legendPage')}
              </span>
              <span className="inline-flex items-center gap-1">
                <MessageSquareText size={11} aria-hidden="true" className="text-slate-400" />
                {tp('legendConsult')}
              </span>
            </p>
            {active.href && (
              <Link
                href={active.href}
                onClick={onNavigate}
                className="group inline-flex items-center gap-1 rounded-sm text-[0.75rem] font-semibold text-royal-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue"
              >
                {tp('viewCategory', { category: tp(`short.${active.id}`) })}
                <ArrowRight size={12} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Right: featured / selected solution, related, demo */}
        <aside
          ref={asideRef}
          onKeyDown={onAsideKeyDown}
          aria-label={tp('featured')}
          className="relative flex w-[16rem] shrink-0 flex-col overflow-hidden bg-[#071A3A] p-4 text-white xl:w-[18rem] xl:p-5"
        >
          <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(37,181,255,0.4),transparent_70%)]" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(72,185,0,0.3),transparent_70%)]" aria-hidden="true" />

          <p className="relative text-[0.625rem] font-bold uppercase tracking-[0.14em] text-[#8FB4E6]">
            {preview ? tp('selected') : tp('featured')}
          </p>

          <div className="relative mt-2 rounded-xl border border-white/10 bg-white/[0.06] p-3.5" aria-live="polite">
            {spotlight ? (
              <>
                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusBadge item={spotlight} tone="dark" />
                  <span className="text-[0.6875rem] font-medium text-[#B5C3D6]">{statusLine(spotlight, tp)}</span>
                </div>
                {spotlight.kind === 'page' ? (
                  <Link
                    href={spotlight.href}
                    onClick={onNavigate}
                    className="group mt-1.5 block rounded-sm text-[0.9375rem] font-bold leading-snug text-white hover:text-[#9CC3FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    {spotlight.name}
                  </Link>
                ) : (
                  <p className="mt-1.5 text-[0.9375rem] font-bold leading-snug">{spotlight.name}</p>
                )}
                <p className="mt-1 line-clamp-3 text-[0.75rem] leading-relaxed text-[#B5C3D6]">
                  {spotlight.description ?? (spotlight.kind === 'consult' ? tp('consultText') : tp('pageText'))}
                </p>
                <Link
                  href={spotlight.actionHref}
                  onClick={onNavigate}
                  className="group mt-2.5 inline-flex items-center gap-1.5 rounded-sm text-[0.8125rem] font-semibold text-[#7CE0A3] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {spotlight.action === 'demo' ? t('softwarePromoCta') : tp('discussRequirements')}
                  <ArrowRight size={13} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              </>
            ) : (
              <>
                <p className="text-[0.9375rem] font-bold leading-snug">{tp('customTitle', { category: tp(`short.${active.id}`) })}</p>
                <p className="mt-1 text-[0.75rem] leading-relaxed text-[#B5C3D6]">{tp('customText')}</p>
                <Link
                  href={nav.consultHref}
                  onClick={onNavigate}
                  className="group mt-2.5 inline-flex items-center gap-1.5 rounded-sm text-[0.8125rem] font-semibold text-[#7CE0A3] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {tp('discussRequirements')}
                  <ArrowRight size={13} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              </>
            )}
          </div>

          {active.related.length > 0 && (
            <div className="relative mt-3.5">
              <p className="text-[0.625rem] font-bold uppercase tracking-[0.14em] text-[#8FB4E6]">{tp('alsoExplore')}</p>
              <ul className="mt-1.5 space-y-0.5">
                {active.related.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      onMouseEnter={() => setPreviewId(item.id)}
                      onFocus={() => setPreviewId(item.id)}
                      className="group -mx-1.5 flex items-center gap-2 rounded-md px-1.5 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-[0.8125rem] font-semibold leading-snug text-white group-hover:text-[#9CC3FF]">{item.label}</span>
                        <span className="block text-[0.6875rem] text-[#8FA3BF]">{tp(`categories.${nav.categories.find((c) => c.items.some((i) => i.id === item.id))?.id ?? active.id}`)}</span>
                      </span>
                      <ArrowRight size={12} aria-hidden="true" className="shrink-0 text-[#8FA3BF] transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Link
            href={nav.demoHref}
            onClick={onNavigate}
            className="relative mt-auto inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#145BFF] to-[#009640] px-4 text-[0.8125rem] font-semibold text-white transition-[filter] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#071A3A]"
          >
            {t('softwarePromoCta')}
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </aside>
      </div>

      {/* Bottom bar */}
      <div className="flex items-center justify-between gap-4 border-t border-slate-200/80 bg-slate-50/80 px-5 py-2 xl:px-6">
        <Link
          href={nav.hubHref}
          onClick={onNavigate}
          className="group inline-flex min-h-[36px] items-center gap-1.5 rounded-sm text-[0.875rem] font-semibold text-royal-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue"
        >
          {t('viewAllSoftware')}
          <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
        </Link>
        <Link
          href={nav.consultHref}
          onClick={onNavigate}
          className="group inline-flex min-h-[36px] items-center gap-1.5 rounded-sm text-[0.875rem] font-semibold text-slate-700 hover:text-royal-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue"
        >
          <MessageSquareText size={15} aria-hidden="true" className="text-royal-blue" />
          {tp('discussCustom')}
          <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile accordion                                                    */
/* ------------------------------------------------------------------ */

/** Mobile Software accordion with industry sub-accordions. */
export function MobileSoftwareAccordion({
  onNavigate,
  isActive,
}: {
  onNavigate: () => void;
  isActive: boolean;
}) {
  const t = useTranslations('Navigation');
  const tp = useTranslations('Navigation.portfolio');
  const nav = useSoftwareNav();
  const [open, setOpen] = useState(false);
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  const pms = nav.categories.find((c) => c.id === 'healthcare')?.featured;
  const sros = nav.categories.find((c) => c.id === 'retail')?.featured;

  return (
    <div className="border-b border-slate-100">
      <div className="flex items-center">
        <Link
          href={nav.hubHref}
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
              <div className="mb-1.5 grid grid-cols-1 gap-1.5 min-[420px]:grid-cols-2">
                {pms && (
                  <Link
                    href={pms.href}
                    onClick={onNavigate}
                    className="flex min-h-[44px] items-center gap-3 rounded-lg border border-[#009640]/25 bg-[linear-gradient(135deg,#ECF9F1_0%,#EAF6FF_100%)] px-3 py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009640]"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#009640] text-white">
                      <HeartPulse size={16} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[0.875rem] font-bold text-slate-900">{pms.name}</span>
                      <span className="block text-[0.75rem] text-slate-600">{tp('status.flagship')}</span>
                    </span>
                  </Link>
                )}
                {sros && (
                  <Link
                    href={sros.href}
                    onClick={onNavigate}
                    className="flex min-h-[44px] items-center gap-3 rounded-lg border border-royal-blue/20 bg-[linear-gradient(135deg,#EEF4FF_0%,#F4F8FF_100%)] px-3 py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white" style={{ background: BLUE }}>
                      <Store size={16} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[0.875rem] font-bold text-slate-900">{sros.name}</span>
                      <span className="block text-[0.75rem] text-slate-600">
                        {tp('badge.family')} · {tp('statusPending')}
                      </span>
                    </span>
                  </Link>
                )}
              </div>

              {nav.categories.map((category) => {
                const isCategoryOpen = openCategory === category.id;
                const Icon = CATEGORY_UI[category.id].icon;
                const panelId = `mobile-software-${category.id}`;
                return (
                  <div key={category.id}>
                    <button
                      type="button"
                      onClick={() => setOpenCategory(isCategoryOpen ? null : category.id)}
                      aria-expanded={isCategoryOpen}
                      aria-controls={panelId}
                      className={cn(
                        'flex w-full min-h-[44px] items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-[0.875rem] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-royal-blue',
                        isCategoryOpen ? 'bg-royal-blue/5 text-royal-blue' : 'text-slate-700',
                      )}
                    >
                      <span className="flex min-w-0 flex-1 items-center gap-2.5">
                        <span
                          className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-md', isCategoryOpen ? 'text-white' : 'bg-slate-50 text-slate-500 ring-1 ring-slate-200/80')}
                          style={isCategoryOpen ? { background: CATEGORY_UI[category.id].gradient } : undefined}
                        >
                          <Icon size={15} aria-hidden="true" />
                        </span>
                        <span className="min-w-0">{tp(`categories.${category.id}`)}</span>
                        <span className="shrink-0 text-[0.75rem] font-medium text-slate-400">({category.items.length})</span>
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
                          <div className="pb-2 pl-3">
                            <p className="px-3 pb-1 pt-1.5 text-[0.75rem] leading-snug text-slate-500">{tp(`descriptions.${category.id}`)}</p>
                            {category.items.map((item) => (
                              <Link
                                key={item.id}
                                href={item.href}
                                onClick={onNavigate}
                                className="flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2 text-[0.875rem] font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-royal-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue"
                              >
                                <span className="min-w-0 flex-1">{item.label}</span>
                                <StatusBadge item={item} />
                                {item.kind === 'consult' ? (
                                  <>
                                    <MessageSquareText size={14} aria-hidden="true" className="shrink-0 text-slate-300" />
                                    <span className="sr-only">{tp('consultHint')}</span>
                                  </>
                                ) : (
                                  <ArrowRight size={13} aria-hidden="true" className="shrink-0 text-slate-300" />
                                )}
                              </Link>
                            ))}
                            {category.href && (
                              <Link
                                href={category.href}
                                onClick={onNavigate}
                                className="flex min-h-[44px] items-center gap-1 px-3 py-2 text-[0.8125rem] font-semibold text-royal-blue"
                              >
                                {tp('viewCategory', { category: tp(`short.${category.id}`) })}
                                <ArrowRight size={13} aria-hidden="true" />
                              </Link>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}

              <div className="mt-1 space-y-1 px-3 pt-1">
                <Link href={nav.hubHref} onClick={onNavigate} className="flex min-h-[44px] items-center gap-1.5 text-[0.875rem] font-semibold text-royal-blue">
                  {t('viewAllSoftware')}
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
                <Link href={nav.consultHref} onClick={onNavigate} className="flex min-h-[44px] items-center gap-2 text-[0.875rem] font-semibold text-slate-700">
                  <MessageSquareText size={15} aria-hidden="true" className="text-royal-blue" />
                  {tp('discussCustom')}
                </Link>
                <Link
                  href={nav.demoHref}
                  onClick={onNavigate}
                  className="flex min-h-[44px] items-center justify-center rounded-lg bg-gradient-to-r from-[#145BFF] to-[#009640] px-4 text-[0.875rem] font-semibold text-white"
                >
                  {t('softwarePromoCta')}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
