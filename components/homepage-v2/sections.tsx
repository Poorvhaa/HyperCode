import Image from 'next/image';
import { Link } from '@/i18n/routing';
import {
  ArrowRight, CodeXml, Target, Layers, Globe, Workflow, ShoppingBag, Smartphone, Megaphone, Bot, Cloud, Boxes,
  Palette, CreditCard, ShieldCheck, Building2, Landmark, BadgeCheck, FileText, BriefcaseBusiness, TrendingUp,
  Headset, Factory, MapPin, Phone, MessageCircle, Mail,
} from 'lucide-react';
import { OFFICIAL_OFFICES, GENERAL_CONTACT, getOfficeMapsUrl } from '@/lib/offices';
import s from './home-v2.module.css';
import { Reveal } from './motion';
import { REGISTRATION_ENTRIES, TRUSTED_ENTRIES, homeLocale, type HomeContent, type IconKey } from './content';

const ICONS: Record<IconKey, typeof CodeXml> = {
  code: CodeXml, target: Target, layers: Layers, globe: Globe, workflow: Workflow, shop: ShoppingBag, phone: Smartphone,
  megaphone: Megaphone, bot: Bot, cloud: Cloud, erp: Boxes, palette: Palette, card: CreditCard, shield: ShieldCheck,
  building: Building2, landmark: Landmark, badge: BadgeCheck, file: FileText, briefcase: BriefcaseBusiness,
  trend: TrendingUp, headset: Headset, factory: Factory,
};

function Heading({ id, eyebrow, title, dark }: { id: string; eyebrow: string; title: string; dark?: boolean }) {
  return (
    <Reveal className="mx-auto max-w-3xl text-center">
      <p className={`text-[0.75rem] font-semibold uppercase tracking-[0.2em] ${dark ? 'text-[#5fe06f]' : 'text-[#145bff]'}`}>{eyebrow}</p>
      <h2 id={id} className={`mt-3 text-[1.9rem] font-bold leading-tight tracking-[-0.03em] sm:text-[2.4rem] ${dark ? 'text-white' : 'text-[#0a1633]'}`}>{title}</h2>
    </Reveal>
  );
}

