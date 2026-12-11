import { z } from 'zod';
import { NAME_REGEX, EMAIL_REGEX, PHONE_REGEX, getPhoneDigitCount } from '@/lib/validation';

/** ISO 3166-1 alpha-2 codes offered in the form (labels come from Intl.DisplayNames). */
export const DEMO_COUNTRY_CODES = [
  'US', 'IN', 'CA', 'GB', 'AE', 'SA', 'QA', 'OM', 'KW', 'BH', 'AU', 'NZ', 'SG', 'MY', 'NP', 'BD', 'LK', 'KE', 'NG', 'ZA', 'MX', 'ES',
] as const;
export const DEMO_COUNTRY_OTHER = 'OTHER';

export const DEMO_INDUSTRY_IDS = [
  'pharmacy',
  'grocery',
  'restaurant',
  'jewellery',
  'apparel',
  'salon',
  'retailOther',
  'pharmaDistribution',
  'fmcgDistribution',
  'wholesale',
  'automotive',
  'manufacturing',
  'pharmaManufacturing',
  'textile',
  'foodBeverage',
  'healthcare',
  'other',
] as const;

export const DEMO_CONTACT_METHODS = ['email', 'phone', 'whatsapp'] as const;

/** English labels stored with the lead (UI labels are localised separately). */
export const DEMO_INDUSTRY_LABELS_EN: Record<(typeof DEMO_INDUSTRY_IDS)[number], string> = {
  pharmacy: 'Pharmacy / Chemist',
  grocery: 'Kirana / Grocery / Supermarket',
  restaurant: 'Restaurant / Café / Hospitality',
  jewellery: 'Jewellery',
  apparel: 'Garment & Apparel retail',
  salon: 'Salon & Spa',
  retailOther: 'Other retail',
  pharmaDistribution: 'Pharma distribution',
  fmcgDistribution: 'FMCG distribution',
  wholesale: 'Wholesale / Trading',
  automotive: 'Automobile / Auto parts',
  manufacturing: 'Manufacturing (general)',
  pharmaManufacturing: 'Pharma / Ayurvedic manufacturing',
  textile: 'Textile manufacturing',
  foodBeverage: 'Food & Beverage manufacturing',
  healthcare: 'Healthcare / Clinic / Practice',
  other: 'Other',
};

const BUSINESS_NAME_REGEX = /^[\p{L}\p{N}\s&.,'()\-/]+$/u;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const countryValues = new Set<string>([...DEMO_COUNTRY_CODES, DEMO_COUNTRY_OTHER]);

const shortText = (max: number) => z.string().trim().max(max).optional().default('');

/**
 * Validation shared by the browser form and /api/demo-request. Error codes map
 * to localised messages. The allowed software values are passed in so this
 * module does not pull the product catalog into client bundles.
 */
export function createDemoRequestSchema(allowedSoftware: Iterable<string>) {
  const softwareValues = new Set(allowedSoftware);
  return z.object({
  fullName: z.string().trim().min(2, 'fullName').max(80, 'fullName').regex(NAME_REGEX, 'fullName'),
  businessName: z.string().trim().min(2, 'businessName').max(120, 'businessName').regex(BUSINESS_NAME_REGEX, 'businessName'),
  email: z.string().trim().max(254, 'email').regex(EMAIL_REGEX, 'email'),
  phone: z
    .string()
    .trim()
    .regex(PHONE_REGEX, 'phone')
    .refine((v) => getPhoneDigitCount(v) >= 7 && getPhoneDigitCount(v) <= 15, 'phone'),
  country: z.string().refine((v) => countryValues.has(v), 'country'),
  industry: z.enum(DEMO_INDUSTRY_IDS, { message: 'industry' }),
  software: z.string().refine((v) => softwareValues.has(v), 'software'),
  requirements: z.string().trim().min(10, 'requirements').max(2000, 'requirements'),
  contactMethod: z.enum(DEMO_CONTACT_METHODS, { message: 'contactMethod' }),
  demoDate: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((v) => {
      if (!v) return true;
      if (!DATE_REGEX.test(v)) return false;
      const date = new Date(`${v}T12:00:00Z`).getTime();
      if (Number.isNaN(date)) return false;
      const day = 24 * 60 * 60 * 1000;
      return date >= Date.now() - 2 * day && date <= Date.now() + 366 * day;
    }, 'demoDate'),
  privacy: z.literal(true, { message: 'privacy' }),
  // Attribution
  sourcePage: shortText(300),
  product: shortText(160),
  referrer: shortText(300),
  locale: shortText(5),
  utm: z
    .object({
      source: shortText(150),
      medium: shortText(150),
      campaign: shortText(150),
      term: shortText(150),
      content: shortText(150),
    })
    .optional()
    .default({ source: '', medium: '', campaign: '', term: '', content: '' }),
  // Spam protection
  company_website: z.string().optional().default(''),
  startedAt: z.number().int().optional(),
  });
}

type DemoRequestSchema = ReturnType<typeof createDemoRequestSchema>;
export type DemoRequestInput = z.input<DemoRequestSchema>;
export type DemoRequest = z.output<DemoRequestSchema>;

/** Minimum time (ms) between form render and submit; faster submissions are treated as automated. */
export const DEMO_MIN_FILL_MS = 3000;

export function countryNameEn(code: string): string {
  if (code === DEMO_COUNTRY_OTHER) return 'Other';
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}
