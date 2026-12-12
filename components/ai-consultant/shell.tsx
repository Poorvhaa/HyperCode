'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight, CalendarCheck, CheckCircle2, ChevronDown, ChevronRight, Grid2x2, Headset, Home, Languages, Layers, LayoutGrid, LifeBuoy,
  Maximize2, Mic, Minimize2, Minus, MessageSquare, MessagesSquare, RotateCcw, ScanLine, Search, Send, ShieldCheck, Sparkles, Store, Calculator, X,
} from 'lucide-react';
import { Link } from '@/i18n/routing';
import { CHAT_LANGUAGES, type ChatLanguageCode } from '@/lib/chat/shared';
import type { ConsultantCopy } from './copy';
import { MENU_GROUPS, TILES, type PanelAction } from './data';
import { GRADIENT, HEADER_GRADIENT, IndiaFlag, UsFlag, cx } from './ui';
import { VOICE_LANGUAGES, VoiceBar, VoiceErrorNote, useVoiceInput, type VoiceLanguage } from './voice';

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145BFF]/40';

/* ----------------------------------------------------------------- Header */

export function PanelHeader({
  copy, expanded, canExpand, onExpand, onMinimize, onClose, onLanguage,
}: {
  copy: ConsultantCopy;
  expanded: boolean;
  canExpand: boolean;
  onExpand: () => void;
  onMinimize: () => void;
  onClose: () => void;
  onLanguage: () => void;
}) {
  const ctrl = cx('flex h-9 w-9 items-center justify-center rounded-[10px] text-white/85 hover:bg-white/12 hover:text-white transition-colors cursor-pointer', FOCUS);
  return (
    <div className={cx('relative flex shrink-0 items-center gap-3 py-2.5 pl-3.5 pr-2.5 text-white', HEADER_GRADIENT)}>
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-white shadow-[0_6px_14px_-6px_rgba(0,0,0,.45)]">
        <Image src="/hypercodeit.logo.webp" alt="HyperCode" width={32} height={32} className="object-contain" priority />
        <span className={cx('absolute -bottom-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#0A1F6B] text-white', GRADIENT)}>
          <Sparkles size={10} aria-hidden="true" />
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <h2 id="hc-ai-title" className="truncate text-[13.5px] font-bold leading-tight tracking-[-0.01em] text-white">{copy.title}</h2>
        <div className="mt-0.5 flex items-center gap-2 text-[11px]">
          <span className="rounded-md bg-white/15 px-1.5 py-px text-[10px] font-extrabold tracking-[0.04em]">{copy.version}</span>
          <span className="inline-flex items-center gap-1.5 truncate font-semibold text-[#A8F07A]">
            <i className="h-[7px] w-[7px] shrink-0 rounded-full bg-[#6EE03A] shadow-[0_0_0_3px_rgba(110,224,58,.22)]" aria-hidden="true" />
            {copy.status}
          </span>
        </div>
      </div>
      <div className="flex items-center">
        <button type="button" onClick={onLanguage} className={cx(ctrl, 'sm:hidden')} aria-label={copy.language} title={copy.language}>
          <Languages size={17} aria-hidden="true" />
        </button>
        {canExpand && (
          <button type="button" onClick={onExpand} className={cx(ctrl, 'hidden lg:flex')} aria-label={expanded ? copy.restore : copy.expand} title={expanded ? copy.restore : copy.expand}>
            {expanded ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}
          </button>
        )}
        <button type="button" onClick={onMinimize} className={cx(ctrl, 'hidden sm:flex')} aria-label={copy.minimize} title={`${copy.minimize}. ${copy.kept}`}>
          <Minus size={17} aria-hidden="true" />
        </button>
        <button type="button" onClick={onClose} className={ctrl} aria-label={copy.close} title={`${copy.close}. ${copy.kept}`}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <span aria-hidden="true" className={cx('absolute inset-x-0 bottom-0 h-0.5 opacity-90', GRADIENT)} />
    </div>
  );
}

