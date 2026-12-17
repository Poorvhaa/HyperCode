import { googleMapsSearchUrl } from '@/lib/utils';

export interface OfficeLocation {
  id: 'usa' | 'india';
  countryCode: 'US' | 'IN';
  designation: {
    en: string;
    es: string;
  };
  countryLabel: {
    en: string;
    es: string;
  };
  addressLines: readonly string[];
  mapsQuery: string;
  phoneDisplay: string;
  phoneHref: string;
  structuredAddress: {
    streetAddress: string;
    addressLocality: string;
    addressRegion: string;
    postalCode: string;
    addressCountry: string;
  };
  structuredTelephone: string;
  areaServed: string;
  availableLanguages: string[];
}

export const GENERAL_CONTACT = {
  email: 'hello@hypercodeit.com',
  emailHref: 'mailto:hello@hypercodeit.com',
  website: 'https://hypercodeit.com',
} as const;

export const OFFICIAL_OFFICES: readonly OfficeLocation[] = [
  {
    id: 'usa',
    countryCode: 'US',
    designation: {
      en: 'USA Headquarters',
      es: 'Sede Central en EE. UU.',
    },
    countryLabel: {
      en: 'United States',
      es: 'Estados Unidos',
    },
    addressLines: [
      '2095 Hammond Dr, Suite C,',
      'Schaumburg, IL 60173, United States.',
    ],
    mapsQuery: '2095 Hammond Dr, Suite C, Schaumburg, IL 60173, United States',
    phoneDisplay: '+1 (224) 351-9727',
    phoneHref: 'tel:+12243519727',
    structuredAddress: {
      streetAddress: '2095 Hammond Dr, Suite C',
      addressLocality: 'Schaumburg',
      addressRegion: 'IL',
      postalCode: '60173',
      addressCountry: 'US',
    },
    structuredTelephone: '+1-224-351-9727',
    areaServed: 'US',
    availableLanguages: ['en', 'es'],
  },
  {
    id: 'india',
    countryCode: 'IN',
    designation: {
      en: 'India Office',
      es: 'Oficina en India',
    },
    countryLabel: {
      en: 'India',
      es: 'India',
    },
    addressLines: [
      '803–804, 8th Floor, Blue Chip Complex,',
      'Near Stock Exchange Building, Kala Ghoda,',
      'Sayajigunj, Vadodara, Gujarat – 390007, India.',
    ],
    mapsQuery:
      '803–804, 8th Floor, Blue Chip Complex, Near Stock Exchange Building, Kala Ghoda, Sayajigunj, Vadodara, Gujarat – 390007, India',
    phoneDisplay: '+91 90231 24162',
    phoneHref: 'tel:+919023124162',
    structuredAddress: {
      streetAddress:
        '803–804, 8th Floor, Blue Chip Complex, Near Stock Exchange Building, Kala Ghoda, Sayajigunj',
      addressLocality: 'Vadodara',
      addressRegion: 'Gujarat',
      postalCode: '390007',
      addressCountry: 'IN',
    },
    structuredTelephone: '+91-90231-24162',
    areaServed: 'IN',
    availableLanguages: ['en'],
  },
] as const;

export function getOfficeMapsUrl(office: OfficeLocation): string {
  return googleMapsSearchUrl(office.mapsQuery);
}
