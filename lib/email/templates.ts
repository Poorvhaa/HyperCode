import { HYPERCODE_BRAND, HYPERCODE_EMAIL, SITE_URL, EMAIL_LOGO_URL, isValidEmail } from './config';
import { OFFICIAL_OFFICES } from '@/lib/offices';

/**
 * The two enquiry emails: the internal notification to HyperCode IT and the customer's thank-you.
 * Every customer value is HTML-escaped; only fields that were actually collected are shown.
 */

export type EnquiryKind = 'demo' | 'consultation' | 'quote' | 'support' | 'callback' | 'partnership' | 'contact';

export interface EnquiryEmailData {
  reference: string;
  kind: EnquiryKind;
  /** Where it was submitted, e.g. "Contact Us form" or "AI Business Consultant (chatbot)". */
  channel: string;
  fromChatbot?: boolean;
  locale: 'en' | 'es';
  name: string;
  company?: string;
  email?: string;
  /** Phone as the customer gave it (with country code when collected). */
  phone?: string;
  /** Shown, and the WhatsApp button offered, only when the customer chose WhatsApp or gave a WhatsApp number. */
  whatsapp?: string;
  city?: string;
  state?: string;
  country?: string;
  /** Internal label, e.g. "Software demo request". */
  enquiryType: string;
  service?: string;
  industry?: string;
  requirements?: string;
  message?: string;
  /** What the customer asked for: a preference, never a confirmed booking. */
  preferredDate?: string;
  preferredTime?: string;
  timezone?: string;
  budget?: string;
  leadStatus?: string;
  sourcePage?: string;
  campaign?: string;
  chatSummary?: string;
  /** Any other collected fields, as [label, value]. Empty values are dropped. */
  details?: [string, string][];
  submittedAt: Date;
}

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

const NAVY = '#0A1F6B';
const BLUE = '#145BFF';
const GREEN = '#48B900';
const GREEN_DARK = '#2F7A0A';
const TEXT = '#1E293B';
const MUTED = '#64748B';
const TAGLINE = 'WE SOLVE. WE BUILD. YOU GROW.';

export function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const has = (v: string | undefined | null): v is string => typeof v === 'string' && v.trim() !== '';
const oneLine = (v: string) => v.replace(/\s+/g, ' ').trim();

/** "+1 (224) 351-9727" -> "+12243519727"; null unless the number carries a country code. */
export function internationalDigits(phone: string | undefined): string | null {
  if (!has(phone)) return null;
  const trimmed = phone.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (!trimmed.startsWith('+') || digits.length < 8 || digits.length > 15) return null;
  return `+${digits}`;
}

function formatSubmitted(date: Date): { dateStr: string; timeStr: string } {
  const dateStr = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago', year: 'numeric', month: 'short', day: 'numeric',
  }).format(date);
  const fmtTime = (timeZone: string) =>
    new Intl.DateTimeFormat('en-US', {
      timeZone, year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZoneName: 'short',
    }).format(date);
  return { dateStr, timeStr: `${fmtTime('UTC')} (${fmtTime('America/Chicago')})` };
}

function preferredTimeText(data: EnquiryEmailData): string {
  const time = has(data.preferredTime) ? data.preferredTime : '';
  const tz = has(data.timezone) && !time.includes(data.timezone) ? data.timezone : '';
  return [time, tz && `(${tz})`].filter(Boolean).join(' ');
}

/* ------------------------------------------------------------------ shared layout */

