'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '@/i18n/routing';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import s from './home-v2.module.css';
import { ProductDemo } from './product-demos';
import type { HomeContent, ShowcaseProductCopy } from './content';

export interface ShowcaseProduct extends ShowcaseProductCopy {
  primaryHref: string;
  secondaryHref?: string;
}

const TONE = {
  green: 'border-[#2dbd3e]/40 bg-[#2dbd3e]/15 text-[#7ee88a]',
  blue: 'border-[#25b5ff]/40 bg-[#25b5ff]/15 text-[#9fdcff]',
  amber: 'border-amber-300/40 bg-amber-300/15 text-amber-200',
  slate: 'border-white/20 bg-white/10 text-slate-200',
} as const;

const AUTOPLAY_MS = 6500;

export function ProductCarousel({ products, labels, start = 0 }: { products: ShowcaseProduct[]; labels: HomeContent['products']['carousel']; start?: number }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(start);
  const [hover, setHover] = useState(false);
  const [focusInside, setFocusInside] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const n = products.length;

  const goTo = useCallback(
    (i: number, smooth = true) => {
      const track = trackRef.current;
      const el = track?.children[i] as HTMLElement | undefined;
      if (!track || !el) return;
      track.scrollTo({ left: el.offsetLeft + el.offsetWidth / 2 - track.clientWidth / 2, behavior: smooth && !reduced ? 'smooth' : 'auto' });
    },
    [reduced],
  );

  // Autoplay pauses with reduced motion, a hidden tab, or the carousel off screen.
  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(m.matches);
    sync();
    m.addEventListener('change', sync);
    const vis = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', vis);
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.35 });
    if (rootRef.current) io.observe(rootRef.current);
    return () => {
      m.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', vis);
      io.disconnect();
    };
  }, []);

  // The active slide is the one nearest the centre of the track.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    goTo(start, false);
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const mid = track.scrollLeft + track.clientWidth / 2;
        let best = 0;
        let bestD = Infinity;
        Array.from(track.children).forEach((node, i) => {
          const el = node as HTMLElement;
          const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid);
          if (d < bestD) { bestD = d; best = i; }
        });
        setActive(best);
      });
    };
    update();
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(raf);
      track.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [goTo, start]);

  const paused = stopped || hover || focusInside || reduced || !onScreen || !tabVisible;
  useEffect(() => {
    if (paused) return;
    const t = window.setTimeout(() => goTo((active + 1) % n), AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [paused, active, n, goTo]);

  const userGo = (i: number) => {
    setStopped(true);
    goTo((i + n) % n);
  };

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={labels.region}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocusCapture={() => setFocusInside(true)}
      onBlurCapture={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocusInside(false); }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); userGo(active - 1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); userGo(active + 1); }
      }}
    >
      <ul ref={trackRef} className={`${s.track} relative`} onPointerDown={() => setStopped(true)}>
        {products.map((p, i) => (
          <li key={p.id} className={`${s.slide} ${i === active ? s.slideActive : ''}`} aria-roledescription="slide" aria-label={`${i + 1} ${labels.of} ${n}: ${p.name}`}>
            <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#0e2147] to-[#091634] text-white">
              <div className="relative m-3 overflow-hidden rounded-2xl bg-gradient-to-br from-[#e8efff] to-[#e9f7ee]">
                <div className="flex h-6 items-center gap-1.5 bg-white/70 px-3" aria-hidden="true">
                  <i className="size-2 rounded-full bg-[#ff5f57]" /><i className="size-2 rounded-full bg-[#febc2e]" /><i className="size-2 rounded-full bg-[#28c840]" />
                </div>
                <div className="relative aspect-[16/7.4]"><ProductDemo visual={p.visual} active={i === active && !reduced} running={onScreen && tabVisible} /></div>
                <span className="absolute bottom-2 right-2 rounded-full bg-white/90 px-2 py-0.5 text-[0.6rem] font-semibold text-slate-600">{labels.illustrative}</span>
              </div>
              <div className="flex flex-1 flex-col px-6 pb-6 pt-2">
                <span className={`w-fit rounded-full border px-2.5 py-0.5 text-[0.68rem] font-semibold uppercase tracking-wide ${TONE[p.badgeTone]}`}>{p.badge}</span>
                <h3 className="mt-3 text-[1.35rem] font-bold tracking-[-0.02em]">{p.name}</h3>
                <p className="mt-2 text-[0.9rem] leading-relaxed text-slate-300">{p.description}</p>
                <p className="mt-4 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-slate-400">{p.capabilitiesLabel}</p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {p.capabilities.map((cap) => <li key={cap} className="rounded-md bg-white/[0.07] px-2 py-1 text-[0.76rem] text-slate-200">{cap}</li>)}
                </ul>
                <div className="mt-auto flex flex-wrap gap-2.5 pt-5">
                  <Link href={p.primaryHref} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-[#145bff] to-[#13795b] px-5 text-[0.88rem] font-semibold text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25b5ff]">
                    {p.primaryLabel}<ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  {p.secondaryLabel && p.secondaryHref && (
                    <Link href={p.secondaryHref} className="inline-flex min-h-[44px] items-center rounded-xl border border-white/20 px-5 text-[0.88rem] font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25b5ff]">
                      {p.secondaryLabel}
                    </Link>
                  )}
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>

      <div className="mt-2 flex items-center justify-center gap-4">
        <button type="button" onClick={() => userGo(active - 1)} aria-label={labels.prev} className="grid size-11 place-items-center rounded-full border border-white/20 text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25b5ff]">
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <div className="flex items-center gap-1">
          {products.map((p, i) => (
            <button key={p.id} type="button" onClick={() => userGo(i)} aria-label={`${labels.show} ${p.name}`} aria-current={i === active ? 'true' : undefined} className="grid h-11 min-w-6 place-items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25b5ff] rounded-full">
              <span className={`block h-2.5 rounded-full transition-all ${i === active ? 'w-8 bg-[#2dbd3e]' : 'w-2.5 bg-white/30 hover:bg-white/60'}`} />
            </button>
          ))}
        </div>
        <button type="button" onClick={() => userGo(active + 1)} aria-label={labels.next} className="grid size-11 place-items-center rounded-full border border-white/20 text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25b5ff]">
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
        {!reduced && (
          <button type="button" onClick={() => setStopped((v) => !v)} aria-label={stopped ? labels.resume : labels.pause} className="grid size-11 place-items-center rounded-full text-slate-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25b5ff]">
            {stopped ? <Play className="size-4" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
          </button>
        )}
      </div>
    </div>
  );
}
