'use client';

import { ExternalLink } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { OFFICIAL_OFFICES, getOfficeMapsUrl } from '@/lib/offices';

const usaOffice = OFFICIAL_OFFICES.find((o) => o.id === 'usa') ?? OFFICIAL_OFFICES[0];

/** Compact USA office map for the footer. Keyless Google Maps embed: no API key, no billing account. */
export function FooterOfficeMap({ locale }: { locale: 'en' | 'es' }) {
  const tf = useTranslations('Footer');
  const officeName = usaOffice.designation[locale];
  const params = new URLSearchParams({ q: usaOffice.mapsQuery, z: '14', hl: locale, output: 'embed' });

  return (
    <div className="w-full overflow-hidden rounded-lg border border-white/15 bg-white/[0.04]">
      <div className="flex h-10 items-stretch justify-between border-b border-white/10 sm:h-[30px]">
        <span className="flex items-center whitespace-nowrap pl-3 text-xs font-semibold text-white">{officeName}</span>
        <a
          href={getOfficeMapsUrl(usaOffice)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${tf('openInMaps')}: ${officeName}`}
          className="inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 text-xs text-[#AFC0D7] transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#5B9AFF]"
        >
          {tf('openInMaps')}
          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
        </a>
      </div>
      <iframe
        src={`https://maps.google.com/maps?${params}`}
        title={`Google Maps: ${officeName}`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="block h-[126px] w-full border-0 bg-[#E8EDF3] max-[359px]:h-[110px]"
      />
    </div>
  );
}
