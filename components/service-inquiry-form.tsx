'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, AlertCircle, CheckCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { trackGAEvent } from '@/lib/analytics';
import { hasAnalyticsConsent } from '@/lib/cookieConsent';
import { EnquirySuccessText, enquiryOutcome, type EnquiryOutcome } from '@/components/enquiry-success-text';
import {
  NAME_REGEX,
  EMAIL_REGEX,
  PHONE_REGEX,
  COMPANY_REGEX,
  getPhoneDigitCount,
  filterPhoneInput,
  sanitizePayload
} from '@/lib/validation';

interface ServiceInquiryFormProps {
  serviceSlug: string;
  serviceTitle: string;
  serviceCategory?: string;
  locale: string;
}

export function ServiceInquiryForm({
  serviceSlug,
  serviceTitle,
  serviceCategory,
  locale
}: ServiceInquiryFormProps) {
  const t = useTranslations('ServiceInquiry');
  const te = useTranslations('Enquiry');
  const activeLocale = useLocale() || locale;

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');
  const [outcome, setOutcome] = useState<EnquiryOutcome | null>(null);

  // Service Route path automatically computed
  const serviceRoute = `/${activeLocale}/solutions/${serviceSlug}`;

  // Zod schema with localized validation messages
  const inquirySchema = z.object({
    name: z
      .string()
      .trim()
      .min(2, t('validation.nameRequired'))
      .max(80, t('validation.nameMax'))
      .regex(NAME_REGEX, t('validation.nameInvalid')),
    email: z
      .string()
      .trim()
      .regex(EMAIL_REGEX, t('validation.emailRequired')),
    company: z
      .string()
      .trim()
      .min(2, t('validation.companyRequired'))
      .max(100, t('validation.companyInvalid'))
      .regex(COMPANY_REGEX, t('validation.companyInvalid')),
    phone: z
      .string()
      .trim()
      .optional()
      .nullable()
      .transform((val) => val || '')
      .refine(
        (val) => {
          if (!val) return true;
          if (!PHONE_REGEX.test(val)) return false;
          const digits = getPhoneDigitCount(val);
          return digits >= 7 && digits <= 15;
        },
        { message: t('validation.phoneInvalid') }
      ),
    requirements: z
      .string()
      .trim()
      .min(20, t('validation.requirementsRequired'))
      .max(2000, t('validation.requirementsMax')),
    website_url: z.string().optional().default(''), // Honeypot spam trap
  });

  type InquiryFormData = z.infer<typeof inquirySchema>;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<InquiryFormData>({
    resolver: zodResolver(inquirySchema) as any,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      company: '',
      phone: '',
      requirements: '',
      website_url: '',
    },
  });

  const requirementsValue = watch('requirements') || '';

  const onSubmit = async (data: InquiryFormData) => {
    if (submitting) return;

    setSubmitting(true);
    setServerError('');

    const sanitized = sanitizePayload(data);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: sanitized.name,
          email: sanitized.email,
          company: sanitized.company,
          phone: sanitized.phone || undefined,
          services: [serviceTitle],
          service_route: serviceRoute,
          page_url: serviceRoute,
          message: sanitized.requirements,
          source: 'service_page_inquiry',
          locale: activeLocale,
          website_url: sanitized.website_url,
          submission_time: new Date().toISOString(),
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(result?.error || t('error'));
      }

      // Safe GA4 event tracking without PII
      if (hasAnalyticsConsent()) {
        trackGAEvent({
          action: 'generate_lead',
          category: 'Lead Generation',
          lead_source: 'service_page_inquiry',
          service_name: serviceTitle,
        });
      }

      setOutcome(enquiryOutcome(result, sanitized.name, sanitized.email));
      setSubmitted(true);
      reset();
    } catch (err: any) {
      console.error('[Service Inquiry] Submission error:', err?.message || err);
      setServerError(te('errorSubmit'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="service-inquiry"
      data-section-theme="light"
      aria-labelledby="inquiry-heading"
      className="section-padding bg-slate-50/80 border-t border-b border-slate-200 relative overflow-hidden"
    >
      {/* Background ambient lighting */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        aria-hidden="true"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 0%, rgba(20,91,255,0.06) 0%, transparent 60%)',
        }}
      />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center mb-10 sm:mb-12 space-y-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-royal-blue bg-royal-blue/10 px-3 py-1 rounded-full">
            <span className="text-royal-blue/60">//</span>
            {t('badge')}
          </span>
          <h2
            id="inquiry-heading"
            className="text-h2 text-slate-900 leading-tight"
          >
            {t('heading')}
          </h2>
          <p className="text-body text-slate-655">
            {t('description')}
          </p>

          {/* Current Service Context Pill */}
          <div className="pt-1">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-royal-blue" />
              <span>{t('serviceContext')}:</span>
              <strong className="text-slate-900">{serviceTitle}</strong>
            </span>
          </div>
        </div>

        {/* Form Container */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-xl relative">
          {submitted && outcome ? (
            <div className="py-12 px-4 text-center space-y-4 animate-fade-in" role="status">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200 shadow-inner">
                <CheckCircle size={32} />
              </div>
              <h3 className="text-2xl font-bold text-slate-900">
                {te('successTitle', { name: outcome.name })}
              </h3>
              <EnquirySuccessText outcome={outcome} className="text-body text-slate-655 max-w-md mx-auto" />
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-royal-blue hover:text-blue-700 transition-colors cursor-pointer"
              >
                <span>{locale === 'es' ? 'Enviar otra consulta' : 'Submit another inquiry'}</span>
                <ArrowRight size={14} />
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
              {serverError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-start gap-3"
                >
                  <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-600" />
                  <span>{serverError}</span>
                </div>
              )}

              {/* Honeypot field for bot spam prevention */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="inquiry-website-url">Website</label>
                <input
                  id="inquiry-website-url"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  {...register('website_url')}
                />
              </div>

              {/* Two-column responsive field grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                {/* Full Name */}
                <div className="space-y-2">
                  <label
                    htmlFor="inquiry-name"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    {t('labels.name')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="inquiry-name"
                    type="text"
                    autoComplete="name"
                    placeholder={t('placeholders.name')}
                    aria-invalid={errors.name ? 'true' : 'false'}
                    aria-describedby={errors.name ? 'inquiry-name-error' : undefined}
                    className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-blue focus:border-transparent transition-all shadow-xs ${
                      errors.name ? 'border-red-400 bg-red-50/20' : 'border-slate-200'
                    }`}
                    {...register('name')}
                  />
                  {errors.name && (
                    <p id="inquiry-name-error" className="text-xs text-red-600 flex items-center gap-1 mt-1">
                      <AlertCircle size={12} className="shrink-0" />
                      <span>{errors.name.message}</span>
                    </p>
                  )}
                </div>

                {/* Business Email */}
                <div className="space-y-2">
                  <label
                    htmlFor="inquiry-email"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    {t('labels.email')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="inquiry-email"
                    type="email"
                    autoComplete="email"
                    placeholder={t('placeholders.email')}
                    aria-invalid={errors.email ? 'true' : 'false'}
                    aria-describedby={errors.email ? 'inquiry-email-error' : undefined}
                    className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-blue focus:border-transparent transition-all shadow-xs ${
                      errors.email ? 'border-red-400 bg-red-50/20' : 'border-slate-200'
                    }`}
                    {...register('email')}
                  />
                  {errors.email && (
                    <p id="inquiry-email-error" className="text-xs text-red-600 flex items-center gap-1 mt-1">
                      <AlertCircle size={12} className="shrink-0" />
                      <span>{errors.email.message}</span>
                    </p>
                  )}
                </div>

                {/* Company Name */}
                <div className="space-y-2">
                  <label
                    htmlFor="inquiry-company"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    {t('labels.company')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="inquiry-company"
                    type="text"
                    autoComplete="organization"
                    placeholder={t('placeholders.company')}
                    aria-invalid={errors.company ? 'true' : 'false'}
                    aria-describedby={errors.company ? 'inquiry-company-error' : undefined}
                    className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-blue focus:border-transparent transition-all shadow-xs ${
                      errors.company ? 'border-red-400 bg-red-50/20' : 'border-slate-200'
                    }`}
                    {...register('company')}
                  />
                  {errors.company && (
                    <p id="inquiry-company-error" className="text-xs text-red-600 flex items-center gap-1 mt-1">
                      <AlertCircle size={12} className="shrink-0" />
                      <span>{errors.company.message}</span>
                    </p>
                  )}
                </div>

                {/* Phone Number (Optional) */}
                <div className="space-y-2">
                  <label
                    htmlFor="inquiry-phone"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    {t('labels.phone')}{' '}
                    <span className="text-slate-400 font-normal">
                      {t('labels.optional')}
                    </span>
                  </label>
                  <input
                    id="inquiry-phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder={t('placeholders.phone')}
                    aria-invalid={errors.phone ? 'true' : 'false'}
                    aria-describedby={errors.phone ? 'inquiry-phone-error' : undefined}
                    className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-blue focus:border-transparent transition-all shadow-xs ${
                      errors.phone ? 'border-red-400 bg-red-50/20' : 'border-slate-200'
                    }`}
                    {...register('phone', {
                      onChange: (e) => {
                        const filtered = filterPhoneInput(e.target.value);
                        setValue('phone', filtered);
                      },
                    })}
                  />
                  {errors.phone && (
                    <p id="inquiry-phone-error" className="text-xs text-red-600 flex items-center gap-1 mt-1">
                      <AlertCircle size={12} className="shrink-0" />
                      <span>{errors.phone.message}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Project Requirements (Full Width) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="inquiry-requirements"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    {t('labels.requirements')} <span className="text-red-500">*</span>
                  </label>
                  <span className="text-xs text-slate-400">
                    {t('charCount', { count: requirementsValue.length })}
                  </span>
                </div>
                <textarea
                  id="inquiry-requirements"
                  rows={4}
                  placeholder={t('placeholders.requirements')}
                  aria-invalid={errors.requirements ? 'true' : 'false'}
                  aria-describedby={errors.requirements ? 'inquiry-requirements-error' : undefined}
                  className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-blue focus:border-transparent transition-all shadow-xs resize-y ${
                    errors.requirements ? 'border-red-400 bg-red-50/20' : 'border-slate-200'
                  }`}
                  {...register('requirements')}
                />
                {errors.requirements && (
                  <p id="inquiry-requirements-error" className="text-xs text-red-600 flex items-center gap-1 mt-1">
                    <AlertCircle size={12} className="shrink-0" />
                    <span>{errors.requirements.message}</span>
                  </p>
                )}
              </div>

              {/* CTA and Privacy Assurance */}
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
                  <span>
                    {locale === 'es'
                      ? 'Sus datos están protegidos bajo estándares de seguridad corporativa.'
                      : 'Enterprise NDA & confidentiality standards apply to all inquiries.'}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-royal-blue hover:bg-blue-700 active:scale-[0.99] text-white px-8 py-3.5 text-sm font-bold shadow-md hover:shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer shrink-0"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>{t('submitting')}</span>
                    </>
                  ) : (
                    <>
                      <span>{t('cta')}</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
