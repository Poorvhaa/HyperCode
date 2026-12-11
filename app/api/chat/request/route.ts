import { NextResponse } from 'next/server';
import { z } from 'zod';
import { Resend } from 'resend';
import { getSupabaseServer } from '@/lib/supabase-server';
import { isRateLimited, getClientIp, sanitizeInput, escapeHtml } from '@/lib/security';
import { calculateLeadScore } from '@/lib/chat-lead-mailer';
import { getProduct } from '@/lib/software/catalog';
import { maskContact, redactSensitive } from '@/lib/chat/safety';
import {
  CHAT_LANGUAGE_CODES, CONTACT_METHODS, DEMO_INDUSTRIES, DEMO_TIME_WINDOWS, DEMO_TYPES,
  QUOTE_CURRENCIES, QUOTE_MAINTENANCE, QUOTE_PLATFORMS, QUOTE_PROJECT_TYPES, QUOTE_TIMELINES,
  SUPPORT_CATEGORIES, SUPPORT_URGENCY, type ChatRequestResult, type ChatRequestType,
} from '@/lib/chat/shared';

/**
 * Requests submitted from the AI Business Consultant: free demo, quotation,
 * existing-customer support and callback.
 *
 * Delivery follows /api/demo-request: live (saved to `chat_leads`, the team is
 * emailed, a reference is issued) on the Vercel production deployment or where
 * CHAT_REQUEST_DELIVERY=live. Everywhere else requests are validated and a
 * masked summary is logged ("dry-run"): nothing is saved, no email is sent and
 * no reference is issued. CHAT_REQUEST_DELIVERY=dry-run forces dry-run in production.
 */

const MAX_BODY_BYTES = 20_000;
const DUPLICATE_WINDOW_MS = 2 * 60 * 1000;
const recent = new Map<string, number>();

const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const optionalText = (max: number) => z.string().trim().max(max).optional().default('');
const email = z.string().trim().max(160).email();
const phone = z.string().trim().max(24).refine((v) => {
  const digits = v.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}, 'Invalid phone number');

const base = {
  session_id: z.string().min(8).max(100),
  locale: z.enum(['en', 'es']),
  chat_language: z.enum(CHAT_LANGUAGE_CODES).optional(),
  /** Honeypot: real visitors never fill this. */
  website_url: z.string().max(200).optional(),
};

const schema = z.discriminatedUnion('type', [
  z.object({
    ...base,
    type: z.literal('demo'),
    name: text(2, 80),
    business: text(2, 120),
    email,
    phone,
    industry: z.enum(DEMO_INDUSTRIES),
    location: optionalText(120),
    software: z.array(z.string().max(80)).max(6).default([]),
    recommend: z.boolean().default(false),
    preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal('')).default(''),
    timeWindow: z.enum(DEMO_TIME_WINDOWS),
    timezone: optionalText(64),
    demoType: z.enum(DEMO_TYPES),
    contactMethod: z.enum(CONTACT_METHODS),
    notes: optionalText(1000),
  }),
  z.object({
    ...base,
    type: z.literal('quote'),
    name: text(2, 80),
    company: text(2, 120),
    email,
    phone,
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
    name: text(2, 80),
    company: optionalText(120),
    email,
    phone: phone.optional().or(z.literal('')).default(''),
    category: z.enum(SUPPORT_CATEGORIES),
    product: text(2, 120),
    urgency: z.enum(SUPPORT_URGENCY),
    description: text(10, 2000),
  }),
  z.object({
    ...base,
    type: z.literal('callback'),
    name: text(2, 80),
    phone,
    email: email.optional().or(z.literal('')).default(''),
    preferredTime: optionalText(120),
    topic: optionalText(300),
    office: z.enum(['usa', 'india']),
  }),
]);

type ChatRequest = z.infer<typeof schema>;

