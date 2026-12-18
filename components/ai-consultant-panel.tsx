'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  CHAT_LANGUAGES, CHAT_LANGUAGE_CODES, type ChatAction, type ChatLanguageCode, type ChatProductCard,
  type ChatRecommendation, type ChatReplyPayload,
} from '@/lib/chat/shared';
import type { SoftwareCategoryId } from '@/lib/software/types';
import { fill, getCopy } from './ai-consultant/copy';
import { isIndiaTimezone, isPromptAction, type PanelAction, type RequestContext } from './ai-consultant/data';
import { CallbackForm, ConsultationForm, DemoFlow, QuoteForm, SupportForm } from './ai-consultant/forms';
import { BrandFooter, Composer, Dashboard, MenuSheet, PanelHeader, Sidebar } from './ai-consultant/shell';
import { BotBubble, BotRow, UserBubble, btn, cx } from './ai-consultant/ui';
import {
  ActionButtons, CatalogBrowser, HandoffCard, LanguagePicker, ProductCards, RecommendationCard, Suggestions,
} from './ai-consultant/widgets';
import { ListenButton, useSpeakText, voiceLanguageFor, type VoiceLanguage } from './ai-consultant/voice';

type Widget = 'demo' | 'consultation' | 'quote' | 'support' | 'callback' | 'handoff' | 'catalog' | 'language';

type ChatItem =
  | { id: string; kind: 'user'; text: string }
  | {
      id: string;
      kind: 'bot';
      text: string;
      products?: ChatProductCard[];
      recommendation?: ChatRecommendation | null;
      suggestions?: string[];
      actions?: ChatAction[];
    }
  | {
      id: string;
      kind: 'widget';
      widget: Widget;
      intro?: string;
      preselect?: { slug: string; category: SoftwareCategoryId };
      /** Catalog opened on this category. */
      category?: string;
    }
  | { id: string; kind: 'error'; text: string; retry: string };

type WidgetItem = Extract<ChatItem, { kind: 'widget' }>;

interface AIConsultantPanelProps {
  open: boolean;
  onClose: () => void;
  locale: string;
}

const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;

const isLanguageCode = (v: string): v is ChatLanguageCode => (CHAT_LANGUAGE_CODES as string[]).includes(v);

/**
 * HyperCode AI Business Consultant 2.1 panel. It stays mounted after the first
 * open, so closing or minimizing keeps the conversation for this page session.
 */