export function StatsStrip({ c }: { c: HomeContent }) {
  return (
    <section data-section-theme="light" aria-label={c.statsLabel} className="relative z-10 -mt-[96px] px-5 sm:px-8">
      <ul className="mx-auto grid max-w-[1280px] gap-3 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_30px_60px_-30px_rgba(10,31,107,0.35)] sm:grid-cols-2 lg:grid-cols-5 lg:p-5">
        {c.stats.map((st) => {
          const Icon = ICONS[st.icon];
          return (
            <li key={st.title} className="flex items-start gap-3 rounded-xl p-3 transition hover:bg-[#f3f7ff]">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#145bff] to-[#2dbd3e] text-white">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[0.95rem] font-bold leading-snug text-[#0a1633]">{st.title}</span>
                <span className="mt-0.5 block text-[0.8rem] leading-snug text-slate-500">{st.text}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function ServicesSection({ c }: { c: HomeContent }) {
  const v = c.services;
  return (
    <section data-section-theme="light" aria-labelledby="home-services" className="bg-[var(--landing-light)] px-5 py-20 sm:px-8 lg:py-24">
      <div className="mx-auto max-w-[1280px]">
        <Heading id="home-services" eyebrow={v.eyebrow} title={v.title} />
        <Reveal>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {v.items.map((sv) => {
              const Icon = ICONS[sv.icon];
              return (
                <li key={sv.title} className={`${s.serviceCard} relative flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5`}>
                  <span className={`${s.serviceIcon} grid size-12 place-items-center rounded-xl bg-[#eef4ff] text-[#145bff]`}>
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-[0.98rem] font-bold leading-snug text-[#0a1633]">
                    {/* The link covers the whole card. */}
                    <Link href={sv.href} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none">
                      {sv.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-[0.84rem] leading-relaxed text-slate-600">{sv.text}</p>
                  <span aria-hidden="true" className="mt-auto inline-flex items-center gap-1 pt-4 text-[0.8rem] font-semibold text-[#145bff]">
                    {v.learnMore} <ArrowRight className="size-3.5" />
                  </span>
                </li>
              );
            })}
          </ul>
        </Reveal>
        <div className="mt-10 text-center">
          <Link href={v.all.href} className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#0a1f6b] px-6 font-semibold text-white transition hover:bg-[#145bff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145bff] focus-visible:ring-offset-2">
            {v.all.label} <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Renders only verified client / partner logos; hidden entirely until at least one is verified. */
export function TrustedSection({ c, locale }: { c: HomeContent; locale: string }) {
  const entries = TRUSTED_ENTRIES.filter((e) => e.verified);
  if (!entries.length) return null;
  const lang = homeLocale(locale);
  const card = (e: (typeof entries)[number], i: number) => (
    <li key={`${e.name}-${i}`} className="grid h-[92px] w-[220px] shrink-0 place-items-center rounded-2xl border border-slate-200 bg-white px-6 shadow-[0_10px_30px_-20px_rgba(10,31,107,0.45)]">
      <Image src={e.logo} alt={e.name} width={168} height={56} className="h-auto max-h-14 w-auto max-w-[168px] object-contain" />
      {e.relationship && <span className="sr-only">{e.relationship[lang]}</span>}
    </li>
  );
  return (
    <section data-section-theme="light" aria-labelledby="home-trusted" className="bg-white py-20">
      <div className="px-5 sm:px-8"><Heading id="home-trusted" eyebrow={c.trusted.eyebrow} title={c.trusted.title} /></div>
      <div className={`${s.marquee} mt-10`}>
        <div className={s.marqueeTrack}>
          <ul className="flex gap-5">{entries.map(card)}</ul>
          <ul className={`${s.marqueeDup} flex gap-5`} aria-hidden="true">{entries.map(card)}</ul>
        </div>
      </div>
    </section>
  );
}

/** Renders only registrations approved for public display; hidden entirely until at least one is verified. */
export function RegistrationsSection({ c, locale }: { c: HomeContent; locale: string }) {
  const entries = REGISTRATION_ENTRIES.filter((e) => e.verified);
  if (!entries.length) return null;
  const lang = homeLocale(locale);
  return (
    <section data-section-theme="light" aria-labelledby="home-registrations" className="bg-[#f3f7ff] px-5 py-20 sm:px-8">
      <div className="mx-auto max-w-[1280px]">
        <Heading id="home-registrations" eyebrow={c.registrations.eyebrow} title={c.registrations.title} />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {entries.map((r) => {
            const Icon = ICONS[r.icon];
            return (
              <li key={r.title.en} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5">
                <span className="grid size-11 place-items-center rounded-xl bg-[#eef4ff] text-[#0a1f6b]"><Icon className="size-5" aria-hidden="true" /></span>
                <h3 className="mt-4 font-bold text-[#0a1633]">{r.title[lang]}</h3>
                {r.lines[lang].map((l) => <p key={l} className="mt-1 text-[0.85rem] text-slate-600">{l}</p>)}
              </li>
            );
          })}
        </ul>
        <p className="mt-6 text-center text-[0.78rem] text-slate-500">{c.registrations.note}</p>
      </div>
    </section>
  );
}

export function WhyChooseSection({ c }: { c: HomeContent }) {
  return (
    <section data-section-theme="light" aria-labelledby="home-why" className="bg-white px-5 py-20 sm:px-8">
      <div className="mx-auto max-w-[1280px]">
        <Heading id="home-why" eyebrow={c.why.eyebrow} title={c.why.title} />
        <Reveal>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {c.why.items.map((w) => {
              const Icon = ICONS[w.icon];
              return (
                <li key={w.title} className="flex gap-4 rounded-2xl border border-slate-200 p-6 transition hover:-translate-y-1 hover:shadow-[0_20px_40px_-28px_rgba(10,31,107,0.5)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-[#145bff]/20 text-[#145bff]"><Icon className="size-6" strokeWidth={1.6} aria-hidden="true" /></span>
                  <div>
                    <h3 className="font-bold text-[#0a1633]">{w.title}</h3>
                    <p className="mt-1.5 text-[0.88rem] leading-relaxed text-slate-600">{w.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

function Flag({ code }: { code: 'US' | 'IN' }) {
  if (code === 'IN') {
    return (
      <svg viewBox="0 0 30 20" className="h-5 w-[30px] shrink-0 rounded-[3px] shadow" aria-hidden="true">
        <rect width="30" height="20" fill="#fff" /><rect width="30" height="6.67" fill="#ff9933" /><rect y="13.33" width="30" height="6.67" fill="#138808" />
        <circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" strokeWidth=".6" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 30 20" className="h-5 w-[30px] shrink-0 rounded-[3px] shadow" aria-hidden="true">
      <rect width="30" height="20" fill="#fff" />
      {Array.from({ length: 7 }).map((_, i) => <rect key={i} y={i * 3.08} width="30" height="1.54" fill="#b22234" />)}
      <rect width="13" height="10.8" fill="#3c3b6e" />
    </svg>
  );
}

export function OfficesSection({ c, locale }: { c: HomeContent; locale: string }) {
  const lang = homeLocale(locale);
  const o = c.offices;
  return (
    <section data-section-theme="light" aria-labelledby="home-offices" className="bg-[var(--landing-light)] px-5 py-20 sm:px-8">
      <div className="mx-auto max-w-[1280px]">
        <Heading id="home-offices" eyebrow={o.eyebrow} title={o.title} />
        <Reveal>
          <ul className="mt-12 grid gap-6 lg:grid-cols-2">
            {OFFICIAL_OFFICES.map((office) => (
              <li key={office.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="flex items-center gap-3 bg-gradient-to-r from-[#0a1f6b] to-[#145bff] px-6 py-5 text-white">
                  <Flag code={office.countryCode} />
                  <div>
                    <h3 className="font-bold">{office.designation[lang]}</h3>
                    <p className="text-[0.8rem] text-blue-100">{office.countryLabel[lang]}</p>
                  </div>
                </div>
                <div className="p-6">
                  <address className="flex gap-2 text-[0.92rem] not-italic leading-relaxed text-slate-700">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-[#145bff]" aria-hidden="true" />
                    <span>{office.addressLines.map((l) => <span key={l} className="block">{l}</span>)}</span>
                  </address>
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <a href={office.phoneHref} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 px-4 text-[0.85rem] font-semibold text-[#0a1633] hover:border-[#145bff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145bff]">
                      <Phone className="size-4 text-[#145bff]" aria-hidden="true" />
                      <span className="sr-only">{o.call} </span>{office.phoneDisplay}
                    </a>
                    <a href={getOfficeMapsUrl(office)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0a1f6b] px-4 text-[0.85rem] font-semibold text-white hover:bg-[#145bff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145bff] focus-visible:ring-offset-2">
                      <MapPin className="size-4" aria-hidden="true" />
                      {o.directions}
                      <span className="sr-only"> — {office.designation[lang]} {o.newTab}</span>
                    </a>
                    {office.id === 'india' && (
                      <a href="https://wa.me/919023124162" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#177a3b] px-4 text-[0.85rem] font-semibold text-white hover:bg-[#126330] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#177a3b] focus-visible:ring-offset-2">
                        <MessageCircle className="size-4" aria-hidden="true" />
                        {o.whatsapp}
                        <span className="sr-only"> {o.newTab}</span>
                      </a>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
        <p className="mt-6 text-center text-[0.9rem] text-slate-600">
          <Mail className="mr-1.5 inline size-4 text-[#145bff]" aria-hidden="true" />
          <a href={GENERAL_CONTACT.emailHref} className="font-semibold text-[#145bff] hover:underline">{GENERAL_CONTACT.email}</a>
        </p>
      </div>
    </section>
  );
}

export function FinalCtaV2({ c }: { c: HomeContent }) {
  const f = c.finalCta;
  return (
    <section data-section-theme="final-cta" aria-labelledby="home-cta" className="bg-white px-5 pb-20 sm:px-8">
      <Reveal>
        <div className={`${s.ctaPanel} mx-auto max-w-[1280px] rounded-3xl px-6 py-14 text-center text-white sm:px-12`}>
          <h2 id="home-cta" className="text-[1.9rem] font-bold tracking-[-0.03em] sm:text-[2.5rem]">{f.title}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-blue-50">{f.text}</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href={f.primary.href} className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-white px-7 font-semibold text-[#0a1f6b] transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#145bff]">
              {f.primary.label}<ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link href={f.secondary.href} className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-white/60 px-7 font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
              {f.secondary.label}
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
