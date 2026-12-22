/**
 * Email settings for every website email (server-only).
 *
 * Optional environment variables (all default to hello@hypercodeit.com):
 *   NOTIFICATION_EMAIL / INQUIRY_NOTIFICATION_EMAIL  where enquiry notifications go
 *   EMAIL_FROM                                        sender address (defaults to hello@hypercodeit.com)
 *   EMAIL_REPLY_TO                                    reply-to address on customer emails
 *   CONTACT_EMAIL / PUBLIC_CONTACT_EMAIL              address shown to customers
 *   CUSTOMER_CONFIRMATION_ENABLED                     "true" (default) or "false"
 * RESEND_API_KEY is required for real delivery. EMAIL_TRANSPORT=mock (never honoured on the Vercel production
 * deployment) writes emails to EMAIL_OUTBOX_DIR instead of sending them, for local testing.
 */
export const HYPERCODE_EMAIL = 'hello@hypercodeit.com';
export const HYPERCODE_BRAND = 'HyperCode IT';
/** Display name on every outgoing email: "HyperCode <hello@hypercodeit.com>". */
export const EMAIL_SENDER_NAME = 'HyperCode';
export const SITE_URL = 'https://hypercodeit.com';
export const EMAIL_LOGO_URL = 'https://www.hypercodeit.com/images/hypercode-logo-horizontal.png';

const ADDRESS = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

/** Parses boolean env flags cleanly, returning defaultVal when unset. */
function envFlag(value: string | undefined, defaultVal: boolean): boolean {
  if (!value) return defaultVal;
  const v = value.trim().toLowerCase();
  if (['false', '0', 'no', 'off'].includes(v)) return false;
  if (['true', '1', 'yes', 'on'].includes(v)) return true;
  return defaultVal;
}

/** A single, plain address with no header-injection characters. */
export function isValidEmail(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 254 && !/[\r\n<>,;"]/.test(value) && ADDRESS.test(value);
}

/** The address part of "Name <address>" or a bare address; null when missing or invalid. */
export function addressOf(value: string | undefined | null): string | null {
  if (!value) return null;
  const match = value.match(/<([^<>]+)>\s*$/);
  const address = (match ? match[1] : value).trim();
  return isValidEmail(address) ? address : null;
}

export type EmailTransport = 'resend' | 'mock' | 'none';

export function isProductionDeployment(): boolean {
  return process.env.VERCEL_ENV === 'production';
}

export function getEmailConfig() {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const mockAllowed = !isProductionDeployment();
  const transport: EmailTransport =
    process.env.EMAIL_TRANSPORT === 'mock' && mockAllowed ? 'mock' : apiKey ? 'resend' : 'none';
  return {
    transport,
    apiKey,
    sender: addressOf(process.env.EMAIL_FROM) ?? HYPERCODE_EMAIL,
    fallbackSender: addressOf(process.env.EMAIL_FROM_FALLBACK),
    notificationTo:
      addressOf(process.env.NOTIFICATION_EMAIL) ??
      addressOf(process.env.INQUIRY_NOTIFICATION_EMAIL) ??
      HYPERCODE_EMAIL,
    replyTo: addressOf(process.env.EMAIL_REPLY_TO) ?? HYPERCODE_EMAIL,
    contactEmail:
      addressOf(process.env.CONTACT_EMAIL) ??
      addressOf(process.env.PUBLIC_CONTACT_EMAIL) ??
      HYPERCODE_EMAIL,
    customerConfirmationEnabled: envFlag(process.env.CUSTOMER_CONFIRMATION_ENABLED, true),
    /** Test-only: "internal", "customer" or "all" makes mock delivery fail for those emails. */
    mockFail: mockAllowed ? process.env.EMAIL_MOCK_FAIL || '' : '',
    outboxDir: process.env.EMAIL_OUTBOX_DIR || '.email-outbox',
  };
}

export interface EmailHealthSummary {
  provider: 'resend';
  apiKeyConfigured: boolean;
  transport: EmailTransport;
  sender: string;
  fallbackSender: string | null;
  notificationTo: string;
  replyTo: string;
  contactEmail: string;
  customerConfirmationEnabled: boolean;
  vercelEnv: string;
  chatRequestDelivery: string;
  demoRequestDelivery: string;
  warnings: string[];
}

/** Secret-free summary of active email configuration for authenticated admin diagnostics. */
export function getEmailHealthSummary(): EmailHealthSummary {
  const config = getEmailConfig();
  const prod = isProductionDeployment();
  const chatDelivery = process.env.CHAT_REQUEST_DELIVERY || (prod ? 'live (default)' : 'dry-run (default)');
  const demoDelivery = process.env.DEMO_REQUEST_DELIVERY || (prod ? 'live (default)' : 'dry-run (default)');
  const warnings: string[] = [];

  if (!config.apiKey) {
    warnings.push('RESEND_API_KEY is missing in this environment; emails cannot be sent.');
  }
  if (config.sender.toLowerCase().endsWith('@resend.dev')) {
    warnings.push(`EMAIL_FROM is set to Resend sandbox sender (${config.sender}), which cannot deliver to external recipients.`);
  }
  if (config.notificationTo.toLowerCase() !== HYPERCODE_EMAIL) {
    warnings.push(`Internal notification recipient is overridden to ${config.notificationTo} instead of ${HYPERCODE_EMAIL}.`);
  }
  if (prod && process.env.CHAT_REQUEST_DELIVERY === 'dry-run') {
    warnings.push('CHAT_REQUEST_DELIVERY=dry-run is active in production; chatbot requests are not saved or emailed.');
  }
  if (prod && process.env.DEMO_REQUEST_DELIVERY === 'dry-run') {
    warnings.push('DEMO_REQUEST_DELIVERY=dry-run is active in production; software demo requests are not saved or emailed.');
  }
  if (process.env.EMAIL_TRANSPORT === 'mock' && prod) {
    warnings.push('EMAIL_TRANSPORT=mock is ignored in production; remove it from Vercel Production env vars.');
  }
  if (config.sender.toLowerCase() !== HYPERCODE_EMAIL) {
    warnings.push(`Sender is overridden to ${config.sender} instead of ${HYPERCODE_EMAIL}.`);
  }
  if (config.replyTo.toLowerCase() !== HYPERCODE_EMAIL) {
    warnings.push(`Customer reply-to is overridden to ${config.replyTo} instead of ${HYPERCODE_EMAIL}.`);
  }
  for (const legacy of ['HYPERCODE_CONTACT_EMAIL', 'RESEND_FROM_EMAIL']) {
    if (process.env[legacy]) warnings.push(`Legacy ${legacy} env var is set but no longer read; remove it to avoid confusion.`);
  }

  return {
    provider: 'resend',
    apiKeyConfigured: Boolean(config.apiKey),
    transport: config.transport,
    sender: config.sender,
    fallbackSender: config.fallbackSender,
    notificationTo: config.notificationTo,
    replyTo: config.replyTo,
    contactEmail: config.contactEmail,
    customerConfirmationEnabled: config.customerConfirmationEnabled,
    vercelEnv: process.env.VERCEL_ENV || 'local',
    chatRequestDelivery: chatDelivery,
    demoRequestDelivery: demoDelivery,
    warnings,
  };
}