export default function AIConsultantPanel({ open, onClose, locale }: AIConsultantPanelProps) {
  const uiLocale: 'en' | 'es' = locale === 'es' ? 'es' : 'en';
  const copy = getCopy(uiLocale);
  const india = useMemo(isIndiaTimezone, []);

  const [sessionId, setSessionId] = useState(newId);
  const [items, setItems] = useState<ChatItem[]>([]);
  const [view, setView] = useState<'home' | 'chat'>('home');
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [activeNav, setActiveNav] = useState<PanelAction | null>('home');
  const [chatLanguage, setChatLanguage] = useState<ChatLanguageCode>(uiLocale);
  const [voiceLang, setVoiceLang] = useState<VoiceLanguage>(() => voiceLanguageFor(uiLocale, india));
  const speech = useSpeakText();
  const { stop: stopSpeech } = speech;

  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<ChatItem[]>(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  // Reading aloud stops when the panel closes or minimizes.
  useEffect(() => {
    if (!open) stopSpeech();
  }, [open, stopSpeech]);

  const goHome = useCallback(() => {
    setView('home');
    setActiveNav('home');
    bodyRef.current?.scrollTo({ top: 0 });
  }, []);
  const askQuestion = useCallback(() => {
    setActiveNav('chat');
    inputRef.current?.focus();
  }, []);

  const ctx: RequestContext = useMemo(
    () => ({ sessionId, locale: uiLocale, chatLanguage, goHome, askQuestion }),
    [sessionId, uiLocale, chatLanguage, goHome, askQuestion],
  );

  // Keep the newest message in view; tall cards scroll to their top instead.
  useEffect(() => {
    if (view !== 'chat') return;
    const el = bodyRef.current;
    if (!el) return;
    const frame = requestAnimationFrame(() => {
      const last = el.querySelector<HTMLElement>('[data-last="true"]');
      if (last && last.offsetHeight > el.clientHeight * 0.7) {
        el.scrollTo({ top: last.offsetTop - 12, behavior: 'smooth' });
      } else {
        el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [items, typing, view]);

  // Focus the input when the panel opens.
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 120);
    return () => window.clearTimeout(t);
  }, [open]);

  // Escape closes the menu first, then the panel.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (sheetOpen) setSheetOpen(false);
      else onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, sheetOpen, onClose]);

  // Expanded mode is desktop-only: leave it when the window gets narrow.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => {
      if (!mq.matches) setExpanded(false);
    };
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const push = useCallback((...next: ChatItem[]) => {
    setItems((prev) => [...prev, ...next]);
    setView('chat');
  }, []);

  const sendMessage = useCallback(
    async (raw: string) => {
      const text = raw.trim().slice(0, 2000);
      if (!text || typing) return;
      setInput('');
      setSheetOpen(false);
      setActiveNav('chat');

      const history = itemsRef.current
        .filter((m): m is Extract<ChatItem, { kind: 'user' | 'bot' }> => m.kind === 'user' || m.kind === 'bot')
        .slice(-12)
        .map((m) => ({ role: m.kind === 'user' ? 'user' : 'assistant', content: m.text.slice(0, 4000) }));

      push({ id: newId(), kind: 'user', text });
      setTyping(true);
      try {
        const res = await fetch('/api/chat/message', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ session_id: sessionId, message: text, language: uiLocale, reply_language: chatLanguage, history }),
        });
        const data = (await res.json().catch(() => null)) as (ChatReplyPayload & { error?: string }) | null;
        if (!res.ok || !data?.success) throw new Error(data?.error || String(res.status));
        push({
          id: newId(),
          kind: 'bot',
          text: data.message.replace(/\*\*/g, ''),
          products: data.products,
          recommendation: data.recommendation,
          suggestions: data.suggestions,
          actions: data.actions,
        });
      } catch {
        push({ id: newId(), kind: 'error', text: copy.errorGeneric, retry: text });
      } finally {
        setTyping(false);
      }
    },
    [typing, push, sessionId, uiLocale, chatLanguage, copy.errorGeneric],
  );

  const openWidget = useCallback(
    (widget: Widget, extra: Partial<Omit<WidgetItem, 'id' | 'kind' | 'widget'>> = {}) => {
      setSheetOpen(false);
      push({ id: newId(), kind: 'widget', widget, ...extra });
    },
    [push],
  );

  const pickLanguage = useCallback(
    (code: ChatLanguageCode) => {
      setChatLanguage(code);
      setVoiceLang(voiceLanguageFor(code, india));
      const label = CHAT_LANGUAGES.find((l) => l.code === code)?.label ?? code;
      push({ id: newId(), kind: 'bot', text: fill(copy.languagePicker.confirm, { language: label }) });
    },
    [push, copy.languagePicker.confirm, india],
  );

  const onAction = useCallback(
    (action: PanelAction) => {
      setSheetOpen(false);
      if (action !== 'menu' && action !== 'language') setActiveNav(action);
      if (isPromptAction(action)) {
        void sendMessage(copy.prompts[action]);
        return;
      }
      switch (action) {
        case 'demo':
          openWidget('demo', { intro: copy.demo.intro });
          return;
        case 'consultation':
          openWidget('consultation', { intro: copy.consultation.intro });
          return;
        case 'quote':
          openWidget('quote', { intro: copy.quote.intro });
          return;
        case 'catalog':
        case 'industry':
          openWidget('catalog');
          return;
        case 'support':
          openWidget('support');
          return;
        case 'expert':
        case 'contact':
          openWidget('handoff');
          return;
        case 'language':
          openWidget('language');
          return;
        case 'menu':
          setView('home');
          setSheetOpen(true);
          return;
        case 'chat':
          if (itemsRef.current.length) setView('chat');
          inputRef.current?.focus();
          return;
        case 'home':
          goHome();
          return;
      }
    },
    [copy, openWidget, sendMessage, goHome],
  );

  const onChatAction = useCallback((a: ChatAction) => onAction(a), [onAction]);

  const onProductDemo = useCallback(
    (p: ChatProductCard) => openWidget('demo', { intro: copy.demo.intro, preselect: { slug: p.slug, category: p.category } }),
    [openWidget, copy.demo.intro],
  );

  const startOver = () => {
    setItems([]);
    setInput('');
    setTyping(false);
    setSheetOpen(false);
    setView('home');
    setActiveNav('home');
    stopSpeech();
    setSessionId(newId());
    bodyRef.current?.scrollTo({ top: 0 });
  };

  const renderWidget = (item: WidgetItem): ReactNode => {
    switch (item.widget) {
      case 'demo':
        return <DemoFlow copy={copy} ctx={ctx} preselect={item.preselect} />;
      case 'consultation':
        return <ConsultationForm copy={copy} ctx={ctx} />;
      case 'quote':
        return <QuoteForm copy={copy} ctx={ctx} />;
      case 'support':
        return <SupportForm copy={copy} ctx={ctx} />;
      case 'callback':
        return <CallbackForm copy={copy} ctx={ctx} />;
      case 'handoff':
        return (
          <HandoffCard
            copy={copy}
            ctx={ctx}
            onSchedule={() => onAction('consultation')}
            onCallback={() => openWidget('callback')}
          />
        );
      case 'catalog':
        return <CatalogBrowser copy={copy} onDemo={onProductDemo} initialCategory={item.category} />;
      case 'language':
        return <LanguagePicker copy={copy} value={chatLanguage} onPick={pickLanguage} />;
    }
  };

  const renderItem = (item: ChatItem, isLast: boolean): ReactNode => {
    switch (item.kind) {
      case 'user':
        return <UserBubble>{item.text}</UserBubble>;
      case 'error':
        return (
          <BotRow>
            <div className="flex flex-col items-start gap-1.5" role="alert">
              <BotBubble>{item.text}</BotBubble>
              <button type="button" onClick={() => sendMessage(item.retry)} className={cx(btn, 'h-8 text-[11.5px]')}>
                <RotateCcw size={13} aria-hidden="true" />{copy.retry}
              </button>
            </div>
          </BotRow>
        );
      case 'bot':
        return (
          <div className="flex flex-col gap-2">
            <BotRow><BotBubble>{item.text}</BotBubble></BotRow>
            {speech.supported && (
              <div className="-mt-1 pl-[34px]">
                <ListenButton
                  copy={copy}
                  playing={speech.speakingId === item.id}
                  onToggle={() => (speech.speakingId === item.id ? speech.stop() : speech.speak(item.id, item.text, voiceLanguageFor(chatLanguage, india)))}
                />
              </div>
            )}
            {item.recommendation && (
              <div className="pl-[34px]"><RecommendationCard rec={item.recommendation} copy={copy} /></div>
            )}
            {item.products && item.products.length > 0 && (
              <div className="pl-[34px]">
                <ProductCards
                  products={item.products}
                  copy={copy}
                  onDemo={onProductDemo}
                  onConsult={() => onAction('consultation')}
                  onViewCategory={(category) => openWidget('catalog', { category })}
                />
              </div>
            )}
            {item.actions && item.actions.length > 0 && (
              <div className="pl-[34px]"><ActionButtons actions={item.actions} copy={copy} onAction={onChatAction} /></div>
            )}
            {isLast && !typing && item.suggestions && item.suggestions.length > 0 && (
              <div className="pl-[34px]"><Suggestions items={item.suggestions} onPick={sendMessage} /></div>
            )}
          </div>
        );
      case 'widget':
        return (
          <div className="flex flex-col gap-2">
            {item.intro && <BotRow><BotBubble>{item.intro}</BotBubble></BotRow>}
            <BotRow wide>{renderWidget(item)}</BotRow>
          </div>
        );
    }
  };

  const hasConversation = items.length > 0;

  const body = (
    <div
      ref={bodyRef}
      className="relative flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto overscroll-contain bg-[#F6F9FD] px-3.5 py-3"
      aria-live={view === 'chat' ? 'polite' : undefined}
      aria-busy={typing}
    >
      {view === 'home' && (
        <Dashboard
          copy={copy}
          onAction={onAction}
          onOpenMenu={() => setSheetOpen(true)}
          onContinue={hasConversation ? () => setView('chat') : undefined}
        />
      )}
      {/* The conversation stays mounted while the dashboard shows, so forms keep their progress and results. */}
      <div className={view === 'home' ? 'hidden' : 'contents'}>
          {items.map((item, i) => (
            <div key={item.id} data-last={i === items.length - 1 ? 'true' : undefined}>
              {renderItem(item, i === items.length - 1)}
            </div>
          ))}
          {typing && (
            <BotRow>
              <div
                className="inline-flex items-center gap-1 rounded-[16px_16px_16px_6px] border border-[#DCE7F5] bg-white px-3 py-3"
                role="status"
                aria-label={copy.typing}
              >
                {[0, 1, 2].map((d) => (
                  <i key={d} className="h-1.5 w-1.5 rounded-full bg-[#94A3B8] motion-safe:animate-bounce" style={{ animationDelay: `${d * 140}ms` }} />
                ))}
              </div>
            </BotRow>
          )}
      </div>
    </div>
  );

  const main = (
    <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
      {body}
      <Composer
        copy={copy}
        mode={view}
        value={input}
        onChange={setInput}
        onSubmit={() => sendMessage(input)}
        disabled={typing}
        inputRef={inputRef}
        onAction={onAction}
        onStartOver={startOver}
        language={chatLanguage}
        onLanguage={(code) => {
          if (code === 'more') onAction('language');
          else if (isLanguageCode(code)) pickLanguage(code);
        }}
        open={open}
        voiceLang={voiceLang}
        onVoiceLang={setVoiceLang}
      />
      {sheetOpen && <MenuSheet copy={copy} onAction={onAction} onClose={() => setSheetOpen(false)} />}
    </div>
  );

  return (
    <>
      {expanded && open && (
        <button
          type="button"
          tabIndex={-1}
          aria-label={copy.restore}
          onClick={() => setExpanded(false)}
          className="fixed inset-0 hidden cursor-default bg-[#08162D]/45 backdrop-blur-[2px] pointer-events-auto lg:block"
        />
      )}
      <div
        role="dialog"
        aria-labelledby="hc-ai-title"
        hidden={!open}
        className={cx(
          'fixed inset-0 h-[100dvh] flex-col overflow-hidden bg-white pointer-events-auto',
          'sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[760px] sm:max-h-[calc(100dvh-48px)] sm:w-[440px] sm:max-w-[calc(100vw-48px)]',
          'sm:rounded-[24px] sm:border sm:border-[#DCE7F5] sm:shadow-[0_30px_80px_-20px_rgba(10,31,107,.45)]',
          expanded && 'lg:bottom-1/2 lg:right-1/2 lg:w-[min(1060px,calc(100vw-64px))] lg:max-w-none lg:translate-x-1/2 lg:translate-y-1/2',
          open ? 'flex' : 'hidden',
        )}
      >
        <PanelHeader
          copy={copy}
          expanded={expanded}
          canExpand
          onExpand={() => setExpanded((e) => !e)}
          onMinimize={onClose}
          onClose={onClose}
          onLanguage={() => onAction('language')}
        />

        {expanded ? (
          <div className="flex min-h-0 flex-1">
            <Sidebar copy={copy} active={view === 'home' ? 'home' : activeNav} onAction={onAction} language={chatLanguage} onLanguage={() => onAction('language')} />
            {main}
          </div>
        ) : (
          main
        )}

        <BrandFooter copy={copy} />
      </div>
    </>
  );
}
