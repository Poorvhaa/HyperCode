import { Resend } from 'resend';
import { getEmailConfig, isValidEmail, type EmailTransport } from './config';

export type EmailKind = 'internal' | 'customer';

export interface OutgoingEmail {
  kind: EmailKind;
  /** Display name for the sender, e.g. "HyperCode IT". The address comes from the config. */
  fromName: string;
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
  /** Same key = same email: the provider (and the mock) will not send it twice. */
  idempotencyKey: string;
}

export type DeliveryStatus = 'accepted' | 'failed' | 'not_configured' | 'skipped';

export interface DeliveryResult {
  status: DeliveryStatus;
  transport: EmailTransport;
  attempts: number;
  id?: string;
  /** HTTP status code returned by the provider, when available. */
  statusCode?: number | null;
  /** Short machine-readable reason; never contains customer data or credentials. */
  reason?: string;
  /** Sanitized provider diagnostic message for server logs (never shown to public visitors). */
  detail?: string;
  /** Actual sender address used when accepted. */
  senderUsed?: string;
}

const MAX_ATTEMPTS = 3;
const REQUEST_TIMEOUT_MS = 15_000;
/** Provider errors worth retrying; everything else (bad address, bad key, unverified domain) fails at once. */
const RETRYABLE = new Set(['rate_limit_exceeded', 'application_error', 'internal_server_error', 'concurrent_idempotent_requests']);
const SENDER_REJECTED = new Set(['validation_error', 'invalid_from_address', 'not_found']);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
/** Removes line breaks so no value can add email headers. */
const oneLine = (value: string) => value.replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();

/** Strips any potential API keys or customer emails before writing provider diagnostics to logs. */
function scrubProviderDetail(message: unknown, sensitiveEmail?: string): string | undefined {
  if (typeof message !== 'string' || !message.trim()) return undefined;
  let safe = oneLine(message)
    .replace(/\bre_[A-Za-z0-9_-]{6,}\b/g, 're_***')
    .replace(/\bBearer\s+[A-Za-z0-9._-]+\b/gi, 'Bearer ***');
  if (sensitiveEmail && sensitiveEmail.includes('@')) {
    const escaped = sensitiveEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    safe = safe.replace(new RegExp(escaped, 'gi'), '[recipient]');
  }
  return safe.slice(0, 260);
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('provider_timeout')), ms);
    promise.then(
      (value) => { clearTimeout(timer); resolve(value); },
      (err) => { clearTimeout(timer); reject(err); },
    );
  });
}

async function sendViaResend(
  resend: Resend,
  payload: { from: string; to: string[]; subject: string; html: string; text: string; replyTo?: string },
  idempotencyKey: string,
  senderAddress: string,
  sensitiveRecipient?: string,
): Promise<DeliveryResult> {
  let reason = 'unknown';
  let statusCode: number | null = null;
  let detail: string | undefined;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const { data, error } = await withTimeout(
        resend.emails.send(payload, { idempotencyKey }),
        REQUEST_TIMEOUT_MS,
      );
      if (!error) {
        return {
          status: 'accepted',
          transport: 'resend',
          attempts: attempt,
          id: data?.id,
          senderUsed: senderAddress,
        };
      }
      const errObj = error as { name?: string; message?: string; statusCode?: number | null };
      reason = errObj.name || 'provider_error';
      statusCode = typeof errObj.statusCode === 'number' ? errObj.statusCode : null;
      detail = scrubProviderDetail(errObj.message, sensitiveRecipient);
      if (!RETRYABLE.has(reason)) {
        return { status: 'failed', transport: 'resend', attempts: attempt, statusCode, reason, detail };
      }
    } catch (err) {
      reason = err instanceof Error && err.message === 'provider_timeout' ? 'provider_timeout' : 'network_error';
      detail = scrubProviderDetail(err instanceof Error ? err.message : String(err), sensitiveRecipient);
    }
    if (attempt < MAX_ATTEMPTS) await sleep(attempt * 600);
  }
  return { status: 'failed', transport: 'resend', attempts: MAX_ATTEMPTS, statusCode, reason, detail };
}

