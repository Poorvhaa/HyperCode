import { NextResponse } from 'next/server';
import { z } from 'zod';
import { Resend } from 'resend';
import { getSupabaseServer } from '@/lib/supabase-server';
import { isRateLimited, getClientIp, sanitizeInput, escapeHtml } from '@/lib/security';
import { calculateLeadScore } from '@/lib/chat-lead-mailer';
import { getProduct } from '@/lib/software/catalog';
import { maskContact, redactSensitive } from '@/lib/chat/safety';
import { ensureConversation, findSavedRequest, referenceFor, REQUEST_ID_PATTERN } from '@/lib/chat/leads';
import {
  formatPhone, isValidCity, isValidCompany, isValidE164, isValidEmail, isValidName, isValidPreferredDate, normalizeName,
} from '@/lib/chat/validation';
import {
  CHAT_LANGUAGE_CODES, CONSULT_MEETINGS, CONSULT_SERVICES, CONTACT_METHODS, DEMO_INDUSTRIES, DEMO_TIME_WINDOWS, DEMO_TYPES,
  QUOTE_CURRENCIES, QUOTE_MAINTENANCE, QUOTE_PLATFORMS, QUOTE_PROJECT_TYPES, QUOTE_TIMELINES,
  SUPPORT_CATEGORIES, SUPPORT_URGENCY, type ChatRequestResult, type ChatRequestType,
} from '@/lib/chat/shared';

/**
 * Requests submitted from the AI Business Consultant: free demo, free
 * consultation, quotation, existing-customer support and callback.
 *
 * Delivery follows /api/demo-request: live (saved to `chat_leads`, the team is
 * emailed, a reference is issued) on the Vercel production deployment or where
 * CHAT_REQUEST_DELIVERY=live. Everywhere else requests are validated and a
 * masked summary is logged ("dry-run"): nothing is saved, no email is sent and
 * no reference is issued. CHAT_REQUEST_DELIVERY=dry-run forces dry-run in production.
 *
 * Field rules come from lib/chat/validation, the same module the panel uses.
 */

const MAX_BODY_BYTES = 20_000;
const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;

const MESSAGES = {
  validation: 'Please check the highlighted details and try again.',
  failed: "We couldn't submit your request at the moment. Your information has been retained. Please try again or contact our team.",
};

const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const optionalText = (max: number) => z.string().trim().max(max).optional().default('');
const name = z.string().trim().max(80).refine(isValidName).transform(normalizeName);
const email = z.string().trim().max(160).refine(isValidEmail);
const optionalEmail = z.string().trim().max(160).refine((v) => v === '' || isValidEmail(v)).optional().default('');
const company = z.string().trim().max(120).refine(isValidCompany);
const optionalCompany = z.string().trim().max(120).refine((v) => v === '' || isValidCompany(v)).optional().default('');
/** E.164, checked against phoneCountry after parsing. */
const phone = z.string().trim().max(20);
const phoneCountry = z.string().trim().regex(/^[A-Za-z]{2}$/).transform((v) => v.toUpperCase());
const preferredDate = z.string().refine((v) => isValidPreferredDate(v)).optional().default('');

const base = {
  session_id: z.string().min(8).max(100),
  locale: z.enum(['en', 'es']),
  chat_language: z.enum(CHAT_LANGUAGE_CODES).optional(),
  /** Generated once per form in the browser; retries reuse it so a request is saved only once. */
  request_id: z.string().regex(REQUEST_ID_PATTERN).optional(),
  /** Honeypot: real visitors never fill this. */
  website_url: z.string().max(200).optional(),
};

