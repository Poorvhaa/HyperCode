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

/** A double submit or retry with the same email, source and message within this window returns the first reference. */
const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;

const contactSchema = z.object({
  name: z.string().trim().min(2).max(80).regex(NAME_REGEX),
  email: z.string().trim().max(254).regex(EMAIL_REGEX),
  company: z.string().trim().min(2).regex(COMPANY_REGEX),
  phone: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform(val => val || '')
    .refine(
      val => !val || (PHONE_REGEX.test(val) && getPhoneDigitCount(val) >= 7 && getPhoneDigitCount(val) <= 15),
      { message: 'Phone number must have between 7 and 15 digits' }
    ),
  website_url: z.string().optional().default(''),
  honeypot: z.string().optional().default(''),
  message: z.string().trim().min(20).max(2000),
  source: z.string().optional().default('website'),
  locale: z.string().optional().default('en'),
  services: z.array(z.string()).optional().default([]),
  industry: z.string().optional().default(''),
  timeline: z.string().optional().default(''),
  country: z.string().optional().default(''),
  preferredContactMethod: z.string().optional().default(''),
  projectType: z.string().optional().default(''),
  service_route: z.string().optional().default(''),
  page_url: z.string().optional().default(''),
  submission_time: z.string().optional().default(''),
  requiredTechnologies: z.array(z.string()).optional().default([]),
});

type ContactInput = z.infer<typeof contactSchema>;

function toEmailData(v: ContactInput, reference: string, submittedAt: Date): EnquiryEmailData {
  const isService = v.source === 'service_page_inquiry';
  const isHomepage = v.source === 'homepage_lead_generation';
  const isPartnership =
    /partnership|asociaci/i.test(v.projectType) ||
    v.services.some((s) => /partnership|asociaci/i.test(s));
  const wantsWhatsApp = v.preferredContactMethod.toLowerCase() === 'whatsapp';
  return {
    reference,
    kind: isPartnership ? 'partnership' : isHomepage ? 'consultation' : 'contact',
    channel: isService ? 'Service page enquiry form' : isHomepage ? 'Homepage consultation form' : 'Contact Us form',
    locale: v.locale === 'es' ? 'es' : 'en',
    name: v.name,
    company: v.company,
    email: v.email,
    phone: v.phone,
    whatsapp: wantsWhatsApp ? v.phone : undefined,
    country: v.country,
    enquiryType: isPartnership ? 'Partnership inquiry' : isService ? 'Service enquiry' : isHomepage ? 'Consultation request' : 'Website enquiry',
    service: v.services.filter(Boolean).join(', '),
    industry: v.industry,
    message: v.message,
    details: [
      ['Timeline', v.timeline],
      ['Project type', v.projectType],
      ['Required technologies', v.requiredTechnologies.join(', ')],
      ['Preferred contact method', v.preferredContactMethod],
    ],
    leadStatus: 'New',
    sourcePage: v.page_url || v.service_route,
    submittedAt,
  };
}

export async function POST(req: Request) {
  try {
    // 1. Payload size limit (max 50KB)
    const contentLength = req.headers.get('content-length');
    if (contentLength && parseInt(contentLength, 10) > 50000) {
      return NextResponse.json(
        { success: false, error: 'Payload too large.', code: 'PAYLOAD_TOO_LARGE' },
        { status: 413 }
      );
    }

    const body = await req.json();

    // 2. Honeypot check: bots get a normal-looking reply and nothing is stored or emailed.
    if (body.website_url || body.honeypot) {
      console.warn('[Contact API] Bot submission blocked by honeypot');
      return NextResponse.json({ success: true, saved: true, message: 'Submission received' });
    }

    // 3. Rate limiting (10 requests per minute per IP)
    const ip = getClientIp(req);
    const rateCheck = isRateLimited(ip, 10, 60000);
    if (rateCheck.limited) {
      console.warn('[Contact API] Rate limit exceeded');
      return NextResponse.json(
        { success: false, error: 'Too many requests. Please try again later.', code: 'RATE_LIMITED' },
        { status: 429 }
      );
    }
    const sanitizedBody = sanitizePayload(body);
    const validated = contactSchema.parse(sanitizedBody);

    // getSupabaseServer throws when the server configuration is missing; that is answered below as a 500.
    const supabase = getSupabaseServer();

    // 4. Duplicate submission: return the reference of the enquiry that was already saved, without new emails.
    try {
      const existing = await findRecentEnquiry(
        supabase,
        'contact_inquiries',
        { email: validated.email, source: validated.source, message: validated.message },
        DUPLICATE_WINDOW_MS
      );
      if (existing) {
        return NextResponse.json({
          success: true,
          saved: true,
          duplicate: true,
          reference: enquiryReference('WEB', existing),
          ...publicDeliveryFields(null),
        });
      }
    } catch (dupErr) {
      console.error('[Contact API] Duplicate check failed (continuing):', (dupErr as { code?: string })?.code ?? 'unknown');
    }

    // 5. Save the enquiry before anything is acknowledged or emailed.
    const { data: savedData, error: saveError } = await supabase
      .from('contact_inquiries')
      .insert({
        full_name: validated.name,
        company: validated.company || null,
        email: validated.email,
        phone: validated.phone || null,
        subject: validated.source === 'service_page_inquiry'
          ? `Service Inquiry: ${validated.services.join(', ') || 'General'}`
          : (validated.services.join(', ') || 'Website Inquiry'),
        message: validated.message,
        status: 'New',
        source: validated.source,
        services: validated.services,
        industry: validated.industry || null,
        timeline: validated.timeline || null,
        country: validated.country || null,
        preferred_contact_method: validated.preferredContactMethod || null,
        project_type: validated.service_route || validated.page_url || validated.projectType || null,
        required_technologies: validated.requiredTechnologies
      })
      .select('id, created_at')
      .single();

    if (saveError || !savedData) {
      console.error('[Contact API] Contact inquiry insert failed:', {
        code: saveError?.code,
        message: saveError?.message,
        hint: saveError?.hint
      });
      return NextResponse.json(
        { success: false, error: 'Unable to save your contact inquiry.', code: 'CONTACT_INSERT_FAILED' },
        { status: 500 }
      );
    }

    // 6. Internal notification + customer thank-you, tracked separately.
    const reference = enquiryReference('WEB', savedData);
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

    console.error('[Contact API] Request failed:', err instanceof Error ? err.message : 'unknown error');
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
