'use client';

import Image from "next/image";
import { useState, useEffect, useRef } from 'react';
import { usePathname, useRouter, Link } from '@/i18n/routing';
import { BrandButton } from '@/components/brand-button';
import { useLocale, useTranslations } from 'next-intl';
import { SERVICE_REGISTRY, ALIAS_MAP } from '@/lib/services-details';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  X,
  ChevronDown,
  ArrowRight,
  Bot,
  MonitorSmartphone,
  Code2,
  CloudCog,
  BarChart3,
  Shield,
  Users,
  Palette,
  type LucideIcon,
} from 'lucide-react';
import { solutionMenu, solutionMenuColumns, type MenuService } from '@/lib/navigation-links';
import { SoftwareMegaMenuPanel, MobileSoftwareAccordion } from '@/components/software/software-mega-menu';
import { captureUtmParams } from '@/lib/software/utm';
import { MenuServicePreview } from '@/components/service-demos/service-preview';

/** Sidebar highlights + in-list tags — slugs from solutionMenuColumns only */
const MEGA_MENU_FEATURED_SLUGS = ['ai-consulting', 'custom-software-development', 'cloud-migration'] as const;
const MEGA_MENU_POPULAR_SLUGS = new Set<string>(['ai-consulting', 'custom-software-development']);

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  'AI & Automation': Bot,
  'Web & Mobile': MonitorSmartphone,
  'Software Development': Code2,
  'Cloud & DevOps': CloudCog,
  'Data & Analytics': BarChart3,
  Cybersecurity: Shield,
  'Talent & Staffing': Users,
  'Digital & Experience': Palette,
};

function getMegaMenuFeaturedServices(): MenuService[] {
  const bySlug = new Map<string, MenuService>();
  for (const column of solutionMenuColumns) {
    for (const category of column) {
      for (const service of category.services) {
        bySlug.set(service.slug, service);
      }
    }
  }
  return MEGA_MENU_FEATURED_SLUGS.map((slug) => bySlug.get(slug)).filter(
    (service): service is MenuService => service != null
  );
}

const megaMenuFeaturedServices = getMegaMenuFeaturedServices();

const languages = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' }
];

const NAV_HEIGHT = 'h-[64px] sm:h-[72px] lg:h-[76px]';

/** Curved white tab under the logo area: a straight edge, then a soft curve back up into the bar. */
const LOGO_TAB_STYLE = {
  background:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 72 12' preserveAspectRatio='none'%3E%3Cpath d='M0 0H72C50 0 42 12 18 12H0Z' fill='%23fff'/%3E%3C/svg%3E\") right top / 72px 100% no-repeat, linear-gradient(#fff, #fff) left top / calc(100% - 71px) 100% no-repeat",
  filter: 'drop-shadow(0 1px 0 rgba(15,23,42,0.07)) drop-shadow(0 6px 6px rgba(15,23,42,0.07))',
} as const;

const MAIN_NAV_LINKS = [
  { href: '/about', labelKey: 'about' },
  { href: '/insights', labelKey: 'insights' },
  { href: '/careers', labelKey: 'careers' },
  { href: '/contact', labelKey: 'contactUs' },
] as const;

function getServiceLabel(service: MenuService, locale: string) {
  if (service.label) return service.label[locale === 'es' ? 'es' : 'en'];
  const registrySlug = ALIAS_MAP[service.slug] || service.slug;
  const registryService = SERVICE_REGISTRY[registrySlug];
  return registryService
    ? registryService[locale === 'es' ? 'esName' : 'enName']
    : service.slug;
}