/* --------------------------------------------------------------- Branding */

export function BrandFooter({ copy }: { copy: ConsultantCopy }) {
  return (
    <div className="shrink-0 border-t border-[#DCE7F5] bg-white px-2.5 pb-1.5 pt-1 text-center leading-[1.3]">
      <div className="bg-[linear-gradient(120deg,#145BFF_0%,#1F8BFF_45%,#48B900_100%)] bg-clip-text text-[9.5px] font-extrabold tracking-[0.2em] text-transparent">
        {copy.tagline}
      </div>
      <div className="mt-px flex items-center justify-center gap-1.5 text-[10px] text-[#64748B]">
        {copy.poweredBy} <UsFlag /> {copy.and} {copy.india} <IndiaFlag />
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- Composer */

export function Composer({
  copy, mode, value, onChange, onSubmit, disabled, inputRef, onAction, onStartOver, language, onLanguage, open, voiceLang, onVoiceLang,
}: {
  copy: ConsultantCopy;
  mode: 'home' | 'chat';
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  disabled: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onAction: (a: PanelAction) => void;
  onStartOver: () => void;
  language: ChatLanguageCode;
  onLanguage: (code: ChatLanguageCode | 'more') => void;
  /** The panel is visible; listening stops as soon as it closes or minimizes. */
  open: boolean;
  voiceLang: VoiceLanguage;
  onVoiceLang: (lang: VoiceLanguage) => void;
}) {
  const [transcribed, setTranscribed] = useState(false);
  const valueRef = useRef(value);
  useEffect(() => {
    valueRef.current = value;
    if (!value) setTranscribed(false);
  }, [value]);

  // Spoken text goes into the message box for review; it is never sent automatically.
  const voice = useVoiceInput((text) => {
    const current = valueRef.current;
    onChange((current ? `${current}${current.endsWith(' ') ? '' : ' '}${text}` : text).slice(0, 2000));
    setTranscribed(true);
    window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 0);
  });
  const { cancel, listening } = voice;
  useEffect(() => {
    if (!open && listening) cancel();
  }, [open, listening, cancel]);

  const startVoice = (lang: VoiceLanguage = voiceLang) => {
    voice.clearError();
    setTranscribed(false);
    voice.start(lang);
  };
  const languageLabel = VOICE_LANGUAGES.find((l) => l.code === voiceLang)?.label ?? voiceLang;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (voice.listening) return;
    if (!disabled && value.trim()) {
      setTranscribed(false);
      onSubmit();
    }
  };

  if (voice.listening) {
    return (
      <div className="flex shrink-0 flex-col gap-1.5 border-t border-[#DCE7F5] bg-white px-3 py-2">
        <VoiceBar
          copy={copy}
          seconds={voice.seconds}
          finalText={voice.finalText}
          interim={voice.interim}
          language={voiceLang}
          onLanguage={(l) => { onVoiceLang(l); voice.start(l); }}
          onCancel={voice.cancel}
          onStop={voice.stop}
        />
      </div>
    );
  }
  const pinChip = cx('inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border border-[#DCE7F5] bg-white px-2 text-[11.5px] min-[420px]:px-2.5 font-semibold text-[#334155] hover:border-[#9DBBFF] cursor-pointer', FOCUS);
  const quickLanguages: ChatLanguageCode[] = ['en', 'hi', 'gu', 'es', 'ar'];

  return (
    <div className="flex shrink-0 flex-col gap-1.5 border-t border-[#DCE7F5] bg-white px-3 py-2">
      {mode === 'chat' && (
        <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none]">
          <button type="button" onClick={() => onAction('demo')} className={cx('inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[11.5px] font-extrabold text-white cursor-pointer min-[420px]:px-3', GRADIENT, FOCUS)}>
            <CalendarCheck size={13} aria-hidden="true" />{copy.pinned.demo}
          </button>
          <button type="button" onClick={() => onAction('expert')} className={pinChip}>
            <Headset size={13} aria-hidden="true" />{copy.pinned.expert}
          </button>
          <button type="button" onClick={() => onAction('menu')} className={pinChip} aria-haspopup="dialog">
            <Grid2x2 size={13} aria-hidden="true" /><span className="max-[419px]:sr-only">{copy.menu}</span>
          </button>
          <button
            type="button"
            onClick={onStartOver}
            className={cx('ml-auto flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#145BFF] cursor-pointer', FOCUS)}
            aria-label={copy.startOver}
            title={copy.startOver}
          >
            <RotateCcw size={14} aria-hidden="true" />
          </button>
        </div>
      )}
      {voice.error && (
        <VoiceErrorNote
          error={voice.error}
          copy={copy}
          current={voiceLang}
          languageLabel={languageLabel}
          onRetry={() => startVoice()}
          onDismiss={voice.clearError}
          onSwitch={(l) => { onVoiceLang(l); startVoice(l); }}
        />
      )}
      {transcribed && (
        <div className="flex items-center gap-1.5 text-[10.8px] font-bold text-[#2F7A0A]" role="status">
          <CheckCircle2 size={12} aria-hidden="true" />{copy.voice.ready}
          <button type="button" onClick={() => startVoice()} className={cx('ml-auto inline-flex shrink-0 items-center gap-1 text-[#145BFF] hover:underline cursor-pointer', FOCUS)}>
            <RotateCcw size={11} aria-hidden="true" />{copy.voice.again}
          </button>
        </div>
      )}
      <form onSubmit={submit} className="flex items-center gap-2">
        <label className="sr-only" htmlFor="hc-ai-input">{copy.inputLabel}</label>
        <div className="relative min-w-0 flex-1">
          <input
            id="hc-ai-input"
            ref={inputRef}
            dir="auto"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            maxLength={2000}
            autoComplete="off"
            placeholder={mode === 'home' ? copy.placeholderHome : voice.supported ? copy.placeholderVoice : copy.placeholder}
            className={cx(
              'h-[42px] w-full rounded-[14px] border border-[#DCE7F5] bg-[#F8FAFC] pl-3.5 text-[16px] text-[#08162D] placeholder:text-[#94A3B8] focus:border-[#145BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#145BFF]/15 sm:text-[13px]',
              voice.supported ? 'pr-11' : 'pr-3.5',
            )}
          />
          {voice.supported && (
            <button
              type="button"
              onClick={() => startVoice()}
              aria-label={copy.voice.start}
              title={copy.voice.start}
              className={cx('absolute right-[5px] top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-[10px] bg-[#EEF4FF] text-[#145BFF] shadow-[inset_0_0_0_1px_#C9DAFF] hover:bg-[#DCE7FF] cursor-pointer', FOCUS)}
            >
              <Mic size={17} aria-hidden="true" />
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={disabled || !value.trim()}
          aria-label={copy.send}
          title={copy.send}
          className={cx('flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[14px] bg-[#145BFF] text-white shadow-[0_8px_16px_-8px_rgba(20,91,255,.8)] hover:bg-[#0F4FE0] disabled:opacity-45 disabled:shadow-none cursor-pointer disabled:cursor-not-allowed', FOCUS)}
        >
          <Send size={17} aria-hidden="true" />
        </button>
      </form>
      {mode === 'home' && (
        <div className="flex items-center gap-1 overflow-x-auto text-[11px] text-[#64748B] [scrollbar-width:none]" role="group" aria-label={copy.language}>
          <Languages size={13} className="shrink-0" aria-hidden="true" />
          {quickLanguages.map((code) => {
            const l = CHAT_LANGUAGES.find((x) => x.code === code)!;
            return (
              <button
                key={code}
                type="button"
                lang={code}
                aria-pressed={language === code}
                onClick={() => onLanguage(code)}
                className={cx('shrink-0 rounded-full px-2 py-0.5 cursor-pointer', language === code ? 'bg-[#EEF4FF] font-bold text-[#145BFF]' : 'hover:text-[#145BFF]', FOCUS)}
              >
                {l.label}
              </button>
            );
          })}
          <button type="button" onClick={() => onLanguage('more')} className={cx('shrink-0 rounded-full px-2 py-0.5 hover:text-[#145BFF] cursor-pointer', FOCUS)} aria-label={copy.moreLanguages}>
            +{CHAT_LANGUAGES.length - quickLanguages.length}
          </button>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------- Dashboard */

export function Dashboard({
  copy, onAction, onOpenMenu, onContinue,
}: { copy: ConsultantCopy; onAction: (a: PanelAction) => void; onOpenMenu: () => void; onContinue?: () => void }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="rounded-[18px] border border-[#DCE7F5] bg-white px-3 py-2.5 text-[12.3px] leading-[1.42] text-[#334155]">
        <h3 className="mb-0.5 text-[14.5px] font-extrabold tracking-[-0.01em] text-[#08162D]">{copy.welcomeTitle}</h3>
        {copy.welcomeBody} <b className="text-[#08162D]">{copy.welcomeQuestion}</b>
      </div>

      {onContinue && (
        <button type="button" onClick={onContinue} className={cx('flex items-center gap-2 rounded-[14px] border border-[#9DBBFF] bg-[#EEF4FF] px-3 py-2 text-left text-[12.5px] font-bold text-[#145BFF] cursor-pointer', FOCUS)}>
          <MessageSquare size={15} aria-hidden="true" />{copy.continueChat}<ArrowRight size={14} className="ml-auto" aria-hidden="true" />
        </button>
      )}

      <button
        type="button"
        onClick={() => onAction('demo')}
        className={cx('flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-white shadow-[0_10px_24px_-8px_rgba(20,91,255,.55)] hover:brightness-105 transition cursor-pointer', GRADIENT, FOCUS)}
      >
        <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl bg-white/18"><CalendarCheck size={20} aria-hidden="true" /></span>
        <span className="min-w-0">
          <span className="block text-[15px] font-extrabold tracking-[-0.01em]">{copy.demoCta}</span>
          <span className="block text-[11.5px] opacity-90">{copy.demoCtaSub}</span>
        </span>
        <span className="ml-auto flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-white text-[#145BFF]"><ArrowRight size={15} aria-hidden="true" /></span>
      </button>

      <div className="grid grid-cols-2 gap-2">
        {TILES.map(({ key, icon: Icon, accent }) => {
          const [title, sub] = copy.tiles[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => onAction(key)}
              className={cx('flex min-w-0 items-center gap-2.5 rounded-[14px] border border-[#DCE7F5] bg-white px-2.5 py-1.5 text-left hover:border-[#9DBBFF] hover:shadow-[0_4px_12px_-6px_rgba(20,91,255,.35)] transition cursor-pointer', FOCUS)}
            >
              <span className={cx('flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[10px]', accent ? 'bg-[#EEF9E6] text-[#009640]' : 'bg-[#EEF4FF] text-[#145BFF]')}>
                <Icon size={16} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-[12.5px] font-bold leading-[1.2] text-[#08162D]">{title}</span>
                <span className="hidden truncate text-[10.5px] text-[#64748B] sm:block">{sub}</span>
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onOpenMenu}
        aria-haspopup="dialog"
        className={cx('flex items-center gap-2.5 rounded-[14px] border border-dashed border-[#B9CCEB] bg-white px-3 py-2 text-left hover:border-[#145BFF] cursor-pointer', FOCUS)}
      >
        <Layers size={17} className="shrink-0 text-[#145BFF]" aria-hidden="true" />
        <span className="flex min-w-0 flex-1 items-baseline gap-2">
          <span className="whitespace-nowrap text-[12.5px] font-bold text-[#08162D]">{copy.moreOptions}</span>
          <span className="truncate text-[10.8px] text-[#64748B]">{copy.moreOptionsSub}</span>
        </span>
        <ChevronDown size={15} className="shrink-0 text-[#64748B]" aria-hidden="true" />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------- Menu sheet */

export function MenuSheet({
  copy, onAction, onClose,
}: { copy: ConsultantCopy; onAction: (a: PanelAction) => void; onClose: () => void }) {
  const [open, setOpen] = useState<string>('start');
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    searchRef.current?.focus({ preventScroll: true });
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return MENU_GROUPS.flatMap((g) => g.items).filter((it) => copy.sheet.items[it.key].toLowerCase().includes(q));
  }, [query, copy]);

  const item = (key: keyof ConsultantCopy['sheet']['items'], Icon: typeof Search) => (
    <button
      key={key}
      type="button"
      onClick={() => onAction(key)}
      className={cx('flex w-full items-center gap-2.5 border-t border-[#DCE7F5] py-2.5 pl-3.5 pr-3 text-left text-[12.3px] font-semibold text-[#334155] hover:bg-[#F8FAFC] hover:text-[#145BFF] cursor-pointer', FOCUS)}
    >
      <Icon size={15} className="shrink-0 text-[#145BFF]" aria-hidden="true" />
      <span className="min-w-0 flex-1">{copy.sheet.items[key]}</span>
      <ChevronRight size={14} className="shrink-0 text-[#94A3B8]" aria-hidden="true" />
    </button>
  );

  return (
    <>
      <button type="button" aria-label={copy.dismiss} onClick={onClose} className="absolute inset-0 z-[5] bg-[#08162D]/35 cursor-default" tabIndex={-1} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="hc-ai-sheet-title"
        className="absolute inset-x-0 bottom-0 z-[6] flex max-h-[82%] flex-col gap-2 rounded-t-[22px] bg-white px-3.5 pb-3.5 pt-2 shadow-[0_-12px_30px_rgba(8,22,45,.2)]"
      >
        <span className="mx-auto mb-0.5 h-1 w-10 shrink-0 rounded-full bg-[#CBD5E1]" aria-hidden="true" />
        <div className="flex shrink-0 items-center justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#145BFF]">{copy.sheet.eyebrow}</div>
            <div id="hc-ai-sheet-title" className="text-[15px] font-extrabold text-[#08162D]">{copy.sheet.title}</div>
          </div>
          <button type="button" onClick={onClose} aria-label={copy.dismiss} className={cx('flex h-9 w-9 items-center justify-center rounded-[10px] text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer', FOCUS)}>
            <X size={17} aria-hidden="true" />
          </button>
        </div>
        <label className="relative block shrink-0">
          <span className="sr-only">{copy.sheet.search}</span>
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" aria-hidden="true" />
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.sheet.search}
            className="h-10 w-full rounded-xl border border-[#DCE7F5] bg-[#F8FAFC] pl-9 pr-3 text-[16px] focus:border-[#145BFF] focus:bg-white focus:outline-none sm:text-[12.5px]"
          />
        </label>
        <div className="flex min-h-0 flex-col gap-2 overflow-y-auto overscroll-contain">
          {results ? (
            results.length ? (
              <div className="overflow-hidden rounded-[14px] border border-[#DCE7F5] [&>button:first-child]:border-t-0">
                {results.map((it) => item(it.key, it.icon))}
              </div>
            ) : (
              <p className="px-1 py-3 text-[12px] text-[#64748B]">{copy.sheet.noResults}</p>
            )
          ) : (
            MENU_GROUPS.map((g) => {
              const isOpen = open === g.key;
              const GroupIcon = g.icon;
              return (
                <div key={g.key} className="shrink-0 overflow-hidden rounded-[14px] border border-[#DCE7F5]">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? '' : g.key)}
                    className={cx('flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-[12.8px] font-bold cursor-pointer', isOpen ? 'bg-[#EEF4FF] text-[#145BFF]' : 'text-[#08162D] hover:bg-[#F8FAFC]', FOCUS)}
                  >
                    <GroupIcon size={15} aria-hidden="true" />
                    {copy.sheet.groups[g.key]}
                    <span className="ml-auto flex items-center gap-1.5 text-[11px] font-semibold text-[#64748B]">
                      {g.items.length}
                      {isOpen ? <ChevronDown size={14} aria-hidden="true" /> : <ChevronRight size={14} aria-hidden="true" />}
                    </span>
                  </button>
                  {isOpen && g.items.map((it) => item(it.key, it.icon))}
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}

/* ---------------------------------------------------- Expanded side bar */

export function Sidebar({
  copy, active, onAction, language, onLanguage,
}: {
  copy: ConsultantCopy;
  active: PanelAction | null;
  onAction: (a: PanelAction) => void;
  language: ChatLanguageCode;
  onLanguage: () => void;
}) {
  const s = copy.side;
  const sections: { title: string; items: [PanelAction, string, typeof Home][] }[] = [
    { title: s.start, items: [['home', s.home, Home], ['chat', s.consultation, MessageSquare]] },
    { title: s.explore, items: [['catalog', s.catalog, LayoutGrid], ['services', s.services, Layers], ['industry', s.industry, Store]] },
    { title: s.plan, items: [['consultation', s.freeConsultation, MessagesSquare], ['assessment', s.assessment, ScanLine], ['quote', s.quote, Calculator]] },
    { title: s.help, items: [['support', s.support, LifeBuoy], ['expert', s.expert, Headset]] },
  ];
  const languageLabel = CHAT_LANGUAGES.find((l) => l.code === language)?.label ?? 'English';
  return (
    <nav aria-label={copy.menu} className="flex w-[236px] shrink-0 flex-col gap-1 overflow-y-auto border-r border-[#DCE7F5] bg-[#F3F7FD] px-3 py-3.5">
      <button
        type="button"
        onClick={() => onAction('demo')}
        className={cx('mb-1.5 flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-left text-[13px] font-extrabold text-white shadow-[0_10px_24px_-10px_rgba(20,91,255,.6)] cursor-pointer', GRADIENT, FOCUS)}
      >
        <span className="flex h-[30px] w-[30px] items-center justify-center rounded-[10px] bg-white/18"><CalendarCheck size={16} aria-hidden="true" /></span>
        {copy.demoCta}
      </button>
      {sections.map((sec) => (
        <div key={sec.title} className="flex flex-col gap-0.5">
          <div className="mx-2.5 mb-1 mt-2.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#94A3B8]">{sec.title}</div>
          {sec.items.map(([key, label, Icon]) => (
            <button
              key={label}
              type="button"
              aria-current={active === key ? 'page' : undefined}
              onClick={() => onAction(key)}
              className={cx(
                'flex h-9 items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[12.5px] font-semibold cursor-pointer',
                active === key ? 'border border-[#DCE7F5] bg-white text-[#145BFF] shadow-[0_1px_3px_rgba(8,22,45,.08)]' : 'text-[#334155] hover:bg-white/70',
                FOCUS,
              )}
            >
              <Icon size={15} aria-hidden="true" />{label}
            </button>
          ))}
        </div>
      ))}
      <div className="mt-auto flex gap-1.5 pt-3">
        <button type="button" onClick={onLanguage} className={cx('inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-full border border-[#DCE7F5] bg-white text-[11.5px] font-semibold text-[#334155] hover:border-[#9DBBFF] cursor-pointer', FOCUS)}>
          <Languages size={13} aria-hidden="true" />{languageLabel}
        </button>
        <Link href="/PP" className={cx('inline-flex h-8 items-center gap-1.5 rounded-full border border-[#DCE7F5] bg-white px-3 text-[11.5px] font-semibold text-[#334155] hover:border-[#9DBBFF]', FOCUS)}>
          <ShieldCheck size={13} aria-hidden="true" />{copy.privacy}
        </Link>
      </div>
    </nav>
  );
}
