import type { SupabaseClient } from '@supabase/supabase-js';
import { referenceFor } from '@/lib/chat/leads';
import { maskContact } from '@/lib/chat/safety';
import { EMAIL_SENDER_NAME, getEmailConfig, isValidEmail } from './config';
import { sendEmail, type DeliveryResult } from './send';
import { renderCustomerEmail, renderInternalEmail, type EnquiryEmailData } from './templates';

export type { EnquiryEmailData } from './templates';

export interface EnquiryDelivery {
  internal: DeliveryResult;
  customer: DeliveryResult;
}

/** Same shape as the chatbot references: HC-<PREFIX>-<YYMMDD>-<6 chars of the saved row id>. */
export function enquiryReference(prefix: string, row: { id: string | number; created_at: string }): string {
  return referenceFor(prefix, { id: String(row.id), created_at: row.created_at });
}

/**
 * Sends the internal notification and the customer thank-you independently: one failing never
 * blocks or repeats the other. Each email retries on its own with a stable idempotency key
 * (reference + kind), so a retry or double submit cannot send it twice.
 * Call it only after the enquiry has been saved.
 */
export async function sendEnquiryEmails(data: EnquiryEmailData): Promise<EnquiryDelivery> {
  const config = getEmailConfig();
  const customerAddress = isValidEmail(data.email) ? data.email : null;

  const internal = renderInternalEmail(data);
  const sendCustomer = customerAddress && config.customerConfirmationEnabled;
  const [internalResult, customerResult] = await Promise.all([
    sendEmail({
      kind: 'internal',
      fromName: EMAIL_SENDER_NAME,
      to: config.notificationTo,
      replyTo: customerAddress ?? undefined,
      ...internal,
      idempotencyKey: `${data.reference}-internal`,
    }),
    sendCustomer
      ? sendEmail({
          kind: 'customer',
          fromName: EMAIL_SENDER_NAME,
          to: customerAddress,
          replyTo: config.replyTo,
          ...renderCustomerEmail(data, config.contactEmail),
          idempotencyKey: `${data.reference}-customer`,
        })
      : Promise.resolve<DeliveryResult>({
          status: 'skipped',
          transport: config.transport,
          attempts: 0,
          reason: customerAddress ? 'customer_confirmation_disabled' : 'no_customer_email',
        }),
  ]);

  const summary = (r: DeliveryResult) =>
    [
      r.status,
      r.transport,
      r.id && `id=${r.id}`,
      r.attempts && `attempts=${r.attempts}`,
      r.statusCode != null && `http=${r.statusCode}`,
      r.reason,
      r.detail && `detail="${r.detail}"`,
    ]
      .filter(Boolean)
      .join(' ');
  const log = internalResult.status === 'accepted' && (customerResult.status === 'accepted' || customerResult.status === 'skipped')
    ? console.info
    : console.error;
  log(`[Enquiry email] ${data.reference}`, {
    type: data.kind,
    sender: internalResult.senderUsed ?? config.sender,
    internalTo: config.notificationTo,
    internal: summary(internalResult),
    customer: summary(customerResult),
    customerTo: maskContact(customerAddress ?? undefined),
  });
  if (internalResult.status !== 'accepted') {
    console.error(`[Enquiry email] ${data.reference}: team notification NOT accepted (${internalResult.reason ?? 'unknown'}${internalResult.detail ? `: ${internalResult.detail}` : ''}). The enquiry is saved; follow up from the admin panel.`);
  }
  return { internal: internalResult, customer: customerResult };
}

/**
 * The newest enquiry with the same contact (and optional extra match) saved in the last `windowMs`,
 * so a double submit or retry returns the original reference instead of a second enquiry.
 * Throws on a database error: callers log it and continue, so a lookup problem never loses an enquiry.
 */
export async function findRecentEnquiry(
  db: SupabaseClient,
  table: 'contact_inquiries' | 'consultation_requests',
  match: Record<string, string>,
  windowMs: number,
): Promise<{ id: string; created_at: string } | null> {
  let query = db.from(table).select('id, created_at').gte('created_at', new Date(Date.now() - windowMs).toISOString());
  for (const [column, value] of Object.entries(match)) query = query.eq(column, value);
  const { data, error } = await query.order('created_at', { ascending: false }).limit(1);
  if (error) throw error;
  const row = data?.[0] as { id: string; created_at: string } | undefined;
  return row ?? null;
}

/** What the browser may know about the emails: only whether the customer's confirmation was accepted. */
export function publicDeliveryFields(delivery: EnquiryDelivery | null) {
  return { confirmationEmailSent: delivery?.customer.status === 'accepted' };
}