const PREFIX: Record<ChatRequestType, string> = { demo: 'DEMO', quote: 'QUOTE', support: 'SUP', callback: 'CALL' };
const TYPE_LABEL: Record<ChatRequestType, string> = {
  demo: 'Free demo request', quote: 'Quotation request', support: 'Support request', callback: 'Callback request',
};
const PROJECT_LABEL: Record<(typeof QUOTE_PROJECT_TYPES)[number], string> = {
  'custom-software': 'Custom software', 'website-ecommerce': 'Website / e-commerce', 'mobile-app': 'Mobile app',
  'ai-automation': 'AI & automation', 'cloud-devops': 'Cloud & DevOps', 'digital-marketing': 'Digital marketing',
  'software-customization': 'HyperCode software customization', other: 'Other',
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

/** True when the same request was delivered moments ago (double submit). */
function isRecent(key: string): boolean {
  const now = Date.now();
  for (const [k, at] of recent) if (now - at > DUPLICATE_WINDOW_MS) recent.delete(k);
  return recent.has(key);
}

/** Recorded only after a successful delivery, so a failed attempt can be retried. */
function remember(key: string): void {
  recent.set(key, Date.now());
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

function toLead(req: ChatRequest, flag: { redacted: boolean }): LeadRow {
  switch (req.type) {
    case 'demo': {
      const names = req.software.map((s) => getProduct(s)?.name).filter((n): n is string => Boolean(n));
      const software = names.length ? names.join(', ') : 'Recommendation requested';
      return {
        name: clean(req.name, flag), email: req.email, phone: req.phone, company: clean(req.business, flag),
        industry: req.industry, service_interest: `Free Demo: ${software}`, budget_range: 'Not applicable',
        timeline: `${req.preferredDate || 'Flexible date'} · ${req.timeWindow} · ${clean(req.timezone, flag) || 'timezone not given'}`,
        details: [
          ['Software', software + (req.recommend ? ' (visitor asked for a recommendation)' : '')],
          ['Location', clean(req.location, flag) || 'Not given'],
          ['Preferred date', req.preferredDate || 'Flexible'],
          ['Preferred time', `${req.timeWindow} (${clean(req.timezone, flag) || 'timezone not given'})`],
          ['Demo type', req.demoType === 'online' ? 'Online video demo' : 'Phone walkthrough'],
          ['Contact method', req.contactMethod],
          ['Notes', clean(req.notes, flag) || '—'],
        ],
      };
    }
    case 'quote':
      return {
        name: clean(req.name, flag), email: req.email, phone: req.phone, company: clean(req.company, flag),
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
        name: clean(req.name, flag), email: req.email, phone: req.phone || '', company: clean(req.company, flag) || 'Not given',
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
        name: clean(req.name, flag), email: req.email || '', phone: req.phone, company: 'Not given',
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

function emailHtml(type: ChatRequestType, reference: string, lead: LeadRow, score: number, chatLanguage: string): string {
  const row = (k: string, v: string) =>
    `<tr><td style="padding:6px 12px 6px 0;color:#475569;font-weight:bold;vertical-align:top;width:170px">${escapeHtml(k)}</td><td style="padding:6px 0;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`;
  return `<div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;border:1px solid #e2e8f0;border-radius:8px">
  <div style="background:#0A1F6B;color:#fff;padding:16px 20px;border-radius:8px 8px 0 0">
    <div style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;opacity:.8">AI Business Consultant 2.0</div>
    <div style="font-size:19px;font-weight:bold;margin-top:4px">${escapeHtml(TYPE_LABEL[type])} · ${escapeHtml(reference)}</div>
  </div>
  <table style="width:100%;border-collapse:collapse;padding:16px 20px;font-size:14px;color:#0f172a;margin:12px 20px">
    ${row('Name', lead.name)}${row('Company', lead.company)}${row('Email', lead.email || 'Not given')}${row('Phone', lead.phone || 'Not given')}
    ${row('Interest', lead.service_interest)}${lead.details.map(([k, v]) => row(k, v)).join('')}
    ${row('Chat language', chatLanguage)}${row('Internal lead score', `${score} / 105 (internal only)`)}
  </table>
  <div style="font-size:11px;color:#94a3b8;padding:12px 20px;border-top:1px solid #e2e8f0">Sent automatically from the hypercodeit.com AI assistant. Reply to contact the visitor.</div>
</div>`;
}

async function lookupConversation(supabase: ReturnType<typeof getSupabaseServer>, sessionId: string): Promise<string | null> {
  const { data } = await supabase.from('chat_conversations').select('id').eq('session_id', sessionId).maybeSingle();
  return (data?.id as string | undefined) ?? null;
}

export async function POST(req: Request): Promise<NextResponse<ChatRequestResult>> {
  const fail = (status: number, error = 'We could not send your request. Please try again or contact us directly.') =>
    NextResponse.json<ChatRequestResult>({ success: false, error }, { status });

  if (isRateLimited(`chat-request:${getClientIp(req)}`, 8, 60000).limited) return fail(429);

  const raw = await req.text().catch(() => '');
  if (!raw || raw.length > MAX_BODY_BYTES) return fail(400);
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail(400);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) return fail(400, 'Please check the highlighted details and try again.');
  const data = parsed.data;

  // Bots that fill the honeypot get a normal-looking reply and nothing is stored.
  if (data.website_url) return NextResponse.json<ChatRequestResult>({ success: true, mode: 'dry-run', reference: null });

  if (data.type === 'demo' && data.software.some((s) => !getProduct(s))) return fail(400);

  const live = isLiveDelivery();
  const contactKey = 'email' in data && data.email ? data.email.toLowerCase() : data.phone.replace(/\D/g, '');
  const dedupeKey = `${data.type}:${contactKey}`;
  if (isRecent(dedupeKey)) {
    return NextResponse.json<ChatRequestResult>({ success: true, duplicate: true, mode: live ? 'live' : 'dry-run', reference: null });
  }

  const flag = { redacted: false };
  const lead = toLead(data, flag);
  const chatLanguage = data.chat_language ?? data.locale;

  if (!live) {
    console.info('[Chat Request] dry-run (not saved, no email sent):', {
      type: data.type, email: maskContact(lead.email), phone: maskContact(lead.phone),
      interest: lead.service_interest, redacted: flag.redacted,
    });
    remember(dedupeKey);
    return NextResponse.json<ChatRequestResult>({ success: true, mode: 'dry-run', reference: null, redacted: flag.redacted });
  }

  let supabase;
  try {
    supabase = getSupabaseServer();
  } catch (err) {
    console.error('[Chat Request] Supabase not configured:', err);
    return fail(503);
  }

  const score = calculateLeadScore(lead.company, lead.industry, lead.email, lead.budget_range, lead.timeline);
  const conversationId = await lookupConversation(supabase, data.session_id).catch(() => null);
  const message = [
    `${TYPE_LABEL[data.type]} (AI Business Consultant 2.0)`,
    ...lead.details.map(([k, v]) => `${k}: ${v}`),
    `Chat language: ${chatLanguage}`,
    flag.redacted ? 'Note: sensitive data (card, code or ID number) was removed automatically.' : '',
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
    console.error('[Chat Request] Save failed:', error?.code ?? 'unknown');
    return fail(500);
  }

  remember(dedupeKey);

  // The reference is derived from the saved row, so it exists only after a successful save.
  const day = new Date(saved.created_at as string).toISOString().slice(2, 10).replace(/-/g, '');
  const reference = `HC-${PREFIX[data.type]}-${day}-${String(saved.id).replace(/-/g, '').slice(0, 6).toUpperCase()}`;

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const resend = new Resend(resendKey);
      const { error: emailError } = await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || 'HyperCode <HR@hypercodeit.com>',
        to: process.env.HYPERCODE_CONTACT_EMAIL || 'hr@hypercodeit.com',
        ...(lead.email ? { replyTo: lead.email } : {}),
        subject: `[AI Consultant] ${TYPE_LABEL[data.type]}: ${lead.company !== 'Not given' ? lead.company : lead.name} (${reference})`,
        html: emailHtml(data.type, reference, lead, score, chatLanguage),
      });
      if (emailError) console.error('[Chat Request] Team email failed:', emailError.name);
    } catch (err) {
      console.error('[Chat Request] Team email failed:', err instanceof Error ? err.message : err);
    }
  } else {
    console.warn('[Chat Request] RESEND_API_KEY missing: request saved, team email not sent.');
  }

  return NextResponse.json<ChatRequestResult>({ success: true, mode: 'live', reference, redacted: flag.redacted });
}
