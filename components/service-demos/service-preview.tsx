'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { solutionMenu } from '@/lib/navigation-links';

/** The interfaces and their data load as one separate file, only once a preview is about to show. */
const ServiceDemo = dynamic(() => import('./service-demo').then((m) => m.ServiceDemo), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-gradient-to-br from-[#e8efff] to-[#e9f7ee]" />,
});

const MENU_SLUGS = new Set(solutionMenu.flatMap((category) => category.services.map((service) => service.slug)));

/** True for services listed in the "What We Do" menu. Every other service page keeps its picture. */
export const hasServiceDemo = (slug: string) => MENU_SLUGS.has(slug);

/** Plays only while on screen in a visible tab. Fills its positioned parent, so it never changes the layout. */
function Preview({ slug, locale }: { slug: string; locale: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReduced(motion.matches);
    const syncTab = () => setTabVisible(document.visibilityState === 'visible');
    syncMotion();
    syncTab();
    motion.addEventListener('change', syncMotion);
    document.addEventListener('visibilitychange', syncTab);
    const load = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '400px' });
    const play = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.2 });
    if (ref.current) {
      load.observe(ref.current);
      play.observe(ref.current);
    }
    return () => {
      motion.removeEventListener('change', syncMotion);
      document.removeEventListener('visibilitychange', syncTab);
      load.disconnect();
      play.disconnect();
    };
  }, []);

  return (
    <div ref={ref} className="absolute inset-0 bg-gradient-to-br from-[#e8efff] to-[#e9f7ee]">
      {near && <ServiceDemo slug={slug} locale={locale} running={onScreen && tabVisible} reduced={reduced} />}
    </div>
  );
}

/** Replaces the still picture beside a service page's overview text. */
export function ServicePagePreview({ slug, locale, label }: { slug: string; locale: string; label: string }) {
  return (
    <div role="img" aria-label={label} className="absolute inset-0">
      <Preview slug={slug} locale={locale} />
    </div>
  );
}

/** Pointer rest time before the preview switches, so sweeping across the menu does not start every demo. */
const INTENT_MS = 90;

/**
 * Preview in the "What We Do" menu sidebar. It follows the hovered or focused link by its `data-service` attribute
 * and listens on the menu itself, so the navigation bar does not re-render as the pointer moves.
 */
export function MenuServicePreview({ initial, locale }: { initial: string; locale: string }) {
  const ref = useRef<HTMLDivElement>(null);
  /** `run` changes on every visit, so returning to a service restarts its demo. */
  const [shown, setShown] = useState({ slug: initial, run: 0 });

  useEffect(() => {
    const menu = ref.current?.closest('[role="menu"]');
    if (!menu) return;
    let timer = 0;
    let current: Element | null = null;
    const follow = (event: Event) => {
      const link = (event.target as Element).closest('[data-service]');
      if (link === current) return;
      current = link;
      window.clearTimeout(timer);
      const slug = link?.getAttribute('data-service');
      if (slug) timer = window.setTimeout(() => setShown((s) => ({ slug, run: s.run + 1 })), INTENT_MS);
    };
    menu.addEventListener('mouseover', follow);
    menu.addEventListener('focusin', follow);
    return () => {
      window.clearTimeout(timer);
      menu.removeEventListener('mouseover', follow);
      menu.removeEventListener('focusin', follow);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" data-service-preview={shown.slug} className="relative -mx-2 mt-auto aspect-[4/3] shrink-0 overflow-hidden rounded-md border border-slate-200">
      <Preview key={`${shown.slug}-${shown.run}`} slug={shown.slug} locale={locale} />
    </div>
  );
}
