'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, CalendarCheck, FileText, LifeBuoy, MessagesSquare, Phone, ShieldCheck, LoaderCircle, Send } from 'lucide-react';
import { Link } from '@/i18n/routing';
import {
  CONSULT_MEETINGS, CONSULT_SERVICES, CONTACT_METHODS, DEMO_INDUSTRIES, DEMO_TIME_WINDOWS, DEMO_TYPES, QUOTE_CURRENCIES,
  QUOTE_MAINTENANCE, QUOTE_PLATFORMS, QUOTE_PROJECT_TYPES, QUOTE_TIMELINES, SUPPORT_CATEGORIES, SUPPORT_URGENCY,
  type ChatRequestResult, type ChatRequestType,
} from '@/lib/chat/shared';
import {
  checkPhone, countryFromTimezone, formatPhone, isValidCity, isValidCompany, isValidEmail, isValidName,
} from '@/lib/chat/validation';
import type { ConsultantCopy } from './copy';
import { fill } from './copy';
import { getTimezone, isIndiaTimezone, newRequestId, submitChatRequest, useCatalog, type RequestContext } from './data';
import { FailureCard, PreviewNote, SuccessCard } from './outcome';
import { PhoneField, phoneRuleError, type PhoneValue } from './phone-field';
import {
  Card, ChipGroup, Field, Note, ReviewRows, StepBar, btn, btnBlue, btnPrimary, chip, cx, eyebrow, inputClass, GRADIENT,
} from './ui';
import { FieldMic, voiceLanguageFor } from './voice';

type Errors = Record<string, string>;
type Check<V> = (value: V) => string | undefined;
const opts = <T extends string>(values: readonly T[], labels: Record<T, string>) => values.map((v) => ({ value: v, label: labels[v] }));

/* ------------------------------------------------------------ field rules */

/** Characters that can never be part of a name: shown as an error as soon as they are typed. */
const NOT_NAME_CHAR = /[^\p{L}\p{M}‌‍ '’.-]/u;

function rules(copy: ConsultantCopy) {
  const v = copy.validation;
  return {
    name: ((x: string) => (!x.trim() ? v.required : isValidName(x) ? undefined : v.name)) as Check<string>,
    nameLive: ((x: string) => (x && NOT_NAME_CHAR.test(x) ? v.name : undefined)) as Check<string>,
    email: ((x: string) => (!x.trim() ? v.required : isValidEmail(x) ? undefined : v.email)) as Check<string>,
    optionalEmail: ((x: string) => (!x.trim() || isValidEmail(x) ? undefined : v.email)) as Check<string>,
    company: ((x: string) => (!x.trim() ? v.required : isValidCompany(x) ? undefined : v.company)) as Check<string>,
    optionalCompany: ((x: string) => (!x.trim() || isValidCompany(x) ? undefined : v.company)) as Check<string>,
    city: ((x: string) => (isValidCity(x) ? undefined : v.city)) as Check<string>,
    phone: ((p: PhoneValue) => (!p.number.trim() ? v.required : checkPhone(p.country, p.number).ok ? undefined : phoneRuleError(p.country, copy))) as Check<PhoneValue>,
    optionalPhone: ((p: PhoneValue) => (!p.number.trim() || checkPhone(p.country, p.number).ok ? undefined : phoneRuleError(p.country, copy))) as Check<PhoneValue>,
    phoneLive: ((p: PhoneValue) => (p.number && !/^\d*$/.test(p.number) ? copy.phone.onlyDigits : undefined)) as Check<PhoneValue>,
  };
}

/** Form state with errors that update as the visitor corrects a field. */
function useFormState<F extends Record<string, unknown>>(initial: F) {
  const [f, setF] = useState(initial);
  const [errors, setErrors] = useState<Errors>({});
  const setError = (k: string, msg: string | undefined) =>
    setErrors((e) => {
      if (e[k] === msg) return e;
      const next = { ...e };
      if (msg) next[k] = msg;
      else delete next[k];
      return next;
    });
  /** Sets a value; re-checks it when it currently has an error, otherwise only applies the live check. */
  const set = <K extends keyof F & string>(k: K, value: F[K], check?: Check<F[K]>, live?: Check<F[K]>) => {
    setF((p) => ({ ...p, [k]: value }));
    setErrors((e) => {
      const msg = e[k] ? (check ?? live)?.(value) : live?.(value);
      if (e[k] === msg) return e;
      const next = { ...e };
      if (msg) next[k] = msg;
      else delete next[k];
      return next;
    });
  };
  /** On blur: check fields that have a value; empty fields are flagged only on Continue. */
  const blur = <K extends keyof F & string>(k: K, check: Check<F[K]>, hasValue: boolean) => {
    if (hasValue) setError(k, check(f[k]));
  };
  return { f, set, errors, setErrors, setError, blur };
}

/** Submission with one request id per form, a double-click guard and safe retries. */
function useSubmit() {
  const requestId = useRef(newRequestId());
  const inFlight = useRef(false);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<ChatRequestResult | null>(null);
  const send = async (body: Record<string, unknown>) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setSending(true);
    const res = await submitChatRequest({ ...body, request_id: requestId.current });
    inFlight.current = false;
    setSending(false);
    setResult(res);
  };
  return { send, sending, result, clear: () => setResult(null) };
}

function defaultCountry(): string {
  return countryFromTimezone(getTimezone());
}
function suggestedCountries(): string[] {
  return [defaultCountry(), 'IN', 'US'];
}
const phoneDisplay = (p: PhoneValue) => {
  const r = checkPhone(p.country, p.number);
  return r.ok ? formatPhone(r.e164, p.country) : p.number;
};
/** Phone number for running text: never broken across lines. */
const phoneInline = (p: PhoneValue) => phoneDisplay(p).replace(/ /g, '\u00a0').replace(/-/g, '\u2011');
const phonePayload = (p: PhoneValue) => {
  const r = checkPhone(p.country, p.number);
  return { phone: r.ok ? r.e164 : '', phoneCountry: p.country };
};

/* ----------------------------------------------------------- shared parts */

/** Hidden honeypot field: people never see or fill it. */
function Honeypot({ inputRef }: { inputRef: React.RefObject<HTMLInputElement | null> }) {
  return (
    <input ref={inputRef} type="text" name="website_url" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" defaultValue="" />
  );
}

