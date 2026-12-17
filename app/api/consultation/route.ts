import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseServer } from '@/lib/supabase-server';
import { getClientIp, isRateLimited } from '@/lib/security';
import {
  NAME_REGEX,
  EMAIL_REGEX,
  PHONE_REGEX,
  COMPANY_REGEX,
  getPhoneDigitCount,
  sanitizePayload
} from '@/lib/validation';
import {
  enquiryReference,
  findRecentEnquiry,
  publicDeliveryFields,
  sendEnquiryEmails,
  type EnquiryEmailData,
} from '@/lib/email/enquiry';

/** A double submit or retry with the same email, service and description within this window returns the first reference. */
const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;

const consultationSchema = z.object({
  name: z.string().trim().min(2).max(80).regex(NAME_REGEX),
  email: z.string().trim().max(254).regex(EMAIL_REGEX),
  company: z.string().trim().min(2).regex(COMPANY_REGEX),
  phone: z.string().trim().regex(PHONE_REGEX).refine(val => {
    const digits = getPhoneDigitCount(val);
    return digits >= 7 && digits <= 15;
  }),
  service: z.string().trim().min(1),
  timeline: z.string().trim().min(1),
  message: z.string().trim().min(20).max(2000),
  locale: z.string().optional().default('en'),
  preferredServices: z.array(z.string()).optional().default([]),
  industry: z.string().optional().default(''),
  preferredMeetingType: z.string().optional().default(''),
  preferredDate: z.string().optional().default(''),
  budget: z.string().optional().default(''),
  website_url: z.string().optional().default(''),
});

type ConsultationInput = z.infer<typeof consultationSchema>;

function toEmailData(v: ConsultationInput, reference: string, submittedAt: Date): EnquiryEmailData {
  const others = v.preferredServices.filter((s) => s && s !== v.service);
  return {
    reference,
    kind: 'consultation',
    channel: 'Free Consultation form',
    locale: v.locale === 'es' ? 'es' : 'en',
    name: v.name,
    company: v.company,
    email: v.email,
    phone: v.phone,
    enquiryType: 'Consultation request',
    service: v.service,
    industry: v.industry,
    requirements: v.message,
    preferredDate: v.preferredDate || undefined,
    budget: v.budget || undefined,
    leadStatus: 'New',
    details: [
      ['Other services of interest', others.join(', ')],
      ['Timeline', v.timeline],
      ['Preferred meeting type', v.preferredMeetingType],
    ],
    submittedAt,
  };
}

const failure = (status: number, code: string) =>
  NextResponse.json({ success: false, saved: false, code }, { status });

export async function POST(req: Request) {
  try {
    const contentLength = req.headers.get('content-length');
    if (contentLength && parseInt(contentLength, 10) > 50000) return failure(413, 'PAYLOAD_TOO_LARGE');

    if (isRateLimited(`consultation:${getClientIp(req)}`, 5, 60000).limited) {
      console.warn('[Consultation API] Rate limit exceeded');
      return failure(429, 'RATE_LIMITED');
    }

    const body = await req.json();

    // Honeypot: bots get a normal-looking reply and nothing is stored or emailed.
    if (body?.website_url) {
      console.warn('[Consultation API] Bot submission blocked by honeypot');
      return NextResponse.json({ success: true, saved: true });
    }

    const sanitizedBody = sanitizePayload(body);
    const validated = consultationSchema.parse(sanitizedBody);

    // getSupabaseServer throws when the server configuration is missing; that is answered below as a 500.
    const supabase = getSupabaseServer();

    try {
      const existing = await findRecentEnquiry(
        supabase,
        'consultation_requests',
        { email: validated.email, service_interest: validated.service, project_description: validated.message },
        DUPLICATE_WINDOW_MS
      );
      if (existing) {
        return NextResponse.json({
          success: true,
          saved: true,
          duplicate: true,
          reference: enquiryReference('CONS', existing),
          ...publicDeliveryFields(null),
        });
      }
    } catch (dupErr) {
      console.error('[Consultation API] Duplicate check failed (continuing):', (dupErr as { code?: string })?.code ?? 'unknown');
    }

    // Save the request before anything is acknowledged or emailed.
    const { data: savedData, error: saveError } = await supabase
      .from('consultation_requests')
      .insert({
        full_name: validated.name,
        company: validated.company,
        email: validated.email,
        phone: validated.phone,
        service_interest: validated.service,
        timeline: validated.timeline,
        status: 'New',
        project_description: validated.message,
      })
      .select('id, created_at')
      .single();

    if (saveError || !savedData) {
      // Details stay in the server log; the browser only gets a code.
      console.error('[Consultation API] Consultation insert failed:', {
        code: saveError?.code || 'NO_CODE',
        message: saveError?.message || 'No data returned',
        hint: saveError?.hint || null
      });
      return failure(500, 'CONSULTATION_INSERT_FAILED');
    }

    const reference = enquiryReference('CONS', savedData);
    const delivery = await sendEnquiryEmails(toEmailData(validated, reference, new Date(savedData.created_at)));

    return NextResponse.json({
      success: true,
      saved: true,
      reference,
      ...publicDeliveryFields(delivery),
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      const fieldErrors: Record<string, string> = {};
      err.issues.forEach((e) => {
        const path = e.path.join('.');
        if (path) {
          fieldErrors[path] = e.message;
        }
      });
      return NextResponse.json(
        { success: false, code: 'VALIDATION_ERROR', fieldErrors },
        { status: 400 }
      );
    }

    console.error('[Consultation API] Request failed:', err instanceof Error ? err.message : 'unknown error');
    return failure(500, 'INTERNAL_ERROR');
  }
}
