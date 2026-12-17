'use client';

import { useTranslations } from 'next-intl';

/** What the server confirmed about an accepted enquiry. */
export interface EnquiryOutcome {
  name: string;
  email: string;
  reference?: string | null;
  /** True only when the email provider accepted the customer's confirmation email. */
  emailSent: boolean;
}

/** Builds the outcome from an enquiry API response that reported success. */
export function enquiryOutcome(result: unknown, name: string, email: string): EnquiryOutcome {
  const r = (result ?? {}) as { reference?: unknown; confirmationEmailSent?: unknown };
  return {
    name: name.trim(),
    email: email.trim(),
    reference: typeof r.reference === 'string' ? r.reference : null,
    emailSent: r.confirmationEmailSent === true,
  };
}

/**
 * The body of a form's existing success box: received, next step, reference ID and, only when the
 * provider accepted it, the confirmation-email notice. Styling comes from the form that uses it.
 */
export function EnquirySuccessText({ outcome, className }: { outcome: EnquiryOutcome; className?: string }) {
  const t = useTranslations('Enquiry');
  return (
    <>
      <p className={className}>
        {t('successReceived')} {t('successNext')}
      </p>
      {outcome.reference && (
        <p className={className}>
          {t('referenceLabel')}{' '}
          <strong className="select-all font-mono font-bold tracking-[0.02em] whitespace-nowrap">{outcome.reference}</strong>
        </p>
      )}
      {outcome.emailSent && outcome.email && (
        <p className={className}>{t('emailSent', { email: outcome.email })}</p>
      )}
    </>
  );
}