const schema = z.discriminatedUnion('type', [
  z.object({
    ...base,
    type: z.literal('demo'),
    name,
    business: company,
    email,
    phone,
    phoneCountry,
    industry: z.enum(DEMO_INDUSTRIES),
    location: z.string().trim().max(120).refine(isValidCity).optional().default(''),
    software: z.array(z.string().max(80)).max(6).default([]),
    recommend: z.boolean().default(false),
    preferredDate,
    timeWindow: z.enum(DEMO_TIME_WINDOWS),
    timezone: optionalText(64),
    demoType: z.enum(DEMO_TYPES),
    contactMethod: z.enum(CONTACT_METHODS),
    notes: optionalText(1000),
  }),
  z.object({
    ...base,
    type: z.literal('consultation'),
    service: z.enum(CONSULT_SERVICES),
    description: text(10, 1000),
    meeting: z.enum(CONSULT_MEETINGS),
    preferredDate,
    timeWindow: z.enum(DEMO_TIME_WINDOWS),
    timezone: optionalText(64),
    name,
    company: optionalCompany,
    email,
    phone,
    phoneCountry,
  }),
  z.object({
    ...base,
    type: z.literal('quote'),
    name,
    company,
    email,
    phone,
    phoneCountry,
    projectType: z.enum(QUOTE_PROJECT_TYPES),
    description: text(20, 2000),
    platforms: z.array(z.enum(QUOTE_PLATFORMS)).max(4).default([]),
    users: optionalText(120),
    features: optionalText(600),
    integrations: optionalText(400),
    timeline: z.enum(QUOTE_TIMELINES),
    budget: optionalText(60),
    currency: z.enum(QUOTE_CURRENCIES),
    maintenance: z.enum(QUOTE_MAINTENANCE),
  }),
  z.object({
    ...base,
    type: z.literal('support'),
    name,
    company: optionalCompany,
    email,
    phone: phone.optional().default(''),
    phoneCountry: phoneCountry.optional(),
    category: z.enum(SUPPORT_CATEGORIES),
    product: text(2, 120),
    urgency: z.enum(SUPPORT_URGENCY),
    description: text(10, 2000),
  }),
  z.object({
    ...base,
    type: z.literal('callback'),
    name,
    phone,
    phoneCountry,
    email: optionalEmail,
    preferredTime: optionalText(120),
    topic: optionalText(300),
    office: z.enum(['usa', 'india']),
  }),
]);

type ChatRequest = z.infer<typeof schema>;

/** The phone must be a valid E.164 number for the selected country (optional only for support). */
function phoneIsValid(req: ChatRequest): boolean {
  if (req.type === 'support' && !req.phone) return true;
  return Boolean(req.phoneCountry) && isValidE164(req.phoneCountry ?? '', req.phone);
}

const PREFIX: Record<ChatRequestType, string> = { demo: 'DEMO', consultation: 'CONS', quote: 'QUOTE', support: 'SUP', callback: 'CALL' };
const TYPE_LABEL: Record<ChatRequestType, string> = {
  demo: 'Free demo request', consultation: 'Free consultation request', quote: 'Quotation request',
  support: 'Support request', callback: 'Callback request',
};
const PROJECT_LABEL: Record<(typeof QUOTE_PROJECT_TYPES)[number], string> = {
  'custom-software': 'Custom software', 'website-ecommerce': 'Website / e-commerce', 'mobile-app': 'Mobile app',
  'ai-automation': 'AI & automation', 'cloud-devops': 'Cloud & DevOps', 'digital-marketing': 'Digital marketing',
  'software-customization': 'HyperCode software customization', other: 'Other',
};
const SERVICE_LABEL: Record<(typeof CONSULT_SERVICES)[number], string> = {
  'custom-software': 'Custom software development', website: 'Website development', 'mobile-app': 'Mobile app development',
  'digital-marketing': 'Digital marketing', 'ai-automation': 'AI & automation', 'cloud-infrastructure': 'Cloud & server infrastructure',
  erp: 'ERP implementation', 'business-software': 'Business software', 'it-consulting': 'IT consulting',
  'payment-gateway': 'Payment gateway integration', other: 'Other',
};
const TIMELINE_LABEL: Record<(typeof QUOTE_TIMELINES)[number], string> = {
  asap: 'As soon as possible', '1-3': '1–3 months', '3-6': '3–6 months', '6-plus': '6+ months', unsure: 'Not sure yet',
};

function isLiveDelivery(): boolean {
  const override = process.env.CHAT_REQUEST_DELIVERY;
  if (override === 'live') return true;
  if (override === 'dry-run') return false;
  return process.env.VERCEL_ENV === 'production';
}

