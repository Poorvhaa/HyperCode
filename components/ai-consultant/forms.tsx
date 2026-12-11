'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, CalendarCheck, FileText, LifeBuoy, Phone, ShieldCheck, LoaderCircle, TriangleAlert } from 'lucide-react';
import { Link } from '@/i18n/routing';
import {
  CONTACT_METHODS, DEMO_INDUSTRIES, DEMO_TIME_WINDOWS, DEMO_TYPES, QUOTE_CURRENCIES, QUOTE_MAINTENANCE, QUOTE_PLATFORMS,
  QUOTE_PROJECT_TYPES, QUOTE_TIMELINES, SUPPORT_CATEGORIES, SUPPORT_URGENCY, type ChatRequestResult, type ChatRequestType,
} from '@/lib/chat/shared';
import type { ConsultantCopy } from './copy';
import { fill } from './copy';
import { getTimezone, isIndiaTimezone, submitChatRequest, useCatalog, type RequestContext } from './data';
import {
  Card, ChipGroup, Field, Note, ReviewRows, StepBar, btn, btnBlue, btnPrimary, chip, cx, eyebrow, inputClass, isEmail, isPhone, GRADIENT,
} from './ui';

type Errors = Record<string, string>;
const opts = <T extends string>(values: readonly T[], labels: Record<T, string>) => values.map((v) => ({ value: v, label: labels[v] }));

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
      {step !== undefined && total !== undefined && <div className="mt-2 mb-3"><StepBar total={total} current={step} /></div>}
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

