'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { usePathname } from '@/i18n/routing';
import { X } from 'lucide-react';
import dynamic from 'next/dynamic';
import { getCopy } from './ai-consultant/copy';

const AIConsultantPanel = dynamic(() => import('./ai-consultant-panel'), {
  ssr: false,
});

const GREETING_KEY = 'hc-ai-greeting-seen';

export default function AIConsultant() {
  const t = useTranslations('AIConsultant');
  const locale = useLocale();
  const pathname = usePathname();
  const copy = getCopy(locale);

  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  // The panel stays mounted after the first open so closing keeps the conversation.
  const [hasOpened, setHasOpened] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [showGreeting, setShowGreeting] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);

  const isHomepage = pathname === '/';

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isHomepage) {
      setPastHero(true);
      return;
    }

    const hero = document.querySelector('[data-section-theme="hero"]');
    if (!hero) {
      setPastHero(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setPastHero(!entry.isIntersecting),
      { threshold: 0.15 },
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, [isHomepage, pathname]);

  const isHeroMode = isHomepage && !pastHero && !isOpen;

  // A one-time greeting per browser session, shown only outside the homepage hero.
  useEffect(() => {
    if (!mounted || isOpen || isHeroMode || hasOpened) return;
    let seen = true;
    try {
      seen = sessionStorage.getItem(GREETING_KEY) === '1';
    } catch {
      /* storage unavailable: skip the greeting */
    }
    if (seen) return;
    const timer = window.setTimeout(() => {
      setShowGreeting(true);
      try {
        sessionStorage.setItem(GREETING_KEY, '1');
      } catch {
        /* ignore */
      }
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [mounted, isOpen, isHeroMode, hasOpened]);

  const openPanel = () => {
    setShowGreeting(false);
    setHasOpened(true);
    setIsOpen(true);
  };

  const closePanel = useCallback(() => {
    setIsOpen(false);
    window.setTimeout(() => launcherRef.current?.focus({ preventScroll: true }), 0);
  }, []);

  if (!mounted) return null;

  const size = isHeroMode ? 'h-12 w-12 rounded-[16px]' : 'h-[60px] w-[60px] rounded-[20px]';
  const logo = isHeroMode ? 30 : 40;

  return createPortal(
    <div className="fixed bottom-0 right-0 z-[999999] pointer-events-none">
      {hasOpened && <AIConsultantPanel open={isOpen} onClose={closePanel} locale={locale} />}

      {!isOpen && (
        <div className="fixed bottom-24 right-4 flex items-center gap-2.5 sm:bottom-7 sm:right-6 pointer-events-auto">
          {showGreeting && !isHeroMode && (
            <div className="relative max-w-[210px] rounded-[14px] border border-[#DCE7F5] bg-white py-2 pl-3 pr-7 text-[12px] leading-[1.4] text-[#334155] shadow-[0_10px_24px_-10px_rgba(10,31,107,.35)] motion-safe:animate-in motion-safe:fade-in sm:max-w-[240px]">
              <button type="button" onClick={openPanel} className="text-left cursor-pointer">
                <b className="text-[#08162D]">{copy.greetingTitle}</b>
                <br />
                {copy.greetingBody}
              </button>
              <button
                type="button"
                onClick={() => setShowGreeting(false)}
                aria-label={copy.dismiss}
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-md text-[#94A3B8] hover:bg-[#F1F5F9] hover:text-[#334155] cursor-pointer"
              >
                <X size={13} aria-hidden="true" />
              </button>
            </div>
          )}
          <div className="relative flex items-center justify-center">
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 border border-[#145BFF]/25 motion-safe:animate-ping motion-reduce:hidden [animation-duration:2.8s] [animation-timing-function:ease-out] ${size}`}
            />
            <button
              ref={launcherRef}
              type="button"
              onClick={openPanel}
              title={t('tooltip')}
              aria-label={t('tooltip')}
              aria-haspopup="dialog"
              aria-expanded={isOpen}
              className={`relative z-10 flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border-none bg-[linear-gradient(135deg,#0A1F6B_0%,#11308F_55%,#145BFF_100%)] shadow-[0_14px_30px_-10px_rgba(10,31,107,.7)] outline-none transition-[transform,box-shadow,filter] duration-200 ease-out motion-safe:hover:-translate-y-0.5 motion-safe:hover:scale-[1.04] motion-safe:hover:brightness-110 motion-safe:active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-[#145BFF] focus-visible:ring-offset-2 cursor-pointer ${size}`}
            >
              <span className="flex items-center justify-center rounded-[12px] bg-white p-[3px]">
                <Image src="/hypercodeit.logo.webp" alt="" width={logo} height={logo} className="object-contain" style={{ width: logo - 6, height: logo - 6 }} />
              </span>
              {!isHeroMode && (
                <span aria-hidden="true" className="absolute -right-[3px] -top-[3px] h-3.5 w-3.5 rounded-full border-2 border-white bg-[#6EE03A]" />
              )}
            </button>
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
}