function Header({ icon, label, step, total, copy }: { icon: ReactNode; label: string; step?: number; total?: number; copy: ConsultantCopy }) {
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className={cx(eyebrow, 'flex items-center gap-1.5')}>{icon}{label}</span>
        {step !== undefined && total !== undefined && (
          <span className="text-[10.5px] font-semibold text-[#64748B]">{fill(copy.steps.stepOf, { n: step + 1, total })}</span>
        )}
      </div>
      {step !== undefined && total !== undefined && <div className="mb-3 mt-2"><StepBar total={total} current={step} /></div>}
    </>
  );
}

function PrivacyLine({ copy }: { copy: ConsultantCopy }) {
  return (
    <p className="mt-2 text-center text-[10.5px] text-[#64748B]">
      {copy.privacyNote}{' '}
      <Link href="/PP" className="underline hover:text-[#145BFF]">{copy.privacyLink}</Link>
    </p>
  );
}

function StepNav({
  copy, step, onBack, onNext, nextLabel, sending, primary = false, nextDisabled = false,
}: {
  copy: ConsultantCopy;
  step: number;
  onBack: () => void;
  onNext: () => void;
  nextLabel?: string;
  sending?: boolean;
  primary?: boolean;
  nextDisabled?: boolean;
}) {
  const isDisabled = Boolean(sending || nextDisabled);
  return (
    <div className="mt-3 flex gap-2">
      {step > 0 && (
        <button type="button" onClick={onBack} disabled={sending} className={btn}>{copy.steps.back}</button>
      )}
      <button type="button" onClick={onNext} disabled={isDisabled} aria-busy={sending} className={cx(primary ? btnPrimary : btnBlue, 'flex-1')}>
        {sending && <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />}
        {sending ? copy.steps.submitting : nextLabel ?? copy.steps.next}
        {!sending && (primary ? <Send size={14} aria-hidden="true" /> : <ArrowRight size={15} aria-hidden="true" />)}
      </button>
    </div>
  );
}

function NameInput({
  value, onChange, onBlur, invalid, placeholder, inputRef, ...aria
}: {
  value: string;
  onChange: (v: string) => void;
  onBlur: () => void;
  invalid: boolean;
  placeholder?: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  'aria-describedby'?: string;
  'aria-labelledby'?: string;
}) {
  return (
    <input
      ref={inputRef}
      className={inputClass}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      placeholder={placeholder}
      maxLength={80}
      aria-invalid={invalid}
      aria-describedby={aria['aria-describedby']}
      aria-labelledby={aria['aria-labelledby']}
      autoComplete="name"
      dir="auto"
    />
  );
}

/** Textarea with an optional voice button (voice text is added for the visitor to review). */
function TextAreaMic({
  value, onChange, maxLength, placeholder, invalid, copy, ctx, height = 'h-20', ...rest
}: {
  value: string;
  onChange: (v: string) => void;
  maxLength: number;
  placeholder?: string;
  invalid?: boolean;
  copy: ConsultantCopy;
  ctx: RequestContext;
  height?: string;
  'aria-describedby'?: string;
  'aria-labelledby'?: string;
}) {
  const lang = useMemo(() => voiceLanguageFor(ctx.chatLanguage, isIndiaTimezone()), [ctx.chatLanguage]);
  return (
    <span className="relative block">
      <textarea
        className={cx(inputClass, height, 'resize-none py-2 pr-10')}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-invalid={invalid}
        aria-describedby={rest['aria-describedby']}
        aria-labelledby={rest['aria-labelledby']}
        dir="auto"
      />
      <FieldMic copy={copy} lang={lang} onText={(t) => onChange(`${value}${value && !value.endsWith(' ') ? ' ' : ''}${t}`.slice(0, maxLength))} />
    </span>
  );
}

function useDateBounds() {
  return useMemo(() => {
    const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const max = new Date();
    max.setDate(max.getDate() + 366);
    return { min: iso(new Date()), max: iso(max) };
  }, []);
}

/** Success, failure or preview card for a submitted request. */
function Outcome({
  result, copy, ctx, title, meta, message, next, kept, retry, edit, sending,
}: {
  result: ChatRequestResult;
  copy: ConsultantCopy;
  ctx: RequestContext;
  title: string;
  meta: string;
  message: string;
  next: string[];
  kept: string[];
  retry: () => void;
  edit: () => void;
  sending: boolean;
}) {
  if (!result.success) {
    return <FailureCard copy={copy} result={result} kept={kept} onRetry={retry} onEdit={edit} retrying={sending} />;
  }
  if (result.mode !== 'live' || !result.reference) return <PreviewNote copy={copy} />;
  return (
    <SuccessCard
      copy={copy}
      title={title}
      meta={meta}
      message={message}
      reference={result.reference}
      duplicate={result.duplicate}
      redacted={result.redacted}
      emailSent={result.confirmationEmailSent}
      next={next}
      onHome={ctx.goHome}
      onAsk={ctx.askQuestion}
    />
  );
}

/* ------------------------------------------------------------------ Demo */

type Industry = (typeof DEMO_INDUSTRIES)[number];

