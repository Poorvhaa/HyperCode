import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseServer } from '@/lib/supabase-server';
import { getClientIp, isRateLimited } from '@/lib/security';
import { EMAIL_SENDER_NAME, getEmailConfig } from '@/lib/email/config';
import { sendEmail } from '@/lib/email/send';
import { brandEmailLayout, officialFooterHtml, officialFooterText } from '@/lib/email/templates';
import { maskContact } from '@/lib/chat/safety';
import { EMAIL_REGEX, sanitizePayload } from '@/lib/validation';

// Startup validation for Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey) {
  console.error('[Newsletter API] CRITICAL CONFIGURATION ERROR: Missing Supabase environment variables.', {
    NEXT_PUBLIC_SUPABASE_URL: supabaseUrl ? 'Configured' : 'MISSING',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: supabaseAnonKey ? 'Configured' : 'MISSING',
    SUPABASE_SERVICE_ROLE_KEY: supabaseServiceKey ? 'Configured' : 'MISSING'
  });
}

const emailSchema = z.object({
  email: z.string().trim().regex(EMAIL_REGEX),
  language: z.enum(['en', 'es']).optional().default('en'),
  sourcePage: z.string().optional(),
  honeypot: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    if (isRateLimited(`newsletter:${getClientIp(req)}`, 5, 60000).limited) {
      console.warn('[Newsletter API] Rate limit exceeded');
      return NextResponse.json(
        { success: false, error: 'Too many requests. Please try again later.', code: 'RATE_LIMITED' },
        { status: 429 }
      );
    }

    const body = await req.json();
    const sanitizedBody = sanitizePayload(body);
    const validated = emailSchema.parse(sanitizedBody);

    // Honeypot spam check
    if (validated.honeypot && validated.honeypot.trim() !== '') {
      console.log(`[Newsletter API] Spam bot detected (honeypot filled: "${validated.honeypot}") for email: ${validated.email}. Faking success.`);
      return NextResponse.json({ success: true });
    }

    const supabaseServer = getSupabaseServer();

    if (!supabaseServer) {
      console.error('[Newsletter API] Supabase server configuration is missing.');
      return NextResponse.json(
        {
          success: false,
          error: 'The newsletter service is temporarily unavailable.',
          code: 'SUPABASE_CONFIGURATION_MISSING'
        },
        { status: 503 }
      );
    }

    // 1. Save to Supabase
    const { error: saveError } = await supabaseServer
      .from('newsletter_subscribers')
      .insert([{
        email: validated.email,
        status: 'subscribed',
        language: validated.language,
        source_page: validated.sourcePage || null
      }]);

    if (saveError) {
      if (saveError.code === '23505') {
        return NextResponse.json(
          { success: false, error: 'You are already subscribed', code: 'DUPLICATE_SUBSCRIBER' },
          { status: 400 }
        );
      }
      console.error('Supabase newsletter insert error:', saveError);
      return NextResponse.json(
        { success: false, error: 'Unable to save your newsletter subscription.', code: 'NEWSLETTER_INSERT_FAILED' },
        { status: 500 }
      );
    }

    // 2. Send confirmation email via centralized lib/email transport
    const emailConfig = getEmailConfig();
    if (emailConfig.transport === 'none') {
      console.error('[Newsletter API] Email provider is not configured.');
      await supabaseServer
        .from('newsletter_subscribers')
        .delete()
        .eq('email', validated.email);
      return NextResponse.json(
        {
          success: false,
          error: 'The newsletter service is temporarily unavailable.',
          code: 'EMAIL_SERVICE_UNAVAILABLE',
        },
        { status: 503 }
      );
    }

    const isSpanish = validated.language === 'es';
    const nlLocale: 'en' | 'es' = isSpanish ? 'es' : 'en';
    const subject = isSpanish ? 'Bienvenido a HyperCode IT Insights' : 'Welcome to HyperCode IT Insights';

    const bodyHtml = isSpanish
      ? `<tr><td class="hc-pad" style="padding:28px 32px 12px 32px;font-size:15px;line-height:1.65;color:#1E293B;">
          <p style="margin:0 0 14px 0;font-weight:700;color:#0A1F6B;">Gracias por suscribirse a HyperCode IT Insights.</p>
          <p style="margin:0 0 14px 0;">Recibirá información sobre tecnología, actualizaciones de IA, estrategias de transformación digital y novedades de HyperCode IT.</p>
          <p style="margin:0 0 6px 0;">Atentamente,<br><strong style="color:#0A1F6B;">Equipo de HyperCode IT</strong></p>
        </td></tr>
        ${officialFooterHtml(emailConfig.contactEmail, 'es')}`
      : `<tr><td class="hc-pad" style="padding:28px 32px 12px 32px;font-size:15px;line-height:1.65;color:#1E293B;">
          <p style="margin:0 0 14px 0;font-weight:700;color:#0A1F6B;">Thank you for subscribing to HyperCode IT Insights.</p>
          <p style="margin:0 0 14px 0;">You will receive technology insights, AI updates, digital transformation strategies, and company news from HyperCode IT.</p>
          <p style="margin:0 0 6px 0;">Best Regards,<br><strong style="color:#0A1F6B;">HyperCode IT Team</strong></p>
        </td></tr>
        ${officialFooterHtml(emailConfig.contactEmail, 'en')}`;

    const confirmEmailHtml = brandEmailLayout({ preheader: subject, body: bodyHtml, lang: nlLocale });
    const confirmEmailText = [
      isSpanish ? 'Gracias por suscribirse a HyperCode IT Insights.' : 'Thank you for subscribing to HyperCode IT Insights.',
      '',
      ...officialFooterText(emailConfig.contactEmail, nlLocale),
    ].join('\n');

    const delivery = await sendEmail({
      kind: 'customer',
      fromName: EMAIL_SENDER_NAME,
      to: validated.email,
      replyTo: emailConfig.replyTo,
      subject,
      html: confirmEmailHtml,
      text: confirmEmailText,
      idempotencyKey: `HC-NL-${createHash('sha256').update(validated.email.toLowerCase()).digest('hex').slice(0, 32)}`,
    });

    if (delivery.status !== 'accepted') {
      console.error('[Newsletter API] Confirmation email not accepted:', { status: delivery.status, reason: delivery.reason });
      await supabaseServer
        .from('newsletter_subscribers')
        .delete()
        .eq('email', validated.email);
      return NextResponse.json(
        {
          success: false,
          error: 'Unable to send your confirmation email. Please try again later.',
          code: 'EMAIL_SEND_FAILED',
        },
        { status: 500 }
      );
    }

    console.info('[Newsletter API] User confirmation email accepted:', {
      recipient: maskContact(validated.email),
      transport: delivery.transport,
    });

    return NextResponse.json({
      success: true,
      saved: true,
      userEmailSent: true,
    });
  } catch (err) {
    console.error('Newsletter route error:', err);
    if (err instanceof z.ZodError) {
      const fieldErrors: Record<string, string> = {};
      err.issues.forEach((e: any) => {
        const path = e.path.join('.');
        if (path) {
          fieldErrors[path] = e.message;
        }
      });
      return NextResponse.json(
        {
          success: false,
          code: 'VALIDATION_ERROR',
          fieldErrors,
        },
        { status: 400 }
      );
    }
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