/** Strips tags, then removes card numbers, codes and ID numbers from free text. */
function clean(value: string, flag: { redacted: boolean }): string {
  const r = redactSensitive(sanitizeInput(value));
  if (r.redacted) flag.redacted = true;
  return r.text;
}

interface LeadRow {
  name: string;
  email: string;
  phone: string;
  company: string;
  industry: string;
  service_interest: string;
  budget_range: string;
  timeline: string;
  details: [string, string][];
}

function phoneLabel(req: ChatRequest): string {
  if (!req.phone) return '';
  return req.phoneCountry ? formatPhone(req.phone, req.phoneCountry) : req.phone;
}

function toLead(req: ChatRequest, flag: { redacted: boolean }): LeadRow {
  const who = { name: clean(req.name, flag), email: req.email || '', phone: req.phone || '' };
  const preferred = (date: string, window: string, tz: string) =>
    `${date || 'Flexible date'} · ${window} · ${clean(tz, flag) || 'timezone not given'}`;
  switch (req.type) {
    case 'demo': {
      const names = req.software.map((s) => getProduct(s)?.name).filter((n): n is string => Boolean(n));
      const software = names.length ? names.join(', ') : 'Recommendation requested';
      return {
        ...who, company: clean(req.business, flag),
        industry: req.industry, service_interest: `Free Demo: ${software}`, budget_range: 'Not applicable',
        timeline: preferred(req.preferredDate, req.timeWindow, req.timezone),
        details: [
          ['Software', software + (req.recommend ? ' (visitor asked for a recommendation)' : '')],
          ['Location', clean(req.location, flag) || 'Not given'],
          ['Preferred date', req.preferredDate || 'Flexible'],
          ['Preferred time', `${req.timeWindow} (${clean(req.timezone, flag) || 'timezone not given'}) · a preference, not a booking`],
          ['Demo type', req.demoType === 'online' ? 'Online video demo' : 'Phone walkthrough'],
          ['Contact method', req.contactMethod],
          ['Notes', clean(req.notes, flag) || '—'],
        ],
      };
    }
    case 'consultation': {
      const service = SERVICE_LABEL[req.service];
      return {
        ...who, company: clean(req.company, flag) || 'Not given',
        industry: 'Not specified', service_interest: `Free Consultation: ${service}`, budget_range: 'Not applicable',
        timeline: preferred(req.preferredDate, req.timeWindow, req.timezone),
        details: [
          ['Service', service],
          ['Goal', clean(req.description, flag)],
          ['Meeting', req.meeting === 'video' ? 'Video call' : 'Phone call'],
          ['Preferred date', req.preferredDate || 'Flexible'],
          ['Preferred time', `${req.timeWindow} (${clean(req.timezone, flag) || 'timezone not given'}) · a preference, not a booking`],
        ],
      };
    }
    case 'quote':
      return {
        ...who, company: clean(req.company, flag),
        industry: 'Not specified', service_interest: `Quotation: ${PROJECT_LABEL[req.projectType]}`,
        budget_range: req.budget ? `${clean(req.budget, flag)} ${req.currency}` : `Not specified (${req.currency})`,
        timeline: TIMELINE_LABEL[req.timeline],
        details: [
          ['Project type', PROJECT_LABEL[req.projectType]],
          ['Description', clean(req.description, flag)],
          ['Platforms', req.platforms.join(', ') || 'Not specified'],
          ['Users', clean(req.users, flag) || 'Not specified'],
          ['Key features', clean(req.features, flag) || 'Not specified'],
          ['Integrations', clean(req.integrations, flag) || 'Not specified'],
          ['Timeline', TIMELINE_LABEL[req.timeline]],
          ['Budget (visitor input)', req.budget ? `${clean(req.budget, flag)} ${req.currency}` : `Not specified (${req.currency})`],
          ['Maintenance needed', req.maintenance],
        ],
      };
    case 'support':
      return {
        ...who, company: clean(req.company, flag) || 'Not given',
        industry: 'Existing customer', service_interest: `Support: ${req.category}`, budget_range: 'Not applicable',
        timeline: `Urgency: ${req.urgency}`,
        details: [
          ['Category', req.category],
          ['Product / service', clean(req.product, flag)],
          ['Urgency', req.urgency],
          ['Description', clean(req.description, flag)],
        ],
      };
    case 'callback':
      return {
        ...who, company: 'Not given',
        industry: 'Not specified', service_interest: 'Callback request', budget_range: 'Not applicable',
        timeline: clean(req.preferredTime, flag) || 'Any time in business hours',
        details: [
          ['Preferred time', clean(req.preferredTime, flag) || 'Any time in business hours'],
          ['Topic', clean(req.topic, flag) || 'Not given'],
          ['Preferred office', req.office === 'india' ? 'India Office' : 'USA Headquarters'],
        ],
      };
  }
}