export function DemoFlow({
  copy, ctx, preselect,
}: { copy: ConsultantCopy; ctx: RequestContext; preselect?: { slug: string; category: Industry } }) {
  const c = copy.demo;
  const r = rules(copy);
  const { categories, failed } = useCatalog();
  const honeypot = useRef<HTMLInputElement>(null);
  const timezone = useMemo(getTimezone, []);
  const suggested = useMemo(suggestedCountries, []);
  const dateBounds = useDateBounds();
  const [step, setStep] = useState(0);
  const { send, sending, result, clear } = useSubmit();
  const { f, set, errors, setErrors, blur } = useFormState({
    industry: (preselect?.category ?? '') as Industry | '',
    business: '',
    location: '',
    software: preselect ? [preselect.slug] : ([] as string[]),
    recommend: false,
    name: '',
    email: '',
    phone: { country: defaultCountry(), number: '' } as PhoneValue,
    contactMethod: 'email' as (typeof CONTACT_METHODS)[number],
    preferredDate: '',
    timeWindow: 'any' as (typeof DEMO_TIME_WINDOWS)[number],
    demoType: 'online' as (typeof DEMO_TYPES)[number],
    notes: '',
  });

  const productName = (slug: string) => categories?.flatMap((cat) => cat.products).find((p) => p.slug === slug)?.name ?? slug;
  const visibleCategories = categories?.filter((cat) => !f.industry || f.industry === 'other' || cat.id === f.industry) ?? [];

  const validate = (s: number): Errors => {
    const e: Errors = {};
    const add = (k: string, msg: string | undefined) => { if (msg) e[k] = msg; };
    if (s === 0) {
      if (!f.industry) e.industry = copy.validation.required;
      add('business', r.company(f.business));
      add('location', r.city(f.location));
    }
    if (s === 1 && f.software.length === 0 && !f.recommend) e.software = copy.validation.pickOne;
    if (s === 2) {
      add('name', r.name(f.name));
      add('email', r.email(f.email));
      add('phone', r.phone(f.phone));
    }
    if (s === 3 && f.preferredDate && f.preferredDate < dateBounds.min) e.preferredDate = copy.validation.date;
    return e;
  };

  const industryLabel = f.industry ? c.industries[f.industry] : '';
  const softwareText = f.software.length ? f.software.map(productName).join(', ') : c.recommendation;
  const timeText = `${f.preferredDate || c.flexible} · ${c.times[f.timeWindow]} · ${timezone || '—'}`;

  const submit = () =>
    send({
      type: 'demo', session_id: ctx.sessionId, locale: ctx.locale, chat_language: ctx.chatLanguage,
      website_url: honeypot.current?.value ?? '',
      industry: f.industry || 'other', business: f.business.trim(), location: f.location.trim(), software: f.software,
      recommend: f.recommend, name: f.name.trim(), email: f.email.trim(), ...phonePayload(f.phone), contactMethod: f.contactMethod,
      preferredDate: f.preferredDate, timeWindow: f.timeWindow, demoType: f.demoType, notes: f.notes, timezone,
    });

  const next = async () => {
    const e = validate(step);
    setErrors(e);
    if (Object.keys(e).length) return;
    if (step < 4) setStep(step + 1);
    else await submit();
  };

  if (result) {
    return (
      <Outcome
        result={result}
        copy={copy}
        ctx={ctx}
        title={c.doneTitle}
        meta={softwareText}
        message={c.doneBody}
        next={c.next.map((t) => fill(t, { contact: `${f.email.trim()} · ${phoneInline(f.phone)}`, time: timeText }))}
        kept={[f.name.trim(), phoneDisplay(f.phone), softwareText, timeText]}
        retry={submit}
        edit={() => { clear(); setStep(4); }}
        sending={sending}
      />
    );
  }

  return (
    <Card>
      <Honeypot inputRef={honeypot} />
      <Header icon={<CalendarCheck size={13} aria-hidden="true" />} label={c.steps[step]} step={step} total={5} copy={copy} />

      {step === 0 && (
        <div className="flex flex-col gap-2.5">
          <h4 className="text-[13.5px] font-bold text-[#08162D]">{c.industryQ}</h4>
          <ChipGroup options={opts(DEMO_INDUSTRIES, c.industries)} value={f.industry || null} onChange={(v) => { set('industry', v); set('software', []); }} error={errors.industry} />
          <Field label={c.business} error={errors.business}>
            <input className={inputClass} value={f.business} onChange={(e) => set('business', e.target.value, r.company)} onBlur={() => blur('business', r.company, !!f.business.trim())} maxLength={120} aria-invalid={!!errors.business} autoComplete="organization" dir="auto" />
          </Field>
          <Field label={c.location} error={errors.location}>
            <input className={inputClass} value={f.location} onChange={(e) => set('location', e.target.value, r.city)} onBlur={() => blur('location', r.city, !!f.location.trim())} maxLength={120} placeholder={c.locationPh} autoComplete="address-level2" aria-invalid={!!errors.location} dir="auto" />
          </Field>
        </div>
      )}

      {step === 1 && (
        <div className="flex flex-col gap-2.5">
          <div>
            <h4 className="text-[13.5px] font-bold text-[#08162D]">{c.softwareQ}</h4>
            <p className="text-[11.5px] text-[#64748B]">
              {f.industry && f.industry !== 'other' ? fill(c.softwareSub, { industry: industryLabel }) : c.softwareSubAll}
            </p>
          </div>
          {!categories && !failed && (
            <p className="flex items-center gap-2 text-[11.5px] text-[#64748B]"><LoaderCircle size={14} className="animate-spin" aria-hidden="true" />{copy.catalog.loading}</p>
          )}
          {failed && <Note tone="warn">{copy.catalog.error}</Note>}
          {visibleCategories.map((cat) => (
            <ChipGroup
              key={cat.id}
              label={visibleCategories.length > 1 ? cat.name : undefined}
              options={cat.products.map((p) => ({ value: p.slug, label: p.name }))}
              value={f.software}
              onChange={(slug) =>
                set('software', f.software.includes(slug) ? f.software.filter((s) => s !== slug) : f.software.length < 6 ? [...f.software, slug] : f.software)
              }
            />
          ))}
          <button
            type="button"
            aria-pressed={f.recommend}
            onClick={() => set('recommend', !f.recommend)}
            className={cx(chip(f.recommend), 'w-full justify-center border-dashed py-2 text-center')}
          >
            {c.recommend}
          </button>
          {errors.software && <span className="text-[10.5px] font-semibold text-rose-600" aria-live="polite">{errors.software}</span>}
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-2.5">
          <h4 className="text-[13.5px] font-bold text-[#08162D]">{c.contactQ}</h4>
          <Field label={c.name} error={errors.name}>
            <NameInput value={f.name} onChange={(v) => set('name', v, r.name, r.nameLive)} onBlur={() => blur('name', r.name, !!f.name.trim())} invalid={!!errors.name} />
          </Field>
          <Field label={c.email} error={errors.email}>
            <input type="email" inputMode="email" className={inputClass} value={f.email} onChange={(e) => set('email', e.target.value, r.email)} onBlur={() => blur('email', r.email, !!f.email.trim())} maxLength={160} aria-invalid={!!errors.email} autoComplete="email" />
          </Field>
          <PhoneField
            label={c.phone}
            value={f.phone}
            onChange={(p) => set('phone', p, r.phone, r.phoneLive)}
            onBlur={() => blur('phone', r.phone, !!f.phone.number.trim())}
            error={errors.phone}
            copy={copy}
            suggested={suggested}
          />
          <ChipGroup label={c.contactMethod} options={opts(CONTACT_METHODS, c.methods)} value={f.contactMethod} onChange={(v) => set('contactMethod', v)} />
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-2.5">
          <h4 className="text-[13.5px] font-bold text-[#08162D]">{c.scheduleQ}</h4>
          <Field label={c.date} hint={`${c.timezone}: ${timezone || '—'}`} error={errors.preferredDate}>
            <input type="date" className={inputClass} value={f.preferredDate} min={dateBounds.min} max={dateBounds.max} onChange={(e) => set('preferredDate', e.target.value, (x) => (x && x < dateBounds.min ? copy.validation.date : undefined))} aria-invalid={!!errors.preferredDate} />
          </Field>
          <ChipGroup label={c.time} options={opts(DEMO_TIME_WINDOWS, c.times)} value={f.timeWindow} onChange={(v) => set('timeWindow', v)} />
          <ChipGroup label={c.type} options={opts(DEMO_TYPES, c.types)} value={f.demoType} onChange={(v) => set('demoType', v)} />
          <Field label={c.notes} hint={f.industry === 'healthcare' ? c.noPatientData : undefined}>
            <TextAreaMic value={f.notes} onChange={(v) => set('notes', v)} maxLength={1000} placeholder={c.notesPh} copy={copy} ctx={ctx} height="h-16" />
          </Field>
        </div>
      )}

      {step === 4 && (
        <div>
          <h4 className="text-[14px] font-extrabold text-[#08162D]">{c.reviewTitle}</h4>
          <p className="text-[11.5px] text-[#64748B]">{c.reviewSub}</p>
          <ReviewRows
            editLabel={copy.steps.edit}
            onEdit={setStep}
            rows={[
              [c.rows.name, f.name.trim(), 2],
              [c.rows.business, f.business.trim(), 0],
              [c.rows.industry, industryLabel, 0],
              [c.rows.software, softwareText, 1],
              [c.rows.email, f.email.trim(), 2],
              [c.rows.phone, phoneDisplay(f.phone), 2],
              [c.rows.location, f.location.trim() || '—', 0],
              [c.rows.time, timeText, 3, copy.steps.preferenceNote],
              [c.rows.type, c.types[f.demoType], 3],
              ...(f.notes.trim() ? [[c.rows.notes, f.notes.trim(), 3] as [string, string, number]] : []),
            ]}
          />
        </div>
      )}

      <StepNav
        copy={copy}
        step={step}
        onBack={() => { setErrors({}); setStep(Math.max(0, step - 1)); }}
        onNext={next}
        sending={sending}
        primary={step === 4}
        nextLabel={step === 4 ? c.submit : undefined}
        nextDisabled={step === 2 && !checkPhone(f.phone.country, f.phone.number).ok}
      />
      {step === 4 && <PrivacyLine copy={copy} />}
    </Card>
  );
}

