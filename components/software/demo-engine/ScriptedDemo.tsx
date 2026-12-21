'use client';

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import s from './scripted-demo.module.css';

/**
 * Lightweight scripted software demo for small preview windows.
 *
 * Same motion language as SoftwareDemoStage (cursor shape, 620ms glide, press and ripple), but driven by
 * one timer per beat instead of a 90ms ticker: React renders only when the UI changes and CSS does the motion.
 * The cursor aims at real elements (`data-demo="id"`), so scripts hold no coordinates and work at any size.
 */

export interface DemoStep<S> {
  /** `data-demo` id of the element the cursor goes to. */
  to: string;
  /** Interface changes applied when the cursor clicks (or arrives, when `click` is false). */
  set?: Partial<S>;
  /** Default true. False only moves the cursor there. */
  click?: boolean;
  /** Cursor travel time before the click, ms. */
  travel?: number;
  /** Time the result stays on screen, ms. */
  hold?: number;
}

interface Beat<S> {
  to: string;
  press: boolean;
  ms: number;
  ui: S;
}

export interface DemoScript<S> {
  initial: S;
  beats: Beat<S>[];
}

const TRAVEL_MS = 720;
const HOLD_MS = 850;

/** Expands steps into beats. Every beat carries the whole UI state, so a reset can never leave stale pieces. */
export function defineDemo<S extends object>(initial: S, start: string, steps: DemoStep<S>[]): DemoScript<S> {
  let ui = initial;
  const beats: Beat<S>[] = [{ to: start, press: false, ms: 380, ui }];
  for (const step of steps) {
    const click = step.click !== false;
    if (click) beats.push({ to: step.to, press: false, ms: step.travel ?? TRAVEL_MS, ui });
    ui = { ...ui, ...step.set };
    beats.push({ to: step.to, press: click, ms: step.hold ?? HOLD_MS, ui });
  }
  return { initial, beats };
}

export type DemoTarget = (id: string) => { 'data-demo': string; 'data-hot'?: '' };

interface ScriptedDemoProps<S> {
  script: DemoScript<S>;
  /** False returns the demo to its first frame and hides the cursor. */
  active: boolean;
  /** False while active freezes the script on its current beat (off screen, hidden tab). */
  running: boolean;
  className?: string;
  children: (ui: S, target: DemoTarget) => ReactNode;
  /** Element carried by the cursor, for drag and drop. */
  carry?: (ui: S) => ReactNode;
}

export function ScriptedDemo<S extends object>({ script, active, running, className = '', children, carry }: ScriptedDemoProps<S>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const beat = active ? script.beats[index] : script.beats[0];

  useEffect(() => {
    if (!active) setIndex(0);
  }, [active]);

  useEffect(() => {
    if (!active || !running) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % script.beats.length), script.beats[index].ms);
    return () => window.clearTimeout(t);
  }, [active, running, index, script]);

  // Layout offsets ignore the carousel's scale transform, so the cursor stays on target while a slide grows.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const cursor = cursorRef.current;
    if (!active || !root || !cursor) return;
    const place = () => {
      const target = root.querySelector<HTMLElement>(`[data-demo="${beat.to}"]`);
      if (!target) return;
      let x = target.offsetWidth / 2;
      let y = target.offsetHeight / 2;
      for (let el: HTMLElement | null = target; el && el !== root; el = el.offsetParent as HTMLElement | null) {
        x += el.offsetLeft;
        y += el.offsetTop;
      }
      cursor.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(root);
    return () => ro.disconnect();
  }, [active, beat]);

  const target: DemoTarget = (id) => (active && beat.to === id ? { 'data-demo': id, 'data-hot': '' } : { 'data-demo': id });

  return (
    <div ref={rootRef} className={`${s.root} ${className}`} data-paused={!running} aria-hidden="true">
      {children(beat.ui, target)}
      {active && (
        <div ref={cursorRef} className={s.cursor}>
          {carry?.(beat.ui)}
          {beat.press && <span key={index} className={s.ripple} />}
          <svg key={`c${beat.press ? index : ''}`} className={`${s.pointer} ${beat.press ? s.press : ''}`} viewBox="0 0 24 24">
            <path d="M4 2.5L4 19.5L8.6 15.2L12.1 21.8L14.8 20.4L11.4 13.9L17.6 13.9L4 2.5Z" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
        </div>
      )}
    </div>
  );
}
