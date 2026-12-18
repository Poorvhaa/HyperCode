/**
 * HyperCode AI Business Consultant 2.1: field rules shared by the chat panel
 * (browser) and /api/chat/request (server), so both sides accept and reject
 * exactly the same input. Pure functions only: no server or browser imports.
 *
 * Phone numbers use built-in per-country rules (strict for India, the NANP
 * countries, the UK, the UAE and a few others; a length check elsewhere) and
 * are stored in E.164 form, e.g. +919023124162.
 */

/* ------------------------------------------------------------------ Names */

/** Letters and combining marks from any script (Hindi and Gujarati vowel signs are marks). */
const NAME_CHARS = /^[\p{L}\p{M}‌‍ '’.-]+$/u;

export function normalizeName(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

/** "Piyush Shah", "Anne-Marie", "O'Connor", "રુચા પટેલ" pass; "Piyush123", "123456", "@#$%" fail. */
export function isValidName(value: string): boolean {
  const s = normalizeName(value);
  if (s.length < 2 || s.length > 80) return false;
  if (!NAME_CHARS.test(s)) return false;
  if (!/^\p{L}/u.test(s)) return false;
  if ((s.match(/\p{L}/gu)?.length ?? 0) < 2) return false;
  return !/['’.-]{2,}/.test(s);
}

/* ------------------------------------------------------- Company, city, email */

const MARKUP = /[<>{}[\]\\|^~`]/;
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001F\u007F]/;

/** Company names may contain digits and business punctuation ("Shah Pharma 24x7 Pvt. Ltd."). */
export function isValidCompany(value: string): boolean {
  const s = value.trim();
  if (s.length < 2 || s.length > 120) return false;
  if (MARKUP.test(s) || CONTROL.test(s)) return false;
  return /[\p{L}\p{N}]/u.test(s);
}

/** Optional city / location: letters from any script, digits, spaces and . , ' ’ - ( ) / */
export function isValidCity(value: string): boolean {
  const s = value.trim();
  if (!s) return true;
  if (s.length > 120) return false;
  return /^[\p{L}\p{M}\p{N} '’.,()/-]+$/u.test(s) && /\p{L}/u.test(s);
}

export function isValidEmail(value: string): boolean {
  const s = value.trim();
  return s.length <= 160 && /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:".]{2,}$/.test(s);
}

/** Free text: tags and control characters are not allowed. */
export function hasMarkup(value: string): boolean {
  return /<[^>]*>/.test(value);
}

/**
 * Preferred dates are optional; when given they must not be in the past.
 * Time zones differ by up to a day, so the server allows "yesterday" in UTC.
 */
export function isValidPreferredDate(value: string, now = new Date()): boolean {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return false;
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const day = 86_400_000;
  return date.getTime() >= today - day && date.getTime() <= today + 400 * day;
}

/* ------------------------------------------------------------------ Phones */

export interface Country {
  iso: string;
  name: string;
  dial: string;
}

// ISO | English name | dial code. NANP members share +1 and Russia/Kazakhstan share +7.
const COUNTRY_DATA =
  'AF|Afghanistan|93,AL|Albania|355,DZ|Algeria|213,AD|Andorra|376,AO|Angola|244,AG|Antigua and Barbuda|1,AR|Argentina|54,' +
  'AM|Armenia|374,AW|Aruba|297,AU|Australia|61,AT|Austria|43,AZ|Azerbaijan|994,BS|Bahamas|1,BH|Bahrain|973,BD|Bangladesh|880,' +
  'BB|Barbados|1,BY|Belarus|375,BE|Belgium|32,BZ|Belize|501,BJ|Benin|229,BM|Bermuda|1,BT|Bhutan|975,BO|Bolivia|591,' +
  'BA|Bosnia and Herzegovina|387,BW|Botswana|267,BR|Brazil|55,BN|Brunei|673,BG|Bulgaria|359,BF|Burkina Faso|226,BI|Burundi|257,' +
  'KH|Cambodia|855,CM|Cameroon|237,CA|Canada|1,CV|Cape Verde|238,KY|Cayman Islands|1,CF|Central African Republic|236,TD|Chad|235,' +
  'CL|Chile|56,CN|China|86,CO|Colombia|57,KM|Comoros|269,CG|Congo|242,CD|Congo (DRC)|243,CR|Costa Rica|506,CI|Côte d’Ivoire|225,' +
  'HR|Croatia|385,CU|Cuba|53,CY|Cyprus|357,CZ|Czechia|420,DK|Denmark|45,DJ|Djibouti|253,DM|Dominica|1,DO|Dominican Republic|1,' +
  'EC|Ecuador|593,EG|Egypt|20,SV|El Salvador|503,GQ|Equatorial Guinea|240,ER|Eritrea|291,EE|Estonia|372,SZ|Eswatini|268,' +
  'ET|Ethiopia|251,FJ|Fiji|679,FI|Finland|358,FR|France|33,GA|Gabon|241,GM|Gambia|220,GE|Georgia|995,DE|Germany|49,GH|Ghana|233,' +
  'GR|Greece|30,GD|Grenada|1,GU|Guam|1,GT|Guatemala|502,GN|Guinea|224,GW|Guinea-Bissau|245,GY|Guyana|592,HT|Haiti|509,' +
  'HN|Honduras|504,HK|Hong Kong|852,HU|Hungary|36,IS|Iceland|354,IN|India|91,ID|Indonesia|62,IR|Iran|98,IQ|Iraq|964,' +
  'IE|Ireland|353,IL|Israel|972,IT|Italy|39,JM|Jamaica|1,JP|Japan|81,JO|Jordan|962,KZ|Kazakhstan|7,KE|Kenya|254,KI|Kiribati|686,' +
  'KW|Kuwait|965,KG|Kyrgyzstan|996,LA|Laos|856,LV|Latvia|371,LB|Lebanon|961,LS|Lesotho|266,LR|Liberia|231,LY|Libya|218,' +
  'LI|Liechtenstein|423,LT|Lithuania|370,LU|Luxembourg|352,MO|Macao|853,MG|Madagascar|261,MW|Malawi|265,MY|Malaysia|60,' +
  'MV|Maldives|960,ML|Mali|223,MT|Malta|356,MH|Marshall Islands|692,MR|Mauritania|222,MU|Mauritius|230,MX|Mexico|52,' +
  'FM|Micronesia|691,MD|Moldova|373,MC|Monaco|377,MN|Mongolia|976,ME|Montenegro|382,MA|Morocco|212,MZ|Mozambique|258,' +
  'MM|Myanmar|95,NA|Namibia|264,NR|Nauru|674,NP|Nepal|977,NL|Netherlands|31,NZ|New Zealand|64,NI|Nicaragua|505,NE|Niger|227,' +
  'NG|Nigeria|234,MK|North Macedonia|389,NO|Norway|47,OM|Oman|968,PK|Pakistan|92,PW|Palau|680,PS|Palestine|970,PA|Panama|507,' +
  'PG|Papua New Guinea|675,PY|Paraguay|595,PE|Peru|51,PH|Philippines|63,PL|Poland|48,PT|Portugal|351,PR|Puerto Rico|1,' +
  'QA|Qatar|974,RO|Romania|40,RU|Russia|7,RW|Rwanda|250,KN|Saint Kitts and Nevis|1,LC|Saint Lucia|1,' +
  'VC|Saint Vincent and the Grenadines|1,WS|Samoa|685,SM|San Marino|378,ST|São Tomé and Príncipe|239,SA|Saudi Arabia|966,' +
  'SN|Senegal|221,RS|Serbia|381,SC|Seychelles|248,SL|Sierra Leone|232,SG|Singapore|65,SK|Slovakia|421,SI|Slovenia|386,' +
  'SB|Solomon Islands|677,SO|Somalia|252,ZA|South Africa|27,KR|South Korea|82,SS|South Sudan|211,ES|Spain|34,LK|Sri Lanka|94,' +
  'SD|Sudan|249,SR|Suriname|597,SE|Sweden|46,CH|Switzerland|41,SY|Syria|963,TW|Taiwan|886,TJ|Tajikistan|992,TZ|Tanzania|255,' +
  'TH|Thailand|66,TL|Timor-Leste|670,TG|Togo|228,TO|Tonga|676,TT|Trinidad and Tobago|1,TN|Tunisia|216,TR|Türkiye|90,' +
  'TM|Turkmenistan|993,TV|Tuvalu|688,UG|Uganda|256,UA|Ukraine|380,AE|United Arab Emirates|971,GB|United Kingdom|44,' +
  'US|United States|1,UY|Uruguay|598,UZ|Uzbekistan|998,VU|Vanuatu|678,VE|Venezuela|58,VN|Vietnam|84,VI|U.S. Virgin Islands|1,' +
  'YE|Yemen|967,ZM|Zambia|260,ZW|Zimbabwe|263';

export const COUNTRIES: Country[] = COUNTRY_DATA.split(',').map((entry) => {
  const [iso, name, dial] = entry.split('|');
  return { iso, name, dial };
});

const BY_ISO = new Map(COUNTRIES.map((c) => [c.iso, c]));
/** Country chosen when a pasted +code is shared by several countries. */
const PRIMARY_FOR_DIAL: Record<string, string> = { '1': 'US', '7': 'RU' };

export function getCountry(iso: string): Country | undefined {
  return BY_ISO.get(iso.toUpperCase());
}

/** National-number rules (after removing the trunk prefix). */
const NANP = /^[2-9]\d{2}[2-9]\d{6}$/;
const RULES: Record<string, RegExp> = {
  IN: /^[6-9]\d{9}$/,
  GB: /^[1-9]\d{8,9}$/,
  AE: /^(?:5\d{8}|[2-9]\d{7})$/,
  AU: /^[2-478]\d{8}$/,
  SG: /^[3689]\d{7}$/,
  SA: /^(?:5\d{8}|1\d{7,8})$/,
  FR: /^[1-9]\d{8}$/,
  DE: /^[1-9]\d{5,12}$/,
  ES: /^[6-9]\d{8}$/,
  MX: /^[1-9]\d{9}$/,
  BR: /^[1-9]\d{9,10}$/,
  JP: /^[1-9]\d{8,9}$/,
  NL: /^[1-9]\d{8}$/,
  NZ: /^[2-9]\d{7,9}$/,
  QA: /^[3-7]\d{7}$/,
  KW: /^[2569]\d{7}$/,
  BH: /^[1367]\d{7}$/,
  OM: /^[279]\d{7}$/,
};

const DIGIT_BOUNDS: Record<string, [number, number]> = {
  IN: [10, 10],
  GB: [9, 10],
  AE: [8, 9],
  AU: [9, 9],
  SG: [8, 8],
  SA: [8, 9],
  FR: [9, 9],
  DE: [6, 13],
  ES: [9, 9],
  MX: [10, 10],
  BR: [10, 11],
  JP: [9, 10],
  NL: [9, 9],
  NZ: [8, 10],
  QA: [8, 8],
  KW: [8, 8],
  BH: [8, 8],
  OM: [8, 8],
};

export interface CountryPhoneSpec {
  iso: string;
  dial: string;
  minDigits: number;
  maxDigits: number;
  exactDigits: number | null;
}

/** Country-specific national digit length specification (never a blanket 10-digit cap). */
export function getCountryPhoneSpec(iso: string): CountryPhoneSpec {
  const country = getCountry(iso) ?? getCountry('US')!;
  if (country.dial === '1') {
    return { iso: country.iso, dial: country.dial, minDigits: 10, maxDigits: 10, exactDigits: 10 };
  }
  const explicit = DIGIT_BOUNDS[country.iso];
  if (explicit) {
    const [minDigits, maxDigits] = explicit;
    return {
      iso: country.iso,
      dial: country.dial,
      minDigits,
      maxDigits,
      exactDigits: minDigits === maxDigits ? minDigits : null,
    };
  }
  const minDigits = Math.max(5, 8 - country.dial.length);
  const maxDigits = Math.min(14, 15 - country.dial.length);
  return {
    iso: country.iso,
    dial: country.dial,
    minDigits,
    maxDigits,
    exactDigits: minDigits === maxDigits ? minDigits : null,
  };
}
/** Countries whose E.164 form keeps a leading 0. */
const KEEP_LEADING_ZERO = new Set(['IT', 'SM']);

function nationalRule(country: Country): RegExp | null {
  if (country.dial === '1') return NANP;
  return RULES[country.iso] ?? null;
}

function toNational(country: Country, digits: string): string {
  if (country.dial === '1') return digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
  if (!KEEP_LEADING_ZERO.has(country.iso) && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

/** Characters a phone field may contain. Letters and other symbols make the number invalid. */
const PHONE_CHARS = /^\+?[\d\s().-]+$/;

export type PhoneCheck =
  | { ok: true; e164: string; national: string; country: Country }
  | { ok: false; reason: 'empty' | 'characters' | 'invalid' };

/**
 * Validates a number for the selected country. The input may be national
 * ("90231 24162", "(224) 351-9727") or international for the same country
 * ("+91 90231 24162"). It is never silently cleaned of letters.
 */
export function checkPhone(iso: string, raw: string): PhoneCheck {
  const value = raw.trim();
  if (!value) return { ok: false, reason: 'empty' };
  if (!PHONE_CHARS.test(value)) return { ok: false, reason: 'characters' };
  const country = getCountry(iso);
  if (!country) return { ok: false, reason: 'invalid' };

  let digits = value.replace(/\D/g, '');
  if (value.startsWith('+')) {
    if (!digits.startsWith(country.dial)) return { ok: false, reason: 'invalid' };
    digits = digits.slice(country.dial.length);
  }
  let national = toNational(country, digits);
  const rule = nationalRule(country);
  // "919023124162" typed without the plus: accept it when the rest is a valid national number.
  if (rule && !rule.test(national) && !value.startsWith('+') && digits.startsWith(country.dial)) {
    const withoutCode = toNational(country, digits.slice(country.dial.length));
    if (rule.test(withoutCode)) national = withoutCode;
  }
  const valid = rule
    ? rule.test(national)
    : /^\d{5,14}$/.test(national) && country.dial.length + national.length <= 15 && country.dial.length + national.length >= 8;
  if (!valid) return { ok: false, reason: 'invalid' };
  return { ok: true, e164: `+${country.dial}${national}`, national, country };
}

/** Server-side check of a stored value: an E.164 number that is valid for its country. */
export function isValidE164(iso: string, e164: string): boolean {
  if (!/^\+[1-9]\d{6,14}$/.test(e164)) return false;
  const result = checkPhone(iso, e164);
  return result.ok && result.e164 === e164;
}

/**
 * Reads the country from a pasted international number ("+1 224 351 9727",
 * "0091 90231 24162"). Returns null when the text is not international.
 */
export function detectCountry(raw: string, currentIso?: string): { iso: string; rest: string } | null {
  const value = raw.trim();
  if (!PHONE_CHARS.test(value.replace(/^00/, '+'))) return null;
  let digits: string;
  if (value.startsWith('+')) digits = value.replace(/\D/g, '');
  else if (value.startsWith('00')) digits = value.replace(/\D/g, '').slice(2);
  else return null;

  for (const len of [3, 2, 1]) {
    const dial = digits.slice(0, len);
    const matches = COUNTRIES.filter((c) => c.dial === dial);
    if (!matches.length) continue;
    const current = currentIso ? matches.find((c) => c.iso === currentIso) : undefined;
    const iso = current?.iso ?? PRIMARY_FOR_DIAL[dial] ?? matches[0].iso;
    return { iso, rest: digits.slice(len) };
  }
  return null;
}

/** Human-friendly display of a validated number, e.g. "+91 90231 24162", "+1 (224) 351-9727". */
export function formatPhone(e164: string, iso: string): string {
  const country = getCountry(iso);
  if (!country || !e164.startsWith(`+${country.dial}`)) return e164;
  const n = e164.slice(country.dial.length + 1);
  if (country.dial === '1' && n.length === 10) return `+1 (${n.slice(0, 3)}) ${n.slice(3, 6)}-${n.slice(6)}`;
  if (country.iso === 'IN' && n.length === 10) return `+91 ${n.slice(0, 5)} ${n.slice(5)}`;
  const groups: string[] = [];
  let rest = n;
  while (rest.length > 4) {
    groups.push(rest.slice(0, 3));
    rest = rest.slice(3);
  }
  groups.push(rest);
  return `+${country.dial} ${groups.join(' ')}`;
}

/** Default country from the visitor's time zone: India and the USA first, then a few common ones. */
export function countryFromTimezone(timeZone: string): string {
  if (timeZone === 'Asia/Kolkata' || timeZone === 'Asia/Calcutta') return 'IN';
  if (timeZone === 'Asia/Dubai') return 'AE';
  if (timeZone === 'Europe/London') return 'GB';
  if (timeZone === 'Asia/Singapore') return 'SG';
  if (timeZone === 'Asia/Riyadh') return 'SA';
  if (timeZone.startsWith('Australia/')) return 'AU';
  if (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina)$/.test(timeZone)) return 'CA';
  return 'US';
}
