import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseServer } from '@/lib/supabase-server';
import { getClientIp, isRateLimited } from '@/lib/security';
import { EMAIL_SENDER_NAME, getEmailConfig } from '@/lib/email/config';
import { sendEmail } from '@/lib/email/send';
import { brandEmailLayout, esc, officialFooterHtml, officialFooterText } from '@/lib/email/templates';
import { maskContact } from '@/lib/chat/safety';
import {
  NAME_REGEX,
  EMAIL_REGEX,
  PHONE_REGEX,
  getPhoneDigitCount,
  sanitizePayload
} from '@/lib/validation';

const careersSchema = z.object({
  name: z.string().trim().min(2).max(80).regex(NAME_REGEX),
  email: z.string().trim().regex(EMAIL_REGEX),
  phone: z.string().trim().optional().or(z.string().length(0)).refine(val => {
    if (!val) return true;
    if (!PHONE_REGEX.test(val)) return false;
    const digits = getPhoneDigitCount(val);
    return digits >= 7 && digits <= 15;
  }),
  linkedin: z.string().trim().url().optional().or(z.string().length(0)),
  position: z.string().trim().min(1),
  yearsExperience: z.number().min(0).max(50),
  skills: z.string().trim().min(2),
  message: z.string().trim().min(20).max(2000),
  locale: z.string().optional().default('en'),
});