/* ----------------------------------------------------------- Consultation */

export function ConsultationForm({ copy, ctx }: { copy: ConsultantCopy; ctx: RequestContext }) {
  const c = copy.consultation;
  const d = copy.demo;
  const r = rules(copy);
  const honeypot = useRef<HTMLInputElement>(null);
  const timezone = useMemo(getTimezone, []);
  const suggested = useMemo(suggestedCountries, []);
  const dateBounds = useDateBounds();
  const [step, setStep] = useState(0);
  const { send, sending, result, clear } = useSubmit();
  const { f, set, errors, setErrors, blur } = useFormState({
    service: '' as (typeof CONSULT_SERVICES)[number] | '',
    description: '',
    meeting: 'video' as (typeof CONSULT_MEETINGS)[number],
    preferredDate: '',
    timeWindow: 'any' as (typeof DEMO_TIME_WINDOWS)[number],
    name: '',
    company: '',
    email: '',
    phone: { country: defaultCountry(), number: '' } as PhoneValue,
  });

  const validate = (s: number): Errors => {
    const e: Errors = {};
    const add = (k: string, msg: string | undefined) => { if (msg) e[k] = msg; };
    if (s === 0) {
      if (!f.service) e.service = copy.validation.pickOne;
      if (f.description.trim().length < 10) e.description = copy.validation.detail;
      if (f.preferredDate && f.preferredDate < dateBounds.min) e.preferredDate = copy.validation.date;
    }
    if (s === 1) {
      add('name', r.name(f.name));
      add('company', r.optionalCompany(f.company));
      add('email', r.email(f.email));
      add('phone', r.phone(f.phone));
    }
    return e;
  };

  const serviceLabel = f.service ? c.services[f.service] : '';
  const timeText = `${f.preferredDate || d.flexible} · ${d.times[f.timeWindow]} · ${timezone || '—'}`;

  const submit = () =>
    send({
      type: 'consultation', session_id: ctx.sessionId, locale: ctx.locale, chat_language: ctx.chatLanguage,
      website_url: honeypot.current?.value ?? '',
      service: f.service || 'other', description: f.description.trim(), meeting: f.meeting, preferredDate: f.preferredDate,
      timeWindow: f.timeWindow, timezone, name: f.name.trim(), company: f.company.trim(), email: f.email.trim(), ...phonePayload(f.phone),
    });

  const next = async () => {
    const e = validate(step);
    setErrors(e);
    if (Object.keys(e).length) return;
    if (step < 2) setStep(step + 1);
    else await submit();
  };

  if (result) {
    return (
      <Outcome
        result={result}
        copy={copy}
        ctx={ctx}
        title={c.doneTitle}
        meta={serviceLabel}
        message={c.doneBody}
        next={c.next.map((t) => fill(t, { contact: `${f.email.trim()} · ${phoneInline(f.phone)}`, meeting: c.meetings[f.meeting].toLowerCase() }))}
        kept={[f.name.trim(), phoneDisplay(f.phone), serviceLabel, timeText]}
        retry={submit}
        edit={() => { clear(); setStep(2); }}
        sending={sending}
      />
    );
  }

  return (
    <Card>
      <Honeypot inputRef={honeypot} />
      <Header icon={<MessagesSquare size={13} aria-hidden="true" />} label={`${c.eyebrow} · ${c.steps[step]}`} step={step} total={3} copy={copy} />

      {step === 0 && (
        <div className="flex flex-col gap-2.5">
          <h4 className="text-[13.5px] font-bold text-[#08162D]">{c.serviceQ}</h4>
          <ChipGroup options={opts(CONSULT_SERVICES, c.services)} value={f.service || null} onChange={(v) => set('service', v)} error={errors.service} />
          <Field label={c.description} error={errors.description} hint={`${f.description.length} / 1000 · ${c.descriptionHint}`}>
            <TextAreaMic
              value={f.description}
              onChange={(v) => set('description', v, (x) => (x.trim().length < 10 ? copy.validation.detail : undefined))}
              maxLength={1000}
              placeholder={c.descriptionPh}
              invalid={!!errors.description}
              copy={copy}
              ctx={ctx}
            />
          </Field>
          <ChipGroup label={c.meeting} options={opts(CONSULT_MEETINGS, c.meetings)} value={f.meeting} onChange={(v) => set('meeting', v)} />
          <Field label={c.date} error={errors.preferredDate} hint={`${d.timezone}: ${timezone || '—'}`}>
            <input type="date" className={inputClass} value={f.preferredDate} min={dateBounds.min} max={dateBounds.max} onChange={(e) => set('preferredDate', e.target.value, (x) => (x && x < dateBounds.min ? copy.validation.date : undefined))} aria-invalid={!!errors.preferredDate} />
          </Field>
          <ChipGroup label={c.time} options={opts(DEMO_TIME_WINDOWS, d.times)} value={f.timeWindow} onChange={(v) => set('timeWindow', v)} />
        </div>
      )}

      {step === 1 && (
        <div className="flex flex-col gap-2.5">
          <h4 className="text-[13.5px] font-bold text-[#08162D]">{c.contactQ}</h4>
          <Field label={c.name} error={errors.name}>
            <NameInput value={f.name} onChange={(v) => set('name', v, r.name, r.nameLive)} onBlur={() => blur('name', r.name, !!f.name.trim())} invalid={!!errors.name} />
          </Field>
          <Field label={c.company} error={errors.company}>
            <input className={inputClass} value={f.company} onChange={(e) => set('company', e.target.value, r.optionalCompany)} onBlur={() => blur('company', r.optionalCompany, !!f.company.trim())} maxLength={120} aria-invalid={!!errors.company} autoComplete="organization" dir="auto" />
          </Field>
          <Field label={c.email} error={errors.email}>
            <input type="email" inputMode="email" className={inputClass} value={f.email} onChange={(e) => set('email', e.target.value, r.email)} onBlur={() => blur('email', r.email, !!f.email.trim())} maxLength={160} aria-invalid={!!errors.email} autoComplete="email" />
          </Field>
          <PhoneField
            label={c.phone}
            value={f.phone}
            onChange={(p) => set('phone', p, r.phone, r.phoneLive)}
            onBlur={() => blur('phone', r.phone, !!f.phone.number.trim())}
            error={errors.phone}
            copy={copy}
            suggested={suggested}
          />
        </div>
      )}

      {step === 2 && (
        <div>
          <h4 className="text-[14px] font-extrabold text-[#08162D]">{c.reviewTitle}</h4>
          <p className="text-[11.5px] text-[#64748B]">{c.reviewSub}</p>
          <ReviewRows
            editLabel={copy.steps.edit}
            onEdit={setStep}
            rows={[
              [c.rows.service, serviceLabel, 0],
              [c.rows.goal, f.description.trim(), 0],
              [c.rows.meeting, c.meetings[f.meeting], 0],
              [c.rows.time, timeText, 0, copy.steps.preferenceNote],
              [c.rows.name, f.name.trim(), 1],
              ...(f.company.trim() ? [[c.rows.company, f.company.trim(), 1] as [string, string, number]] : []),
              [c.rows.email, f.email.trim(), 1],
              [c.rows.phone, phoneDisplay(f.phone), 1],
            ]}
          />
        </div>
      )}

      <StepNav
        copy={copy}
        step={step}
        onBack={() => { setErrors({}); setStep(Math.max(0, step - 1)); }}
        onNext={next}
        sending={sending}
        primary={step === 2}
        nextLabel={step === 2 ? c.submit : undefined}
        nextDisabled={step === 1 && !checkPhone(f.phone.country, f.phone.number).ok}
      />
      {step === 2 && <PrivacyLine copy={copy} />}
    </Card>
  );
}

