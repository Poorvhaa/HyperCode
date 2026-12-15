'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import s from './home-v2.module.css';

/**
 * Scroll-triggered entrance. Content is rendered visible on the server (crawlable, no-JS safe);
 * only blocks that start below the fold are hidden and then revealed when they scroll into view.
 */
export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'static' | 'armed' | 'in'>('static');

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    setState('armed');
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setState('in');
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cls = state === 'armed' ? s.revealArmed : state === 'in' ? s.revealIn : s.reveal;
  return (
    <div ref={ref} className={`${cls} ${className}`} style={state === 'in' && delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </div>
  );
}

/**
 * Wraps the hero device stage: pointer parallax (fine pointers, wide screens, no reduced motion)
 * and pausing of every hero animation while the hero is off screen or the tab is hidden.
 */
export function DeviceStage({ children, label }: { children: ReactNode; label: string }) {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const hero = stage?.closest('section');
    if (!stage || !hero) return;

    const io = new IntersectionObserver(([e]) => hero.setAttribute('data-paused', String(!e.isIntersecting)), { threshold: 0 });
    io.observe(hero);

    const fine = window.matchMedia('(pointer: fine) and (min-width: 1024px)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine.matches || reduce.matches) return () => io.disconnect();

    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = stage.getBoundingClientRect();
        const px = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 1.2)));
        const py = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 1.2)));
        stage.style.setProperty('--px', px.toFixed(3));
        stage.style.setProperty('--py', py.toFixed(3));
      });
    };
    const onLeave = () => {
      stage.style.setProperty('--px', '0');
      stage.style.setProperty('--py', '0');
    };
    hero.addEventListener('pointermove', onMove);
    hero.addEventListener('pointerleave', onLeave);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div ref={stageRef} className={s.stage} data-hv2="stage">
      {/* The screens are decorative (aria-hidden); this sentence describes them. The AI panel links stay reachable. */}
      <p className="sr-only">{label}</p>
      {children}
    </div>
  );
}
