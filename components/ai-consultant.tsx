'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { useLocale } from 'next-intl';
import { usePathname } from '@/i18n/routing';
import { MessageCircle, Sparkles, X } from 'lucide-react';
import dynamic from 'next/dynamic';
import { getCopy } from './ai-consultant/copy';
import { useCookieConsent } from '@/hooks/useCookieConsent';
import WhatsAppButton from './whatsapp-button';

const AIConsultantPanel = dynamic(() => import('./ai-consultant-panel'), {
  ssr: false,
});

const TIP_KEY = 'hc-ai-tip-seen';
const COLLAPSED_KEY = 'hc-ai-launcher-collapsed';
const NAVY = 'bg-[linear-gradient(135deg,#0A1F6B_0%,#11308F_55%,#145BFF_100%)]';
const FOCUS = 'outline-none focus-visible:ring-2 focus-visible:ring-[#145BFF] focus-visible:ring-offset-2';

function readSession(key: string): boolean {
  try {
    return sessionStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}
function writeSession(key: string): void {
  try {
    sessionStorage.setItem(key, '1');
  } catch {
    /* storage unavailable */
  }
}

/** The official logo in its white tile, with the green availability dot. */
function LogoTile({ size, tile, logo }: { size: string; tile: string; logo: number }) {
  return (
    <span className={`relative flex shrink-0 items-center justify-center bg-white shadow-[0_6px_14px_-6px_rgba(0,0,0,.35)] ${size}`}>
      <span className={`flex items-center justify-center bg-white ${tile}`}>
        <Image src="/hypercodeit.logo.webp" alt="" width={logo} height={logo} className="object-contain" style={{ width: logo, height: logo }} />
      </span>
      <span aria-hidden="true" className="absolute -right-[3px] -top-[3px] h-3.5 w-3.5 rounded-full border-2 border-white bg-[#6EE03A]" />
    </span>
  );
}

/**
 * Floating launcher for the HyperCode AI Business Consultant: a labelled pill
 * ("Ask HyperCode AI"), a compact pill on phones, and the logo tile alone over
 * the homepage hero or after the visitor dismisses the tip.
 */
export default function AIConsultant() {
  const locale = useLocale();
  const pathname = usePathname();
  const copy = getCopy(locale);
  const l = copy.launcher;

  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  // The panel stays mounted after the first open so closing keeps the conversation.
  const [hasOpened, setHasOpened] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [showTip, setShowTip] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);
  // The cookie notice must stay usable: no tip while it shows, and the launcher sits beneath it.
  const { isBannerVisible: cookieNotice } = useCookieConsent();

  const isHomepage = pathname === '/';

  useEffect(() => {
    setMounted(true);
    setCollapsed(readSession(COLLAPSED_KEY));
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
    const observer = new IntersectionObserver(([entry]) => setPastHero(!entry.isIntersecting), { threshold: 0.15 });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [isHomepage, pathname]);

  const isHeroMode = isHomepage && !pastHero && !isOpen;
  const compact = isHeroMode || collapsed;

  // One tip per browser session, never over the homepage hero and never once the chat was opened.
  useEffect(() => {
    if (!mounted || isOpen || isHeroMode || hasOpened || collapsed || cookieNotice) return;
    if (readSession(TIP_KEY)) return;
    const timer = window.setTimeout(() => {
      setShowTip(true);
      writeSession(TIP_KEY);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [mounted, isOpen, isHeroMode, hasOpened, collapsed, cookieNotice]);

  const openPanel = () => {
    setShowTip(false);
    setHasOpened(true);
    setIsOpen(true);
  };

  const dismissTip = () => {
    setShowTip(false);
    setCollapsed(true);
    writeSession(COLLAPSED_KEY);
    window.setTimeout(() => launcherRef.current?.focus({ preventScroll: true }), 0);
  };

  const closePanel = useCallback(() => {
    setIsOpen(false);
    window.setTimeout(() => launcherRef.current?.focus({ preventScroll: true }), 0);
  }, []);

  if (!mounted) return null;

  const lift = 'transition-[transform,box-shadow,filter] duration-200 ease-out motion-safe:hover:-translate-y-0.5 motion-safe:hover:brightness-110 motion-safe:active:scale-[0.97]';

  return createPortal(
    <div className={`fixed bottom-0 right-0 pointer-events-none ${cookieNotice && !isOpen ? 'z-40' : 'z-[999999]'}`}>
      {hasOpened && <AIConsultantPanel open={isOpen} onClose={closePanel} locale={locale} />}

      {!isOpen && (
        <div className="pointer-events-auto fixed bottom-[calc(96px+env(safe-area-inset-bottom))] right-4 flex flex-col items-end gap-2.5 sm:bottom-7 sm:right-6">
          <WhatsAppButton />
          {showTip && !compact && !cookieNotice && (
            <div
              role="status"
              className="relative max-w-[250px] rounded-2xl border border-[#DCE7F5] bg-white py-2.5 pl-3 pr-8 text-[12.5px] leading-[1.45] text-[#334155] shadow-[0_14px_30px_-14px_rgba(10,31,107,.45)] sm:max-w-[268px]"
            >
              <button type="button" onClick={openPanel} className={`text-left cursor-pointer rounded-md ${FOCUS}`}>
                <b className="text-[#08162D]">{l.tipStrong}</b> {l.tipRest}
              </button>
              <button
                type="button"
                onClick={dismissTip}
                aria-label={l.tipDismiss}
                className={`absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-md text-[#94A3B8] hover:bg-[#F1F5F9] hover:text-[#334155] cursor-pointer ${FOCUS}`}
              >
                <X size={13} aria-hidden="true" />
              </button>
              <span aria-hidden="true" className="absolute right-9 top-full h-0 w-0 border-[7px] border-transparent border-t-white drop-shadow-[0_1px_0_#DCE7F5]" />
            </div>
          )}

          <button
            ref={launcherRef}
            type="button"
            onClick={openPanel}
            aria-label={l.aria}
            title={`${l.tipStrong} ${l.tipRest}`}
            aria-haspopup="dialog"
            aria-expanded={isOpen}
            className={`relative cursor-pointer border-none ${FOCUS} ${lift}`}
          >
            {compact ? (
              <span className={`relative flex h-[60px] w-[60px] items-center justify-center rounded-[19px] shadow-[0_14px_30px_-10px_rgba(10,31,107,.7)] ${NAVY}`}>
                <span className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-white">
                  <Image src="/hypercodeit.logo.webp" alt="" width={38} height={38} className="object-contain" style={{ width: 38, height: 38 }} />
                </span>
                <span aria-hidden="true" className="absolute -right-[3px] -top-[3px] h-3.5 w-3.5 rounded-full border-2 border-white bg-[#6EE03A]" />
                <span aria-hidden="true" className="absolute -bottom-[5px] -left-[5px] flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[linear-gradient(135deg,#48B900,#1F8BFF)] text-white">
                  <Sparkles size={10} fill="currentColor" strokeWidth={0} />
                </span>
              </span>
            ) : (
              <span
                className={`relative flex items-center rounded-full text-white shadow-[0_18px_36px_-14px_rgba(10,31,107,.75),inset_0_0_0_1px_rgba(255,255,255,.14)] ${NAVY} h-[50px] gap-[9px] pl-[5px] pr-3.5 sm:h-[62px] sm:gap-[11px] sm:pl-[7px] sm:pr-4`}
              >
                <span className="sm:hidden"><LogoTile size="h-10 w-10 rounded-[13px]" tile="h-9 w-9 rounded-[11px]" logo={28} /></span>
                <span className="hidden sm:block"><LogoTile size="h-12 w-12 rounded-[15px]" tile="h-11 w-11 rounded-xl" logo={34} /></span>
                <span className="text-left">
                  <span className="flex items-center gap-1.5 whitespace-nowrap text-[14px] font-extrabold leading-[1.1] tracking-[-0.01em] sm:text-[15px]">
                    <span className="sm:hidden">{l.mobileTitle}</span>
                    <span className="hidden sm:inline">{l.title}</span>
                    <Sparkles size={14} className="text-[#8BE85A]" fill="currentColor" strokeWidth={0} aria-hidden="true" />
                  </span>
                  <span className="mt-[3px] flex items-center gap-1.5 whitespace-nowrap text-[10.5px] font-semibold opacity-85 sm:text-[11.5px]">
                    <i className="h-[7px] w-[7px] rounded-full bg-[#6EE03A] shadow-[0_0_0_3px_rgba(110,224,58,.22)]" aria-hidden="true" />
                    <span className="sm:hidden">{l.mobileSub}</span>
                    <span className="hidden sm:inline">{l.sub}</span>
                  </span>
                </span>
                <span aria-hidden="true" className="ml-1 hidden h-[34px] w-[34px] items-center justify-center rounded-full bg-white/15 sm:flex">
                  <MessageCircle size={17} />
                </span>
                <span aria-hidden="true" className="absolute inset-x-[22px] bottom-0 h-0.5 rounded-sm bg-[linear-gradient(120deg,#1F8BFF_0%,#48B900_100%)] opacity-95" />
              </span>
            )}
          </button>
        </div>
      )}
    </div>,
    document.body,
  );
}
