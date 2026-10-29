'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { trackGAEvent } from '@/lib/analytics';
import { hasAnalyticsConsent } from '@/lib/cookieConsent';
import {
  NAME_REGEX,
  EMAIL_REGEX,
  PHONE_REGEX,
  COMPANY_REGEX,
  getPhoneDigitCount,
  filterPhoneInput,
  sanitizePayload,
} from '@/lib/validation';

export function LeadGenerationSection() {
  const t = useTranslations('LeadGeneration');
  const locale = useLocale();

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');

  // Dropdown options matching the required services taxonomy
  const serviceOptions = [
    { id: 'AI & Generative AI', label: t('serviceOptions.aiGenerativeAI') },
    { id: 'AI Automation & Agents', label: t('serviceOptions.aiAutomationAgents') },
    { id: 'Custom Software Development', label: t('serviceOptions.customSoftwareDev') },
    { id: 'Website Development', label: t('serviceOptions.webDev') },
    { id: 'Mobile App Development', label: t('serviceOptions.mobileAppDev') },
    { id: 'Cloud & DevOps', label: t('serviceOptions.cloudDevOps') },
    { id: 'Data Analytics & Business Intelligence', label: t('serviceOptions.dataAnalyticsBI') },
    { id: 'Enterprise Software Solutions', label: t('serviceOptions.enterpriseSoftware') },
    { id: 'Cybersecurity', label: t('serviceOptions.cybersecurity') },
    { id: 'IT Staffing & Staff Augmentation', label: t('serviceOptions.itStaffing') },
    { id: 'Digital Marketing', label: t('serviceOptions.digitalMarketing') },
    { id: 'Other Technology Requirement', label: t('serviceOptions.otherTech') },
  ];

  // Client-side Zod validation schema using localized messages
  const leadSchema = z.object({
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
    service: z
      .string()
      .trim()
      .min(1, t('validation.serviceRequired'))
      .refine(
        (val) => val !== '' && val !== 'placeholder' && val !== 'default',
        t('validation.serviceRequired')
      ),
    requirements: z
      .string()
      .trim()
      .min(20, t('validation.requirementsRequired'))
      .max(2000, t('validation.requirementsMax')),
    website_url: z.string().optional().default(''),
  });

  type LeadFormData = z.infer<typeof leadSchema>;

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<LeadFormData>({
    resolver: zodResolver(leadSchema) as any,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      company: '',
      phone: '',
      service: '',
      requirements: '',
      website_url: '',
    },
  });

  const requirementsValue = watch('requirements') || '';

  const onSubmit = async (data: LeadFormData) => {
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
          services: [sanitized.service],
          message: sanitized.requirements,
          source: 'homepage_lead_generation',
          locale,
          website_url: sanitized.website_url,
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
          label: 'homepage_lead_generation',
          service_interest: sanitized.service,
        });
      }

      setSubmitted(true);
      reset();
    } catch (err: any) {
      console.error('[Lead Generation] Submission error:', err?.message || err);
      setServerError(t('error'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="free-consultation"
      data-section-theme="light"
      aria-labelledby="lead-gen-heading"
      className="relative overflow-hidden bg-[var(--landing-light)] py-16 sm:py-24 border-t border-[#08162D]/[0.06]"
    >
      {/* Background ambient pattern */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        aria-hidden="true"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 0%, rgba(20,91,255,0.05) 0%, transparent 60%)',
        }}
      />

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center mb-10 sm:mb-12">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#145BFF] bg-[#145BFF]/10 px-3 py-1 rounded-full mb-4">
            <span className="text-[#145BFF]/60">//</span>
            {t('badge')}
          </p>
          <h2
            id="lead-gen-heading"
            className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#08162D] leading-[1.15]"
          >
            {t('heading')}
          </h2>
          <p className="mt-3 sm:mt-4 text-base sm:text-lg text-[#5A6578] max-w-2xl mx-auto leading-relaxed">
            {t('description')}
          </p>
        </div>

        {/* Form Container Card */}
        <div className="mx-auto max-w-3xl rounded-2xl sm:rounded-3xl border border-[#08162D]/[0.08] bg-white p-6 sm:p-10 shadow-[0_12px_40px_rgba(8,22,45,0.04)]">
          <AnimatePresence mode="wait">
            {submitted ? (
              <motion.div
                key="success-box"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                role="status"
                aria-live="polite"
                className="rounded-2xl border border-green-200 bg-green-50/70 p-6 sm:p-8 text-center"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600 mb-4">
                  <CheckCircle className="h-8 w-8 stroke-[2.5]" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-bold text-[#08162D] mb-2">
                  {t('badge')}
                </h3>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-xl mx-auto">
                  {t('success')}
                </p>
              </motion.div>
            ) : (
              <form
                key="lead-form"
                noValidate
                onSubmit={handleSubmit(onSubmit as any)}
                className="space-y-5"
              >
                {/* Honeypot hidden input for spam protection */}
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                  {...register('website_url')}
                />

                {/* Server Error Alert */}
                {serverError && (
                  <div
                    role="alert"
                    aria-live="assertive"
                    className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                  >
                    <AlertCircle className="h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
                    <span>{serverError}</span>
                  </div>
                )}

                {/* Grid Row 1: Full Name & Business Email */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label
                      htmlFor="lead-name"
                      className="block text-sm font-semibold text-[#08162D] mb-1.5"
                    >
                      {t('labels.name')} <span className="text-[#145BFF]" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="lead-name"
                      type="text"
                      autoComplete="name"
                      placeholder={t('placeholders.name')}
                      {...register('name')}
                      aria-required="true"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'lead-name-error' : undefined}
                      className={`w-full h-12 px-4 rounded-xl border text-sm text-[#08162D] placeholder-slate-400 bg-slate-50/50 focus:bg-white transition-all focus:outline-none focus:ring-2 ${
                        errors.name
                          ? 'border-red-400 focus:border-red-500 focus:ring-red-100 bg-red-50/30'
                          : 'border-slate-200 focus:border-[#145BFF] focus:ring-[#145BFF]/15'
                      }`}
                    />
                    {errors.name && (
                      <p id="lead-name-error" role="alert" className="mt-1 text-xs text-red-600 font-medium">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="lead-email"
                      className="block text-sm font-semibold text-[#08162D] mb-1.5"
                    >
                      {t('labels.email')} <span className="text-[#145BFF]" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="lead-email"
                      type="email"
                      autoComplete="email"
                      placeholder={t('placeholders.email')}
                      {...register('email')}
                      aria-required="true"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'lead-email-error' : undefined}
                      className={`w-full h-12 px-4 rounded-xl border text-sm text-[#08162D] placeholder-slate-400 bg-slate-50/50 focus:bg-white transition-all focus:outline-none focus:ring-2 ${
                        errors.email
                          ? 'border-red-400 focus:border-red-500 focus:ring-red-100 bg-red-50/30'
                          : 'border-slate-200 focus:border-[#145BFF] focus:ring-[#145BFF]/15'
                      }`}
                    />
                    {errors.email && (
                      <p id="lead-email-error" role="alert" className="mt-1 text-xs text-red-600 font-medium">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Grid Row 2: Company Name & Phone Number (Optional) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label
                      htmlFor="lead-company"
                      className="block text-sm font-semibold text-[#08162D] mb-1.5"
                    >
                      {t('labels.company')} <span className="text-[#145BFF]" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="lead-company"
                      type="text"
                      autoComplete="organization"
                      placeholder={t('placeholders.company')}
                      {...register('company')}
                      aria-required="true"
                      aria-invalid={Boolean(errors.company)}
                      aria-describedby={errors.company ? 'lead-company-error' : undefined}
                      className={`w-full h-12 px-4 rounded-xl border text-sm text-[#08162D] placeholder-slate-400 bg-slate-50/50 focus:bg-white transition-all focus:outline-none focus:ring-2 ${
                        errors.company
                          ? 'border-red-400 focus:border-red-500 focus:ring-red-100 bg-red-50/30'
                          : 'border-slate-200 focus:border-[#145BFF] focus:ring-[#145BFF]/15'
                      }`}
                    />
                    {errors.company && (
                      <p id="lead-company-error" role="alert" className="mt-1 text-xs text-red-600 font-medium">
                        {errors.company.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="lead-phone"
                      className="block text-sm font-semibold text-[#08162D] mb-1.5"
                    >
                      {t('labels.phone')}{' '}
                      <span className="text-xs font-normal text-slate-400">
                        {t('labels.optional')}
                      </span>
                    </label>
                    <input
                      id="lead-phone"
                      type="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      placeholder={t('placeholders.phone')}
                      {...register('phone', {
                        onChange: (e) => {
                          e.target.value = filterPhoneInput(e.target.value);
                        },
                      })}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'lead-phone-error' : undefined}
                      className={`w-full h-12 px-4 rounded-xl border text-sm text-[#08162D] placeholder-slate-400 bg-slate-50/50 focus:bg-white transition-all focus:outline-none focus:ring-2 ${
                        errors.phone
                          ? 'border-red-400 focus:border-red-500 focus:ring-red-100 bg-red-50/30'
                          : 'border-slate-200 focus:border-[#145BFF] focus:ring-[#145BFF]/15'
                      }`}
                    />
                    {errors.phone && (
                      <p id="lead-phone-error" role="alert" className="mt-1 text-xs text-red-600 font-medium">
                        {errors.phone.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Service Interested In (Dropdown) */}
                <div>
                  <label
                    htmlFor="lead-service"
                    className="block text-sm font-semibold text-[#08162D] mb-1.5"
                  >
                    {t('labels.service')} <span className="text-[#145BFF]" aria-hidden="true">*</span>
                  </label>
                  <div className="relative">
                    <select
                      id="lead-service"
                      {...register('service')}
                      aria-required="true"
                      aria-invalid={Boolean(errors.service)}
                      aria-describedby={errors.service ? 'lead-service-error' : undefined}
                      className={`w-full h-12 px-4 pr-10 rounded-xl border text-sm text-[#08162D] bg-slate-50/50 focus:bg-white transition-all focus:outline-none focus:ring-2 appearance-none cursor-pointer ${
                        errors.service
                          ? 'border-red-400 focus:border-red-500 focus:ring-red-100 bg-red-50/30'
                          : 'border-slate-200 focus:border-[#145BFF] focus:ring-[#145BFF]/15'
                      }`}
                    >
                      <option value="">{t('labels.selectService')}</option>
                      {serviceOptions.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <div
                      className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-400"
                      aria-hidden="true"
                    >
                      <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                  </div>
                  {errors.service && (
                    <p id="lead-service-error" role="alert" className="mt-1 text-xs text-red-600 font-medium">
                      {errors.service.message}
                    </p>
                  )}
                </div>

                {/* Project Requirements (Textarea) */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="lead-requirements"
                      className="block text-sm font-semibold text-[#08162D]"
                    >
                      {t('labels.requirements')} <span className="text-[#145BFF]" aria-hidden="true">*</span>
                    </label>
                    <span className="text-xs text-slate-400">
                      {t('charCount', { count: requirementsValue.trim().length })}
                    </span>
                  </div>
                  <textarea
                    id="lead-requirements"
                    rows={4}
                    placeholder={t('placeholders.requirements')}
                    {...register('requirements')}
                    aria-required="true"
                    aria-invalid={Boolean(errors.requirements)}
                    aria-describedby={errors.requirements ? 'lead-requirements-error' : undefined}
                    className={`w-full p-4 rounded-xl border text-sm text-[#08162D] placeholder-slate-400 bg-slate-50/50 focus:bg-white transition-all focus:outline-none focus:ring-2 resize-y min-h-[110px] ${
                      errors.requirements
                        ? 'border-red-400 focus:border-red-500 focus:ring-red-100 bg-red-50/30'
                        : 'border-slate-200 focus:border-[#145BFF] focus:ring-[#145BFF]/15'
                    }`}
                  />
                  {errors.requirements && (
                    <p id="lead-requirements-error" role="alert" className="mt-1 text-xs text-red-600 font-medium">
                      {errors.requirements.message}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    aria-busy={submitting}
                    className="inline-flex w-full sm:w-auto min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-[#145BFF] hover:bg-[#0047FF] active:bg-[#0038CC] px-8 py-3 text-sm font-semibold text-white shadow-[0_4px_16px_rgba(20,91,255,0.25)] hover:shadow-[0_6px_24px_rgba(20,91,255,0.35)] transition-all disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145BFF] focus-visible:ring-offset-2"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>{t('submitting')}</span>
                      </>
                    ) : (
                      <>
                        <span>{t('cta')}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
