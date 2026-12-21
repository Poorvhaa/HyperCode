'use client';

import { useEffect, useRef, useState } from 'react';
import type { TitledText } from '@/lib/software/types';
import { cn } from '@/lib/utils';
import s from './demo-stage.module.css';

interface AnimatedWorkflowSectionProps {
  steps: TitledText[];
  accent: string;
  accent2: string;
  gradient: string;
  /** Optional demoId to broadcast clicked step to Product Tour / Hero laptop. */
  demoId?: string;
}

/**
 * Enhances Section 6 (#workflow) on every software page with moving dashed
 * arrows, sequential process highlighting and progress indicator while
 * preserving the exact existing workflow layout, titles and descriptions.
 */
export function AnimatedWorkflowSection({
  steps,
  accent,
  accent2,
  gradient,
  demoId,
}: AnimatedWorkflowSectionProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [inView, setInView] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = () => setReducedMotion(mq.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.2 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || reducedMotion || steps.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % steps.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, [inView, reducedMotion, steps.length]);

  const progressPct = Math.round(((activeIdx + 1) / Math.max(1, steps.length)) * 100);

  return (
    <div ref={wrapRef} className={!inView || reducedMotion ? s.wfSectionPaused : ''}>
      {/* Live sequential progress strip */}
      <div className="mt-8 flex items-center gap-3">
        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
          Step {activeIdx + 1} of {steps.length}
        </span>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full transition-[width] duration-500 ease-out"
            style={{ width: `${progressPct}%`, background: gradient }}
          />
        </div>
        <span className="text-xs font-semibold" style={{ color: accent }}>
          {steps[activeIdx]?.title}
        </span>
      </div>

      <ol
        className={cn(
          'mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2',
          steps.length >= 6 ? 'lg:grid-cols-6' : 'lg:grid-cols-5',
        )}
      >
        {steps.map((step, i) => {
          const isActive = i === activeIdx;
          const isDone = i < activeIdx;
          return (
            <li
              key={step.title}
              onClick={() => {
                setActiveIdx(i);
                if (demoId && typeof window !== 'undefined') {
                  window.dispatchEvent(new CustomEvent('hc-demo-step', { detail: { demoId, stepIdx: i } }));
                }
              }}
              className={cn(
                'relative cursor-pointer rounded-2xl border p-5 transition-all duration-300',
                isActive ? 'bg-white shadow-md' : 'border-slate-200 bg-[#FBFCFE] hover:border-slate-300',
              )}
              style={isActive ? { borderColor: accent, boxShadow: `0 12px 28px -16px ${accent}66` } : undefined}
            >
              <span
                className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white transition-transform duration-300"
                style={{
                  background: isDone ? '#009640' : gradient,
                  transform: isActive ? 'scale(1.08)' : 'scale(1)',
                }}
              >
                {isDone ? '✓' : i + 1}
              </span>
              <h3 className="mt-4 text-base font-semibold leading-snug text-slate-900">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{step.text}</p>
              {i < steps.length - 1 && (
                <svg
                  viewBox="0 0 28 16"
                  width="26"
                  height="15"
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-[21px] top-7 z-10 hidden lg:block"
                >
                  <line
                    x1="0"
                    y1="8"
                    x2="20"
                    y2="8"
                    stroke={isDone ? '#009640' : isActive ? accent2 : '#cbd5e1'}
                    strokeWidth="2.2"
                    className={isActive || isDone ? s.wfSectionLine : undefined}
                  />
                  <path
                    d="M17 3.5L24 8L17 12.5"
                    fill="none"
                    stroke={isDone ? '#009640' : isActive ? accent : '#cbd5e1'}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
