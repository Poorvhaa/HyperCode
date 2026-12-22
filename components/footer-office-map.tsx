'use client';

import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { OFFICIAL_OFFICES, type OfficeLocation } from '@/lib/offices';
import { googleMapsSearchUrl } from '@/lib/utils';

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#5B9AFF]';

/**
 * Building-level queries. The full India address (floor, landmarks) can match a second business
 * in the same building, which makes Google show two pins instead of one.
 */
const MAP_QUERY: Record<OfficeLocation['id'], string> = {
  usa: '2095 Hammond Dr, Suite C, Schaumburg, IL 60173, United States',
  india: 'Blue Chip Complex, Sayajigunj, Vadodara, Gujarat 390007, India',
};

/** Keyless Google Maps embed: no API key, no billing account. */
function officeEmbedUrl(office: OfficeLocation, locale: string): string {
  const params = new URLSearchParams({ q: MAP_QUERY[office.id], z: '14', hl: locale, output: 'embed' });
  return `https://maps.google.com/maps?${params}`;
}

/** Compact USA / India office map for the footer. */
export function FooterOfficeMap({ locale }: { locale: 'en' | 'es' }) {
  const tf = useTranslations('Footer');
  const [officeId, setOfficeId] = useState<OfficeLocation['id']>('usa');
  const office = OFFICIAL_OFFICES.find((o) => o.id === officeId) ?? OFFICIAL_OFFICES[0];

  return (
    <div className="w-full overflow-hidden rounded-lg border border-white/15 bg-white/[0.04]">
      <div className="flex h-10 items-stretch justify-between border-b border-white/10 sm:h-[30px]">
        <div role="group" aria-label={tf('officeMap')} className="flex">
          {OFFICIAL_OFFICES.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={o.id === office.id}
              onClick={() => setOfficeId(o.id)}
              className={`px-3.5 text-xs font-semibold transition-colors duration-200 ${focusRing} ${
                o.id === office.id ? 'bg-[#145BFF] text-white' : 'text-[#AFC0D7] hover:text-white'
              }`}
            >
              {o.id === 'usa' ? tf('mapUsa') : tf('mapIndia')}
            </button>
          ))}
        </div>
        <a
          href={googleMapsSearchUrl(MAP_QUERY[office.id])}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${tf('openInMaps')}: ${office.designation[locale]}`}
          className={`inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 text-xs text-[#AFC0D7] transition-colors duration-200 hover:text-white ${focusRing}`}
        >
          {tf('openInMaps')}
          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
        </a>
      </div>
      {/* Keyed so that switching offices replaces the frame instead of adding browser history entries. */}
      <iframe
        key={office.id}
        src={officeEmbedUrl(office, locale)}
        title={`Google Maps: ${office.designation[locale]}`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="block h-[126px] w-full max-[359px]:h-[110px] border-0 bg-[#E8EDF3]"
      />
    </div>
  );
}
