'use client';

import Image from 'next/image';
import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from 'react';
import { Info, Check, Pencil, TriangleAlert } from 'lucide-react';
import { isValidEmail } from '@/lib/chat/validation';

/** Shared building blocks for the AI Business Consultant panel. */

export const cx = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(' ');

export const GRADIENT = 'bg-[linear-gradient(120deg,#145BFF_0%,#1F8BFF_45%,#48B900_100%)]';
export const HEADER_GRADIENT = 'bg-[linear-gradient(135deg,#0A1F6B_0%,#11308F_55%,#145BFF_100%)]';
const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145BFF]/40 focus-visible:ring-offset-1';

export const btn = cx(
  'inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl text-[12.5px] font-bold whitespace-nowrap min-w-0',
  'border border-[#DCE7F5] bg-white text-[#08162D] hover:border-[#9DBBFF] hover:text-[#145BFF] transition-colors cursor-pointer',
  'disabled:opacity-50 disabled:cursor-not-allowed', FOCUS,
);
export const btnPrimary = cx(
  'inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl text-[12.5px] font-bold whitespace-nowrap min-w-0 text-white border-0',
  GRADIENT, 'shadow-[0_8px_18px_-8px_rgba(20,91,255,.6)] hover:brightness-105 transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed', FOCUS,
);
export const btnBlue = cx(
  'inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl text-[12.5px] font-bold whitespace-nowrap min-w-0 text-white',
  'bg-[#145BFF] hover:bg-[#0F4FE0] border-0 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed', FOCUS,
);
export const chip = (on = false) =>
  cx(
    'inline-flex items-center gap-1.5 min-h-7 px-2.5 py-1 rounded-full border text-[11.5px] font-semibold text-left transition-colors cursor-pointer',
    on ? 'bg-[#EEF4FF] border-[#9DBBFF] text-[#145BFF]' : 'bg-white border-[#DCE7F5] text-[#334155] hover:border-[#9DBBFF]',
    FOCUS,
  );
export const inputClass = cx(
  'w-full h-9 rounded-[10px] border border-[#DCE7F5] bg-white px-2.5 text-[12.5px] text-[#08162D] placeholder:text-slate-400',
  'focus:outline-none focus:border-[#145BFF] focus:ring-2 focus:ring-[#145BFF]/15 aria-[invalid=true]:border-rose-400',
);
export const eyebrow = 'text-[10px] font-bold tracking-[0.12em] uppercase text-[#145BFF]';

export function BotAvatar({ size = 26 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center rounded-[9px] border border-[#DCE7F5] bg-white"
      style={{ width: size, height: size }}
    >
      <Image src="/hypercodeit.logo.webp" alt="" width={size - 6} height={size - 6} className="object-contain" />
    </span>
  );
}

/** A bot-authored row: avatar + content. */
export function BotRow({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className="flex items-end gap-2">
      <BotAvatar />
      <div className={cx('min-w-0', wide ? 'flex-1' : 'max-w-[86%]')}>{children}</div>
    </div>
  );
}

export function BotBubble({ children }: { children: ReactNode }) {
  return (
    <div
      dir="auto"
      className="rounded-[16px_16px_16px_6px] border border-[#DCE7F5] bg-white px-3 py-2.5 text-[12.8px] leading-[1.5] text-[#334155] shadow-[0_1px_2px_rgba(8,22,45,.04)] whitespace-pre-wrap break-words"
    >
      {children}
    </div>
  );
}

export function UserBubble({ children }: { children: ReactNode }) {
  return (
    <div className="flex justify-end">
      <div
        dir="auto"
        className="max-w-[86%] rounded-[16px_16px_6px_16px] bg-[#145BFF] px-3 py-2.5 text-[12.8px] leading-[1.5] text-white whitespace-pre-wrap break-words"
      >
        {children}
      </div>
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cx('rounded-2xl border border-[#DCE7F5] bg-white p-3 shadow-[0_1px_2px_rgba(8,22,45,.04)]', className)}>
      {children}
    </div>
  );
}

export function Note({ children, tone = 'info', icon }: { children: ReactNode; tone?: 'info' | 'warn' | 'ok' | 'error'; icon?: ReactNode }) {
  const tones = {
    info: 'bg-[#F1F7FF] text-[#284A8C] border-[#D6E5FF]',
    warn: 'bg-[#FFF8E6] text-[#7A5200] border-[#F5E2AE]',
    ok: 'bg-[#F0FAEA] text-[#245C0B] border-[#CFEDBD]',
    error: 'bg-rose-50 text-rose-700 border-rose-100',
  };
  return (
    <div className={cx('flex items-start gap-2 rounded-xl border px-2.5 py-2 text-[11.3px] leading-[1.45]', tones[tone])}>
      <span className="mt-px shrink-0">{icon ?? <Info size={14} aria-hidden="true" />}</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Inline field error, announced politely to screen readers. */
export function FieldError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <span id={id} aria-live="polite" className="flex items-start gap-1 text-[10.8px] font-bold leading-[1.35] text-rose-600">
      <TriangleAlert size={12} className="mt-px shrink-0" aria-hidden="true" />{children}
    </span>
  );
}