function emailHtml(req: ChatRequest, reference: string, lead: LeadRow, score: number, chatLanguage: string): string {
  const row = (k: string, v: string) =>
    `<tr><td style="padding:6px 12px 6px 0;color:#475569;font-weight:bold;vertical-align:top;width:170px">${escapeHtml(k)}</td><td style="padding:6px 0;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`;
  return `<div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;border:1px solid #e2e8f0;border-radius:8px">
  <div style="background:#0A1F6B;color:#fff;padding:16px 20px;border-radius:8px 8px 0 0">
    <div style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;opacity:.8">AI Business Consultant 2.1</div>
    <div style="font-size:19px;font-weight:bold;margin-top:4px">${escapeHtml(TYPE_LABEL[req.type])} · ${escapeHtml(reference)}</div>
  </div>
  <table style="width:100%;border-collapse:collapse;padding:16px 20px;font-size:14px;color:#0f172a;margin:12px 20px">
    ${row('Name', lead.name)}${row('Company', lead.company)}${row('Email', lead.email || 'Not given')}${row('Phone', phoneLabel(req) || 'Not given')}
    ${row('Interest', lead.service_interest)}${lead.details.map(([k, v]) => row(k, v)).join('')}
    ${row('Chat language', chatLanguage)}${row('Internal lead score', `${score} / 105 (internal only)`)}
  </table>
  <div style="font-size:11px;color:#94a3b8;padding:12px 20px;border-top:1px solid #e2e8f0">Sent automatically from the hypercodeit.com AI assistant. Times are the visitor's preference; nothing has been scheduled. Reply to contact the visitor.</div>
</div>`;
}

/** Sends the team notification, retrying once. The request is already saved either way. */
async function notifyTeam(req: ChatRequest, reference: string, lead: LeadRow, score: number, chatLanguage: string): Promise<void> {
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) {
    console.warn(`[Chat Request] RESEND_API_KEY missing: ${reference} saved, team email not sent.`);
    return;
  }
  const resend = new Resend(resendKey);
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const { error } = await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || 'HyperCode <HR@hypercodeit.com>',
        to: process.env.HYPERCODE_CONTACT_EMAIL || 'hr@hypercodeit.com',
        ...(lead.email ? { replyTo: lead.email } : {}),
        subject: `[AI Consultant] ${TYPE_LABEL[req.type]}: ${lead.company !== 'Not given' ? lead.company : lead.name} (${reference})`,
        html: emailHtml(req, reference, lead, score, chatLanguage),
      });
      if (!error) return;
      console.error(`[Chat Request] Team email failed (attempt ${attempt}) for ${reference}:`, error.name, error.message);
    } catch (err) {
      console.error(`[Chat Request] Team email failed (attempt ${attempt}) for ${reference}:`, err instanceof Error ? err.message : err);
    }
    if (attempt === 1) await new Promise((resolve) => setTimeout(resolve, 700));
  }
  console.error(`[Chat Request] Team email NOT sent for ${reference}. The request is saved in chat_leads (Admin → Leads); follow up from there.`);
}