export async function POST(req: Request) {
  console.log('\n========================================');
  console.log('[Careers API] Incoming career application submission.');
  console.log('========================================');

  try {
    if (isRateLimited(`careers:${getClientIp(req)}`, 5, 60000).limited) {
      console.warn('[Careers API] Rate limit exceeded');
      return NextResponse.json(
        { success: false, error: 'Too many requests. Please try again later.', code: 'RATE_LIMITED' },
        { status: 429 }
      );
    }

    // 1. Check Supabase client initialization
    const supabaseServer = getSupabaseServer();
    if (!supabaseServer) {
      console.error('[Careers API] ERROR: Supabase server client could not be initialized.');
      return NextResponse.json({ error: 'Supabase client initialization failed' }, { status: 500 });
    }
    console.log('[Careers API] Supabase server client initialized successfully.');

    // 4. Parse Form Data
    console.log('[Careers API] Parsing request form data...');
    const formData = await req.formData();

    const resumeFile = formData.get('resume') as File | null;
    if (!resumeFile) {
      console.error('[Careers API] ERROR: Missing resume file.');
      return NextResponse.json({ error: 'Missing required field: resume is required.' }, { status: 400 });
    }

    const rawPayload = {
      name: (formData.get('name') as string) || '',
      email: (formData.get('email') as string) || '',
      phone: (formData.get('phone') as string) || '',
      linkedin: (formData.get('linkedin') as string) || '',
      position: (formData.get('position') as string) || '',
      yearsExperience: parseInt((formData.get('yearsExperience') as string) || '0', 10),
      skills: (formData.get('skills') as string) || '',
      message: (formData.get('message') as string) || '',
      locale: (formData.get('locale') as string) || 'en',
    };

    // Sanitize payload recursively on server side
    const sanitizedPayload = sanitizePayload(rawPayload);

    // Validate payload with Zod schema
    const validated = careersSchema.parse(sanitizedPayload);

    const { name, email, phone, linkedin, position, yearsExperience, skills, message, locale } = validated;

    console.log(`[Careers API] Form fields parsed and validated: name="${name}", email="${email}", position="${position}", yearsExperience="${yearsExperience}"`);

    // Validate file type & size (max 5MB)
    console.log(`[Careers API] Validating resume file: name="${resumeFile.name}", type="${resumeFile.type}", size=${resumeFile.size} bytes`);
    const allowedMimeTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // docx
      'application/msword', // doc
    ];

    if (!allowedMimeTypes.includes(resumeFile.type)) {
      console.error(`[Careers API] ERROR: Invalid file type "${resumeFile.type}"`);
      return NextResponse.json({ error: 'Invalid file format. Only PDF and Word (.doc/.docx) files are accepted.' }, { status: 400 });
    }

    if (resumeFile.size > 5 * 1024 * 1024) {
      console.error(`[Careers API] ERROR: File size ${resumeFile.size} bytes exceeds the 5MB limit.`);
      return NextResponse.json({ error: 'File too large. Maximum resume size is 5MB.' }, { status: 400 });
    }

    // 5. Upload File to Storage
    const fileExt = resumeFile.name.split('.').pop() || 'pdf';
    const cleanName = name.toLowerCase().replace(/[^a-z0-9]/g, '_');
    const fileName = `${Date.now()}-${cleanName}-resume.${fileExt}`;

    console.log(`[Careers API] Extracting file arrayBuffer for upload...`);
    const arrayBuffer = await resumeFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    console.log(`[Careers API] Uploading resume file to bucket "resumes" as "${fileName}"...`);
    const { data: uploadData, error: uploadError } = await supabaseServer.storage
      .from('resumes')
      .upload(fileName, buffer, {
        contentType: resumeFile.type,
        upsert: true,
      });

    if (uploadError) {
      console.error('[Careers API] ERROR: Supabase storage upload failed:', uploadError);
      return NextResponse.json({ error: 'Unable to upload your resume. Please try again.' }, { status: 500 });
    }
    console.log('[Careers API] SUCCESS: File uploaded successfully. Data:', uploadData);

    // Get public URL
    console.log('[Careers API] Fetching public URL for the uploaded file...');
    const { data: urlData } = supabaseServer.storage.from('resumes').getPublicUrl(fileName);
    const resumeUrl = urlData?.publicUrl || '';
    console.log('[Careers API] Resume public URL:', resumeUrl);

    // 6. Save Application & Candidate Profile to DB
    console.log('[Careers API] Saving job application to "job_applications" table...');
    const { data: appData, error: appError } = await supabaseServer
      .from('job_applications')
      .insert([{
        name,
        email,
        phone,
        linkedin,
        resume_url: resumeUrl,
        position,
        years_experience: yearsExperience,
        skills,
        message,
        status: 'New'
      }])
      .select()
      .single();

    if (appError) {
      console.error('[Careers API] ERROR: Database save failed for job_applications:', appError);
      return NextResponse.json(
        {
          success: false,
          error: 'Unable to save your job application.',
          code: 'CAREERS_INSERT_FAILED'
        },
        { status: 500 }
      );
    }
    console.log('[Careers API] SUCCESS: Application saved successfully. ID:', appData.id);

    console.log('[Careers API] Saving candidate profile to "candidates" table...');
    const { data: candData, error: candError } = await supabaseServer
      .from('candidates')
      .insert([{
        name,
        email,
        phone,
        linkedin,
        resume_url: resumeUrl,
        skills,
        experience: `${yearsExperience} years`,
        availability: 'Available',
        location: 'Remote / US',
        status: 'Available'
      }])
      .select()
      .single();

    if (candError) {
      console.error('[Careers API] WARNING: Candidates talent pool insert failed:', candError);
      // We do not fail the request if the candidate pool insertion fails, as the core application has succeeded.
    } else {
      console.log('[Careers API] SUCCESS: Candidate pool profile created. ID:', candData.id);
    }

    // 7. Trigger Email Notifications via centralized lib/email transport
    let adminEmailSent = false;
    let userEmailSent = false;
    const emailConfig = getEmailConfig();
    const isSpanish = locale === 'es';
    const careerLocale: 'en' | 'es' = isSpanish ? 'es' : 'en';
    const safeResumeUrl = /^https?:\/\//i.test(resumeUrl) ? resumeUrl : '#';
    const safeLinkedin = linkedin && /^https?:\/\//i.test(linkedin) ? linkedin : '';

    if (emailConfig.transport !== 'none') {
      const adminBody = `
<tr><td class="hc-pad" style="padding:26px 32px 12px 32px;">
  <div style="font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#2F7A0A;">CAREERS APPLICATION</div>
  <h1 style="margin:6px 0 8px 0;font-size:22px;color:#0A1F6B;">New Candidate Application</h1>
  <p style="margin:0 0 16px 0;font-size:14px;color:#1E293B;">Position: <strong>${esc(position)}</strong></p>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size:14px;color:#1E293B;">
    <tr><td width="38%" style="padding:8px 0;font-weight:700;color:#64748B;border-bottom:1px solid #EEF2F7;">Candidate Name</td><td style="padding:8px 0;font-weight:700;border-bottom:1px solid #EEF2F7;">${esc(name)}</td></tr>
    <tr><td width="38%" style="padding:8px 0;font-weight:700;color:#64748B;border-bottom:1px solid #EEF2F7;">Email</td><td style="padding:8px 0;border-bottom:1px solid #EEF2F7;"><a href="mailto:${esc(email)}">${esc(email)}</a></td></tr>
    <tr><td width="38%" style="padding:8px 0;font-weight:700;color:#64748B;border-bottom:1px solid #EEF2F7;">Phone</td><td style="padding:8px 0;border-bottom:1px solid #EEF2F7;">${esc(phone || 'Not provided')}</td></tr>
    <tr><td width="38%" style="padding:8px 0;font-weight:700;color:#64748B;border-bottom:1px solid #EEF2F7;">LinkedIn</td><td style="padding:8px 0;border-bottom:1px solid #EEF2F7;">${safeLinkedin ? `<a href="${esc(safeLinkedin)}" target="_blank">${esc(safeLinkedin)}</a>` : 'Not provided'}</td></tr>
    <tr><td width="38%" style="padding:8px 0;font-weight:700;color:#64748B;border-bottom:1px solid #EEF2F7;">Experience</td><td style="padding:8px 0;border-bottom:1px solid #EEF2F7;">${yearsExperience} years</td></tr>
    <tr><td width="38%" style="padding:8px 0;font-weight:700;color:#64748B;border-bottom:1px solid #EEF2F7;">Primary Skills</td><td style="padding:8px 0;font-weight:700;color:#145BFF;border-bottom:1px solid #EEF2F7;">${esc(skills || 'Not specified')}</td></tr>
    <tr><td width="38%" style="padding:8px 0;font-weight:700;color:#64748B;border-bottom:1px solid #EEF2F7;">Resume</td><td style="padding:8px 0;border-bottom:1px solid #EEF2F7;"><a href="${esc(safeResumeUrl)}" target="_blank" style="background-color:#145BFF;color:white;padding:5px 12px;text-decoration:none;border-radius:999px;font-size:12px;font-weight:700;">Download Resume</a></td></tr>
  </table>
  <div style="background-color:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:14px;margin-top:14px;font-size:14px;white-space:pre-wrap;color:#1E293B;">
    <strong>Cover Message:</strong><br>${esc(message || 'No cover message submitted.')}
  </div>
</td></tr>
${officialFooterHtml(emailConfig.contactEmail, 'en')}`;

      const adminEmailHtml = brandEmailLayout({ preheader: `New Career Application: ${position}`, body: adminBody, lang: 'en' });
      const adminEmailText = [
        'NEW CANDIDATE APPLICATION',
        `Position: ${position}`,
        `Candidate Name: ${name}`,
        `Email: ${email}`,
        `Phone: ${phone || 'Not provided'}`,
        `Experience: ${yearsExperience} years`,
        `Primary Skills: ${skills || 'Not specified'}`,
        `Resume: ${safeResumeUrl}`,
        `Cover Message: ${message || 'No cover message submitted.'}`,
        '',
        ...officialFooterText(emailConfig.contactEmail, 'en'),
      ].join('\n');

      const userSubject = isSpanish
        ? 'Hemos recibido su solicitud de empleo - HyperCode IT'
        : 'Application Received - HyperCode IT';

      const userBody = isSpanish ? `
<tr><td class="hc-pad" style="padding:26px 32px 12px 32px;font-size:15px;line-height:1.65;color:#1E293B;">
  <p style="margin:0 0 14px 0;font-weight:700;color:#0A1F6B;">Hola ${esc(name)},</p>
  <p style="margin:0 0 14px 0;">Gracias por postularse para la vacante de <strong>"${esc(position)}"</strong> en HyperCode IT.</p>
  <p style="margin:0 0 14px 0;">Confirmamos que hemos recibido sus detalles y su currículum correctamente. Nuestro equipo de adquisición de talento revisará su perfil y experiencia.</p>
  <p style="margin:0 0 14px 0;">Si su perfil coincide con la vacante, un reclutador se pondrá en contacto con usted en un plazo de 3 a 5 días hábiles.</p>
  <div style="margin:16px 0;padding:15px;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;font-size:13px;color:#475569;">
    <strong>Detalles de su postulación:</strong><br>
    &bull; Posición: ${esc(position)}<br>
    &bull; Experiencia: ${yearsExperience} años<br>
    &bull; Currículum: <a href="${esc(safeResumeUrl)}" target="_blank">Ver Archivo Cargado</a>
  </div>
  <p style="margin:0 0 6px 0;">Atentamente,<br><strong style="color:#0A1F6B;">Adquisición de Talento de HyperCode IT</strong></p>
</td></tr>
${officialFooterHtml(emailConfig.contactEmail, 'es')}` : `
<tr><td class="hc-pad" style="padding:26px 32px 12px 32px;font-size:15px;line-height:1.65;color:#1E293B;">
  <p style="margin:0 0 14px 0;font-weight:700;color:#0A1F6B;">Dear ${esc(name)},</p>
  <p style="margin:0 0 14px 0;">Thank you for applying for the <strong>"${esc(position)}"</strong> position at HyperCode IT.</p>
  <p style="margin:0 0 14px 0;">We confirm that we have received your candidate profile and resume. Our technical recruitment team will review your skills and experience against this role.</p>
  <p style="margin:0 0 14px 0;">If your background matches our requirements, a HyperCode IT recruiter will contact you within 3 to 5 business days.</p>
  <div style="margin:16px 0;padding:15px;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;font-size:13px;color:#475569;">
    <strong>Application Highlights:</strong><br>
    &bull; Position: ${esc(position)}<br>
    &bull; Experience: ${yearsExperience} years<br>
    &bull; Resume: <a href="${esc(safeResumeUrl)}" target="_blank">View Uploaded File</a>
  </div>
  <p style="margin:0 0 6px 0;">Best Regards,<br><strong style="color:#0A1F6B;">HyperCode IT Talent Acquisition Team</strong></p>
</td></tr>
${officialFooterHtml(emailConfig.contactEmail, 'en')}`;

      const userEmailHtml = brandEmailLayout({ preheader: userSubject, body: userBody, lang: careerLocale });
      const userEmailText = [
        isSpanish ? `Hola ${name},` : `Dear ${name},`,
        '',
        isSpanish ? `Hemos recibido su solicitud para "${position}" en HyperCode IT.` : `Thank you for applying for "${position}" at HyperCode IT.`,
        `Position: ${position} | Experience: ${yearsExperience} years`,
        '',
        ...officialFooterText(emailConfig.contactEmail, careerLocale),
      ].join('\n');

      const [adminRes, userRes] = await Promise.all([
        sendEmail({
          kind: 'internal',
          fromName: EMAIL_SENDER_NAME,
          to: emailConfig.notificationTo,
          replyTo: email,
          subject: `NEW CAREER APPLICATION | HyperCode IT | ${name} - ${position}`,
          html: adminEmailHtml,
          text: adminEmailText,
          idempotencyKey: `HC-CAREER-${appData.id}-internal`,
        }),
        emailConfig.customerConfirmationEnabled
          ? sendEmail({
              kind: 'customer',
              fromName: EMAIL_SENDER_NAME,
              to: email,
              replyTo: emailConfig.replyTo,
              subject: userSubject,
              html: userEmailHtml,
              text: userEmailText,
              idempotencyKey: `HC-CAREER-${appData.id}-customer`,
            })
          : Promise.resolve({ status: 'skipped' as const, transport: emailConfig.transport, attempts: 0 }),
      ]);

      adminEmailSent = adminRes.status === 'accepted';
      userEmailSent = userRes.status === 'accepted';
      console.info('[Careers API] Email dispatch:', {
        appId: appData.id,
        internal: adminRes.status,
        customer: userRes.status,
        applicant: maskContact(email),
      });
    } else {
      console.warn('[Careers API] Email provider not configured. Application saved without email delivery.');
    }

    return NextResponse.json({
      success: true,
      saved: true,
      adminEmailSent,
      userEmailSent,
      data: appData,
      warning:
        adminEmailSent && (userEmailSent || !emailConfig.customerConfirmationEnabled)
          ? undefined
          : 'Your application was saved, but one or more emails could not be sent.'
    });
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      const fieldErrors: Record<string, string> = {};
      err.issues.forEach((e) => {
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
    console.error('[Careers API] CRITICAL: Unexpected route error:', err instanceof Error ? err.message : 'unknown error');
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