export async function sendEmail(message: OutgoingEmail): Promise<DeliveryResult> {
  const config = getEmailConfig();
  if (!isValidEmail(message.to)) return { status: 'skipped', transport: config.transport, attempts: 0, reason: 'invalid_recipient' };
  if (config.transport === 'none') return { status: 'not_configured', transport: 'none', attempts: 0, reason: 'RESEND_API_KEY missing' };

  const cleanFromName = oneLine(message.fromName).replace(/[<>"@]/g, '');
  const buildPayload = (senderAddress: string) => ({
    from: `${cleanFromName} <${senderAddress}>`,
    to: [message.to],
    subject: oneLine(message.subject).slice(0, 200),
    html: message.html,
    text: message.text,
    ...(isValidEmail(message.replyTo) ? { replyTo: message.replyTo } : {}),
  });

  const payload = buildPayload(config.sender);
  if (config.transport === 'mock') return mockSend(message, payload, config);

  const resend = new Resend(config.apiKey);
  const sensitiveRecipient = message.kind === 'customer' ? message.to : undefined;
  const primary = await sendViaResend(resend, payload, message.idempotencyKey, config.sender, sensitiveRecipient);
  if (primary.status === 'accepted') return primary;

  // Optional verified fallback sender (only when explicitly configured via EMAIL_FROM_FALLBACK).
  if (
    config.fallbackSender &&
    config.fallbackSender.toLowerCase() !== config.sender.toLowerCase() &&
    SENDER_REJECTED.has(primary.reason || '')
  ) {
    console.warn('[Email Send] Primary sender rejected; attempting EMAIL_FROM_FALLBACK', {
      kind: message.kind,
      primarySender: config.sender,
      fallbackSender: config.fallbackSender,
      statusCode: primary.statusCode,
      reason: primary.reason,
    });
    const fallbackPayload = {
      ...buildPayload(config.fallbackSender),
      replyTo: isValidEmail(message.replyTo) ? message.replyTo : config.replyTo,
    };
    const fallback = await sendViaResend(
      resend,
      fallbackPayload,
      `${message.idempotencyKey}-fb`,
      config.fallbackSender,
      sensitiveRecipient,
    );
    if (fallback.status === 'accepted') return fallback;
    return {
      ...fallback,
      detail: `primary(${primary.reason}: ${primary.detail ?? 'n/a'}) | fallback(${fallback.reason}: ${fallback.detail ?? 'n/a'})`.slice(0, 260),
    };
  }

  return primary;
}

export interface ResendDomainCheck {
  checked: boolean;
  domain: string;
  domainFound?: boolean;
  domainStatus?: string;
  error?: string;
}

/** Read-only Resend domain verification lookup for authenticated admin health diagnostics. */
export async function checkResendDomainStatus(domain = 'hypercodeit.com'): Promise<ResendDomainCheck> {
  const config = getEmailConfig();
  if (config.transport !== 'resend' || !config.apiKey) {
    return { checked: false, domain, error: config.transport === 'mock' ? 'mock_transport' : 'RESEND_API_KEY missing' };
  }
  try {
    const resend = new Resend(config.apiKey);
    const { data, error } = await withTimeout(resend.domains.list(), 8_000);
    if (error) {
      const errObj = error as { name?: string; message?: string; statusCode?: number | null };
      return {
        checked: true,
        domain,
        error: `${errObj.statusCode ?? ''} ${errObj.name ?? 'provider_error'}: ${scrubProviderDetail(errObj.message) ?? ''}`.trim(),
      };
    }
    const list = (data as { data?: Array<{ name?: string; status?: string }> } | null)?.data ?? [];
    const match = list.find((d) => d.name?.toLowerCase() === domain.toLowerCase());
    if (!match) return { checked: true, domain, domainFound: false, domainStatus: 'not_found' };
    return { checked: true, domain, domainFound: true, domainStatus: match.status || 'unknown' };
  } catch (err) {
    return {
      checked: true,
      domain,
      error: scrubProviderDetail(err instanceof Error ? err.message : String(err)) ?? 'lookup_failed',
    };
  }
}

/** Local testing only: writes the email to the outbox folder instead of sending it. */
async function mockSend(
  message: OutgoingEmail,
  payload: { from: string; to: string[]; subject: string; html: string; text: string; replyTo?: string },
  config: ReturnType<typeof getEmailConfig>,
): Promise<DeliveryResult> {
  const fail = config.mockFail === 'all' || config.mockFail === message.kind;
  if (fail) return { status: 'failed', transport: 'mock', attempts: MAX_ATTEMPTS, reason: 'mock_failure', detail: 'Simulated mock delivery failure' };
  const { mkdir, writeFile, readdir } = await import('node:fs/promises');
  const path = await import('node:path');
  const dir = path.resolve(config.outboxDir);
  await mkdir(dir, { recursive: true });
  const safeKey = message.idempotencyKey.replace(/[^A-Za-z0-9_-]/g, '_');
  const existing = (await readdir(dir)).find((f) => f.endsWith(`${safeKey}.json`));
  if (existing) return { status: 'accepted', transport: 'mock', attempts: 1, id: `mock-${safeKey}`, reason: 'duplicate_suppressed', senderUsed: config.sender };
  const base = path.join(dir, `${Date.now()}-${safeKey}`);
  await writeFile(`${base}.json`, JSON.stringify({ ...payload, html: undefined, text: undefined, kind: message.kind, idempotencyKey: message.idempotencyKey }, null, 2));
  await writeFile(`${base}.html`, payload.html);
  await writeFile(`${base}.txt`, payload.text);
  return { status: 'accepted', transport: 'mock', attempts: 1, id: `mock-${safeKey}`, senderUsed: config.sender };
}
