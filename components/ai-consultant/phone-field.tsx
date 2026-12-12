'use client';

import { useEffect, useId, useMemo, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from 'react';
import { CheckCircle2, ChevronDown, Search } from 'lucide-react';
import { COUNTRIES, checkPhone, detectCountry, getCountry, type Country } from '@/lib/chat/validation';
import { fill, type ConsultantCopy } from './copy';
import { FieldError, cx, inputClass } from './ui';

/** Characters a visitor may type into the number box; letters are refused as they are typed. */
const TYPABLE = /^[\d\s().+-]*$/;

export interface PhoneValue {
  country: string;
  number: string;
}

/** Validated E.164 value, or null when the number is not valid for its country. */
export function phoneE164(value: PhoneValue): string | null {
  const r = checkPhone(value.country, value.number);
  return r.ok ? r.e164 : null;
}

/**
 * Country code selector plus a national number box. Pasting "+1 224…" or
 * "+91 90231…" switches the country. Pasted letters are kept visible and
 * rejected, never silently removed.
 */
export function PhoneField({
  label, value, onChange, error, onBlur, copy, suggested,
}: {
  label: string;
  value: PhoneValue;
  onChange: (next: PhoneValue) => void;
  error?: string;
  onBlur?: () => void;
  copy: ConsultantCopy;
  /** ISO codes shown first, e.g. the visitor's time-zone country, India and the USA. */
  suggested: string[];
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listBoxRef = useRef<HTMLDivElement>(null);
  const country = getCountry(value.country) ?? getCountry('US')!;

  // The list can open below the visible part of the chat: bring it into view.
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

  /** A typed or pasted "+code" moves into the country selector. */
  const setNumber = (raw: string) => {
    const detected = /^\s*(\+|00)/.test(raw) ? detectCountry(raw, country.iso) : null;
    if (detected) onChange({ country: detected.iso, number: detected.rest });
    else onChange({ country: country.iso, number: raw });
  };

  const onBeforeInput = (e: FormEvent<HTMLInputElement>) => {
    const native = e.nativeEvent as InputEvent;
    if (native.inputType === 'insertText' && native.data && !TYPABLE.test(native.data)) e.preventDefault();
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (/^\s*(\+|00)/.test(pasted) && detectCountry(pasted, country.iso)) {
      e.preventDefault();
      setNumber(pasted.trim());
    }
    // Anything else (including letters) is pasted as-is and validated, never cleaned up silently.
  };

  const errorId = `${id}-err`;
  const hintId = `${id}-hint`;
  const listId = `${id}-list`;

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={`${id}-num`} className="text-[11px] font-bold text-[#334155]">{label}</label>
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
            inputMode="tel"
            autoComplete="tel-national"
            value={value.number}
            onBeforeInput={onBeforeInput}
            onPaste={onPaste}
            onChange={(e) => setNumber(e.target.value)}
            onBlur={onBlur}
            maxLength={24}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : hintId}
            className={cx(inputClass, 'pr-8', check.ok && !error && 'border-[#86D35F]')}
          />
          {check.ok && !error && (
            <CheckCircle2 size={15} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#3FA30A]" aria-hidden="true" />
          )}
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

      {error ? (
        <FieldError id={errorId}>{error}</FieldError>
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