export function brandEmailLayout({ preheader, body, lang = 'en' }: { preheader: string; body: string; lang?: string }): string {
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light only">
<title>${HYPERCODE_BRAND}</title>
<style>
  body { margin:0; padding:0; background:#F1F5F9; }
  a { color:${BLUE}; }
  @media (max-width: 620px) {
    .hc-pad { padding-left:20px !important; padding-right:20px !important; }
    .hc-row td { display:block !important; width:100% !important; padding-left:0 !important; }
    .hc-row td.hc-k { padding-bottom:0 !important; padding-right:0 !important; border-bottom:0 !important; }
    .hc-btn { display:block !important; margin:0 0 10px 0 !important; text-align:center !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:#F1F5F9;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#F1F5F9;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F1F5F9;">
<tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
<tr><td class="hc-pad" style="padding:26px 32px 20px 32px;border-bottom:1px solid #EEF2F7;">
  <a href="${SITE_URL}" style="text-decoration:none;"><img src="${EMAIL_LOGO_URL}" width="200" height="42" alt="HyperCode IT — We solve. We build. You grow." style="display:block;border:0;width:200px;height:42px;"></a>
</td></tr>
<tr><td style="height:4px;line-height:4px;font-size:0;background:${GREEN};">&nbsp;</td></tr>
${body}
</table>
</td></tr>
</table>
</body>
</html>`;
}

export function officialFooterHtml(contactEmail: string, locale: 'en' | 'es' = 'en'): string {
  const emailLabel = locale === 'es' ? 'Correo' : 'Email';
  const websiteLabel = locale === 'es' ? 'Sitio web' : 'Website';
  const officeBlocks = OFFICIAL_OFFICES.map((office) => {
    const title = office.designation[locale];
    const addr = office.addressLines.map((line) => esc(line)).join(' ');
    return `<div style="margin-top:8px;"><strong style="color:${NAVY};">${esc(title)}:</strong> ${addr}<br><a href="${esc(office.phoneHref)}" style="color:${BLUE};text-decoration:none;">${esc(office.phoneDisplay)}</a></div>`;
  }).join('');

  return `
<tr><td class="hc-pad" style="padding:18px 32px;background:#F8FAFC;border-top:1px solid #EEF2F7;font-size:12.5px;line-height:1.65;color:${MUTED};">
  <div style="font-weight:800;color:${NAVY};">${HYPERCODE_BRAND}</div>
  <div style="font-weight:800;letter-spacing:.12em;color:${GREEN_DARK};margin-bottom:4px;">${TAGLINE}</div>
  ${officeBlocks}
  <div style="margin-top:10px;">${emailLabel}: <a href="mailto:${esc(contactEmail)}" style="color:${BLUE};text-decoration:none;font-weight:600;">${esc(contactEmail)}</a> &nbsp;|&nbsp; ${websiteLabel}: <a href="${SITE_URL}" style="color:${BLUE};text-decoration:none;">${SITE_URL}</a></div>
</td></tr>`;
}

export function officialFooterText(contactEmail: string, locale: 'en' | 'es' = 'en'): string[] {
  const emailLabel = locale === 'es' ? 'Correo' : 'Email';
  const websiteLabel = locale === 'es' ? 'Sitio web' : 'Website';
  return [
    HYPERCODE_BRAND,
    TAGLINE,
    ...OFFICIAL_OFFICES.map((o) => `${o.designation[locale]}: ${o.addressLines.join(' ')} | ${o.phoneDisplay}`),
    `${emailLabel}: ${contactEmail}`,
    `${websiteLabel}: ${SITE_URL}`,
  ];
}

function detailRows(rows: [string, string][], opts: { multiline?: Set<string> } = {}): string {
  return rows
    .map(([k, v]) => {
      const value = opts.multiline?.has(k) ? esc(v).replace(/\r?\n/g, '<br>') : esc(v);
      return `<tr class="hc-row">
  <td class="hc-k" width="38%" style="padding:9px 12px 9px 0;vertical-align:top;font-size:13px;font-weight:700;color:${MUTED};border-bottom:1px solid #EEF2F7;">${esc(k)}</td>
  <td style="padding:9px 0;vertical-align:top;font-size:14px;line-height:1.55;color:${TEXT};border-bottom:1px solid #EEF2F7;word-break:break-word;">${value}</td>
</tr>`;
    })
    .join('\n');
}

function button(href: string, label: string, bg: string): string {
  return `<a class="hc-btn" href="${esc(href)}" style="display:inline-block;margin:0 8px 10px 0;padding:11px 18px;border-radius:999px;background:${bg};color:#FFFFFF;font-size:14px;font-weight:700;text-decoration:none;">${esc(label)}</a>`;
}

/* ------------------------------------------------------------------ internal notification */

const INTERNAL_SUBJECT_PREFIX: Record<EnquiryKind, { prefix: string; useCompany: boolean }> = {
  demo: { prefix: 'NEW FREE DEMO REQUEST', useCompany: true },
  consultation: { prefix: 'NEW FREE CONSULTATION REQUEST', useCompany: false },
  quote: { prefix: 'NEW QUOTATION REQUEST', useCompany: true },
  callback: { prefix: 'NEW CALLBACK REQUEST', useCompany: false },
  partnership: { prefix: 'NEW PARTNERSHIP INQUIRY', useCompany: true },
  support: { prefix: 'NEW CUSTOMER SUPPORT REQUEST', useCompany: false },
  contact: { prefix: 'NEW WEBSITE INQUIRY', useCompany: false },
};

function internalSubject(data: EnquiryEmailData): string {
  const cfg = INTERNAL_SUBJECT_PREFIX[data.kind];
  const label = data.fromChatbot && (data.kind === 'support' || data.kind === 'callback')
    ? `${cfg.prefix} (AI CHATBOT)`
    : cfg.prefix;
  const who = cfg.useCompany && has(data.company) ? data.company : data.name;
  return `${label} | ${HYPERCODE_BRAND} | ${oneLine(who)}`;
}

function internalRows(data: EnquiryEmailData): [string, string][] {
  const { dateStr, timeStr } = formatSubmitted(data.submittedAt);
  const serviceLabel = data.kind === 'demo' ? 'Interested software' : 'Interested product / service';
  const rows: [string, string | undefined][] = [
    ['Request reference number', data.reference],
    ['Request type', data.enquiryType],
    ['Submission date', dateStr],
    ['Submission time', timeStr],
    ['Customer name', data.name],
    ['Business name', data.company],
    ['Email address', data.email],
    ['Mobile number', data.phone],
    ['WhatsApp number', data.whatsapp],
    ['Country', data.country],
    ['City', data.city],
    ['State', data.state],
    ['Industry', data.industry],
    [serviceLabel, data.service],
    ['Business requirements', data.requirements],
    ['Message', data.message],
    ['Preferred date (requested, not booked)', data.preferredDate],
    ['Preferred time (requested, not booked)', data.preferredTime],
    ['Customer time zone', data.timezone],
    ['Budget', data.budget],
    ...(data.details ?? []),
    ['Chatbot requirement summary', data.chatSummary],
    ['Additional information (source page)', data.sourcePage],
    ['Inquiry source', data.channel],
    ['Lead status', data.leadStatus || 'New'],
    ['Marketing campaign', data.campaign],
  ];
  return rows.filter((r): r is [string, string] => has(r[1]));
}

const MULTILINE = new Set(['Business requirements', 'Message', 'Chatbot requirement summary']);
const RECOMMENDED_ACTION =
  'Review the customer requirements and contact the customer to confirm the requested demonstration, consultation, or service.';

export function renderInternalEmail(data: EnquiryEmailData): RenderedEmail {
  const subject = internalSubject(data);
  const rows = internalRows(data);
  const dial = internationalDigits(data.whatsapp);
  const callNumber = internationalDigits(data.phone) ?? (has(data.phone) ? data.phone.replace(/[^\d+]/g, '') : null);
  const buttons = [
    isValidEmail(data.email)
      ? button(`mailto:${data.email}?subject=${encodeURIComponent(`Re: Your HyperCode IT inquiry (${data.reference})`)}`, 'Reply to Customer', NAVY)
      : '',
    callNumber && callNumber.replace(/\D/g, '').length >= 7 ? button(`tel:${callNumber}`, 'Call Customer', BLUE) : '',
    dial ? button(`https://wa.me/${dial.slice(1)}`, 'WhatsApp Customer', GREEN_DARK) : '',
  ].join('');

  const body = `
<tr><td class="hc-pad" style="padding:26px 32px 6px 32px;">
  <div style="font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:${GREEN_DARK};">${HYPERCODE_BRAND} &middot; ${esc(data.enquiryType)}</div>
  <h1 style="margin:6px 0 8px 0;font-size:22px;line-height:1.3;color:${NAVY};">New Customer Inquiry</h1>
  <p style="margin:0 0 16px 0;font-size:14px;line-height:1.6;color:${TEXT};">A new customer has submitted a request through the HyperCode website.</p>
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 18px 0;"><tr>
    <td style="padding:8px 14px;border:1px dashed #9DBBFF;border-radius:10px;background:#F5F8FF;font-size:13px;color:${MUTED};">Reference&nbsp; <strong style="font-family:Consolas,Menlo,monospace;font-size:15px;color:${NAVY};">${esc(data.reference)}</strong></td>
  </tr></table>
  ${buttons ? `<div style="margin:0 0 8px 0;">${buttons}</div>` : ''}
</td></tr>
<tr><td class="hc-pad" style="padding:4px 32px 14px 32px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${detailRows(rows, { multiline: MULTILINE })}</table>
  <p style="margin:14px 0 0 0;padding:10px 12px;border-left:3px solid ${GREEN_DARK};background:#F8FAFC;font-size:13px;line-height:1.55;color:${TEXT};"><strong>Recommended Next Action:</strong> ${esc(RECOMMENDED_ACTION)}</p>
</td></tr>
<tr><td class="hc-pad" style="padding:16px 32px;background:#F8FAFC;border-top:1px solid #EEF2F7;font-size:12px;line-height:1.6;color:${MUTED};">
  <div style="font-weight:800;letter-spacing:.12em;color:${NAVY};margin-bottom:4px;">${TAGLINE}</div>
  Sent automatically by ${SITE_URL}. Reply to this email to answer the customer directly.
  ${has(data.preferredDate) || has(data.preferredTime) ? '<br>Preferred dates and times are the customer’s request; nothing has been booked.' : ''}
</td></tr>`;

  const text = [
    HYPERCODE_BRAND,
    'NEW CUSTOMER INQUIRY',
    'A new customer has submitted a request through the HyperCode website.',
    '',
    ...rows.map(([k, v]) => `${k}: ${v}`),
    '',
    `Recommended Next Action: ${RECOMMENDED_ACTION}`,
    '',
    isValidEmail(data.email) ? `Reply to customer: ${data.email}` : '',
    callNumber ? `Call customer: ${callNumber}` : '',
    dial ? `WhatsApp customer: https://wa.me/${dial.slice(1)}` : '',
    '',
    TAGLINE,
    `Sent automatically by ${SITE_URL}.`,
  ].filter((line, i, all) => line !== '' || all[i - 1] !== '').join('\n');

  return { subject, html: brandEmailLayout({ preheader: `${subject} · ${data.reference}`, body, lang: 'en' }), text };
}

/* ------------------------------------------------------------------ customer thank-you */

const COPY = {
  en: {
    subject: {
      demo: 'Thank You — Your HyperCode Free Demo Request Has Been Received',
      consultation: 'Thank You — Your HyperCode Consultation Request Has Been Received',
      quote: 'Thank You — Your HyperCode Quotation Request Has Been Received',
      callback: 'HyperCode IT — Your Callback Request Has Been Received',
      partnership: 'Thank You — Your HyperCode Partnership Inquiry Has Been Received',
      support: 'Thank You — Your HyperCode Support Request Has Been Received',
      contact: 'Thank You for Contacting HyperCode IT',
    } as Record<EnquiryKind, string>,
    type: {
      demo: 'Free Demo Request', consultation: 'Free Consultation Request', quote: 'Quotation Request',
      callback: 'Callback Request', partnership: 'Partnership Inquiry', support: 'Customer Support Request', contact: 'General Inquiry',
    } as Record<EnquiryKind, string>,
    dear: (n: string) => `Dear ${n},`,
    intro: {
      demo: {
        thanks: 'Thank you for your interest in HyperCode IT.',
        received: (what: string) => `We have successfully received your request for a free demonstration of ${what}.`,
        review: 'Our team will review your business requirements and contact you to confirm the demonstration details.',
        closing: 'We look forward to helping your business discover the right technology solutions.',
      },
      consultation: {
        thanks: 'Thank you for choosing HyperCode IT as your technology and business growth partner.',
        received: (what: string) => `We have successfully received your free consultation request regarding ${what}.`,
        review: 'Our technology specialists will review your requirements and contact you to discuss the most suitable solutions for your business.',
        closing: 'We look forward to discussing your business requirements and helping you achieve your technology objectives.',
      },
      quote: {
        thanks: 'Thank you for contacting HyperCode IT for your project estimation.',
        received: (what: string) => `We have received your quotation request regarding ${what}.`,
        review: 'Our solutions architects will review your scope, timeline, and technical requirements and get back to you promptly with next steps.',
        closing: 'We look forward to helping you scope and build the right solution for your organization.',
      },
      callback: {
        thanks: 'Thank you for contacting HyperCode IT.',
        received: (what: string) =>
          what === 'callback request'
            ? 'We have received your callback request.'
            : `We have received your callback request regarding ${what}.`,
        review: 'Our team will contact you using the telephone number and preferred communication details you provided.',
        closing: 'We look forward to assisting you.',
      },
      partnership: {
        thanks: 'Thank you for contacting HyperCode IT regarding a strategic partnership.',
        received: () => 'We have received your partnership inquiry.',
        review: 'Our alliances team will review your proposal and follow up with you shortly.',
        closing: 'We appreciate your interest in collaborating with HyperCode IT.',
      },
      support: {
        thanks: 'Thank you for contacting HyperCode IT Support.',
        received: (what: string) => `We have received your support request regarding ${what}.`,
        review: 'Our engineering support team is reviewing your request and will contact you shortly.',
        closing: 'Thank you for your patience while we assist your team.',
      },
      contact: {
        thanks: 'Thank you for contacting HyperCode IT.',
        received: (what: string) => `We have received your inquiry regarding ${what}.`,
        review: 'Our team will review your requirements and contact you as soon as possible.',
        closing: 'Our team looks forward to assisting you with your software, IT services, and business technology requirements.',
      },
    } as Record<EnquiryKind, { thanks: string; received: (w: string) => string; review: string; closing: string }>,
    details: 'Your Request Details',
    ref: 'Request Reference', reqType: 'Request Type', service: 'Software or Service', company: 'Business Name',
    date: 'Preferred Date', time: 'Preferred Time', statusLabel: 'Status', statusValue: 'Request Received — Awaiting Confirmation',
    requested: 'The date and time above are your requested preference, not a confirmed appointment. Our team will confirm the final schedule with you.',
    questions: (mail: string) => `If you have any questions, simply reply to this email or contact us at ${mail}.`,
    regards: 'Best Regards,', team: 'HyperCode IT Team',
    visit: 'Visit Our Website',
    preheader: (ref: string) => `We have received your request. Reference ${ref}.`,
  },
  es: {
    subject: {
      demo: 'Gracias — Hemos recibido su solicitud de demostración gratuita | HyperCode IT',
      consultation: 'Gracias — Hemos recibido su solicitud de consulta | HyperCode IT',
      quote: 'Gracias — Hemos recibido su solicitud de cotización | HyperCode IT',
      callback: 'Gracias — Hemos recibido su solicitud de llamada | HyperCode IT',
      partnership: 'Gracias — Hemos recibido su consulta de asociación | HyperCode IT',
      support: 'Gracias — Hemos recibido su solicitud de soporte | HyperCode IT',
      contact: 'Gracias por contactar a HyperCode IT',
    } as Record<EnquiryKind, string>,
    type: {
      demo: 'Solicitud de demostración gratuita', consultation: 'Solicitud de consulta gratuita', quote: 'Solicitud de cotización',
      callback: 'Solicitud de llamada', partnership: 'Consulta de asociación', support: 'Solicitud de soporte', contact: 'Consulta general',
    } as Record<EnquiryKind, string>,
    dear: (n: string) => `Estimado/a ${n}:`,
    intro: {
      demo: {
        thanks: 'Gracias por su interés en HyperCode IT.',
        received: (what: string) => `Hemos recibido correctamente su solicitud de demostración gratuita de ${what}.`,
        review: 'Nuestro equipo revisará sus requisitos empresariales y se comunicará con usted para confirmar los detalles de la demostración.',
        closing: 'Esperamos ayudarle a descubrir las soluciones tecnológicas adecuadas para su negocio.',
      },
      consultation: {
        thanks: 'Gracias por elegir a HyperCode IT como su socio tecnológico y de crecimiento.',
        received: (what: string) => `Hemos recibido correctamente su solicitud de consulta gratuita sobre ${what}.`,
        review: 'Nuestros especialistas en tecnología revisarán sus requisitos y se pondrán en contacto para analizar las soluciones más adecuadas.',
        closing: 'Esperamos conversar sobre sus objetivos tecnológicos y cómo apoyar a su empresa.',
      },
      quote: {
        thanks: 'Gracias por contactar a HyperCode IT para cotizar su proyecto.',
        received: (what: string) => `Hemos recibido su solicitud de cotización sobre ${what}.`,
        review: 'Nuestro equipo analizará el alcance, los plazos y los requisitos técnicos y le responderá a la brevedad.',
        closing: 'Esperamos ayudarle a construir la solución adecuada para su organización.',
      },
      callback: {
        thanks: 'Gracias por contactar a HyperCode IT.',
        received: (what: string) =>
          what === 'solicitud de llamada'
            ? 'Hemos recibido su solicitud de llamada.'
            : `Hemos recibido su solicitud de llamada sobre ${what}.`,
        review: 'Nuestro equipo se pondrá en contacto utilizando el teléfono y el método de comunicación preferido que indicó.',
        closing: 'Esperamos poder ayudarle muy pronto.',
      },
      partnership: {
        thanks: 'Gracias por contactar a HyperCode IT respecto a una alianza estratégica.',
        received: () => 'Hemos recibido su consulta de asociación.',
        review: 'Nuestro equipo de alianzas revisará su propuesta y se comunicará con usted en breve.',
        closing: 'Agradecemos su interés en colaborar con HyperCode IT.',
      },
      support: {
        thanks: 'Gracias por contactar al soporte técnico de HyperCode IT.',
        received: (what: string) => `Hemos recibido su solicitud de soporte relacionada con ${what}.`,
        review: 'Nuestro equipo técnico está revisando su caso y le responderá a la brevedad.',
        closing: 'Gracias por su paciencia mientras asistimos a su equipo.',
      },
      contact: {
        thanks: 'Gracias por contactar a HyperCode IT.',
        received: (what: string) => `Hemos recibido su consulta relacionada con ${what}.`,
        review: 'Nuestro equipo revisará sus requisitos y se pondrá en contacto con usted lo antes posible.',
        closing: 'Será un gusto asistirle con sus necesidades de software, servicios de TI y tecnología empresarial.',
      },
    } as Record<EnquiryKind, { thanks: string; received: (w: string) => string; review: string; closing: string }>,
    details: 'Detalles de su solicitud',
    ref: 'Número de referencia', reqType: 'Tipo de solicitud', service: 'Software o servicio', company: 'Empresa',
    date: 'Fecha preferida', time: 'Hora preferida', statusLabel: 'Estado', statusValue: 'Solicitud recibida — Pendiente de confirmación',
    requested: 'La fecha y la hora indicadas son su preferencia, no una cita confirmada. Nuestro equipo le confirmará el horario definitivo.',
    questions: (mail: string) => `Si tiene alguna pregunta, simplemente responda a este correo o escríbanos a ${mail}.`,
    regards: 'Atentamente,', team: 'Equipo de HyperCode IT',
    visit: 'Visite nuestro sitio web',
    preheader: (ref: string) => `Hemos recibido su solicitud. Referencia ${ref}.`,
  },
};

export function renderCustomerEmail(data: EnquiryEmailData, contactEmail: string = HYPERCODE_EMAIL): RenderedEmail {
  const locale = data.locale === 'es' ? 'es' : 'en';
  const c = COPY[locale];
  const copy = c.intro[data.kind] ?? c.intro.contact;
  const subject = c.subject[data.kind] ?? c.subject.contact;
  const requestType = c.type[data.kind];
  const what = has(data.service) ? data.service : requestType.toLowerCase();
  const time = preferredTimeText(data);
  const rows = ([
    [c.ref, data.reference],
    [c.reqType, requestType],
    [c.service, data.service],
    [c.company, data.company],
    [c.date, data.preferredDate],
    [c.time, time],
    [c.statusLabel, c.statusValue],
  ] as [string, string | undefined][]).filter((r): r is [string, string] => has(r[1]));
  const hasPreference = has(data.preferredDate) || has(time);
  const siteUrl = `${SITE_URL}/${locale}`;
  const p = (html: string, extra = '') => `<p style="margin:0 0 14px 0;font-size:15px;line-height:1.65;color:${TEXT};${extra}">${html}</p>`;

  const body = `
<tr><td class="hc-pad" style="padding:28px 32px 8px 32px;">
  ${p(esc(c.dear(data.name)), `font-weight:700;color:${NAVY};`)}
  ${p(esc(copy.thanks))}
  ${p(`${esc(copy.received('{{slot}}')).replace('{{slot}}', `<strong>${esc(what)}</strong>`)}`)}
  ${p(esc(copy.review))}
</td></tr>
<tr><td class="hc-pad" style="padding:4px 32px 8px 32px;">
  <div style="font-size:15px;font-weight:800;color:${NAVY};margin:0 0 6px 0;">${esc(c.details)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${detailRows(rows)}</table>
  ${hasPreference ? `<p style="margin:12px 0 0 0;padding:10px 12px;border-left:3px solid ${BLUE};background:#F5F8FF;font-size:13px;line-height:1.55;color:#334155;">${esc(c.requested)}</p>` : ''}
</td></tr>
<tr><td class="hc-pad" style="padding:18px 32px 6px 32px;">
  ${p(esc(copy.closing))}
  ${p(`${esc(c.questions('{{slot}}')).replace('{{slot}}', `<a href="mailto:${esc(contactEmail)}" style="color:${BLUE};font-weight:700;">${esc(contactEmail)}</a>`)}`)}
  ${p(`${esc(c.regards)}<br><strong style="color:${NAVY};">${esc(c.team)}</strong>`)}
  <div style="margin:6px 0 22px 0;">${button(siteUrl, c.visit, NAVY)}</div>
</td></tr>
${officialFooterHtml(contactEmail, locale)}`;

  const text = [
    c.dear(data.name),
    '',
    copy.thanks,
    '',
    copy.received(what),
    '',
    copy.review,
    '',
    c.details.toUpperCase(),
    ...rows.map(([k, v]) => `${k}: ${v}`),
    ...(hasPreference ? ['', c.requested] : []),
    '',
    copy.closing,
    c.questions(contactEmail),
    '',
    c.regards,
    c.team,
    '',
    ...officialFooterText(contactEmail, locale),
    `${c.visit}: ${siteUrl}`,
  ].join('\n');

  return { subject, html: brandEmailLayout({ preheader: c.preheader(data.reference), body, lang: locale }), text };
}
