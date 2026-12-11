import { MapPin, Phone, ExternalLink } from 'lucide-react';
import { OFFICIAL_OFFICES, getOfficeMapsUrl, type OfficeLocation } from '@/lib/offices';

/**
 * "Our Global Offices" block for the Contact Us page only.
 * Replaces the former single Headquarters card in the left column.
 * Office data (addresses, phone numbers, Maps queries) is read from the
 * existing lib/offices.ts — nothing is duplicated or re-typed here.
 */

type Locale = 'en' | 'es';

const COPY: Record<
  Locale,
  {
    heading: string;
    subtitle: string;
    callLabel: string;
    directions: string;
    directionsAria: string;
    newTab: string;
    closing: string;
  }
> = {
  en: {
    heading: 'Our Global Offices',
    subtitle: 'Global Presence. Local Expertise. Connected Solutions.',
    callLabel: 'Call',
    directions: 'Get Directions',
    directionsAria: 'Get directions on Google Maps to HyperCode',
    newTab: '(opens in a new tab)',
    closing: 'Two Countries. One Technology Partner.',
  },
  es: {
    heading: 'Nuestras Oficinas Globales',
    subtitle: 'Presencia Global. Experiencia Local. Soluciones Conectadas.',
    callLabel: 'Llamar a',
    directions: 'Cómo Llegar',
    directionsAria: 'Obtener indicaciones en Google Maps para HyperCode',
    newTab: '(se abre en una nueva pestaña)',
    closing: 'Dos Países. Un Socio Tecnológico.',
  },
};

/* Inline SVG flags — no emoji (Windows renders flag emoji as letters) and no new dependency. */
const round = (n: number) => Math.round(n * 100) / 100;

function UsFlag() {
  const stripe = 20 / 13;
  return (
    <svg viewBox="0 0 30 20" width="21" height="14" aria-hidden="true" focusable="false" className="block">
      <rect width="30" height="20" fill="#FFFFFF" />
      {Array.from({ length: 7 }).map((_, i) => (
        <rect key={i} y={round(i * 2 * stripe)} width="30" height={round(stripe)} fill="#B22234" />
      ))}
      <rect width="12" height={round(stripe * 7)} fill="#3C3B6E" />
      {Array.from({ length: 5 }).map((_, row) =>
        Array.from({ length: row % 2 ? 4 : 5 }).map((__, col) => (
          <circle
            key={`${row}-${col}`}
            cx={round((row % 2 ? 2.48 : 1.3) + col * 2.35)}
            cy={round(1.2 + row * 2.1)}
            r="0.45"
            fill="#FFFFFF"
          />
        )),
      )}
    </svg>
  );
}

function IndiaFlag() {
  return (
    <svg viewBox="0 0 30 20" width="21" height="14" aria-hidden="true" focusable="false" className="block">
      <rect width="30" height="20" fill="#FFFFFF" />
      <rect width="30" height="6.667" fill="#FF9933" />
      <rect y="13.333" width="30" height="6.667" fill="#138808" />
      <circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" strokeWidth="0.55" />
      <circle cx="15" cy="10" r="0.55" fill="#000080" />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * Math.PI) / 6;
        return (
          <line
            key={i}
            x1={15}
            y1={10}
            x2={round(15 + 2.6 * Math.cos(a))}
            y2={round(10 + 2.6 * Math.sin(a))}
            stroke="#000080"
            strokeWidth="0.3"
          />
        );
      })}
    </svg>
  );
}

function OfficeCard({ office, locale }: { office: OfficeLocation; locale: Locale }) {
  const t = COPY[locale];
  const designation = office.designation[locale];
  const country = office.countryLabel[locale];

  return (
    <article
      aria-labelledby={`office-${office.id}-title`}
      className="premium-card bg-white border border-slate-200 rounded-[24px] p-7 shadow-sm flex flex-col"
    >
      {/* Header: same structure for both offices at every width (pill always under the title) */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-royal-blue shadow-sm shrink-0">
          <MapPin size={20} aria-hidden="true" />
        </div>
        <div className="min-w-0 space-y-2">
          <h3 id={`office-${office.id}-title`} className="text-eyebrow text-slate-900">
            {designation}
          </h3>
          <span className="inline-flex items-center gap-2 rounded-full bg-slate-50 border border-slate-200 px-3 py-1 text-caption font-semibold text-slate-600">
            <span className="inline-flex overflow-hidden rounded-[3px] ring-1 ring-slate-900/10">
              {office.countryCode === 'US' ? <UsFlag /> : <IndiaFlag />}
            </span>
            <span>{country}</span>
          </span>
        </div>
      </div>

      {/* Indent matches the other left-column cards where there is room (tablet, desktop);
          dropped on mobile and at 1024–1279px so the addresses keep their line structure. */}
      <div className="sm:pl-13 lg:pl-0 xl:pl-13 mt-5 space-y-4">
        <address className="not-italic space-y-1 break-words">
          {office.addressLines.map((line) => (
            <p key={line} className="text-body-sm font-bold text-slate-800 text-balance">
              {line}
            </p>
          ))}
        </address>

        <a
          href={office.phoneHref}
          aria-label={`${t.callLabel} ${designation}: ${office.phoneDisplay}`}
          className="inline-flex items-center gap-2 text-body-sm font-semibold text-slate-800 hover:text-royal-blue transition-colors rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue focus-visible:ring-offset-2"
        >
          <Phone size={16} className="text-green shrink-0" aria-hidden="true" />
          <span>{office.phoneDisplay}</span>
        </a>
      </div>

      <div className="sm:pl-13 lg:pl-0 xl:pl-13 mt-auto pt-5">
        <div className="pt-4 border-t border-slate-100">
          <a
            href={getOfficeMapsUrl(office)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t.directionsAria} ${designation} ${t.newTab}`}
            className="inline-flex items-center gap-1.5 text-button text-royal-blue hover:text-deep-navy transition-colors rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue focus-visible:ring-offset-2"
          >
            <span>{t.directions}</span>
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}

export function GlobalOffices({ locale }: { locale: string }) {
  const loc: Locale = locale === 'es' ? 'es' : 'en';
  const t = COPY[loc];

  return (
    <section id="global-offices" aria-labelledby="global-offices-heading" className="space-y-6">
      <div className="space-y-2">
        <h2 id="global-offices-heading" className="text-h3 text-slate-900">
          {t.heading}
        </h2>
        <p className="text-body-sm font-medium text-slate-500 text-pretty">{t.subtitle}</p>
      </div>

      <div className="space-y-6">
        {OFFICIAL_OFFICES.map((office) => (
          <OfficeCard key={office.id} office={office} locale={loc} />
        ))}
      </div>

      <p className="flex items-center gap-2 text-eyebrow text-slate-500">
        <span className="w-1.5 h-1.5 rounded-full bg-green shrink-0" aria-hidden="true" />
        {t.closing}
      </p>
    </section>
  );
}
