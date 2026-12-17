import { Resend } from 'resend';
import { getEmailConfig, isValidEmail, type EmailTransport } from './config';

export type EmailKind = 'internal' | 'customer';

export interface OutgoingEmail {
  kind: EmailKind;
  /** Display name for the sender, e.g. "HyperCode Website". The address comes from the config. */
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
  /** Short machine-readable reason; never contains customer data or credentials. */
  reason?: string;
}

const MAX_ATTEMPTS = 3;
/** Provider errors worth retrying; everything else (bad address, bad key, quota) fails at once. */
const RETRYABLE = new Set(['rate_limit_exceeded', 'application_error', 'internal_server_error', 'concurrent_idempotent_requests']);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
/** Removes line breaks so no value can add email headers. */
const oneLine = (value: string) => value.replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();

export async function sendEmail(message: OutgoingEmail): Promise<DeliveryResult> {
  const config = getEmailConfig();
  if (!isValidEmail(message.to)) return { status: 'skipped', transport: config.transport, attempts: 0, reason: 'invalid_recipient' };
  if (config.transport === 'none') return { status: 'not_configured', transport: 'none', attempts: 0, reason: 'RESEND_API_KEY missing' };

  const payload = {
    from: `${oneLine(message.fromName).replace(/[<>"@]/g, '')} <${config.sender}>`,
    to: [message.to],
    subject: oneLine(message.subject).slice(0, 200),
    html: message.html,
    text: message.text,
    ...(isValidEmail(message.replyTo) ? { replyTo: message.replyTo } : {}),
  };

  if (config.transport === 'mock') return mockSend(message, payload, config);

  const resend = new Resend(config.apiKey);
  let reason = 'unknown';
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const { data, error } = await resend.emails.send(payload, { idempotencyKey: message.idempotencyKey });
      if (!error) return { status: 'accepted', transport: 'resend', attempts: attempt, id: data?.id };
      reason = error.name || 'provider_error';
      if (!RETRYABLE.has(reason)) return { status: 'failed', transport: 'resend', attempts: attempt, reason };
    } catch {
      reason = 'network_error';
    }
    if (attempt < MAX_ATTEMPTS) await sleep(attempt * 600);
  }
  return { status: 'failed', transport: 'resend', attempts: MAX_ATTEMPTS, reason };
}

/** Local testing only: writes the email to the outbox folder instead of sending it. */
async function mockSend(
  message: OutgoingEmail,
  payload: { from: string; to: string[]; subject: string; html: string; text: string; replyTo?: string },
  config: ReturnType<typeof getEmailConfig>,
): Promise<DeliveryResult> {
  const fail = config.mockFail === 'all' || config.mockFail === message.kind;
  if (fail) return { status: 'failed', transport: 'mock', attempts: MAX_ATTEMPTS, reason: 'mock_failure' };
  const { mkdir, writeFile, readdir } = await import('node:fs/promises');
  const path = await import('node:path');
  const dir = path.resolve(config.outboxDir);
  await mkdir(dir, { recursive: true });
  const safeKey = message.idempotencyKey.replace(/[^A-Za-z0-9_-]/g, '_');
  const existing = (await readdir(dir)).find((f) => f.endsWith(`${safeKey}.json`));
  if (existing) return { status: 'accepted', transport: 'mock', attempts: 1, id: `mock-${safeKey}`, reason: 'duplicate_suppressed' };
  const base = path.join(dir, `${Date.now()}-${safeKey}`);
  await writeFile(`${base}.json`, JSON.stringify({ ...payload, html: undefined, text: undefined, kind: message.kind, idempotencyKey: message.idempotencyKey }, null, 2));
  await writeFile(`${base}.html`, payload.html);
  await writeFile(`${base}.txt`, payload.text);
  return { status: 'accepted', transport: 'mock', attempts: 1, id: `mock-${safeKey}` };
}
