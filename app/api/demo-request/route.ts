import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { getClientIp, isRateLimited, escapeHtml } from '@/lib/security';
import { sanitizePayload } from '@/lib/validation';
import { getDemoSoftwareValues } from '@/lib/software/catalog';
import {
  createDemoRequestSchema,
  countryNameEn,
  DEMO_INDUSTRY_LABELS_EN,
  DEMO_MIN_FILL_MS,
  type DemoRequest,
} from '@/lib/software/demo-request';

/**
 * Software demo requests.
 *
 * Delivery: live (Supabase `contact_inquiries` + Resend notification, the same
 * backend as /api/contact) on the Vercel production deployment, or wherever
 * DEMO_REQUEST_DELIVERY=live is set. Everywhere else (local development, Vercel
 * preview deployments) requests are only validated and a redacted summary is
 * logged ("dry-run"). DEMO_REQUEST_DELIVERY=dry-run forces dry-run in production.
 */

const MAX_BODY_BYTES = 20_000;
const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;
const recentSubmissions = new Map<string, number>();

const schema = createDemoRequestSchema(getDemoSoftwareValues());

function isLiveDelivery(): boolean {
  const override = process.env.DEMO_REQUEST_DELIVERY;
  if (override === 'live') return true;
  if (override === 'dry-run') return false;
  return process.env.VERCEL_ENV === 'production';
}

function isDuplicate(key: string): boolean {
  const now = Date.now();
  for (const [k, at] of recentSubmissions) {
    if (now - at > DUPLICATE_WINDOW_MS) recentSubmissions.delete(k);
  }
  if (recentSubmissions.has(key)) return true;
  recentSubmissions.set(key, now);
  return false;
}

function composeMessage(lead: DemoRequest): string {
  const utm = Object.entries(lead.utm)
    .filter(([, v]) => v)
    .map(([k, v]) => `utm_${k}=${v}`)
    .join(', ');
  return [
    lead.requirements,
    '',
    '---',
    `Software: ${lead.software}`,
    `Preferred demo date: ${lead.demoDate || 'Not specified'}`,
    `Preferred contact method: ${lead.contactMethod}`,
    `Source page: ${lead.sourcePage || 'Unknown'}`,
    `Originating product: ${lead.product || 'None'}`,
    `UTM: ${utm || 'None'}`,
    `Referrer: ${lead.referrer || 'None'}`,
  ].join('\n');
}