/* ------------------------------------------------------------------ Quote */

export function QuoteForm({ copy, ctx }: { copy: ConsultantCopy; ctx: RequestContext }) {
  const c = copy.quote;
  const r = rules(copy);
  const honeypot = useRef<HTMLInputElement>(null);
  const suggested = useMemo(suggestedCountries, []);
  const [step, setStep] = useState(0);
  const { send, sending, result, clear } = useSubmit();
  const { f, set, errors, setErrors, blur } = useFormState({
    projectType: '' as (typeof QUOTE_PROJECT_TYPES)[number] | '',
    description: '',
    platforms: [] as (typeof QUOTE_PLATFORMS)[number][],
    users: '', features: '', integrations: '',
    timeline: 'unsure' as (typeof QUOTE_TIMELINES)[number],
    budget: '',
    currency: (isIndiaTimezone() ? 'INR' : 'USD') as (typeof QUOTE_CURRENCIES)[number],
    maintenance: 'unsure' as (typeof QUOTE_MAINTENANCE)[number],
    name: '', company: '', email: '',
    phone: { country: defaultCountry(), number: '' } as PhoneValue,
  });

  const validate = (s: number): Errors => {
    const e: Errors = {};
    const add = (k: string, msg: string | undefined) => { if (msg) e[k] = msg; };
    if (s === 0) {
      if (!f.projectType) e.projectType = copy.validation.required;
      if (f.description.trim().length < 20) e.description = copy.validation.detail;
    }
    if (s === 2) {
      add('name', r.name(f.name));
      add('company', r.company(f.company));
      add('email', r.email(f.email));
      add('phone', r.phone(f.phone));
    }
    return e;
  };

  const typeLabel = f.projectType ? c.types[f.projectType] : c.notSpecified;
  const submit = () =>
    send({
      type: 'quote', session_id: ctx.sessionId, locale: ctx.locale, chat_language: ctx.chatLanguage,
      website_url: honeypot.current?.value ?? '',
      projectType: f.projectType, description: f.description, platforms: f.platforms, users: f.users, features: f.features,
      integrations: f.integrations, timeline: f.timeline, budget: f.budget, currency: f.currency, maintenance: f.maintenance,
      name: f.name.trim(), company: f.company.trim(), email: f.email.trim(), ...phonePayload(f.phone),
    });

  const next = async () => {
    const e = validate(step);
    setErrors(e);
    if (Object.keys(e).length) return;
    if (step < 2) setStep(step + 1);
    else await submit();
  };

  if (result) {
    return (
      <Outcome
        result={result} copy={copy} ctx={ctx} title={c.doneTitle} meta={typeLabel} message={c.doneBody} next={[]}
        kept={[f.name.trim(), phoneDisplay(f.phone), typeLabel]} retry={submit} edit={() => { clear(); setStep(2); }} sending={sending}
      />
    );
  }

  const ns = c.notSpecified;
  return (
    <Card>
      <Honeypot inputRef={honeypot} />
      <Header icon={<FileText size={13} aria-hidden="true" />} label={c.steps[step]} step={step} total={3} copy={copy} />

      {step === 0 && (
        <div className="flex flex-col gap-2.5">
          <ChipGroup label={c.typeQ} options={opts(QUOTE_PROJECT_TYPES, c.types)} value={f.projectType || null} onChange={(v) => set('projectType', v)} error={errors.projectType} />
          <Field label={c.description} error={errors.description}>
            <TextAreaMic
              value={f.description}
              onChange={(v) => set('description', v, (x) => (x.trim().length < 20 ? copy.validation.detail : undefined))}
              maxLength={2000}
              placeholder={c.descriptionPh}
              invalid={!!errors.description}
              copy={copy}
              ctx={ctx}
            />
          </Field>
          <ChipGroup
            label={c.platforms}
            options={opts(QUOTE_PLATFORMS, c.platformNames)}
            value={f.platforms}
            onChange={(v) => set('platforms', f.platforms.includes(v) ? f.platforms.filter((p) => p !== v) : [...f.platforms, v])}
          />
        </div>
      )}

      {step === 1 && (
        <div className="flex flex-col gap-2.5">
          <Field label={c.users}>
            <input className={inputClass} value={f.users} onChange={(e) => set('users', e.target.value)} maxLength={120} placeholder={c.usersPh} dir="auto" />
          </Field>
          <Field label={c.features}>
            <input className={inputClass} value={f.features} onChange={(e) => set('features', e.target.value)} maxLength={600} placeholder={c.featuresPh} dir="auto" />
          </Field>
          <Field label={c.integrations}>
            <input className={inputClass} value={f.integrations} onChange={(e) => set('integrations', e.target.value)} maxLength={400} placeholder={c.integrationsPh} dir="auto" />
          </Field>
          <ChipGroup label={c.timeline} options={opts(QUOTE_TIMELINES, c.timelines)} value={f.timeline} onChange={(v) => set('timeline', v)} />
          <Field label={c.budget}>
            <input className={inputClass} value={f.budget} onChange={(e) => set('budget', e.target.value)} maxLength={60} placeholder={c.budgetPh} />
          </Field>
          <ChipGroup label={c.currency} options={QUOTE_CURRENCIES.map((v) => ({ value: v, label: v }))} value={f.currency} onChange={(v) => set('currency', v)} />
          <ChipGroup label={c.maintenance} options={opts(QUOTE_MAINTENANCE, c.maintenanceOptions)} value={f.maintenance} onChange={(v) => set('maintenance', v)} />
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-2.5">
          <Field label={c.name} error={errors.name}>
            <NameInput value={f.name} onChange={(v) => set('name', v, r.name, r.nameLive)} onBlur={() => blur('name', r.name, !!f.name.trim())} invalid={!!errors.name} />
          </Field>
          <Field label={c.company} error={errors.company}>
            <input className={inputClass} value={f.company} onChange={(e) => set('company', e.target.value, r.company)} onBlur={() => blur('company', r.company, !!f.company.trim())} maxLength={120} aria-invalid={!!errors.company} autoComplete="organization" dir="auto" />
          </Field>
          <Field label={c.email} error={errors.email}>
            <input type="email" inputMode="email" className={inputClass} value={f.email} onChange={(e) => set('email', e.target.value, r.email)} onBlur={() => blur('email', r.email, !!f.email.trim())} maxLength={160} aria-invalid={!!errors.email} autoComplete="email" />
          </Field>
          <PhoneField
            label={c.phone}
            value={f.phone}
            onChange={(p) => set('phone', p, r.phone, r.phoneLive)}
            onBlur={() => blur('phone', r.phone, !!f.phone.number.trim())}
            error={errors.phone}
            copy={copy}
            suggested={suggested}
          />
          <div className="rounded-xl border border-[#DCE7F5] bg-[#F8FAFC] p-2.5">
            <span className={eyebrow}>{c.summaryTitle}</span>
            <ReviewRows
              editLabel={copy.steps.edit}
              onEdit={setStep}
              rows={[
                [c.rows.type, typeLabel, 0],
                [c.rows.platforms, f.platforms.map((p) => c.platformNames[p]).join(', ') || ns, 0],
                [c.rows.users, f.users || ns, 1],
                [c.rows.features, f.features || ns, 1],
                [c.rows.integrations, f.integrations || ns, 1],
                [c.rows.timeline, c.timelines[f.timeline], 1],
                [c.rows.budget, f.budget ? `${f.budget} ${f.currency}` : `${ns} (${f.currency})`, 1],
                [c.rows.maintenance, c.maintenanceOptions[f.maintenance], 1],
              ]}
            />
          </div>
          <Note tone="warn"><b>{c.noPriceStrong}</b> {c.noPriceRest}</Note>
        </div>
      )}

      <StepNav
        copy={copy}
        step={step}
        onBack={() => { setErrors({}); setStep(Math.max(0, step - 1)); }}
        onNext={next}
        sending={sending}
        primary={step === 2}
        nextLabel={step === 2 ? c.submit : undefined}
        nextDisabled={step === 2 && !checkPhone(f.phone.country, f.phone.number).ok}
      />
      {step === 2 && <PrivacyLine copy={copy} />}
    </Card>
  );
}

