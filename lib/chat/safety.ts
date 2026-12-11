/**
 * Removes data the public chatbot must never store or forward: payment card
 * numbers, one-time codes, passwords and common government ID formats.
 * Server-side only; the UI also tells visitors not to share these.
 */

function passesLuhn(digits: string): boolean {
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = digits.charCodeAt(i) - 48;
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }
  return sum % 10 === 0;
}

const CARD_CANDIDATE = /\b\d(?:[ -]?\d){12,18}\b/g;
// "label is/:/= value" (e.g. "password: hunter2", "my OTP is 482913").
const SECRET_WITH_SEPARATOR = /\b(otp|one[- ]time (?:code|password)|verification code|passcode|password|passwd|pwd|cvv|cvc)\b(\s*(?:is|:|=)\s*)(\S+)/gi;
// "OTP 482913" without a separator; digits only, so "password reset" is untouched.
const CODE_DIGITS = /\b(otp|verification code|passcode|cvv|cvc)\b(\s*)(\d{3,8})\b/gi;
const AADHAAR = /\b\d{4}[ -]\d{4}[ -]\d{4}\b/g;
const US_SSN = /\b\d{3}-\d{2}-\d{4}\b/g;
const PAN_IN = /\b[A-Z]{5}\d{4}[A-Z]\b/g;

export interface RedactionResult {
  text: string;
  redacted: boolean;
}

export function redactSensitive(input: string): RedactionResult {
  let redacted = false;
  let text = input.replace(CARD_CANDIDATE, (match) => {
    const digits = match.replace(/\D/g, '');
    if (digits.length >= 13 && digits.length <= 19 && passesLuhn(digits)) {
      redacted = true;
      return '[card number removed]';
    }
    return match;
  });
  for (const pattern of [SECRET_WITH_SEPARATOR, CODE_DIGITS]) {
    text = text.replace(pattern, (_m, label: string, sep: string) => {
      redacted = true;
      return `${label}${sep || ' '}[removed]`;
    });
  }
  for (const pattern of [AADHAAR, US_SSN, PAN_IN]) {
    text = text.replace(pattern, () => {
      redacted = true;
      return '[ID number removed]';
    });
  }
  return { text, redacted };
}

/** Masks an email or phone for server logs. */
export function maskContact(value: string | undefined): string {
  if (!value) return '';
  if (value.includes('@')) {
    const [user, domain] = value.split('@');
    return `${user.slice(0, 1)}***@${domain}`;
  }
  const digits = value.replace(/\D/g, '');
  return digits.length > 4 ? `***${digits.slice(-4)}` : '***';
}
