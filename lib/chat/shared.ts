/**
 * HyperCode AI Business Consultant 2.1: types and constants shared by the chat
 * API routes and the client panel. Keep this file free of server-only imports
 * and product data so the client bundle stays small.
 */
import type { SoftwareCategoryId, SoftwareIconKey } from '@/lib/software/types';

/** Languages the assistant can answer in. The site UI itself stays en/es. */
export const CHAT_LANGUAGES = [
  { code: 'en', label: 'English', english: 'English' },
  { code: 'hi', label: 'हिंदी', english: 'Hindi' },
  { code: 'gu', label: 'ગુજરાતી', english: 'Gujarati' },
  { code: 'es', label: 'Español', english: 'Spanish' },
  { code: 'ar', label: 'العربية', english: 'Arabic' },
  { code: 'fr', label: 'Français', english: 'French' },
  { code: 'de', label: 'Deutsch', english: 'German' },
  { code: 'pt', label: 'Português', english: 'Portuguese' },
] as const;

export type ChatLanguageCode = (typeof CHAT_LANGUAGES)[number]['code'];
export const CHAT_LANGUAGE_CODES = CHAT_LANGUAGES.map((l) => l.code) as [ChatLanguageCode, ...ChatLanguageCode[]];

export type ChatAction = 'demo' | 'quote' | 'expert' | 'consultation';

export interface ChatProductCard {
  slug: string;
  name: string;
  summary: string;
  href: string;
  icon: SoftwareIconKey;
  category: SoftwareCategoryId;
  categoryName: string;
  /** Set when the product is delivered inside another product page. */
  includedIn?: string;
  /** Up to six capability titles from the catalog. */
  capabilities?: string[];
  /** Public status shared by every listed capability, e.g. "Available through custom development". */
  capabilityNote?: string | null;
}

export interface ChatRecommendation {
  title: string;
  sections: { label: string; text: string }[];
}

export interface ChatReplyPayload {
  success: true;
  message: string;
  products: ChatProductCard[];
  recommendation: ChatRecommendation | null;
  suggestions: string[];
  actions: ChatAction[];
}

export interface ChatCatalogCategory {
  id: SoftwareCategoryId;
  name: string;
  flagshipName: string;
  href: string;
  products: (ChatProductCard & { demoValue: string })[];
}

export type ChatRequestType = 'demo' | 'consultation' | 'quote' | 'support' | 'callback';

export interface ChatRequestResult {
  success: boolean;
  /** live = saved and the team notified; dry-run = validated only (local/preview). */
  mode?: 'live' | 'dry-run';
  /** Issued only after the request was saved. */
  reference?: string | null;
  /** True when this request had already been saved (a retry or double submit); the original reference is returned. */
  duplicate?: boolean;
  redacted?: boolean;
  /** True only when the email provider accepted the visitor's confirmation email. */
  confirmationEmailSent?: boolean;
  error?: string;
  /** Why it failed: the visitor can fix "validation"; "busy" and "server" are worth retrying. */
  errorKind?: 'validation' | 'busy' | 'server';
}

export const DEMO_INDUSTRIES = ['retail', 'distribution', 'manufacturing', 'healthcare', 'other'] as const;
export const DEMO_TIME_WINDOWS = ['morning', 'afternoon', 'evening', 'any'] as const;
export const DEMO_TYPES = ['online', 'phone'] as const;
export const CONTACT_METHODS = ['email', 'phone', 'whatsapp'] as const;

export const CONSULT_SERVICES = [
  'custom-software', 'website', 'mobile-app', 'digital-marketing', 'ai-automation', 'cloud-infrastructure',
  'erp', 'business-software', 'it-consulting', 'payment-gateway', 'other',
] as const;
export const CONSULT_MEETINGS = ['video', 'phone'] as const;

export const QUOTE_PROJECT_TYPES = [
  'custom-software', 'website-ecommerce', 'mobile-app', 'ai-automation', 'cloud-devops',
  'digital-marketing', 'software-customization', 'other',
] as const;
export const QUOTE_PLATFORMS = ['web', 'android', 'ios', 'desktop'] as const;
export const QUOTE_TIMELINES = ['asap', '1-3', '3-6', '6-plus', 'unsure'] as const;
export const QUOTE_CURRENCIES = ['INR', 'USD', 'AED', 'GBP', 'EUR'] as const;
export const QUOTE_MAINTENANCE = ['yes', 'no', 'unsure'] as const;

export const SUPPORT_CATEGORIES = [
  'software', 'website', 'server', 'payment', 'training', 'feature', 'account', 'subscription', 'general',
] as const;
export const SUPPORT_URGENCY = ['low', 'normal', 'high', 'critical'] as const;
