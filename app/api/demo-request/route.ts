import { NextResponse } from 'next/server';
import { getClientIp, isRateLimited } from '@/lib/security';
import { sanitizePayload } from '@/lib/validation';
import { getDemoSoftwareValues } from '@/lib/software/catalog';
import {
  createDemoRequestSchema,
  countryNameEn,
  DEMO_INDUSTRY_LABELS_EN,
  DEMO_MIN_FILL_MS,
  type DemoRequest,
} from '@/lib/software/demo-request';
import { enquiryReference, findRecentEnquiry, publicDeliveryFields, sendEnquiryEmails, type EnquiryDelivery } from '@/lib/email/enquiry';

/**
 * Software demo requests.
 *
 * Delivery: live (Supabase `contact_inquiries`, then the team notification and the customer
 * thank-you through lib/email, the same backend as /api/contact) on the Vercel production deployment, or wherever
 * DEMO_REQUEST_DELIVERY=live is set. Everywhere else (local development, Vercel
 * preview deployments) requests are only validated and a redacted summary is
 * logged ("dry-run"). DEMO_REQUEST_DELIVERY=dry-run forces dry-run in production.
 */

const MAX_BODY_BYTES = 20_000;
const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;
const recentSubmissions = new Map<string, { at: number; reference?: string }>();

const schema = createDemoRequestSchema(getDemoSoftwareValues());

function isLiveDelivery(): boolean {
  const override = process.env.DEMO_REQUEST_DELIVERY;
  if (override === 'live') return true;
  if (override === 'dry-run') return false;
  return process.env.VERCEL_ENV === 'production';
}

/** The earlier submission with the same key in the window, if any; otherwise records this one. */
function findDuplicate(key: string): { at: number; reference?: string } | null {
  const now = Date.now();
  for (const [k, entry] of recentSubmissions) {
    if (now - entry.at > DUPLICATE_WINDOW_MS) recentSubmissions.delete(k);
  }
  const existing = recentSubmissions.get(key);
  if (existing) return existing;
  recentSubmissions.set(key, { at: now });
  return null;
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

async function deliverLive(lead: DemoRequest): Promise<{ reference: string; delivery: EnquiryDelivery }> {
  const { getSupabaseServer } = await import('@/lib/supabase-server');
  const supabase = getSupabaseServer();
  const { data: saved, error } = await supabase
    .from('contact_inquiries')
    .insert({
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
    })
    .select('id, created_at')
    .single();
  if (error || !saved) throw new Error(`insert failed: ${error?.code ?? 'no row returned'}`);

  // The lead is saved: from here a failed email never fails the request (a retry would duplicate the lead).
  const reference = enquiryReference('DEMO', saved);
  const campaign = Object.entries(lead.utm)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}=${v}`)
    .join(', ');
  const delivery = await sendEnquiryEmails({
    reference,
    kind: 'demo',
    channel: 'Software demo request form',
    locale: lead.locale === 'es' ? 'es' : 'en',
    name: lead.fullName,
    company: lead.businessName,
    email: lead.email,
    phone: lead.phone,
    whatsapp: lead.contactMethod === 'whatsapp' ? lead.phone : undefined,
    country: countryNameEn(lead.country),
    enquiryType: 'Software demo request',
    service: lead.software,
    industry: DEMO_INDUSTRY_LABELS_EN[lead.industry],
    requirements: lead.requirements,
    preferredDate: lead.demoDate,
    leadStatus: 'New',
    details: [
      ['Preferred contact method', lead.contactMethod],
      ['Originating product page', lead.product],
      ['Referrer', lead.referrer],
    ],
    sourcePage: lead.sourcePage,
    campaign,
    submittedAt: new Date(saved.created_at),
  });
  return { reference, delivery };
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

  const duplicateKey = `${lead.email.toLowerCase()}|${lead.software}|${lead.requirements}`;
  if (!isLiveDelivery()) {
    const duplicate = findDuplicate(duplicateKey);
    if (duplicate) {
      return NextResponse.json({
        success: true, duplicate: true, mode: 'dry-run',
        reference: duplicate.reference ?? null, ...publicDeliveryFields(null),
      });
    }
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

  // Duplicate protection backed by Supabase contact_inquiries (with in-memory fallback if lookup errors).
  try {
    const { getSupabaseServer } = await import('@/lib/supabase-server');
    const supabase = getSupabaseServer();
    const existing = await findRecentEnquiry(
      supabase,
      'contact_inquiries',
      { email: lead.email, source: 'software_demo_request', subject: `Software Demo Request: ${lead.software}` },
      DUPLICATE_WINDOW_MS
    );
    if (existing) {
      return NextResponse.json({
        success: true,
        duplicate: true,
        mode: 'live',
        reference: enquiryReference('DEMO', existing),
        ...publicDeliveryFields(null),
      });
    }
  } catch (dupErr) {
    console.error('[Demo Request API] Duplicate lookup failed (continuing):', (dupErr as { code?: string })?.code ?? 'unknown');
    const duplicate = findDuplicate(duplicateKey);
    if (duplicate) {
      return NextResponse.json({
        success: true, duplicate: true, mode: 'live',
        reference: duplicate.reference ?? null, ...publicDeliveryFields(null),
      });
    }
  }

  try {
    const { reference, delivery } = await deliverLive(lead);
    const entry = recentSubmissions.get(duplicateKey);
    if (entry) entry.reference = reference;
    return NextResponse.json({ success: true, mode: 'live', reference, ...publicDeliveryFields(delivery) });
  } catch (error) {
    recentSubmissions.delete(duplicateKey); // allow a retry after a failed delivery
    console.error('[Demo Request API] Live delivery failed', { message: (error as Error).message });
    return NextResponse.json({ success: false, code: 'DELIVERY_FAILED' }, { status: 503 });
  }
}