function isServiceLinkActive(pathname: string, service: MenuService) {
  const href = service.href || `/solutions/${service.slug}`;
  if (href.includes('#')) return pathname === href.split('#')[0];
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations('Navigation');
  const tSolutions = useTranslations('SolutionsPage');

  const [isOpen, setIsOpen] = useState(false);
  const [isMobileLangOpen, setIsMobileLangOpen] = useState(false);
  const [isSolutionsOpen, setIsSolutionsOpen] = useState(false);
  const [isMobileSolutionsOpen, setIsMobileSolutionsOpen] = useState(false);
  const [mobileSolutionCategory, setMobileSolutionCategory] = useState<number | null>(0);

  const solutionsRef = useRef<HTMLDivElement>(null);
  const solutionsMenuRef = useRef<HTMLDivElement>(null);
  const solutionsTriggerRef = useRef<HTMLAnchorElement>(null);
  const solutionsCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const [isSoftwareOpen, setIsSoftwareOpen] = useState(false);
  const softwareRef = useRef<HTMLDivElement>(null);
  const softwareMenuRef = useRef<HTMLDivElement>(null);
  const softwareTriggerRef = useRef<HTMLAnchorElement>(null);
  const softwareCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** A touch tap on the closed Software trigger opens the menu instead of navigating. */
  const softwareTouchOpen = useRef(false);

  const [navTheme, setNavTheme] = useState<'hero' | 'light' | 'transformation' | 'final-cta'>(pathname === '/' ? 'hero' : 'light');
  const [transformationProgress, setTransformationProgress] = useState(0);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/' || pathname === '';
    if (href === '/solutions') return pathname === '/solutions' || pathname.startsWith('/solutions/');
    if (href === '/software') return pathname === '/software' || pathname.startsWith('/software/');
    return pathname.startsWith(href);
  };

  const getLinkClass = (href: string) => {
    const base =
      'relative flex h-full items-center whitespace-nowrap bg-transparent border-none outline-none cursor-pointer py-2 text-[13px] xl:text-[14px] min-[87.5rem]:text-[14.5px] tracking-[-0.01em] text-[#0B1D45] transition-colors duration-[250ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue focus-visible:ring-offset-2';
    return `${base} ${isActive(href) ? 'font-semibold' : 'font-medium hover:text-royal-blue'}`;
  };

  useEffect(() => {
    const handleThemeChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.theme) setNavTheme(customEvent.detail.theme);
    };
    const handleStageChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && typeof customEvent.detail.progress === 'number') {
        setTransformationProgress(customEvent.detail.progress);
      }
    };
    window.addEventListener('hypercode-theme-change', handleThemeChange);
    window.addEventListener('hypercode-transformation-stage', handleStageChange);
    return () => {
      window.removeEventListener('hypercode-theme-change', handleThemeChange);
      window.removeEventListener('hypercode-transformation-stage', handleStageChange);
    };
  }, []);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('hypercode-mobile-menu-toggle', { detail: { open: isOpen } }));
  }, [isOpen]);

  // First-touch UTM attribution for software demo requests (sessionStorage only).
  useEffect(() => {
    captureUtmParams();
  }, []);

  useEffect(() => {
    setIsSolutionsOpen(false);
    setIsSoftwareOpen(false);
    setIsOpen(false);
    setIsMobileSolutionsOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      const insideTrigger = solutionsRef.current?.contains(target);
      const insideMenu = solutionsMenuRef.current?.contains(target);
      if (!insideTrigger && !insideMenu) {
        setIsSolutionsOpen(false);
      }
      const insideSoftware = softwareRef.current?.contains(target) || softwareMenuRef.current?.contains(target);
      if (!insideSoftware) {
        setIsSoftwareOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (isOpen) {
          setIsOpen(false);
          return;
        }
        if (isMobileLangOpen) {
          setIsMobileLangOpen(false);
          return;
        }
        if (isSolutionsOpen) {
          setIsSolutionsOpen(false);
          solutionsTriggerRef.current?.focus();
        }
        if (isSoftwareOpen) {
          setIsSoftwareOpen(false);
          softwareTriggerRef.current?.focus();
        }
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      if (solutionsCloseTimer.current) clearTimeout(solutionsCloseTimer.current);
      if (softwareCloseTimer.current) clearTimeout(softwareCloseTimer.current);
    };
  }, [isOpen, isMobileLangOpen, isSolutionsOpen, isSoftwareOpen]);

  const openSolutions = () => {
    if (solutionsCloseTimer.current) clearTimeout(solutionsCloseTimer.current);
    if (softwareCloseTimer.current) clearTimeout(softwareCloseTimer.current);
    setIsSoftwareOpen(false);
    setIsSolutionsOpen(true);
  };

  const openSoftware = () => {
    if (softwareCloseTimer.current) clearTimeout(softwareCloseTimer.current);
    if (solutionsCloseTimer.current) clearTimeout(solutionsCloseTimer.current);
    setIsSolutionsOpen(false);
    setIsSoftwareOpen(true);
  };

  const closeSoftwareWithDelay = () => {
    if (softwareCloseTimer.current) clearTimeout(softwareCloseTimer.current);
    softwareCloseTimer.current = setTimeout(() => setIsSoftwareOpen(false), 200);
  };

  const focusFirstSoftwareLink = () => {
    window.requestAnimationFrame(() => {
      softwareMenuRef.current?.querySelector<HTMLElement>('[data-software-menu-entry], a[href]')?.focus();
    });
  };

  const closeSolutionsWithDelay = () => {
    if (solutionsCloseTimer.current) clearTimeout(solutionsCloseTimer.current);
    solutionsCloseTimer.current = setTimeout(() => setIsSolutionsOpen(false), 200);
  };

  const handleLanguageChange = (code: string) => {
    localStorage.setItem('NEXT_LOCALE', code);
    router.replace(pathname, { locale: code });
    setIsMobileLangOpen(false);
  };

  // Solid white on every page and scroll position (no backdrop blur: blur layers made the mobile drawer slow to paint).
  const navClasses = `${NAV_HEIGHT} bg-white text-[#0B1D45] border-b border-slate-900/[0.07] shadow-[0_1px_2px_rgba(15,23,42,0.04),0_10px_28px_-18px_rgba(15,23,42,0.28)]`;

  const underlineClass = (href: string) =>
    `absolute -bottom-[5px] left-0 h-[2px] w-full origin-left scale-x-0 rounded-full bg-green transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100 ${
      isActive(href) ? '!scale-x-100' : 'opacity-50'
    }`;

  const langToggleClass = (code: string) =>
    `min-h-[28px] min-w-[32px] xl:min-w-[36px] rounded-full px-2 text-[11.5px] font-semibold uppercase tracking-[0.06em] transition-[color,background-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue ${
      locale === code
        ? 'bg-white text-[#0B1D45] shadow-[0_1px_2px_rgba(15,23,42,0.14),0_0_0_1px_rgba(15,23,42,0.04)]'
        : 'text-slate-600 hover:text-royal-blue'
    }`;

  return (
    <>
      <motion.nav
        aria-label={t('navLabel')}
        className={`fixed top-0 left-0 right-0 ${isOpen ? 'z-[60]' : 'z-50'} w-full transition-[background-color,border-color,backdrop-filter,box-shadow] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${navClasses}`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        {navTheme === 'transformation' && (
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-px bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-royal-blue to-green transition-all duration-150"
              style={{ width: `${transformationProgress * 100}%` }}
            />
          </div>
        )}

        <div className="relative mx-auto h-full w-full max-w-[90rem] px-5 sm:px-8 lg:px-6 xl:px-12 2xl:px-16">
          {/* Curved white tab under the logo: from the viewport's left edge to just past the logo (container padding + logo width + curve). */}
          <span
            aria-hidden="true"
            style={LOGO_TAB_STYLE}
            className={`${isOpen ? 'hidden' : ''} pointer-events-none absolute top-full left-[calc((100%_-_100vw)_/_2)] h-[8px] w-[calc((100vw_-_100%)_/_2_+_227px)] sm:h-[10px] sm:w-[calc((100vw_-_100%)_/_2_+_275px)] lg:w-[calc((100vw_-_100%)_/_2_+_227px)] xl:h-[12px] xl:w-[calc((100vw_-_100%)_/_2_+_299px)] min-[87.5rem]:w-[calc((100vw_-_100%)_/_2_+_332px)] 2xl:w-[calc((100vw_-_100%)_/_2_+_348px)]`}
          />
          <div className="grid h-full grid-cols-[auto_1fr_auto] items-center gap-4 xl:gap-7 min-[87.5rem]:gap-8">
            {/* Logo — official HyperCode artwork as a horizontal lockup (symbol, wordmark and tagline) */}
            <Link
              href="/"
              aria-label="HyperCode Home"
              className="relative flex shrink-0 items-center self-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-royal-blue focus-visible:ring-offset-2"
            >
              <span className="flex h-[34px] w-[163px] items-center sm:h-[40px] sm:w-[191px] lg:h-[32px] lg:w-[153px] xl:h-[40px] xl:w-[191px] min-[87.5rem]:h-[46px] min-[87.5rem]:w-[220px]">
                <Image
                  src="/images/hypercode-logo-horizontal.png"
                  alt="HyperCode"
                  width={766}
                  height={160}
                  priority
                  quality={100}
                  sizes="(max-width: 639px) 163px, (max-width: 1023px) 191px, (max-width: 1279px) 153px, (max-width: 1399px) 191px, 220px"
                  className="h-full w-full object-contain"
                />
              </span>
            </Link>

            {/* Center — desktop navigation */}
            <div className="hidden min-w-0 items-center justify-center gap-[10px] lg:flex xl:gap-[18px] min-[87.5rem]:gap-[26px] 2xl:gap-[30px] self-center">
              {/* Home */}
              <Link
                href="/"
                className={`${getLinkClass('/')} group`}
                aria-current={isActive('/') ? 'page' : undefined}
              >
                <span className="relative py-1">
                  {t('home')}
                  <span className={underlineClass('/')} aria-hidden="true" />
                </span>
              </Link>

              {/* What We Do mega menu */}
              <div
                ref={solutionsRef}
                className="relative flex h-full items-center"
                onMouseEnter={openSolutions}
                onMouseLeave={closeSolutionsWithDelay}
                onBlur={(event) => {
                  const related = event.relatedTarget as Node | null;
                  if (
                    related &&
                    (event.currentTarget.contains(related) || solutionsMenuRef.current?.contains(related))
                  ) {
                    return;
                  }
                  setIsSolutionsOpen(false);
                }}
              >
                <Link
                  ref={solutionsTriggerRef}
                  href="/solutions"
                  className={`${getLinkClass('/solutions')} group gap-1`}
                  aria-current={isActive('/solutions') ? 'page' : undefined}
                  aria-haspopup="menu"
                  aria-expanded={isSolutionsOpen}
                  aria-controls="solutions-mega-menu"
                  onFocus={openSolutions}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !isSolutionsOpen) {
                      event.preventDefault();
                      openSolutions();
                    }
                  }}
                >
                  <span className="relative flex items-center gap-1 py-1">
                    {t('solutions')}
                    <ChevronDown
                      size={12}
                      className={`opacity-60 transition-transform duration-150 ${isSolutionsOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                    <span className={underlineClass('/solutions')} aria-hidden="true" />
                  </span>
                </Link>

              </div>

              {/* Software mega menu (disclosure: hover, click/tap, keyboard) */}
              <div
                ref={softwareRef}
                className="relative flex h-full items-center"
                onMouseEnter={openSoftware}
                onMouseLeave={closeSoftwareWithDelay}
                onBlur={(event) => {
                  const related = event.relatedTarget as Node | null;
                  if (related && (event.currentTarget.contains(related) || softwareMenuRef.current?.contains(related))) {
                    return;
                  }
                  setIsSoftwareOpen(false);
                }}
              >
                <Link
                  ref={softwareTriggerRef}
                  href="/software"
                  className={`${getLinkClass('/software')} group gap-1`}
                  aria-current={pathname === '/software' ? 'page' : undefined}
                  aria-expanded={isSoftwareOpen}
                  aria-controls="software-mega-menu"
                  onPointerDown={(event) => {
                    softwareTouchOpen.current = event.pointerType !== 'mouse' && !isSoftwareOpen;
                  }}
                  onClick={(event) => {
                    if (softwareTouchOpen.current) {
                      event.preventDefault();
                      softwareTouchOpen.current = false;
                      openSoftware();
                    }
                  }}
                  onKeyDown={(event) => {
                    if ((event.key === 'Enter' || event.key === ' ') && !isSoftwareOpen) {
                      event.preventDefault();
                      openSoftware();
                    } else if (event.key === 'ArrowDown') {
                      event.preventDefault();
                      openSoftware();
                      focusFirstSoftwareLink();
                    }
                  }}
                >
                  <span className="relative flex items-center gap-1 py-1">
                    {t('software')}
                    <ChevronDown
                      size={12}
                      className={`opacity-60 transition-transform duration-150 ${isSoftwareOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                    <span className={underlineClass('/software')} aria-hidden="true" />
                  </span>
                </Link>
              </div>

              {MAIN_NAV_LINKS.map(({ href, labelKey }) => (
                <Link key={href} href={href} className={`${getLinkClass(href)} group`} aria-current={isActive(href) ? 'page' : undefined}>
                  <span className="relative py-1">
                    {t(labelKey)}
                    <span className={underlineClass(href)} aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>

            {/* Right — desktop actions */}
            <div className="hidden shrink-0 items-center gap-[10px] self-center lg:flex xl:gap-4">
              <div
                className="flex items-center gap-0.5 rounded-full border border-slate-200 bg-slate-100 p-[3px]"
                role="group"
                aria-label={t('selectLanguage')}
              >
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleLanguageChange(lang.code)}
                    aria-current={locale === lang.code ? 'true' : undefined}
                    aria-label={lang.name}
                    className={langToggleClass(lang.code)}
                  >
                    {lang.code.toUpperCase()}
                  </button>
                ))}
              </div>

              <Link
                href="/consultation"
                className="nav-cta-solid group inline-flex h-[38px] items-center gap-2 rounded-full bg-[linear-gradient(100deg,#0F45E6_0%,#145BFF_55%,#1F6FFF_100%)] pl-3.5 pr-[5px] text-[13px] font-semibold tracking-[-0.005em] text-white shadow-[0_8px_20px_-10px_rgba(20,91,255,0.8),inset_0_1px_0_rgba(255,255,255,0.2)] hover:bg-[linear-gradient(100deg,#1048F0_0%,#1A5CFF_55%,#2470FF_100%)] hover:shadow-[0_12px_26px_-10px_rgba(20,91,255,0.9),inset_0_1px_0_rgba(255,255,255,0.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue focus-visible:ring-offset-2 xl:h-[42px] xl:gap-2.5 xl:pl-[18px] xl:pr-1.5 xl:text-[13.5px]"
              >
                {t('schedule')}
                <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-white/[0.18] xl:h-[30px] xl:w-[30px]" aria-hidden="true">
                  <ArrowRight
                    size={14}
                    className="brand-button-icon-motion group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </div>

            {/* Mobile header actions */}
            <div className="flex items-center justify-end gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setIsMobileLangOpen(true)}
                aria-label={t('selectLanguage')}
                className="min-h-[44px] min-w-[44px] rounded-full border border-slate-200 bg-slate-50 px-3 text-[0.8125rem] font-semibold uppercase tracking-wide text-[#0B1D45] transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue"
              >
                {locale.toUpperCase()}
              </button>

              <button
                type="button"
                onClick={() => setIsOpen((open) => !open)}
                aria-expanded={isOpen}
                aria-controls="mobile-navigation"
                aria-label={isOpen ? t('closeMenu') : t('openMenu')}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#0B1D45] transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue"
              >
                {isOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
              </button>
            </div>
          </div>

          {/* What We Do mega menu — container-centered to prevent viewport clipping */}
          <AnimatePresence>
            {isSolutionsOpen && (
              <div
                ref={solutionsMenuRef}
                className="absolute left-1/2 top-full z-[70] w-[min(1080px,calc(100vw-40px))] max-w-full -translate-x-1/2 pt-1.5"
                onMouseEnter={openSolutions}
                onMouseLeave={closeSolutionsWithDelay}
              >
                <motion.div
                  id="solutions-mega-menu"
                  role="menu"
                  aria-label={t('serviceCategories')}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 2 }}
                  transition={{ duration: 0.14 }}
                  className="overflow-hidden rounded-lg border border-slate-200/90 bg-white shadow-[0_4px_24px_-8px_rgba(8,22,45,0.14)]"
                >
                  <div className="flex max-h-[calc(100vh-64px-20px)] sm:max-h-[calc(100vh-72px-20px)] lg:max-h-[calc(100vh-76px-20px)]">
                    <div className="min-h-0 min-w-0 flex-1 overflow-y-auto custom-menu-scrollbar">
                      <div className="grid grid-cols-3 items-start gap-x-6 px-5 py-3.5">
                        {solutionMenuColumns.map((column, columnIndex) => (
                          <div key={columnIndex} className="flex flex-col gap-2.5">
                            {column.map((category) => {
                              const CategoryIcon = CATEGORY_ICONS[category.label.en] ?? Code2;
                              return (
                                <div key={category.label.en}>
                                  <p className="mb-1 flex items-center gap-1.5 border-b border-slate-100 pb-1 text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-slate-500">
                                    <CategoryIcon
                                      size={13}
                                      strokeWidth={2}
                                      aria-hidden="true"
                                      className="shrink-0 text-royal-blue/75"
                                    />
                                    {category.label[locale === 'es' ? 'es' : 'en']}
                                  </p>
                                  <ul className="space-y-0" role="none">
                                    {category.services.map((service) => {
                                      const href = service.href || `/solutions/${service.slug}`;
                                      const active = isServiceLinkActive(pathname, service);
                                      const isPopular = MEGA_MENU_POPULAR_SLUGS.has(service.slug);
                                      return (
                                        <li key={service.slug} role="none">
                                          <Link
                                            role="menuitem"
                                            href={href}
                                            data-service={service.slug}
                                            onClick={() => setIsSolutionsOpen(false)}
                                            aria-current={active ? 'page' : undefined}
                                            className={`group -mx-1.5 flex items-center gap-1.5 rounded-md px-1.5 py-[0.3125rem] text-[0.875rem] font-medium leading-snug transition-[color,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue focus-visible:ring-offset-1 ${
                                              active
                                                ? 'bg-royal-blue/[0.06] font-semibold text-royal-blue'
                                                : 'text-slate-700 hover:bg-slate-50 hover:text-royal-blue'
                                            }`}
                                          >
                                            <span className="min-w-0 flex-1">{getServiceLabel(service, locale)}</span>
                                            {isPopular && (
                                              <span className="shrink-0 rounded bg-royal-blue/10 px-1 py-px text-[0.5625rem] font-semibold uppercase tracking-[0.06em] text-royal-blue">
                                                {locale === 'es' ? 'Top' : 'Popular'}
                                              </span>
                                            )}
                                            <ArrowRight
                                              size={12}
                                              aria-hidden="true"
                                              className={`shrink-0 opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:opacity-100 group-focus-visible:translate-x-0.5 group-focus-visible:opacity-100 ${
                                                active ? 'opacity-70' : 'text-royal-blue'
                                              }`}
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
                        ))}
                      </div>
                    </div>

                    <aside className="flex w-[11.5rem] shrink-0 flex-col border-l border-slate-100 px-4 py-3.5 xl:w-[12.5rem]">
                      <p className="text-[0.8125rem] leading-snug text-slate-500">
                        {tSolutions('sidebarSubtitle')}
                      </p>

                      <div className="mt-3 rounded-md border border-slate-100/80 bg-slate-50/90 p-2.5">
                        <p className="mb-1.5 text-[0.625rem] font-semibold uppercase tracking-[0.08em] text-slate-400">
                          {locale === 'es' ? 'Destacados' : 'Featured'}
                        </p>
                        <ul className="space-y-0.5" role="none">
                          {megaMenuFeaturedServices.map((service) => {
                            const href = service.href || `/solutions/${service.slug}`;
                            const active = isServiceLinkActive(pathname, service);
                            return (
                              <li key={service.slug} role="none">
                                <Link
                                  role="menuitem"
                                  href={href}
                                  data-service={service.slug}
                                  onClick={() => setIsSolutionsOpen(false)}
                                  aria-current={active ? 'page' : undefined}
                                  className={`block rounded px-1.5 py-1 text-[0.8125rem] font-medium leading-snug transition-[color,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue focus-visible:ring-offset-1 ${
                                    active
                                      ? 'bg-white font-semibold text-royal-blue shadow-sm'
                                      : 'text-slate-700 hover:bg-white/80 hover:text-royal-blue'
                                  }`}
                                >
                                  {getServiceLabel(service, locale)}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>

                      <Link
                        href="/solutions"
                        onClick={() => setIsSolutionsOpen(false)}
                        className="group mt-4 inline-flex items-center gap-1 text-[0.875rem] font-semibold text-royal-blue transition-colors hover:text-royal-blue/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue focus-visible:ring-offset-1"
                      >
                        {t('viewAllSolutions')}
                        <ArrowRight
                          size={14}
                          aria-hidden="true"
                          className="transition-transform duration-150 group-hover:translate-x-0.5"
                        />
                      </Link>

                      <MenuServicePreview
                        initial={(solutionMenu.flatMap((c) => c.services).find((s) => isServiceLinkActive(pathname, s)) ?? megaMenuFeaturedServices[0]).slug}
                        locale={locale}
                      />
                    </aside>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* Software mega menu panel */}
          <AnimatePresence>
            {isSoftwareOpen && (
              <motion.div
                ref={softwareMenuRef}
                className="absolute left-1/2 top-full z-[70] w-[min(1180px,calc(100vw-40px))] max-w-full -translate-x-1/2 pt-1.5"
                onMouseEnter={openSoftware}
                onMouseLeave={closeSoftwareWithDelay}
                onBlur={(event) => {
                  const related = event.relatedTarget as Node | null;
                  if (related && (event.currentTarget.contains(related) || softwareRef.current?.contains(related))) return;
                  setIsSoftwareOpen(false);
                }}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 2 }}
                transition={{ duration: 0.14 }}
              >
                <SoftwareMegaMenuPanel id="software-mega-menu" pathname={pathname} onNavigate={() => setIsSoftwareOpen(false)} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.nav>

      {/* Mobile menu panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.button
              type="button"
              aria-label={t('closeMenu')}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              id="mobile-navigation"
              ref={mobileMenuRef}
              initial={{ opacity: 0, x: '100%' }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: '100%' }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col bg-white pt-[64px] shadow-2xl sm:pt-[72px] lg:hidden"
              style={{ top: 0 }}
            >
              <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-8 pt-2">
                {/* Home */}
                <Link
                  href="/"
                  onClick={() => setIsOpen(false)}
                  className={`block min-h-[44px] border-b border-slate-100 py-3.5 text-[0.9375rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-royal-blue ${
                    isActive('/') ? 'text-royal-blue' : 'text-slate-900 hover:text-royal-blue'
                  }`}
                  aria-current={isActive('/') ? 'page' : undefined}
                >
                  {t('home')}
                </Link>

                {/* What We Do accordion */}
                <div className="border-b border-slate-100">
                  <div className="flex items-center">
                    <Link
                      href="/solutions"
                      onClick={() => setIsOpen(false)}
                      className={`flex-1 py-3.5 text-[0.9375rem] font-semibold ${
                        isActive('/solutions') ? 'text-royal-blue' : 'text-slate-900'
                      }`}
                      aria-current={isActive('/solutions') ? 'page' : undefined}
                    >
                      {t('solutions')}
                    </Link>
                    <button
                      type="button"
                      onClick={() => setIsMobileSolutionsOpen((open) => !open)}
                      aria-expanded={isMobileSolutionsOpen}
                      aria-controls="mobile-solutions-categories"
                      aria-label={t('showServiceCategories')}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue"
                    >
                      <ChevronDown
                        size={18}
                        className={`transition-transform duration-150 ${isMobileSolutionsOpen ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <AnimatePresence initial={false}>
                    {isMobileSolutionsOpen && (
                      <motion.div
                        id="mobile-solutions-categories"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="space-y-1 pb-3 pl-1">
                          {solutionMenu.map((category, index) => {
                            const isCategoryOpen = mobileSolutionCategory === index;
                            return (
                              <div key={category.label.en}>
                                <button
                                  type="button"
                                  onClick={() => setMobileSolutionCategory(isCategoryOpen ? null : index)}
                                  aria-expanded={isCategoryOpen}
                                  aria-controls={`mobile-solution-category-${index}`}
                                  className={`flex w-full min-h-[44px] items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-[0.875rem] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-royal-blue ${
                                    isCategoryOpen ? 'bg-royal-blue/5 text-royal-blue' : 'text-slate-700'
                                  }`}
                                >
                                  <span className="min-w-0 flex-1">{category.label[locale === 'es' ? 'es' : 'en']}</span>
                                  <ChevronDown
                                    size={16}
                                    className={`shrink-0 transition-transform duration-150 ${isCategoryOpen ? 'rotate-180' : ''}`}
                                    aria-hidden="true"
                                  />
                                </button>
                                <AnimatePresence initial={false}>
                                  {isCategoryOpen && (
                                    <motion.div
                                      id={`mobile-solution-category-${index}`}
                                      initial={{ height: 0, opacity: 0 }}
                                      animate={{ height: 'auto', opacity: 1 }}
                                      exit={{ height: 0, opacity: 0 }}
                                      transition={{ duration: 0.18 }}
                                      className="overflow-hidden"
                                    >
                                      <div className="space-y-0.5 pb-2 pl-3">
                                        {category.services.map((service) => (
                                          <Link
                                            key={service.slug}
                                            href={service.href || `/solutions/${service.slug}`}
                                            onClick={() => setIsOpen(false)}
                                            className="block min-h-[44px] rounded-lg px-3 py-2.5 text-[0.875rem] font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-royal-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue"
                                          >
                                            {getServiceLabel(service, locale)}
                                          </Link>
                                        ))}
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            );
                          })}
                          <Link
                            href="/solutions"
                            onClick={() => setIsOpen(false)}
                            className="mt-1 block min-h-[44px] px-3 py-2.5 text-[0.875rem] font-semibold text-royal-blue"
                          >
                            {t('viewAllSolutions')}
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <MobileSoftwareAccordion onNavigate={() => setIsOpen(false)} isActive={isActive('/software')} />

                {MAIN_NAV_LINKS.map(({ href, labelKey }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setIsOpen(false)}
                    className={`block min-h-[44px] border-b border-slate-100 py-3.5 text-[0.9375rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-royal-blue ${
                      isActive(href) ? 'text-royal-blue' : 'text-slate-900 hover:text-royal-blue'
                    }`}
                    aria-current={isActive(href) ? 'page' : undefined}
                  >
                    {t(labelKey)}
                  </Link>
                ))}

                {/* Language */}
                <div className="border-b border-slate-100 py-4">
                  <p className="mb-2 text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-slate-500">
                    {t('language')}
                  </p>
                  <div className="flex gap-2" role="group" aria-label={t('selectLanguage')}>
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => handleLanguageChange(lang.code)}
                        aria-current={locale === lang.code ? 'true' : undefined}
                        className={`min-h-[44px] flex-1 rounded-lg border text-[0.875rem] font-semibold uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue ${
                          locale === lang.code
                            ? 'border-royal-blue bg-royal-blue/5 text-royal-blue'
                            : 'border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {lang.code.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-5">
                  <BrandButton
                    href="/consultation"
                    variant="primary"
                    className="flex w-full items-center justify-center gap-2"
                    onClick={() => setIsOpen(false)}
                  >
                    {t('schedule')}
                  </BrandButton>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile language overlay */}
      {isMobileLangOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-sm lg:hidden">
          <div
            className="w-full max-w-xs space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xl"
            role="dialog"
            aria-label={t('selectLanguage')}
          >
            <h3 className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-slate-500">
              {t('selectLanguage')}
            </h3>
            <div className="space-y-2">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleLanguageChange(lang.code)}
                  className={`w-full rounded-lg border px-4 py-3 text-left text-[0.875rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue ${
                    locale === lang.code
                      ? 'border-royal-blue bg-royal-blue text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {lang.name}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setIsMobileLangOpen(false)}
              className="w-full cursor-pointer border-none bg-transparent pt-1 text-center text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-slate-500 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue rounded-sm"
            >
              {t('close')}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