export async function POST(req: Request): Promise<NextResponse<ChatRequestResult>> {
  const fail = (status: number, errorKind: NonNullable<ChatRequestResult['errorKind']>) =>
    NextResponse.json<ChatRequestResult>(
      { success: false, errorKind, error: errorKind === 'validation' ? MESSAGES.validation : MESSAGES.failed },
      { status },
    );

  if (isRateLimited(`chat-request:${getClientIp(req)}`, 8, 60000).limited) return fail(429, 'busy');

  const raw = await req.text().catch(() => '');
  if (!raw || raw.length > MAX_BODY_BYTES) return fail(400, 'validation');
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail(400, 'validation');
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    console.warn('[Chat Request] Rejected invalid fields:', parsed.error.issues.map((i) => i.path.join('.')).join(', '));
    return fail(400, 'validation');
  }
  const data = parsed.data;
  if (!phoneIsValid(data)) {
    console.warn('[Chat Request] Rejected invalid phone for country', data.phoneCountry ?? 'none');
    return fail(400, 'validation');
  }

  // Bots that fill the honeypot get a normal-looking reply and nothing is stored.
  if (data.website_url) return NextResponse.json<ChatRequestResult>({ success: true, mode: 'dry-run', reference: null });

  if (data.type === 'demo' && data.software.some((s) => !getProduct(s))) return fail(400, 'validation');

  const flag = { redacted: false };
  const lead = toLead(data, flag);
  const chatLanguage = data.chat_language ?? data.locale;

  if (!isLiveDelivery()) {
    console.info('[Chat Request] dry-run (not saved, no email sent):', {
      type: data.type, email: maskContact(lead.email), phone: maskContact(lead.phone),
      interest: lead.service_interest, redacted: flag.redacted,
    });
    return NextResponse.json<ChatRequestResult>({ success: true, mode: 'dry-run', reference: null, redacted: flag.redacted });
  }

  let supabase;
  try {
    supabase = getSupabaseServer();
  } catch (err) {
    console.error('[Chat Request] Supabase not configured:', err instanceof Error ? err.message : err);
    return fail(503, 'server');
  }

  // A retry or double submit returns the reference of the request that was already saved.
  try {
    const existing = await findSavedRequest(supabase, {
      requestId: data.request_id,
      contactColumn: lead.email ? 'email' : 'phone',
      contact: lead.email || lead.phone,
      serviceInterest: lead.service_interest,
      windowMs: DUPLICATE_WINDOW_MS,
    });
    if (existing) {
      return NextResponse.json<ChatRequestResult>({
        success: true, mode: 'live', duplicate: true, reference: referenceFor(PREFIX[data.type], existing), redacted: flag.redacted,
      });
    }
  } catch (err) {
    console.error('[Chat Request] Duplicate check failed (continuing):', (err as { code?: string })?.code ?? '', err instanceof Error ? err.message : '');
  }

  let conversationId: string | null = null;
  try {
    conversationId = await ensureConversation(supabase, data.session_id, data.locale);
  } catch (err) {
    const e = err as { code?: string; message?: string };
    console.error('[Chat Request] Conversation lookup/create failed:', e?.code ?? 'unknown', e?.message ?? '');
  }

  const score = calculateLeadScore(lead.company, lead.industry, lead.email, lead.budget_range, lead.timeline);
  const message = [
    `${TYPE_LABEL[data.type]} (AI Business Consultant 2.1)`,
    ...lead.details.map(([k, v]) => `${k}: ${v}`),
    `Phone (display): ${phoneLabel(data) || 'Not given'}`,
    `Chat language: ${chatLanguage}`,
    flag.redacted ? 'Note: sensitive data (card, code or ID number) was removed automatically.' : '',
    data.request_id ? `Request ID: ${data.request_id}` : '',
  ].filter(Boolean).join('\n');

  const { data: saved, error } = await supabase
    .from('chat_leads')
    .insert({
      conversation_id: conversationId,
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      company: lead.company,
      industry: lead.industry,
      service_interest: lead.service_interest,
      budget_range: lead.budget_range,
      timeline: lead.timeline,
      message,
      lead_score: score,
      language: data.locale,
    })
    .select('id, created_at')
    .single();

  if (error || !saved) {
    console.error('[Chat Request] Save failed:', error?.code ?? 'unknown', error?.message ?? 'no row returned', {
      type: data.type, email: maskContact(lead.email), phone: maskContact(lead.phone),
    });
    return fail(500, 'server');
  }

  const reference = referenceFor(PREFIX[data.type], saved as { id: string; created_at: string });
  await notifyTeam(data, reference, lead, score, chatLanguage);

  return NextResponse.json<ChatRequestResult>({ success: true, mode: 'live', reference, redacted: flag.redacted });
}
