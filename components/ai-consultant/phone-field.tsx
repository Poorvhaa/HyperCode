'use client';

import { useEffect, useId, useMemo, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from 'react';
import { CheckCircle2, ChevronDown, Search } from 'lucide-react';
import {
  COUNTRIES,
  checkPhone,
  detectCountry,
  getCountry,
  getCountryPhoneSpec,
  type Country,
} from '@/lib/chat/validation';
import { fill, type ConsultantCopy } from './copy';
import { FieldError, cx, inputClass } from './ui';

export interface PhoneValue {
  country: string;
  number: string;
}

/** Validated E.164 value, or null when the number is not valid for its country. */
export function phoneE164(value: PhoneValue): string | null {
  const r = checkPhone(value.country, value.number);
  return r.ok ? r.e164 : null;
}

/** Country-specific error copy when the number fails validation. */
export function phoneRuleError(countryIso: string, copy: ConsultantCopy): string {
  const c = getCountry(countryIso);
  if (c?.iso === 'IN') return copy.phone.indiaRule;
  if (c?.dial === '1') return copy.phone.usaRule;
  return copy.validation.phone;
}

const ALLOWED_KEYS = new Set([
  'Backspace', 'Delete', 'Tab', 'Escape', 'Enter',
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End',
]);

/**
 * Country code selector plus a strict numeric-only (0–9) national number box.
 * - Blocks letters, emojis, punctuation and voice-dictated words immediately.
 * - Enforces country-specific maximum national digits (e.g. 10 for IN and US).
 * - Rejects alphanumeric paste without silently turning arbitrary strings into numbers.
 */
export function PhoneField({
  label, value, onChange, error, onBlur, copy, suggested, required = true,
}: {
  label: string;
  value: PhoneValue;
  onChange: (next: PhoneValue) => void;
  error?: string;
  onBlur?: () => void;
  copy: ConsultantCopy;
  /** ISO codes shown first, e.g. the visitor's time-zone country, India and the USA. */
  suggested: string[];
  required?: boolean;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [blockedNotice, setBlockedNotice] = useState<string | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listBoxRef = useRef<HTMLDivElement>(null);

  const country = getCountry(value.country) ?? getCountry('US')!;
  const spec = useMemo(() => getCountryPhoneSpec(country.iso), [country.iso]);
  const digitsCount = value.number.replace(/\D/g, '').length;

  useEffect(() => {
    if (open) listBoxRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [open]);

  const check = checkPhone(country.iso, value.number);

  const options = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^\+/, '');
    if (q) {
      return COUNTRIES.filter(
        (c) => c.name.toLowerCase().includes(q) || c.iso.toLowerCase() === q || c.dial.startsWith(q),
      ).sort((a, b) => Number(!a.name.toLowerCase().startsWith(q)) - Number(!b.name.toLowerCase().startsWith(q)));
    }
    const top = [...new Set(suggested)].map(getCountry).filter((c): c is Country => Boolean(c));
    return [...top, ...COUNTRIES.filter((c) => !top.includes(c)).sort((a, b) => a.name.localeCompare(b.name))];
  }, [query, suggested]);
  const suggestedCount = query.trim() ? 0 : new Set(suggested).size;

  const choose = (c: Country) => {
    setBlockedNotice(null);
    onChange({ country: c.iso, number: value.number });
    setOpen(false);
    setQuery('');
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  const onListKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(options.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (options[active]) choose(options[active]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      buttonRef.current?.focus();
    }
  };

  const applyInternational = (raw: string): boolean => {
    const detected = detectCountry(raw, country.iso);
    if (!detected) return false;
    const digits = detected.rest.replace(/\D/g, '');
    const nextCountry = getCountry(detected.iso) ?? country;
    const nextSpec = getCountryPhoneSpec(nextCountry.iso);
    if (digits.length > nextSpec.maxDigits) {
      setBlockedNotice(fill(copy.phone.maxDigits, { max: nextSpec.maxDigits, country: nextCountry.name }));
      return true;
    }
    setBlockedNotice(null);
    onChange({ country: nextCountry.iso, number: digits });
    return true;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey || ALLOWED_KEYS.has(e.key)) return;
    if (e.key.length === 1 && !/^\d$/.test(e.key)) {
      e.preventDefault();
      setBlockedNotice(copy.phone.onlyDigits);
      return;
    }
    if (/^\d$/.test(e.key)) {
      const el = e.currentTarget;
      const selLen = (el.selectionEnd ?? 0) - (el.selectionStart ?? 0);
      if (value.number.length - selLen >= spec.maxDigits) {
        e.preventDefault();
        setBlockedNotice(fill(copy.phone.maxDigits, { max: spec.maxDigits, country: country.name }));
      }
    }
  };

  const onBeforeInput = (e: FormEvent<HTMLInputElement>) => {
    const native = e.nativeEvent as InputEvent;
    const data = native.data;
    if (!data) return;
    if (!/^\d+$/.test(data)) {
      e.preventDefault();
      setBlockedNotice(copy.phone.onlyDigits);
      return;
    }
    const el = e.currentTarget;
    const selLen = (el.selectionEnd ?? 0) - (el.selectionStart ?? 0);
    if (value.number.length - selLen + data.length > spec.maxDigits) {
      e.preventDefault();
      setBlockedNotice(fill(copy.phone.maxDigits, { max: spec.maxDigits, country: country.name }));
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').trim();
    if (!pasted) return;
    // Reject any pasted value containing letters, emojis or unsupported symbols — never silently strip letters.
    if (!/^\+?[\d\s().-]+$/.test(pasted)) {
      setBlockedNotice(copy.phone.onlyDigits);
      return;
    }
    if (/^(\+|00)/.test(pasted) && applyInternational(pasted)) return;

    const cleanDigits = pasted.replace(/[\s().-]/g, '');
    if (!/^\d+$/.test(cleanDigits)) {
      setBlockedNotice(copy.phone.onlyDigits);
      return;
    }
    const el = e.currentTarget;
    const start = el.selectionStart ?? value.number.length;
    const end = el.selectionEnd ?? value.number.length;
    const merged = value.number.slice(0, start) + cleanDigits + value.number.slice(end);
    if (merged.length > spec.maxDigits) {
      setBlockedNotice(fill(copy.phone.maxDigits, { max: spec.maxDigits, country: country.name }));
      return;
    }
    setBlockedNotice(null);
    onChange({ country: country.iso, number: merged });
  };

  const handleChange = (raw: string) => {
    if (raw === '') {
      setBlockedNotice(null);
      onChange({ country: country.iso, number: '' });
      return;
    }
    // Browser autofill may supply "+91 90231 24162"
    if (/^\+\d[\d\s().-]+$/.test(raw.trim())) {
      applyInternational(raw.trim());
      return;
    }
    // Strict controlled guard: rejects mobile IME letters, emojis, and voice-to-text words immediately.
    if (!/^\d+$/.test(raw)) {
      setBlockedNotice(copy.phone.onlyDigits);
      return;
    }
    if (raw.length > spec.maxDigits) {
      setBlockedNotice(fill(copy.phone.maxDigits, { max: spec.maxDigits, country: country.name }));
      return;
    }
    setBlockedNotice(null);
    onChange({ country: country.iso, number: raw });
  };

  const specLabel = spec.exactDigits
    ? fill(copy.phone.exactSpec, { exact: spec.exactDigits })
    : fill(copy.phone.rangeSpec, { min: spec.minDigits, max: spec.maxDigits });
  const placeholder = spec.exactDigits
    ? fill(copy.phone.placeholderExact, { exact: spec.exactDigits })
    : fill(copy.phone.placeholderRange, { min: spec.minDigits, max: spec.maxDigits });

  const displayError = blockedNotice || error;
  const errorId = `${id}-err`;
  const hintId = `${id}-hint`;
  const listId = `${id}-list`;

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={`${id}-num`} className="text-[11px] font-bold text-[#334155]">
          {label}
          {required && <span className="ml-0.5 text-rose-500" aria-hidden="true">*</span>}
        </label>
        <span className="shrink-0 text-[10px] font-semibold text-[#64748B]">
          {country.iso} · {specLabel}
        </span>
      </div>
      <div className="flex gap-1.5">
        <button
          ref={buttonRef}
          type="button"
          onClick={() => { setOpen((o) => !o); setActive(0); }}
          aria-expanded={open}
          aria-controls={listId}
          aria-label={fill(copy.phone.country, { name: country.name, dial: country.dial })}
          className={cx(
            'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[10px] border bg-[#F8FAFC] px-2 text-[12.5px] font-bold text-[#08162D] cursor-pointer',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145BFF]/30',
            open ? 'border-[#145BFF] bg-white' : 'border-[#DCE7F5] hover:border-[#9DBBFF]',
          )}
        >
          <span className="inline-flex h-[15px] min-w-[22px] items-center justify-center rounded-[3px] bg-[#E8EEF8] px-[3px] text-[9px] font-extrabold tracking-[0.04em] text-[#284A8C]">{country.iso}</span>
          +{country.dial}
          <ChevronDown size={13} className="text-[#64748B]" aria-hidden="true" />
        </button>
        <div className="relative min-w-0 flex-1">
          <input
            ref={inputRef}
            id={`${id}-num`}
            type="tel"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="tel-national"
            placeholder={placeholder}
            value={value.number}
            onKeyDown={onKeyDown}
            onBeforeInput={onBeforeInput}
            onPaste={onPaste}
            onChange={(e) => handleChange(e.target.value)}
            onBlur={() => {
              setBlockedNotice(null);
              onBlur?.();
            }}
            maxLength={spec.maxDigits}
            aria-invalid={!!displayError}
            aria-describedby={displayError ? errorId : hintId}
            className={cx(
              inputClass,
              'pr-14 tabular-nums',
              check.ok && !displayError && 'border-[#86D35F]',
            )}
          />
          <span
            aria-hidden="true"
            className={cx(
              'pointer-events-none absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1 text-[10.5px] font-bold tabular-nums',
              check.ok && !displayError ? 'text-[#2F7A0A]' : 'text-[#64748B]',
            )}
          >
            {digitsCount}/{spec.maxDigits}
            {check.ok && !displayError && <CheckCircle2 size={13} className="text-[#3FA30A]" />}
          </span>
        </div>
      </div>

      {open && (
        <div ref={listBoxRef} className="overflow-hidden rounded-xl border border-[#DCE7F5] bg-white shadow-[0_14px_30px_-14px_rgba(10,31,107,.35)]">
          <div className="flex items-center gap-2 border-b border-[#EEF2F7] px-2.5">
            <Search size={14} className="shrink-0 text-[#94A3B8]" aria-hidden="true" />
            <input
              autoFocus
              value={query}
              onChange={(e) => { setQuery(e.target.value); setActive(0); }}
              onKeyDown={onListKey}
              placeholder={copy.phone.search}
              aria-label={copy.phone.search}
              aria-controls={listId}
              aria-activedescendant={options[active] ? `${id}-opt-${options[active].iso}` : undefined}
              role="combobox"
              aria-expanded="true"
              className="h-9 min-w-0 flex-1 bg-transparent text-[16px] text-[#08162D] outline-none placeholder:text-[#94A3B8] sm:text-[12.5px]"
            />
          </div>
          <ul id={listId} role="listbox" aria-label={copy.phone.list} className="max-h-[188px] overflow-y-auto overscroll-contain py-1">
            {options.length === 0 && <li className="px-3 py-2 text-[11.5px] text-[#64748B]">{copy.phone.noMatch}</li>}
            {options.map((c, i) => (
              <li key={c.iso} role="presentation">
                {i === 0 && suggestedCount > 0 && (
                  <div className="px-2.5 pb-0.5 pt-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.08em] text-[#94A3B8]">{copy.phone.suggested}</div>
                )}
                {i === suggestedCount && suggestedCount > 0 && (
                  <div className="px-2.5 pb-0.5 pt-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.08em] text-[#94A3B8]">{copy.phone.all}</div>
                )}
                <div
                  id={`${id}-opt-${c.iso}`}
                  role="option"
                  aria-selected={c.iso === country.iso}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(c)}
                  onMouseEnter={() => setActive(i)}
                  className={cx(
                    'flex cursor-pointer items-center gap-2 px-2.5 py-1.5 text-[12.3px] text-[#08162D]',
                    i === active && 'bg-[#EEF4FF]',
                    c.iso === country.iso && 'font-bold',
                  )}
                >
                  <span className="inline-flex h-[15px] min-w-[22px] items-center justify-center rounded-[3px] bg-[#E8EEF8] px-[3px] text-[9px] font-extrabold text-[#284A8C]">{c.iso}</span>
                  <span className="min-w-0 flex-1 truncate">{c.name}</span>
                  <span className="text-[11.5px] font-bold text-[#64748B]">+{c.dial}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {displayError ? (
        <FieldError id={errorId}>{displayError}</FieldError>
      ) : check.ok ? (
        <span id={hintId} className="flex items-center gap-1 text-[10.5px] font-semibold text-[#2F7A0A]">
          <CheckCircle2 size={12} aria-hidden="true" />{fill(copy.phone.savedAs, { e164: check.e164 })}
        </span>
      ) : (
        <span id={hintId} className="text-[10.5px] text-[#64748B]">{copy.phone.hint}</span>
      )}
    </div>
  );
}