export function Field({
  label, error, children, hint, after,
}: { label: string; error?: string; children: ReactNode; hint?: ReactNode; after?: ReactNode }) {
  const id = useId();
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  // The control is named by the label text alone (not by the hint or error inside the <label>).
  const control = isValidElement(children)
    ? cloneElement(children as ReactElement<{ 'aria-describedby'?: string; 'aria-labelledby'?: string }>, {
        'aria-labelledby': `${id}-label`,
        ...(describedBy ? { 'aria-describedby': describedBy } : {}),
      })
    : children;
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span id={`${id}-label`} className="text-[11px] font-bold text-[#334155]">{label}</span>
      {control}
      {hint && !error && <span id={`${id}-hint`} className="text-[10.5px] text-[#64748B]">{hint}</span>}
      {error && <FieldError id={`${id}-err`}>{error}</FieldError>}
      {after}
    </label>
  );
}

export function ChipGroup<T extends string>({
  label, options, value, onChange, error,
}: {
  label?: string;
  options: { value: T; label: string }[];
  value: T | T[] | null;
  onChange: (value: T) => void;
  error?: string;
}) {
  const isOn = (v: T) => (Array.isArray(value) ? value.includes(v) : value === v);
  return (
    <div className="flex flex-col gap-1">
      {label && <span className="text-[11px] font-bold text-[#334155]">{label}</span>}
      <div className="flex flex-wrap gap-1.5" role={Array.isArray(value) ? 'group' : 'radiogroup'} aria-label={label}>
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role={Array.isArray(value) ? undefined : 'radio'}
            aria-checked={Array.isArray(value) ? undefined : isOn(o.value)}
            aria-pressed={Array.isArray(value) ? isOn(o.value) : undefined}
            onClick={() => onChange(o.value)}
            className={chip(isOn(o.value))}
          >
            {Array.isArray(value) && isOn(o.value) && <Check size={12} aria-hidden="true" />}
            {o.label}
          </button>
        ))}
      </div>
      {error && <FieldError>{error}</FieldError>}
    </div>
  );
}

export function StepBar({ total, current }: { total: number; current: number }) {
  return (
    <div className="flex gap-1" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <i key={i} className={cx('h-1 flex-1 rounded-full', i <= current ? GRADIENT : 'bg-[#DCE7F5]')} />
      ))}
    </div>
  );
}

/** Key/value rows for review screens, with an optional edit button per row. */
export function ReviewRows({
  rows, onEdit, editLabel,
}: { rows: [string, string, number?, string?][]; onEdit?: (step: number) => void; editLabel: string }) {
  return (
    <dl className="mt-2 grid grid-cols-[96px_1fr_auto] items-start gap-x-2 gap-y-1.5 text-[12px]">
      {rows.map(([k, v, step, note]) => (
        <div key={k} className="contents">
          <dt className="text-[#64748B]">{k}</dt>
          <dd dir="auto" className="min-w-0 break-words font-semibold text-[#08162D] [overflow-wrap:anywhere]">
            {v}
            {note && <small className="mt-0.5 block text-[10.5px] font-semibold text-[#7A5200]">{note}</small>}
          </dd>
          <span>
            {onEdit && step !== undefined && (
              <button
                type="button"
                onClick={() => onEdit(step)}
                aria-label={`${editLabel}: ${k}`}
                className="inline-flex items-center gap-0.5 text-[10.5px] font-bold text-[#145BFF] hover:underline cursor-pointer"
              >
                <Pencil size={10} aria-hidden="true" />{editLabel}
              </button>
            )}
          </span>
        </div>
      ))}
    </dl>
  );
}

export function UsFlag() {
  return (
    <svg width="16" height="11" viewBox="0 0 30 20" aria-hidden="true" className="rounded-[2px] ring-1 ring-slate-900/10">
      <rect width="30" height="20" fill="#fff" />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} y={Number(((i * 40) / 13).toFixed(2))} width="30" height="1.54" fill="#B22234" />
      ))}
      <rect width="12" height="10.77" fill="#3C3B6E" />
    </svg>
  );
}

export function IndiaFlag() {
  return (
    <svg width="16" height="11" viewBox="0 0 30 20" aria-hidden="true" className="rounded-[2px] ring-1 ring-slate-900/10">
      <rect width="30" height="20" fill="#fff" />
      <rect width="30" height="6.67" fill="#FF9933" />
      <rect y="13.33" width="30" height="6.67" fill="#138808" />
      <circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" strokeWidth="0.7" />
    </svg>
  );
}

export const isEmail = isValidEmail;
