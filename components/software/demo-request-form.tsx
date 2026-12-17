'use client';

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CheckCircle2, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { EnquirySuccessText, enquiryOutcome, type EnquiryOutcome } from '@/components/enquiry-success-text';
import type { DemoSoftwareGroup } from '@/lib/software/links';
import {
  createDemoRequestSchema,
  DEMO_CONTACT_METHODS,
  DEMO_COUNTRY_CODES,
  DEMO_COUNTRY_OTHER,
  DEMO_INDUSTRY_IDS,
  type DemoRequestInput,
} from '@/lib/software/demo-request';
import { readUtmParams } from '@/lib/software/utm';
import { filterPhoneInput } from '@/lib/validation';
import { cn } from '@/lib/utils';

type FieldName =
  | 'fullName'
  | 'businessName'
  | 'email'
  | 'phone'
  | 'country'
  | 'industry'
  | 'software'
  | 'requirements'
  | 'contactMethod'
  | 'demoDate'
  | 'privacy';

type Status = 'idle' | 'submitting' | 'success' | 'error';

const inputClass =
  'block w-full min-h-[46px] rounded-lg border bg-white px-3.5 text-[0.9375rem] text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-royal-blue/30 focus:border-royal-blue';

function todayIso() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function DemoRequestForm({
  softwareGroups,
  defaultSoftware,
  readSoftwareFromQuery = false,
  idPrefix = 'demo',
  className,
}: {
  /** "Software Interested In" options, built on the server with getDemoSoftwareOptions(). */
  softwareGroups: DemoSoftwareGroup[];
  /** Software preselected from the originating page. */
  defaultSoftware?: string;
  /** On /software/request-demo, preselect from ?software=. */
  readSoftwareFromQuery?: boolean;
  idPrefix?: string;
  className?: string;
}) {
  const t = useTranslations('SoftwareDemoForm');
  const te = useTranslations('Enquiry');
  const [outcome, setOutcome] = useState<EnquiryOutcome | null>(null);
  const locale = useLocale();
  const softwareValues = useMemo(() => new Set(softwareGroups.flatMap((g) => g.options)), [softwareGroups]);
  const schema = useMemo(() => createDemoRequestSchema(softwareValues), [softwareValues]);

  const [software, setSoftware] = useState(defaultSoftware && softwareValues.has(defaultSoftware) ? defaultSoftware : '');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<Partial<Record<FieldName, true>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [serverError, setServerError] = useState<string>('');
  const [dryRun, setDryRun] = useState(false);
  const [minDate, setMinDate] = useState('');
  const startedAt = useRef<number>(0);
  const inFlight = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
    setMinDate(todayIso());
    if (readSoftwareFromQuery) {
      const fromQuery = new URLSearchParams(window.location.search).get('software');
      if (fromQuery && softwareValues.has(fromQuery)) setSoftware(fromQuery);
    }
  }, [readSoftwareFromQuery, softwareValues]);

  const countries = useMemo(() => {
    let names: Intl.DisplayNames | null = null;
    try {
      names = new Intl.DisplayNames([locale], { type: 'region' });
    } catch {
      names = null;
    }
    return DEMO_COUNTRY_CODES.map((code) => ({ code, label: names?.of(code) ?? code }));
  }, [locale]);

  const id = (name: string) => `${idPrefix}-${name}`;
  const errorId = (name: FieldName) => `${idPrefix}-${name}-error`;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || status === 'success') return;

    const form = new FormData(event.currentTarget);
    const payload: DemoRequestInput = {
      fullName: String(form.get('fullName') ?? ''),
      businessName: String(form.get('businessName') ?? ''),
      email: String(form.get('email') ?? ''),
      phone,
      country: String(form.get('country') ?? ''),
      industry: String(form.get('industry') ?? '') as DemoRequestInput['industry'],
      software,
      requirements: String(form.get('requirements') ?? ''),
      contactMethod: String(form.get('contactMethod') ?? '') as DemoRequestInput['contactMethod'],
      demoDate: String(form.get('demoDate') ?? ''),
      privacy: (form.get('privacy') === 'on') as true,
      sourcePage: window.location.pathname,
      product: defaultSoftware ?? '',
      referrer: document.referrer.slice(0, 300),
      locale,
      utm: readUtmParams(),
      company_website: String(form.get('company_website') ?? ''),
      startedAt: startedAt.current,
    };

    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      const next: Partial<Record<FieldName, true>> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as FieldName;
        if (field) next[field] = true;
      }
      setErrors(next);
      const first = Object.keys(next)[0];
      if (first) {
        const el = formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`);
        el?.focus();
      }
      return;
    }

    setErrors({});
    setServerError('');
    inFlight.current = true;
    setStatus('submitting');
    try {
      const res = await fetch('/api/demo-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { success?: boolean; mode?: string; code?: string; reference?: string | null; confirmationEmailSent?: boolean };
      if (!res.ok || !data.success) {
        setServerError(data.code === 'RATE_LIMITED' ? t('errorRateLimited') : te('errorSubmit'));
        setStatus('error');
        inFlight.current = false;
        return;
      }
      setDryRun(data.mode === 'dry-run');
      setOutcome(enquiryOutcome(data, payload.fullName, payload.email));
      setStatus('success');
      window.requestAnimationFrame(() => statusRef.current?.focus());
    } catch {
      setServerError(te('errorSubmit'));
      setStatus('error');
      inFlight.current = false;
    }
  }

  if (status === 'success') {
    return (
      <div
        ref={statusRef}
        tabIndex={-1}
        role="status"
        className={cn('rounded-2xl border border-[#009640]/25 bg-[#ECF9F1] p-6 sm:p-8 focus:outline-none', className)}
      >
        <CheckCircle2 size={32} className="text-[#009640]" aria-hidden="true" />
        <h3 className="mt-4 text-xl font-bold text-slate-900">{outcome ? te('successTitle', { name: outcome.name }) : t('successTitle')}</h3>
        {outcome ? (
          <EnquirySuccessText outcome={outcome} className="mt-2 text-[0.9375rem] leading-relaxed text-slate-700" />
        ) : (
          <p className="mt-2 text-[0.9375rem] leading-relaxed text-slate-700">{t('successText')}</p>
        )}
        {dryRun && (
          <p className="mt-4 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-[0.8125rem] font-medium text-amber-900">
            {t('dryRunNote')}
          </p>
        )}
        <Link href="/software" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-royal-blue">
          {t('backToSoftware')}
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
    );
  }

  const fieldError = (name: FieldName) =>
    errors[name] ? (
      <p id={errorId(name)} className="mt-1.5 flex items-center gap-1 text-[0.8125rem] font-medium text-red-600">
        <AlertCircle size={13} aria-hidden="true" />
        {t(`errors.${name}`)}
      </p>
    ) : null;

  const ariaFor = (name: FieldName) => ({
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? errorId(name) : undefined,
  });

  const borderFor = (name: FieldName) => (errors[name] ? 'border-red-400' : 'border-slate-300');
  const label = 'mb-1.5 block text-[0.8125rem] font-semibold text-slate-800';
  const req = <span className="text-red-500" aria-hidden="true"> *</span>;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className={cn('space-y-5', className)} aria-describedby={id('required-note')}>
      <p id={id('required-note')} className="text-[0.8125rem] text-slate-500">
        {t('requiredNote')}
      </p>

      {/* Honeypot — hidden from people and assistive tech */}
      <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label htmlFor={id('company_website')}>Company website</label>
        <input id={id('company_website')} name="company_website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={id('fullName')} className={label}>
            {t('fullName')}
            {req}
          </label>
          <input id={id('fullName')} name="fullName" type="text" autoComplete="name" required maxLength={80} className={cn(inputClass, borderFor('fullName'))} {...ariaFor('fullName')} />
          {fieldError('fullName')}
        </div>
        <div>
          <label htmlFor={id('businessName')} className={label}>
            {t('businessName')}
            {req}
          </label>
          <input id={id('businessName')} name="businessName" type="text" autoComplete="organization" required maxLength={120} className={cn(inputClass, borderFor('businessName'))} {...ariaFor('businessName')} />
          {fieldError('businessName')}
        </div>
        <div>
          <label htmlFor={id('email')} className={label}>
            {t('email')}
            {req}
          </label>
          <input id={id('email')} name="email" type="email" autoComplete="email" required maxLength={254} className={cn(inputClass, borderFor('email'))} {...ariaFor('email')} />
          {fieldError('email')}
        </div>
        <div>
          <label htmlFor={id('phone')} className={label}>
            {t('phone')}
            {req}
          </label>
          <input
            id={id('phone')}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            value={phone}
            onChange={(e) => setPhone(filterPhoneInput(e.target.value))}
            placeholder="+1 224 000 0000"
            className={cn(inputClass, borderFor('phone'))}
            {...ariaFor('phone')}
          />
          {fieldError('phone')}
        </div>
        <div>
          <label htmlFor={id('country')} className={label}>
            {t('country')}
            {req}
          </label>
          <select id={id('country')} name="country" required defaultValue="" className={cn(inputClass, borderFor('country'))} {...ariaFor('country')}>
            <option value="" disabled>
              {t('select')}
            </option>
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
            <option value={DEMO_COUNTRY_OTHER}>{t('countryOther')}</option>
          </select>
          {fieldError('country')}
        </div>
        <div>
          <label htmlFor={id('industry')} className={label}>
            {t('industry')}
            {req}
          </label>
          <select id={id('industry')} name="industry" required defaultValue="" className={cn(inputClass, borderFor('industry'))} {...ariaFor('industry')}>
            <option value="" disabled>
              {t('select')}
            </option>
            {DEMO_INDUSTRY_IDS.map((ind) => (
              <option key={ind} value={ind}>
                {t(`industries.${ind}`)}
              </option>
            ))}
          </select>
          {fieldError('industry')}
        </div>
      </div>

      <div>
        <label htmlFor={id('software')} className={label}>
          {t('software')}
          {req}
        </label>
        <select
          id={id('software')}
          name="software"
          required
          value={software}
          onChange={(e) => setSoftware(e.target.value)}
          className={cn(inputClass, borderFor('software'))}
          {...ariaFor('software')}
        >
          <option value="" disabled>
            {t('select')}
          </option>
          {softwareGroups.map((group) => (
            <optgroup key={group.group} label={group.group}>
              {group.options.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        {fieldError('software')}
      </div>

      <div>
        <label htmlFor={id('requirements')} className={label}>
          {t('requirements')}
          {req}
        </label>
        <textarea
          id={id('requirements')}
          name="requirements"
          required
          rows={4}
          maxLength={2000}
          placeholder={t('requirementsPlaceholder')}
          className={cn(inputClass, 'min-h-[120px] py-3', borderFor('requirements'))}
          {...ariaFor('requirements')}
        />
        {fieldError('requirements')}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <fieldset aria-describedby={errors.contactMethod ? errorId('contactMethod') : undefined}>
          <legend className={label}>
            {t('contactMethod')}
            {req}
          </legend>
          <div className="flex flex-wrap gap-2">
            {DEMO_CONTACT_METHODS.map((method, i) => (
              <label
                key={method}
                className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-700 has-[:checked]:border-royal-blue has-[:checked]:bg-royal-blue/5 has-[:checked]:text-royal-blue has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-royal-blue/40"
              >
                <input type="radio" name="contactMethod" value={method} defaultChecked={i === 0} className="accent-[#145BFF]" />
                {t(`contactMethods.${method}`)}
              </label>
            ))}
          </div>
          {fieldError('contactMethod')}
        </fieldset>
        <div>
          <label htmlFor={id('demoDate')} className={label}>
            {t('demoDate')} <span className="font-normal text-slate-500">({t('optional')})</span>
          </label>
          <input id={id('demoDate')} name="demoDate" type="date" min={minDate || undefined} className={cn(inputClass, borderFor('demoDate'))} {...ariaFor('demoDate')} />
          <p className="mt-1.5 text-[0.75rem] text-slate-500">{t('demoDateHint')}</p>
          {fieldError('demoDate')}
        </div>
      </div>

      <div>
        <label className="flex items-start gap-3 text-[0.875rem] leading-relaxed text-slate-700">
          <input
            type="checkbox"
            name="privacy"
            required
            className="mt-1 h-4 w-4 shrink-0 accent-[#145BFF]"
            aria-invalid={errors.privacy ? true : undefined}
            aria-describedby={errors.privacy ? errorId('privacy') : undefined}
          />
          <span>
            {t.rich('privacy', {
              link: (chunks) => (
                <Link href="/PP" className="font-semibold text-royal-blue underline underline-offset-2">
                  {chunks}
                </Link>
              ),
            })}
          </span>
        </label>
        {fieldError('privacy')}
      </div>

      {status === 'error' && serverError && (
        <p role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
          <AlertCircle size={16} aria-hidden="true" />
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={status === 'submitting'}
        aria-busy={status === 'submitting'}
        className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#145BFF] to-[#0E7FD6] px-6 text-[0.9375rem] font-semibold text-white transition-[filter,opacity] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue focus-visible:ring-offset-2 sm:w-auto"
      >
        {status === 'submitting' ? (
          <>
            <Loader2 size={18} className="animate-spin" aria-hidden="true" />
            {t('submitting')}
          </>
        ) : (
          <>
            {t('submit')}
            <ArrowRight size={16} aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}