/** Shown after submit: real reference only when the request was saved. */
export function RequestOutcome({
  result, copy, title, body, onRetry, extra,
}: { result: ChatRequestResult; copy: ConsultantCopy; title: string; body: string; onRetry: () => void; extra?: ReactNode }) {
  if (!result.success) {
    return (
      <div className="flex flex-col gap-2">
        <Note tone="error" icon={<TriangleAlert size={14} aria-hidden="true" />}>{result.error || copy.result.error}</Note>
        <button type="button" onClick={onRetry} className={btn}>{copy.retry}</button>
      </div>
    );
  }
  if (result.duplicate) return <Note tone="info">{copy.result.duplicate}</Note>;
  if (result.mode !== 'live' || !result.reference) {
    return (
      <Note tone="warn">
        <b>{copy.result.testTitle}.</b> {copy.result.testBody}
      </Note>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[12.8px] leading-[1.5] text-[#334155]"><b className="text-[#08162D]">{title}</b> {body}</p>
      <div className="rounded-xl border border-[#DCE7F5] bg-[#F8FAFC] p-2.5">
        <div className="flex items-center justify-between">
          <span className={eyebrow}>{copy.result.reference}</span>
          <span className="rounded-md bg-[#FFF2DB] px-1.5 py-0.5 text-[10px] font-bold text-[#8A5A00]">{copy.result.requested}</span>
        </div>
        <div className="mt-1 text-[18px] font-extrabold tracking-[0.02em] text-[#08162D] select-all">{result.reference}</div>
        <div className="text-[11px] text-[#64748B]">{copy.result.savedNote}</div>
      </div>
      {extra}
      {result.redacted && <Note tone="warn">{copy.result.redacted}</Note>}
    </div>
  );
}

function StepNav({
  copy, step, onBack, onNext, nextLabel, sending, primary = false,
}: { copy: ConsultantCopy; step: number; onBack: () => void; onNext: () => void; nextLabel?: string; sending?: boolean; primary?: boolean }) {
  return (
    <div className="mt-3 flex gap-2">
      <button type="button" onClick={onNext} disabled={sending} className={cx(primary ? btnPrimary : btnBlue, 'flex-1')}>
        {sending ? <LoaderCircle size={15} className="animate-spin" aria-hidden="true" /> : null}
        {sending ? copy.steps.submitting : nextLabel ?? copy.steps.next}
        {!sending && <ArrowRight size={15} aria-hidden="true" />}
      </button>
      {step > 0 && (
        <button type="button" onClick={onBack} disabled={sending} className={btn}>{copy.steps.back}</button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ Demo */

type Industry = (typeof DEMO_INDUSTRIES)[number];

export function DemoFlow({
  copy, ctx, preselect,
}: { copy: ConsultantCopy; ctx: RequestContext; preselect?: { slug: string; category: Industry } }) {
  const c = copy.demo;
  const { categories, failed } = useCatalog();
  const honeypot = useRef<HTMLInputElement>(null);
  const timezone = useMemo(getTimezone, []);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<ChatRequestResult | null>(null);
  const [f, setF] = useState({
    industry: (preselect?.category ?? '') as Industry | '',
    business: '', location: '',
    software: preselect ? [preselect.slug] : ([] as string[]),
    recommend: false,
    name: '', email: '', phone: '',
    contactMethod: 'email' as (typeof CONTACT_METHODS)[number],
    preferredDate: '',
    timeWindow: 'any' as (typeof DEMO_TIME_WINDOWS)[number],
    demoType: 'online' as (typeof DEMO_TYPES)[number],
    notes: '',
  });
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));

  const dateBounds = useMemo(() => {
    const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const min = new Date(); min.setDate(min.getDate() + 1);
    const max = new Date(); max.setDate(max.getDate() + 366);
    return { min: iso(min), max: iso(max) };
  }, []);

  const productName = (slug: string) =>
    categories?.flatMap((cat) => cat.products).find((p) => p.slug === slug)?.name ?? slug;
  const visibleCategories = categories?.filter((cat) => !f.industry || f.industry === 'other' || cat.id === f.industry) ?? [];

  const validate = (s: number): Errors => {
    const e: Errors = {};
    if (s === 0) {
      if (!f.industry) e.industry = copy.validation.required;
      if (f.business.trim().length < 2) e.business = copy.validation.required;
    }
    if (s === 1 && f.software.length === 0 && !f.recommend) e.software = copy.validation.pickOne;
    if (s === 2) {
      if (f.name.trim().length < 2) e.name = copy.validation.required;
      if (!isEmail(f.email)) e.email = copy.validation.email;
      if (!isPhone(f.phone)) e.phone = copy.validation.phone;
    }
    return e;
  };

  const next = async () => {
    const e = validate(step);
    setErrors(e);
    if (Object.keys(e).length) return;
    if (step < 4) {
      setStep(step + 1);
      return;
    }
    setSending(true);
    const res = await submitChatRequest({
      type: 'demo', session_id: ctx.sessionId, locale: ctx.locale, chat_language: ctx.chatLanguage,
      website_url: honeypot.current?.value ?? '',
      ...f, industry: f.industry || 'other', timezone,
    });
    setSending(false);
    setResult(res);
  };

  if (result) {
    return (
      <Card>
        <RequestOutcome
          result={result}
          copy={copy}
          title={c.doneTitle}
          body={c.doneBody}
          onRetry={() => setResult(null)}
          extra={
            <div>
              <div className="flex" aria-hidden="true">
                {c.track.map((t, i) => (
                  <span key={t} className="relative flex flex-1 flex-col items-center gap-1 text-[10px] font-semibold text-[#64748B]">
                    {i < c.track.length - 1 && <span className="absolute left-1/2 top-[5px] h-0.5 w-full bg-[#DCE7F5]" />}
                    <i className={cx('relative z-[1] h-3 w-3 rounded-full border-2 border-white', i === 0 ? 'bg-[#48B900] ring-1 ring-[#48B900]' : 'bg-[#DCE7F5] ring-1 ring-[#C8D6EA]')} />
                    <span className={i === 0 ? 'text-[#08162D]' : ''}>{t}</span>
                  </span>
                ))}
              </div>
              <div className="mt-3 text-[12px] font-bold text-[#08162D]">{c.nextTitle}</div>
              <ol className="mt-1 flex flex-col gap-1.5">
                {c.next.map(([b, t], i) => (
                  <li key={b} className="flex gap-2 text-[11.5px] text-[#334155]">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#0A1F6B] text-[10.5px] font-extrabold text-white">{i + 1}</span>
                    <span><b className="text-[#08162D]">{b}</b> {t}</span>
                  </li>
                ))}
              </ol>
            </div>
          }
        />
      </Card>
    );
  }

  const industryLabel = f.industry ? c.industries[f.industry] : '';
  const softwareText = f.software.length ? f.software.map(productName).join(', ') : c.recommendation;

  return (
    <Card>
      <Honeypot inputRef={honeypot} />
      <Header icon={<CalendarCheck size={13} aria-hidden="true" />} label={c.steps[step]} step={step} total={5} copy={copy} />

      {step === 0 && (
        <div className="flex flex-col gap-2.5">
          <h4 className="text-[13.5px] font-bold text-[#08162D]">{c.industryQ}</h4>
          <ChipGroup options={opts(DEMO_INDUSTRIES, c.industries)} value={f.industry || null} onChange={(v) => { set('industry', v); set('software', []); }} error={errors.industry} />
          <Field label={c.business} error={errors.business}>
            <input className={inputClass} value={f.business} onChange={(e) => set('business', e.target.value)} maxLength={120} aria-invalid={!!errors.business} autoComplete="organization" />
          </Field>
          <Field label={c.location}>
            <input className={inputClass} value={f.location} onChange={(e) => set('location', e.target.value)} maxLength={120} placeholder={c.locationPh} autoComplete="address-level2" />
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
          {errors.software && <span className="text-[10.5px] font-semibold text-rose-600">{errors.software}</span>}
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-2.5">
          <h4 className="text-[13.5px] font-bold text-[#08162D]">{c.contactQ}</h4>
          <Field label={c.name} error={errors.name}>
            <input className={inputClass} value={f.name} onChange={(e) => set('name', e.target.value)} maxLength={80} aria-invalid={!!errors.name} autoComplete="name" />
          </Field>
          <div className="grid grid-cols-1 gap-2.5 min-[400px]:grid-cols-2">
            <Field label={c.email} error={errors.email}>
              <input type="email" className={inputClass} value={f.email} onChange={(e) => set('email', e.target.value)} maxLength={160} aria-invalid={!!errors.email} autoComplete="email" />
            </Field>
            <Field label={c.phone} error={errors.phone}>
              <input type="tel" className={inputClass} value={f.phone} onChange={(e) => set('phone', e.target.value)} maxLength={24} aria-invalid={!!errors.phone} autoComplete="tel" placeholder="+91 / +1" />
            </Field>
          </div>
          <ChipGroup label={c.contactMethod} options={opts(CONTACT_METHODS, c.methods)} value={f.contactMethod} onChange={(v) => set('contactMethod', v)} />
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-2.5">
          <h4 className="text-[13.5px] font-bold text-[#08162D]">{c.scheduleQ}</h4>
          <Field label={c.date} hint={`${c.timezone}: ${timezone || '—'}`}>
            <input type="date" className={inputClass} value={f.preferredDate} min={dateBounds.min} max={dateBounds.max} onChange={(e) => set('preferredDate', e.target.value)} />
          </Field>
          <ChipGroup label={c.time} options={opts(DEMO_TIME_WINDOWS, c.times)} value={f.timeWindow} onChange={(v) => set('timeWindow', v)} />
          <ChipGroup label={c.type} options={opts(DEMO_TYPES, c.types)} value={f.demoType} onChange={(v) => set('demoType', v)} />
          <Field label={c.notes} hint={f.industry === 'healthcare' ? c.noPatientData : undefined}>
            <textarea className={cx(inputClass, 'h-16 py-2 resize-none')} value={f.notes} onChange={(e) => set('notes', e.target.value)} maxLength={1000} placeholder={c.notesPh} />
          </Field>
        </div>
      )}

      {step === 4 && (
        <div>
          <h4 className="text-[13.5px] font-bold text-[#08162D]">{c.reviewTitle}</h4>
          <ReviewRows
            editLabel={copy.steps.edit}
            onEdit={setStep}
            rows={[
              [c.rows.name, f.name, 2],
              [c.rows.business, f.business, 0],
              [c.rows.industry, industryLabel, 0],
              [c.rows.software, softwareText, 1],
              [c.rows.email, f.email, 2],
              [c.rows.phone, f.phone, 2],
              [c.rows.location, f.location || '—', 0],
              [c.rows.time, `${f.preferredDate || c.flexible} · ${c.times[f.timeWindow]} · ${timezone || '—'}`, 3],
              [c.rows.type, c.types[f.demoType], 3],
              ...(f.notes ? [[c.rows.notes, f.notes, 3] as [string, string, number]] : []),
            ]}
          />
          <div className="mt-3">
            <Note><b>{c.notBookingStrong}</b> {c.notBookingRest}</Note>
          </div>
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
      />
      {step === 4 && <PrivacyLine copy={copy} />}
    </Card>
  );
}

/* ------------------------------------------------------------------ Quote */

export function QuoteForm({ copy, ctx }: { copy: ConsultantCopy; ctx: RequestContext }) {
  const c = copy.quote;
  const honeypot = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<ChatRequestResult | null>(null);
  const [f, setF] = useState({
    projectType: '' as (typeof QUOTE_PROJECT_TYPES)[number] | '',
    description: '',
    platforms: [] as (typeof QUOTE_PLATFORMS)[number][],
    users: '', features: '', integrations: '',
    timeline: 'unsure' as (typeof QUOTE_TIMELINES)[number],
    budget: '',
    currency: (isIndiaTimezone() ? 'INR' : 'USD') as (typeof QUOTE_CURRENCIES)[number],
    maintenance: 'unsure' as (typeof QUOTE_MAINTENANCE)[number],
    name: '', company: '', email: '', phone: '',
  });
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));

  const validate = (s: number): Errors => {
    const e: Errors = {};
    if (s === 0) {
      if (!f.projectType) e.projectType = copy.validation.required;
      if (f.description.trim().length < 20) e.description = copy.validation.detail;
    }
    if (s === 2) {
      if (f.name.trim().length < 2) e.name = copy.validation.required;
      if (f.company.trim().length < 2) e.company = copy.validation.required;
      if (!isEmail(f.email)) e.email = copy.validation.email;
      if (!isPhone(f.phone)) e.phone = copy.validation.phone;
    }
    return e;
  };

  const next = async () => {
    const e = validate(step);
    setErrors(e);
    if (Object.keys(e).length) return;
    if (step < 2) {
      setStep(step + 1);
      return;
    }
    setSending(true);
    const res = await submitChatRequest({
      type: 'quote', session_id: ctx.sessionId, locale: ctx.locale, chat_language: ctx.chatLanguage,
      website_url: honeypot.current?.value ?? '', ...f,
    });
    setSending(false);
    setResult(res);
  };

  if (result) {
    return (
      <Card>
        <RequestOutcome result={result} copy={copy} title={c.doneTitle} body={c.doneBody} onRetry={() => setResult(null)} />
      </Card>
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
            <textarea className={cx(inputClass, 'h-20 py-2 resize-none')} value={f.description} onChange={(e) => set('description', e.target.value)} maxLength={2000} placeholder={c.descriptionPh} aria-invalid={!!errors.description} />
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
            <input className={inputClass} value={f.users} onChange={(e) => set('users', e.target.value)} maxLength={120} placeholder={c.usersPh} />
          </Field>
          <Field label={c.features}>
            <input className={inputClass} value={f.features} onChange={(e) => set('features', e.target.value)} maxLength={600} placeholder={c.featuresPh} />
          </Field>
          <Field label={c.integrations}>
            <input className={inputClass} value={f.integrations} onChange={(e) => set('integrations', e.target.value)} maxLength={400} placeholder={c.integrationsPh} />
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
          <div className="grid grid-cols-1 gap-2.5 min-[400px]:grid-cols-2">
            <Field label={c.name} error={errors.name}>
              <input className={inputClass} value={f.name} onChange={(e) => set('name', e.target.value)} maxLength={80} aria-invalid={!!errors.name} autoComplete="name" />
            </Field>
            <Field label={c.company} error={errors.company}>
              <input className={inputClass} value={f.company} onChange={(e) => set('company', e.target.value)} maxLength={120} aria-invalid={!!errors.company} autoComplete="organization" />
            </Field>
            <Field label={c.email} error={errors.email}>
              <input type="email" className={inputClass} value={f.email} onChange={(e) => set('email', e.target.value)} maxLength={160} aria-invalid={!!errors.email} autoComplete="email" />
            </Field>
            <Field label={c.phone} error={errors.phone}>
              <input type="tel" className={inputClass} value={f.phone} onChange={(e) => set('phone', e.target.value)} maxLength={24} aria-invalid={!!errors.phone} autoComplete="tel" />
            </Field>
          </div>
          <div className="rounded-xl border border-[#DCE7F5] bg-[#F8FAFC] p-2.5">
            <span className={eyebrow}>{c.summaryTitle}</span>
            <ReviewRows
              editLabel={copy.steps.edit}
              onEdit={setStep}
              rows={[
                [c.rows.type, f.projectType ? c.types[f.projectType] : ns, 0],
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
      />
      {step === 2 && <PrivacyLine copy={copy} />}
    </Card>
  );
}

/* ---------------------------------------------------------------- Support */

export function SupportForm({ copy, ctx }: { copy: ConsultantCopy; ctx: RequestContext }) {
  const c = copy.support;
  const { categories } = useCatalog();
  const honeypot = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<ChatRequestResult | null>(null);
  const [f, setF] = useState({
    category: 'software' as (typeof SUPPORT_CATEGORIES)[number],
    product: '',
    urgency: 'normal' as (typeof SUPPORT_URGENCY)[number],
    description: '', name: '', company: '', email: '', phone: '',
  });
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));

  const submit = async () => {
    const e: Errors = {};
    if (!f.product) e.product = copy.validation.required;
    if (f.description.trim().length < 10) e.description = copy.validation.detail;
    if (f.name.trim().length < 2) e.name = copy.validation.required;
    if (!isEmail(f.email)) e.email = copy.validation.email;
    if (f.phone && !isPhone(f.phone)) e.phone = copy.validation.phone;
    setErrors(e);
    if (Object.keys(e).length) return;
    setSending(true);
    const res = await submitChatRequest({
      type: 'support', session_id: ctx.sessionId, locale: ctx.locale, chat_language: ctx.chatLanguage,
      website_url: honeypot.current?.value ?? '', ...f,
    });
    setSending(false);
    setResult(res);
  };

  if (result) {
    return (
      <Card>
        <RequestOutcome result={result} copy={copy} title={c.doneTitle} body={c.doneBody} onRetry={() => setResult(null)} />
      </Card>
    );
  }

  return (
    <Card>
      <Honeypot inputRef={honeypot} />
      <Header icon={<LifeBuoy size={13} aria-hidden="true" />} label={c.eyebrow} copy={copy} />
      <h4 className="mt-1 text-[13.5px] font-bold text-[#08162D]">{c.intro}</h4>
      <div className="mt-2.5 flex flex-col gap-2.5">
        <ChipGroup options={opts(SUPPORT_CATEGORIES, c.categories)} value={f.category} onChange={(v) => set('category', v)} />
        <div className="grid grid-cols-1 gap-2.5 min-[400px]:grid-cols-2">
          <Field label={c.product} error={errors.product}>
            <select className={inputClass} value={f.product} onChange={(e) => set('product', e.target.value)} aria-invalid={!!errors.product}>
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
          <Field label={c.email} error={errors.email}>
            <input type="email" className={inputClass} value={f.email} onChange={(e) => set('email', e.target.value)} maxLength={160} aria-invalid={!!errors.email} autoComplete="email" />
          </Field>
        </div>
        <ChipGroup label={c.urgency} options={opts(SUPPORT_URGENCY, c.urgencies)} value={f.urgency} onChange={(v) => set('urgency', v)} />
        <Field label={c.description} error={errors.description}>
          <textarea className={cx(inputClass, 'h-16 py-2 resize-none')} value={f.description} onChange={(e) => set('description', e.target.value)} maxLength={2000} placeholder={c.descriptionPh} aria-invalid={!!errors.description} />
        </Field>
        <div className="grid grid-cols-1 gap-2.5 min-[400px]:grid-cols-3">
          <Field label={c.name} error={errors.name}>
            <input className={inputClass} value={f.name} onChange={(e) => set('name', e.target.value)} maxLength={80} aria-invalid={!!errors.name} autoComplete="name" />
          </Field>
          <Field label={c.company}>
            <input className={inputClass} value={f.company} onChange={(e) => set('company', e.target.value)} maxLength={120} autoComplete="organization" />
          </Field>
          <Field label={c.phone} error={errors.phone}>
            <input type="tel" className={inputClass} value={f.phone} onChange={(e) => set('phone', e.target.value)} maxLength={24} aria-invalid={!!errors.phone} autoComplete="tel" />
          </Field>
        </div>
        <Note icon={<ShieldCheck size={14} aria-hidden="true" />}>{c.safety}</Note>
      </div>
      <div className="mt-3 flex">
        <button type="button" onClick={submit} disabled={sending} className={cx(btnBlue, 'flex-1')}>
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
  const honeypot = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<ChatRequestResult | null>(null);
  const [f, setF] = useState({
    name: '', phone: '', email: '', preferredTime: '', topic: '',
    office: (isIndiaTimezone() ? 'india' : 'usa') as 'usa' | 'india',
  });
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));

  const submit = async () => {
    const e: Errors = {};
    if (f.name.trim().length < 2) e.name = copy.validation.required;
    if (!isPhone(f.phone)) e.phone = copy.validation.phone;
    if (f.email && !isEmail(f.email)) e.email = copy.validation.email;
    setErrors(e);
    if (Object.keys(e).length) return;
    setSending(true);
    const res = await submitChatRequest({
      type: 'callback', session_id: ctx.sessionId, locale: ctx.locale, chat_language: ctx.chatLanguage,
      website_url: honeypot.current?.value ?? '', ...f,
    });
    setSending(false);
    setResult(res);
  };

  if (result) {
    return (
      <Card>
        <RequestOutcome result={result} copy={copy} title={c.doneTitle} body={c.doneBody} onRetry={() => setResult(null)} />
      </Card>
    );
  }

  const officeOptions = [
    { value: 'usa' as const, label: ctx.locale === 'es' ? 'Sede Central en EE. UU.' : 'USA Headquarters' },
    { value: 'india' as const, label: ctx.locale === 'es' ? 'Oficina en India' : 'India Office' },
  ];

  return (
    <Card>
      <Honeypot inputRef={honeypot} />
      <Header icon={<Phone size={13} aria-hidden="true" />} label={c.title} copy={copy} />
      <div className="mt-2.5 flex flex-col gap-2.5">
        <div className="grid grid-cols-1 gap-2.5 min-[400px]:grid-cols-2">
          <Field label={c.name} error={errors.name}>
            <input className={inputClass} value={f.name} onChange={(e) => set('name', e.target.value)} maxLength={80} aria-invalid={!!errors.name} autoComplete="name" />
          </Field>
          <Field label={c.phone} error={errors.phone}>
            <input type="tel" className={inputClass} value={f.phone} onChange={(e) => set('phone', e.target.value)} maxLength={24} aria-invalid={!!errors.phone} autoComplete="tel" />
          </Field>
        </div>
        <Field label={c.email} error={errors.email}>
          <input type="email" className={inputClass} value={f.email} onChange={(e) => set('email', e.target.value)} maxLength={160} aria-invalid={!!errors.email} autoComplete="email" />
        </Field>
        <Field label={c.time}>
          <input className={inputClass} value={f.preferredTime} onChange={(e) => set('preferredTime', e.target.value)} maxLength={120} placeholder={c.timePh} />
        </Field>
        <Field label={c.topic}>
          <input className={inputClass} value={f.topic} onChange={(e) => set('topic', e.target.value)} maxLength={300} />
        </Field>
        <ChipGroup label={c.office} options={officeOptions} value={f.office} onChange={(v) => set('office', v)} />
      </div>
      <div className="mt-3 flex">
        <button type="button" onClick={submit} disabled={sending} className={cx(btnPrimary, 'flex-1')}>
          {sending && <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />}
          {sending ? copy.steps.submitting : c.submit}
        </button>
      </div>
      <PrivacyLine copy={copy} />
    </Card>
  );
}

export const REQUEST_ICONS: Record<ChatRequestType, typeof CalendarCheck> = {
  demo: CalendarCheck, quote: FileText, support: LifeBuoy, callback: Phone,
};

export { GRADIENT };