/* ---------------------------------------------------------------- Support */

export function SupportForm({ copy, ctx }: { copy: ConsultantCopy; ctx: RequestContext }) {
  const c = copy.support;
  const r = rules(copy);
  const { categories } = useCatalog();
  const honeypot = useRef<HTMLInputElement>(null);
  const suggested = useMemo(suggestedCountries, []);
  const { send, sending, result, clear } = useSubmit();
  const { f, set, errors, setErrors, blur } = useFormState({
    category: 'software' as (typeof SUPPORT_CATEGORIES)[number],
    product: '',
    urgency: 'normal' as (typeof SUPPORT_URGENCY)[number],
    description: '', name: '', company: '', email: '',
    phone: { country: defaultCountry(), number: '' } as PhoneValue,
  });

  const submit = () =>
    send({
      type: 'support', session_id: ctx.sessionId, locale: ctx.locale, chat_language: ctx.chatLanguage,
      website_url: honeypot.current?.value ?? '',
      category: f.category, product: f.product, urgency: f.urgency, description: f.description,
      name: f.name.trim(), company: f.company.trim(), email: f.email.trim(),
      ...(f.phone.number.trim() ? phonePayload(f.phone) : { phone: '' }),
    });

  const onSubmit = async () => {
    const e: Errors = {};
    const add = (k: string, msg: string | undefined) => { if (msg) e[k] = msg; };
    if (!f.product) e.product = copy.validation.required;
    if (f.description.trim().length < 10) e.description = copy.validation.detail;
    add('name', r.name(f.name));
    add('company', r.optionalCompany(f.company));
    add('email', r.email(f.email));
    add('phone', r.optionalPhone(f.phone));
    setErrors(e);
    if (Object.keys(e).length) return;
    await submit();
  };

  if (result) {
    return (
      <Outcome
        result={result} copy={copy} ctx={ctx} title={c.doneTitle} meta={c.categories[f.category]} message={c.doneBody} next={[]}
        kept={[f.name.trim(), f.email.trim(), f.product]} retry={submit} edit={clear} sending={sending}
      />
    );
  }

  return (
    <Card>
      <Honeypot inputRef={honeypot} />
      <Header icon={<LifeBuoy size={13} aria-hidden="true" />} label={c.eyebrow} copy={copy} />
      <h4 className="mt-1 text-[13.5px] font-bold text-[#08162D]">{c.intro}</h4>
      <div className="mt-2.5 flex flex-col gap-2.5">
        <ChipGroup options={opts(SUPPORT_CATEGORIES, c.categories)} value={f.category} onChange={(v) => set('category', v)} />
        <Field label={c.product} error={errors.product}>
          <select className={inputClass} value={f.product} onChange={(e) => set('product', e.target.value, (x) => (x ? undefined : copy.validation.required))} aria-invalid={!!errors.product}>
            <option value="">{c.productPh}</option>
            {categories?.map((cat) => (
              <optgroup key={cat.id} label={cat.name}>
                {cat.products.map((p) => <option key={p.slug} value={p.name}>{p.name}</option>)}
              </optgroup>
            ))}
            <optgroup label="—">
              {Object.values(c.otherProducts).map((o) => <option key={o} value={o}>{o}</option>)}
            </optgroup>
          </select>
        </Field>
        <ChipGroup label={c.urgency} options={opts(SUPPORT_URGENCY, c.urgencies)} value={f.urgency} onChange={(v) => set('urgency', v)} />
        <Field label={c.description} error={errors.description}>
          <TextAreaMic
            value={f.description}
            onChange={(v) => set('description', v, (x) => (x.trim().length < 10 ? copy.validation.detail : undefined))}
            maxLength={2000}
            placeholder={c.descriptionPh}
            invalid={!!errors.description}
            copy={copy}
            ctx={ctx}
            height="h-16"
          />
        </Field>
        <Field label={c.name} error={errors.name}>
          <NameInput value={f.name} onChange={(v) => set('name', v, r.name, r.nameLive)} onBlur={() => blur('name', r.name, !!f.name.trim())} invalid={!!errors.name} />
        </Field>
        <div className="grid grid-cols-1 gap-2.5 min-[400px]:grid-cols-2">
          <Field label={c.email} error={errors.email}>
            <input type="email" inputMode="email" className={inputClass} value={f.email} onChange={(e) => set('email', e.target.value, r.email)} onBlur={() => blur('email', r.email, !!f.email.trim())} maxLength={160} aria-invalid={!!errors.email} autoComplete="email" />
          </Field>
          <Field label={c.company} error={errors.company}>
            <input className={inputClass} value={f.company} onChange={(e) => set('company', e.target.value, r.optionalCompany)} maxLength={120} aria-invalid={!!errors.company} autoComplete="organization" dir="auto" />
          </Field>
        </div>
        <PhoneField
          label={c.phone}
          value={f.phone}
          onChange={(p) => set('phone', p, r.optionalPhone, r.phoneLive)}
          onBlur={() => blur('phone', r.optionalPhone, !!f.phone.number.trim())}
          error={errors.phone}
          copy={copy}
          suggested={suggested}
          required={false}
        />
        <Note icon={<ShieldCheck size={14} aria-hidden="true" />}>{c.safety}</Note>
      </div>
      <div className="mt-3 flex">
        <button
          type="button"
          onClick={onSubmit}
          disabled={sending || (Boolean(f.phone.number.trim()) && !checkPhone(f.phone.country, f.phone.number).ok)}
          aria-busy={sending}
          className={cx(btnBlue, 'flex-1')}
        >
          {sending && <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />}
          {sending ? copy.steps.submitting : c.submit}
        </button>
      </div>
      <PrivacyLine copy={copy} />
    </Card>
  );
}

