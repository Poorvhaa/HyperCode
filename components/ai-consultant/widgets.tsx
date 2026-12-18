'use client';

import { useMemo, useState } from 'react';
import {
  ArrowRight, CalendarCheck, Check, ChevronDown, ChevronUp, Clock, Copy, Headset, LayoutGrid, Mail, MapPin, MessageCircle, MessagesSquare, Phone,
  Search, LoaderCircle, Bot, Languages, FileText, ExternalLink, Sparkles, Wrench,
} from 'lucide-react';
import { Link } from '@/i18n/routing';
import { SoftwareIcon } from '@/components/software/software-icon';
import { GENERAL_CONTACT, OFFICIAL_OFFICES, getOfficeMapsUrl } from '@/lib/offices';
import { CHAT_LANGUAGES, type ChatAction, type ChatLanguageCode, type ChatProductCard, type ChatRecommendation } from '@/lib/chat/shared';
import { fill, type ConsultantCopy } from './copy';
import { isIndiaTimezone, useCatalog, type RequestContext } from './data';
import { Card, IndiaFlag, Note, UsFlag, btn, btnPrimary, chip, cx, eyebrow, inputClass } from './ui';

const WHATSAPP_HREF = 'https://wa.me/919023124162';
const WHATSAPP_DISPLAY = '+91 90231 24162';
const EMAIL_INQUIRY_HREF = `${GENERAL_CONTACT.emailHref}?subject=${encodeURIComponent('HyperCode IT — Business Inquiry')}`;

/* ------------------------------------------------------------ Product card */