async function deliverLive(lead: DemoRequest) {
  const { getSupabaseServer } = await import('@/lib/supabase-server');
  const supabase = getSupabaseServer();
  const { error } = await supabase.from('contact_inquiries').insert({
    full_name: lead.fullName,
    company: lead.businessName,
    email: lead.email,
    phone: lead.phone,
    subject: `Software Demo Request: ${lead.software}`,
    message: composeMessage(lead),
    status: 'New',
    source: 'software_demo_request',
    services: [lead.software],
    industry: DEMO_INDUSTRY_LABELS_EN[lead.industry],
    timeline: lead.demoDate || null,
    country: countryNameEn(lead.country),
    preferred_contact_method: lead.contactMethod,
    project_type: lead.sourcePage || null,
    required_technologies: [],
  });
  if (error) throw new Error(`insert failed: ${error.code ?? 'unknown'}`);

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;
  const resend = new Resend(apiKey);
  const rows: [string, string][] = [
    ['Name', lead.fullName],
    ['Business', lead.businessName],
    ['Email', lead.email],
    ['Phone', lead.phone],
    ['Country', countryNameEn(lead.country)],
    ['Industry', DEMO_INDUSTRY_LABELS_EN[lead.industry]],
    ['Software', lead.software],
    ['Preferred contact', lead.contactMethod],
    ['Preferred demo date', lead.demoDate || 'Not specified'],
    ['Source page', lead.sourcePage || 'Unknown'],
  ];
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#0f172a">
    <h2 style="margin:0 0 12px">New software demo request</h2>
    <table cellpadding="6" style="border-collapse:collapse">${rows
      .map(([k, v]) => `<tr><td style="color:#64748b">${escapeHtml(k)}</td><td><strong>${escapeHtml(v)}</strong></td></tr>`)
      .join('')}</table>
    <p style="white-space:pre-wrap;margin-top:16px">${escapeHtml(lead.requirements)}</p>
  </div>`;
  // The lead is already stored: a failed notification must not fail the request (a retry would duplicate the lead).
  try {
    const { error: emailError } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'HyperCode <HR@hypercodeit.com>',
      to: process.env.HYPERCODE_CONTACT_EMAIL || 'hr@hypercodeit.com',
      replyTo: lead.email,
      subject: `Software demo request: ${lead.software} — ${lead.businessName}`,
      html,
    });
    if (emailError) console.error('[Demo Request API] Notification email failed', { name: emailError.name });
  } catch (error) {
    console.error('[Demo Request API] Notification email failed', { message: (error as Error).message });
  }
}

export async function POST(req: Request) {
  const contentLength = Number(req.headers.get('content-length') ?? 0);
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json({ success: false, code: 'PAYLOAD_TOO_LARGE' }, { status: 413 });
  }

  const ip = getClientIp(req);
  if (isRateLimited(`demo:${ip}`, 5, 60_000).limited) {
    return NextResponse.json({ success: false, code: 'RATE_LIMITED' }, { status: 429 });
  }

  let body: unknown;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY_BYTES) {
      return NextResponse.json({ success: false, code: 'PAYLOAD_TOO_LARGE' }, { status: 413 });
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ success: false, code: 'INVALID_JSON' }, { status: 400 });
  }

  const parsed = schema.safeParse(sanitizePayload(body));
  if (!parsed.success) {
    const fields = Array.from(new Set(parsed.error.issues.map((i) => String(i.path[0] ?? 'unknown'))));
    return NextResponse.json({ success: false, code: 'VALIDATION_FAILED', fields }, { status: 400 });
  }
  const lead = parsed.data;

  // Spam protection: honeypot and minimum fill time. Respond as if accepted so bots learn nothing.
  const tooFast = typeof lead.startedAt === 'number' && Date.now() - lead.startedAt < DEMO_MIN_FILL_MS;
  if (lead.company_website || tooFast) {
    console.warn('[Demo Request API] Submission filtered', { reason: lead.company_website ? 'honeypot' : 'too-fast' });
    return NextResponse.json({ success: true });
  }

  // Duplicate protection (same email + software within 10 minutes).
  const duplicateKey = `${lead.email.toLowerCase()}|${lead.software}`;
  if (isDuplicate(duplicateKey)) {
    return NextResponse.json({ success: true, duplicate: true, mode: isLiveDelivery() ? 'live' : 'dry-run' });
  }

  if (!isLiveDelivery()) {
    // Redacted: no name, email, phone or free text is logged.
    console.info('[Demo Request API] DRY-RUN — validated, not stored, not emailed', {
      software: lead.software,
      industry: lead.industry,
      country: lead.country,
      contactMethod: lead.contactMethod,
      hasDemoDate: Boolean(lead.demoDate),
      sourcePage: lead.sourcePage,
      utmSource: lead.utm.source || undefined,
      utmCampaign: lead.utm.campaign || undefined,
    });
    return NextResponse.json({ success: true, mode: 'dry-run' });
  }

  try {
    await deliverLive(lead);
    return NextResponse.json({ success: true, mode: 'live' });
  } catch (error) {
    recentSubmissions.delete(duplicateKey); // allow a retry after a failed delivery
    console.error('[Demo Request API] Live delivery failed', { message: (error as Error).message });
    return NextResponse.json({ success: false, code: 'DELIVERY_FAILED' }, { status: 503 });
  }
}