/* --------------------------------------------------------------- Callback */

export function CallbackForm({ copy, ctx }: { copy: ConsultantCopy; ctx: RequestContext }) {
  const c = copy.callback;
  const d = copy.demo;
  const r = rules(copy);
  const { categories } = useCatalog();
  const honeypot = useRef<HTMLInputElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const timezone = useMemo(getTimezone, []);
  const dateBounds = useDateBounds();
  const suggested = useMemo(suggestedCountries, []);
  const { send, sending, result, clear } = useSubmit();
  const { f, set, errors, setErrors, blur } = useFormState({
    name: '',
    email: '',
    company: '',
    service: '',
    preferredDate: '',
    preferredTime: '',
    contactMethod: 'phone' as (typeof CONTACT_METHODS)[number],
    topic: '',
    phone: { country: defaultCountry(), number: '' } as PhoneValue,
    office: (isIndiaTimezone() ? 'india' : 'usa') as 'usa' | 'india',
  });

  // Immediately scroll the callback form into view and focus the name field when opened.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      nameRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const officeOptions = [
    { value: 'usa' as const, label: ctx.locale === 'es' ? 'Sede Central en EE. UU.' : 'USA Headquarters' },
    { value: 'india' as const, label: ctx.locale === 'es' ? 'Oficina en India' : 'India Office' },
  ];
  const phoneReady = checkPhone(f.phone.country, f.phone.number).ok;
  const timeText = [f.preferredDate || d.flexible, f.preferredTime.trim(), timezone].filter(Boolean).join(' · ');

  const submit = () =>
    send({
      type: 'callback',
      session_id: ctx.sessionId,
      locale: ctx.locale,
      chat_language: ctx.chatLanguage,
      website_url: honeypot.current?.value ?? '',
      name: f.name.trim(),
      email: f.email.trim(),
      company: f.company.trim(),
      service: f.service.trim(),
      preferredDate: f.preferredDate,
      preferredTime: f.preferredTime.trim(),
      timezone,
      contactMethod: f.contactMethod,
      topic: f.topic.trim(),
      office: f.office,
      ...phonePayload(f.phone),
    });

  const onSubmit = async () => {
    const e: Errors = {};
    const add = (k: string, msg: string | undefined) => { if (msg) e[k] = msg; };
    add('name', r.name(f.name));
    add('email', r.email(f.email));
    add('phone', r.phone(f.phone));
    add('company', r.optionalCompany(f.company));
    if (!f.service) e.service = copy.validation.required;
    if (f.preferredDate && f.preferredDate < dateBounds.min) e.preferredDate = copy.validation.date;
    setErrors(e);
    if (Object.keys(e).length) return;
    await submit();
  };

  if (result) {
    const office = officeOptions.find((o) => o.value === f.office)?.label ?? '';
    const meta = [f.service, office].filter(Boolean).join(' · ');
    return (
      <Outcome
        result={result}
        copy={copy}
        ctx={ctx}
        title={c.doneTitle}
        meta={meta}
        message={c.doneBody}
        next={c.next.map((t) =>
          fill(t, {
            method: d.methods[f.contactMethod],
            contact: `${phoneInline(f.phone)} · ${f.email.trim()}`,
            time: timeText,
          }),
        )}
        kept={[f.name.trim(), f.email.trim(), phoneDisplay(f.phone), ...(f.service ? [f.service] : [])]}
        retry={submit}
        edit={clear}
        sending={sending}
      />
    );
  }

  return (
    <div ref={cardRef} data-callback-form="true">
      <Card>
        <Honeypot inputRef={honeypot} />
        <Header icon={<Phone size={13} aria-hidden="true" />} label={c.title} copy={copy} />
        <div className="mt-2.5 flex flex-col gap-2.5">
          <Field label={c.name} error={errors.name}>
            <NameInput
              inputRef={nameRef}
              value={f.name}
              onChange={(v) => set('name', v, r.name, r.nameLive)}
              onBlur={() => blur('name', r.name, !!f.name.trim())}
              placeholder={c.namePh}
              invalid={!!errors.name}
            />
          </Field>
          <Field label={c.email} error={errors.email}>
            <input
              type="email"
              inputMode="email"
              className={inputClass}
              value={f.email}
              onChange={(e) => set('email', e.target.value, r.email)}
              onBlur={() => blur('email', r.email, !!f.email.trim())}
              placeholder={c.emailPh}
              maxLength={160}
              aria-invalid={!!errors.email}
              autoComplete="email"
            />
          </Field>
          <PhoneField
            label={c.phone}
            value={f.phone}
            onChange={(p) => set('phone', p, r.phone, r.phoneLive)}
            onBlur={() => blur('phone', r.phone, !!f.phone.number.trim())}
            error={errors.phone}
            copy={copy}
            suggested={suggested}
          />
          <Field label={c.company} error={errors.company}>
            <input
              className={inputClass}
              value={f.company}
              onChange={(e) => set('company', e.target.value, r.optionalCompany)}
              onBlur={() => blur('company', r.optionalCompany, !!f.company.trim())}
              placeholder={c.companyPh}
              maxLength={120}
              aria-invalid={!!errors.company}
              autoComplete="organization"
              dir="auto"
            />
          </Field>
          <Field label={c.service} error={errors.service}>
            <select
              className={inputClass}
              value={f.service}
              onChange={(e) => set('service', e.target.value, (x) => (x ? undefined : copy.validation.required))}
              aria-invalid={!!errors.service}
            >
              <option value="">{c.servicePh}</option>
              <optgroup label={c.itServicesGroup}>
                {c.itServices.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </optgroup>
              {categories?.map((cat) => (
                <optgroup key={cat.id} label={cat.name}>
                  {cat.products.map((p) => (
                    <option key={p.slug} value={p.name}>{p.name}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </Field>
          <div className="grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2">
            <Field label={c.date} error={errors.preferredDate}>
              <input
                type="date"
                className={inputClass}
                value={f.preferredDate}
                min={dateBounds.min}
                max={dateBounds.max}
                onChange={(e) => set('preferredDate', e.target.value, (x) => (x && x < dateBounds.min ? copy.validation.date : undefined))}
                aria-invalid={!!errors.preferredDate}
              />
            </Field>
            <Field label={c.time}>
              <input
                className={inputClass}
                value={f.preferredTime}
                onChange={(e) => set('preferredTime', e.target.value)}
                maxLength={120}
                placeholder={c.timePh}
                dir="auto"
              />
            </Field>
          </div>
          <ChipGroup
            label={c.contactMethod}
            options={opts(CONTACT_METHODS, d.methods)}
            value={f.contactMethod}
            onChange={(v) => set('contactMethod', v)}
          />
          <Field label={c.topic}>
            <TextAreaMic
              value={f.topic}
              onChange={(v) => set('topic', v)}
              maxLength={600}
              placeholder={c.topicPh}
              copy={copy}
              ctx={ctx}
              height="h-16"
            />
          </Field>
          <ChipGroup label={c.office} options={officeOptions} value={f.office} onChange={(v) => set('office', v)} />
        </div>
        <div className="mt-3 flex">
          <button
            type="button"
            onClick={onSubmit}
            disabled={sending || !phoneReady}
            aria-busy={sending}
            className={cx(btnPrimary, 'flex-1')}
          >
            {sending ? <LoaderCircle size={15} className="animate-spin" aria-hidden="true" /> : <Phone size={14} aria-hidden="true" />}
            {sending ? copy.steps.submitting : c.submit}
          </button>
        </div>
        <PrivacyLine copy={copy} />
      </Card>
    </div>
  );
}

export const REQUEST_ICONS: Record<ChatRequestType, typeof CalendarCheck> = {
  demo: CalendarCheck, consultation: MessagesSquare, quote: FileText, support: LifeBuoy, callback: Phone,
};

export { GRADIENT };