export function ProductCards({
  products, copy, onDemo, onConsult, onViewCategory,
}: {
  products: ChatProductCard[];
  copy: ConsultantCopy;
  onDemo: (p: ChatProductCard) => void;
  onConsult: () => void;
  onViewCategory: (categoryId: string) => void;
}) {
  const { categories } = useCatalog();
  const [open, setOpen] = useState<string | null>(null);
  const category = categories?.find((c) => c.id === products[0]?.category);
  const shortName = category?.name.replace(/\s+Software$/i, '') ?? '';

  return (
    <div className="flex flex-col gap-2">
      {products.map((p) => {
        const caps = p.capabilities ?? [];
        const expanded = open === p.slug;
        const capsId = `hc-caps-${p.slug}`;
        return (
          <div key={p.slug} className="flex items-start gap-2.5 rounded-2xl border border-[#DCE7F5] bg-white p-3">
            <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[11px] bg-[#EEF4FF] text-[#145BFF]">
              <SoftwareIcon name={p.icon} size={19} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-extrabold leading-tight text-[#08162D]">{p.name}</div>
              <div className="mt-0.5 text-[10.5px] font-bold text-[#64748B]">
                {p.includedIn ? fill(copy.product.includedIn, { name: p.includedIn }) : p.categoryName}
              </div>
              <p className="mt-1.5 text-[11.8px] leading-[1.5] text-[#334155]">{p.summary}</p>
              {caps.length > 0 && (
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={capsId}
                  onClick={() => setOpen(expanded ? null : p.slug)}
                  className="mt-1 inline-flex items-center gap-1 text-[11px] font-extrabold text-[#145BFF] hover:underline cursor-pointer"
                >
                  {expanded ? copy.product.less : copy.product.capabilities}
                  {expanded ? <ChevronUp size={12} aria-hidden="true" /> : <ChevronDown size={12} aria-hidden="true" />}
                </button>
              )}
              {expanded && (
                <div id={capsId} className="mt-1.5">
                  <ul className="flex flex-wrap gap-1">
                    {caps.map((c) => (
                      <li key={c} className="rounded-md border border-[#DCE7F5] bg-[#F1F7FF] px-1.5 py-0.5 text-[10.3px] font-bold text-[#284A8C]">{c}</li>
                    ))}
                  </ul>
                  {p.capabilityNote && <p className="mt-1 text-[10.5px] font-semibold text-[#7A5200]">{p.capabilityNote}</p>}
                </div>
              )}
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Link href={p.href} className={cx(btn, 'h-[30px] rounded-[10px] px-3 text-[11.5px]')}>
                  {copy.product.details} <ArrowRight size={13} aria-hidden="true" />
                </Link>
                <button type="button" onClick={() => onDemo(p)} className={cx(btnPrimary, 'h-[30px] rounded-[10px] px-3 text-[11.5px]')}>
                  <CalendarCheck size={13} aria-hidden="true" /> {copy.product.demo}
                </button>
              </div>
            </div>
          </div>
        );
      })}

      <div className="flex items-start gap-2.5 rounded-2xl border border-dashed border-[#B9CCEB] bg-[#FBFCFF] p-3">
        <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[11px] bg-[#F0FAEA] text-[#2F7A0A]">
          <Wrench size={18} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-extrabold leading-tight text-[#08162D]">{copy.product.customTitle}</div>
          <p className="mt-1 text-[11.8px] leading-[1.45] text-[#64748B]">{copy.product.customBody}</p>
          <button type="button" onClick={onConsult} className={cx(btn, 'mt-2 h-[30px] rounded-[10px] px-3 text-[11.5px]')}>
            <MessagesSquare size={13} aria-hidden="true" />{copy.product.customCta}
          </button>
        </div>
      </div>

      {category && (
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => onViewCategory(category.id)} className={chip(false)}>
            <LayoutGrid size={12} aria-hidden="true" />{fill(copy.product.viewAll, { count: category.products.length, category: shortName })}
          </button>
          <Link href={category.href} className={chip(false)}>
            {fill(copy.product.visit, { name: category.name })} <ArrowRight size={12} aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------ Recommendation card */

export function RecommendationCard({ rec, copy }: { rec: ChatRecommendation; copy: ConsultantCopy }) {
  return (
    <Card>
      <div className="flex items-center justify-between gap-2">
        <span className={cx(eyebrow, 'flex items-center gap-1.5')}><Sparkles size={13} aria-hidden="true" />{copy.recommendationEyebrow}</span>
        <span className="rounded-md bg-[#EEF9E6] px-1.5 py-0.5 text-[10px] font-bold text-[#2F7A0A]">{copy.recommendationTag}</span>
      </div>
      <h4 dir="auto" className="mt-1.5 text-[13.5px] font-bold leading-snug text-[#08162D]">{rec.title}</h4>
      <dl className="mt-2 flex flex-col gap-2">
        {rec.sections.map((s, i) => (
          <div key={`${s.label}-${i}`} className="border-l-2 border-[#DCE7F5] pl-2.5">
            <dt dir="auto" className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#145BFF]">{s.label}</dt>
            <dd dir="auto" className="mt-0.5 text-[12px] leading-[1.5] text-[#334155] whitespace-pre-wrap">{s.text}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

/* ----------------------------------------------------------- Action buttons */

const ACTION_ICON: Record<ChatAction, typeof CalendarCheck> = {
  demo: CalendarCheck, quote: FileText, expert: Headset, consultation: MessageCircle,
};

export function ActionButtons({
  actions, copy, onAction,
}: { actions: ChatAction[]; copy: ConsultantCopy; onAction: (a: ChatAction) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {actions.map((a) => {
        const Icon = ACTION_ICON[a];
        return (
          <button key={a} type="button" onClick={() => onAction(a)} className={cx(a === 'demo' ? btnPrimary : btn, 'h-8 px-3 text-[11.5px]')}>
            <Icon size={13} aria-hidden="true" /> {copy.actions[a]}
          </button>
        );
      })}
    </div>
  );
}

export function Suggestions({ items, onPick }: { items: string[]; onPick: (s: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((s) => (
        <button key={s} type="button" dir="auto" onClick={() => onPick(s)} className={chip(false)}>{s}</button>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- Handoff */

export function HandoffCard({
  copy, ctx, onSchedule, onCallback,
}: { copy: ConsultantCopy; ctx: RequestContext; onSchedule: () => void; onCallback: () => void }) {
  const h = copy.handoff;
  const [emailCopied, setEmailCopied] = useState(false);
  const indiaFirst = useMemo(isIndiaTimezone, []);
  const offices = indiaFirst ? [...OFFICIAL_OFFICES].reverse() : OFFICIAL_OFFICES;
  const option = 'flex min-h-[44px] min-w-0 items-center gap-2 rounded-xl border border-[#DCE7F5] bg-white px-2.5 py-2 text-left text-[11.8px] font-semibold text-[#08162D] hover:border-[#9DBBFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145BFF]/40 transition-colors cursor-pointer';
  const optionIcon = 'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#145BFF]';

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(GENERAL_CONTACT.email);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      /* clipboard unavailable: email text remains selectable */
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <Card>
        <h4 className="flex items-center gap-1.5 text-[13.5px] font-bold text-[#08162D]"><Headset size={15} aria-hidden="true" />{h.title}</h4>
        <div className="mt-2 flex flex-col gap-1.5 text-[11.8px] text-[#334155]">
          <div className="flex items-start gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#E9F8E1] text-[#2F7A0A]"><Bot size={13} aria-hidden="true" /></span>
            <span><b className="text-[#08162D]">{h.ai}</b> · {h.aiStatus}</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#EEF4FF] text-[#145BFF]"><Clock size={13} aria-hidden="true" /></span>
            <span><b className="text-[#08162D]">{h.team}</b> · {h.teamStatus}</span>
          </div>
        </div>
        <div className="mt-2">
          <Note tone="info" icon={<Sparkles size={14} aria-hidden="true" />}>{h.connectNote}</Note>
        </div>
        <div className="mt-2.5 flex flex-col gap-1.5">
          <div className="grid grid-cols-1 gap-1.5 min-[400px]:grid-cols-2">
            <button type="button" onClick={onCallback} data-handoff-callback="true" className={option}>
              <span className={optionIcon}><Phone size={14} aria-hidden="true" /></span>
              <span className="min-w-0 leading-tight">
                <span className="block">{h.callback}</span>
                <span className="block truncate text-[10.8px] font-medium text-[#475569]">{h.callbackSub}</span>
              </span>
            </button>
            <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" className={option}>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E9F9EF] text-[#128C4A]"><MessageCircle size={14} aria-hidden="true" /></span>
              <span className="min-w-0 leading-tight">
                <span className="block">{h.whatsapp}</span>
                <span className="block truncate text-[10.8px] font-medium text-[#475569]">{WHATSAPP_DISPLAY}</span>
                <span className="sr-only"> {h.newTab}</span>
              </span>
            </a>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-[#DCE7F5] bg-white pr-2 transition-colors hover:border-[#9DBBFF]">
            <a
              href={EMAIL_INQUIRY_HREF}
              data-handoff-email="true"
              className="flex min-h-[44px] min-w-0 flex-1 items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[11.8px] font-semibold text-[#08162D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145BFF]/40"
            >
              <span className={optionIcon}><Mail size={14} aria-hidden="true" /></span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block">{h.email}</span>
                <span className="block break-all text-[11.3px] font-bold text-[#145BFF]">{GENERAL_CONTACT.email}</span>
              </span>
            </a>
            <button
              type="button"
              onClick={copyEmail}
              aria-label={`${h.copyEmail}: ${GENERAL_CONTACT.email}`}
              className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-[#C9DAFF] bg-[#F5F8FF] px-2 text-[10.8px] font-bold text-[#145BFF] hover:bg-[#E7F0FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145BFF]/40 cursor-pointer"
            >
              {emailCopied ? <Check size={12} className="text-[#2F7A0A]" aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
              <span aria-live="polite">{emailCopied ? h.emailCopied : h.copyEmail}</span>
            </button>
          </div>

          <button type="button" onClick={onSchedule} className={option}>
            <span className={optionIcon}><CalendarCheck size={14} aria-hidden="true" /></span>
            <span className="min-w-0 leading-tight">
              <span className="block">{h.schedule}</span>
              <span className="block truncate text-[10.8px] font-medium text-[#475569]">{h.scheduleSub}</span>
            </span>
          </button>
        </div>
      </Card>

      <div className="flex flex-col gap-1.5">
        {offices.map((o, i) => (
          <div key={o.id} className={cx('flex items-start gap-2.5 rounded-2xl border bg-white p-2.5', i === 0 ? 'border-[#9DBBFF]' : 'border-[#DCE7F5]')}>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#145BFF]"><MapPin size={14} aria-hidden="true" /></span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 text-[12.5px] font-bold text-[#08162D]">
                {o.designation[ctx.locale]} {o.id === 'usa' ? <UsFlag /> : <IndiaFlag />}
                {i === 0 && indiaFirst && <span className="rounded-md bg-[#EEF4FF] px-1.5 py-0.5 text-[9.5px] font-bold text-[#145BFF]">{h.suggested}</span>}
              </div>
              <address className="mt-0.5 text-[11.3px] not-italic leading-[1.45] text-[#475569]">
                {o.addressLines.map((line) => <span key={line} className="block">{line}</span>)}
              </address>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11.5px] font-bold">
                <a href={o.phoneHref} className="inline-flex items-center gap-1 text-[#145BFF] hover:underline">
                  <Phone size={12} aria-hidden="true" />{o.phoneDisplay}
                </a>
                <a href={getOfficeMapsUrl(o)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#145BFF] hover:underline">
                  {h.directions} <ExternalLink size={11} aria-hidden="true" /><span className="sr-only"> {h.newTab}</span>
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* --------------------------------------------------------- Catalog browser */

export function CatalogBrowser({
  copy, onDemo, initialCategory,
}: { copy: ConsultantCopy; onDemo: (p: ChatProductCard) => void; initialCategory?: string }) {
  const { categories, failed } = useCatalog();
  const [active, setActive] = useState<string | null>(initialCategory ?? null);
  const [query, setQuery] = useState('');
  const [all, setAll] = useState(Boolean(initialCategory));

  const total = categories?.reduce((n, c) => n + c.products.length, 0) ?? 0;
  const current = categories?.find((c) => c.id === (active ?? categories[0]?.id));
  const list = useMemo(() => {
    if (!categories) return [];
    const q = query.trim().toLowerCase();
    if (q) {
      return categories
        .flatMap((c) => c.products)
        .filter((p) => `${p.name} ${p.summary} ${p.categoryName}`.toLowerCase().includes(q));
    }
    return current?.products ?? [];
  }, [categories, current, query]);
  const shown = all ? list : list.slice(0, 4);

  if (failed) return <Note tone="warn">{copy.catalog.error}</Note>;
  if (!categories) {
    return (
      <p className="flex items-center gap-2 text-[11.5px] text-[#64748B]">
        <LoaderCircle size={14} className="animate-spin" aria-hidden="true" />{copy.catalog.loading}
      </p>
    );
  }

  return (
    <Card>
      <p className="text-[12px] text-[#334155]">{fill(copy.catalog.intro, { count: total, categories: categories.length })}</p>
      <label className="relative mt-2 block">
        <span className="sr-only">{copy.catalog.search}</span>
        <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" aria-hidden="true" />
        <input className={cx(inputClass, 'pl-8')} value={query} onChange={(e) => { setQuery(e.target.value); setAll(false); }} placeholder={copy.catalog.search} />
      </label>
      {!query && (
        <div className="mt-2 flex flex-wrap gap-1.5" role="tablist">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={current?.id === c.id}
              onClick={() => { setActive(c.id); setAll(false); }}
              className={chip(current?.id === c.id)}
            >
              {c.name} <span className="text-[10px] opacity-70">{c.products.length}</span>
            </button>
          ))}
        </div>
      )}
      <div className="mt-2 flex flex-col gap-1.5">
        {shown.length === 0 && <p className="text-[11.5px] text-[#64748B]">{copy.catalog.noResults}</p>}
        {shown.map((p) => (
          <div key={p.slug} className="flex items-center gap-2 rounded-xl border border-[#DCE7F5] p-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#145BFF]">
              <SoftwareIcon name={p.icon} size={14} aria-hidden="true" />
            </span>
            <Link href={p.href} className="min-w-0 flex-1 text-[12px] font-bold leading-tight text-[#08162D] hover:text-[#145BFF]">
              {p.name}
              <span className="mt-0.5 block truncate text-[10.5px] font-medium text-[#64748B]">{p.summary}</span>
            </Link>
            <button
              type="button"
              onClick={() => onDemo(p)}
              className={cx(btn, 'h-7 px-2.5 text-[11px]')}
            >
              {copy.product.demo}
            </button>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between text-[11px] text-[#64748B]">
        <span>{fill(copy.catalog.showing, { shown: shown.length, total: list.length })}</span>
        <span className="flex items-center gap-3">
          {!all && list.length > shown.length && (
            <button type="button" onClick={() => setAll(true)} className="font-bold text-[#145BFF] hover:underline cursor-pointer">{copy.catalog.viewAll}</button>
          )}
          {!query && current && (
            <Link href={current.href} className="font-bold text-[#145BFF] hover:underline">{fill(copy.catalog.category, { name: current.name })}</Link>
          )}
        </span>
      </div>
    </Card>
  );
}

/* --------------------------------------------------------- Language picker */

export function LanguagePicker({
  copy, value, onPick,
}: { copy: ConsultantCopy; value: ChatLanguageCode; onPick: (code: ChatLanguageCode) => void }) {
  return (
    <Card>
      <h4 className="flex items-center gap-1.5 text-[13.5px] font-bold text-[#08162D]"><Languages size={15} aria-hidden="true" />{copy.languagePicker.title}</h4>
      <p className="mt-0.5 text-[11.5px] text-[#64748B]">{copy.languagePicker.sub}</p>
      <div className="mt-2 grid grid-cols-2 gap-1.5 min-[400px]:grid-cols-4" role="radiogroup" aria-label={copy.languagePicker.title}>
        {CHAT_LANGUAGES.map((l) => (
          <button
            key={l.code}
            type="button"
            role="radio"
            aria-checked={value === l.code}
            lang={l.code}
            onClick={() => onPick(l.code)}
            className={cx(chip(value === l.code), 'justify-center')}
          >
            {l.label}
          </button>
        ))}
      </div>
      <div className="mt-2"><Note>{copy.languagePicker.note}</Note></div>
    </Card>
  );
}

