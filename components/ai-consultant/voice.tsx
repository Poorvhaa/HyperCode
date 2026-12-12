'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Globe, Mic, MicOff, RotateCcw, ShieldCheck, Square, Volume2, VolumeX, WifiOff, X } from 'lucide-react';
import type { ChatLanguageCode } from '@/lib/chat/shared';
import { fill, type ConsultantCopy } from './copy';
import { btn, cx } from './ui';

/**
 * Voice input through the browser's built-in speech recognition (Web Speech
 * API). No audio is recorded or stored by HyperCode, nothing is sent
 * automatically, and the microphone is released when listening stops.
 */

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}
type RecognitionCtor = new () => SpeechRecognitionLike;

function getRecognition(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const VOICE_LANGUAGES = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-IN', label: 'English (India)' },
  { code: 'hi-IN', label: 'हिंदी · Hindi' },
  { code: 'gu-IN', label: 'ગુજરાતી · Gujarati' },
  { code: 'es-ES', label: 'Español' },
  { code: 'ar-SA', label: 'العربية · Arabic' },
  { code: 'fr-FR', label: 'Français' },
  { code: 'de-DE', label: 'Deutsch' },
  { code: 'pt-BR', label: 'Português' },
] as const;
export type VoiceLanguage = (typeof VOICE_LANGUAGES)[number]['code'];

/** Voice language that matches the chat language (English follows the visitor's time zone). */
export function voiceLanguageFor(chat: ChatLanguageCode, indiaTimezone: boolean): VoiceLanguage {
  const map: Record<ChatLanguageCode, VoiceLanguage> = {
    en: indiaTimezone ? 'en-IN' : 'en-US', hi: 'hi-IN', gu: 'gu-IN', es: 'es-ES', ar: 'ar-SA', fr: 'fr-FR', de: 'de-DE', pt: 'pt-BR',
  };
  return map[chat];
}

export type VoiceError = 'permission' | 'noSpeech' | 'noMic' | 'network' | 'language' | 'generic';

const ERROR_MAP: Record<string, VoiceError> = {
  'not-allowed': 'permission',
  'service-not-allowed': 'permission',
  'no-speech': 'noSpeech',
  'audio-capture': 'noMic',
  network: 'network',
  'language-not-supported': 'language',
  'bad-grammar': 'generic',
};

const MAX_SECONDS = 60;
/** Only one recognition session runs at a time across the page. */
let activeRecognition: SpeechRecognitionLike | null = null;

export function useVoiceInput(onText: (text: string) => void) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [finalText, setFinalText] = useState('');
  const [interim, setInterim] = useState('');
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<VoiceError | null>(null);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const cancelled = useRef(false);
  const textRef = useRef('');
  const onTextRef = useRef(onText);
  useEffect(() => {
    onTextRef.current = onText;
  }, [onText]);

  useEffect(() => {
    setSupported(getRecognition() !== null);
  }, []);

  useEffect(() => {
    if (!listening) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [listening]);

  const stop = useCallback(() => {
    recRef.current?.stop();
  }, []);

  useEffect(() => {
    if (listening && seconds >= MAX_SECONDS) stop();
  }, [listening, seconds, stop]);

  const cancel = useCallback(() => {
    cancelled.current = true;
    recRef.current?.abort();
  }, []);

  const start = useCallback((lang: string) => {
    const Ctor = getRecognition();
    if (!Ctor) return;
    activeRecognition?.abort();
    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    cancelled.current = false;
    textRef.current = '';
    setFinalText('');
    setInterim('');
    setSeconds(0);
    setError(null);

    rec.onresult = (e) => {
      if (recRef.current !== rec) return;
      let done = '';
      let pending = '';
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) done += r[0].transcript;
        else pending += r[0].transcript;
      }
      textRef.current = done;
      setFinalText(done);
      setInterim(pending);
    };
    rec.onerror = (e) => {
      if (recRef.current !== rec || e.error === 'aborted') return;
      setError(ERROR_MAP[e.error] ?? 'generic');
    };
    rec.onend = () => {
      if (activeRecognition === rec) activeRecognition = null;
      // A newer session (for example after a language change) replaced this one.
      if (recRef.current !== rec) return;
      recRef.current = null;
      setListening(false);
      setInterim('');
      const text = textRef.current.trim();
      if (!cancelled.current && text) onTextRef.current(text);
    };

    recRef.current = rec;
    activeRecognition = rec;
    try {
      rec.start();
      setListening(true);
    } catch {
      setError('generic');
    }
  }, []);

  // Release the microphone if the component goes away mid-recognition.
  useEffect(() => () => recRef.current?.abort(), []);

  return { supported, listening, finalText, interim, seconds, error, clearError: () => setError(null), start, stop, cancel };
}

/* --------------------------------------------------------------- UI pieces */

const ERROR_ICON: Record<VoiceError, typeof Mic> = {
  permission: MicOff, noSpeech: VolumeX, noMic: MicOff, network: WifiOff, language: Globe, generic: MicOff,
};

/** Languages offered when the chosen one is not available: never the one that just failed. */
const FALLBACK_LANGUAGES: VoiceLanguage[] = ['en-IN', 'hi-IN', 'en-US'];

export function VoiceErrorNote({
  error, copy, current, languageLabel, onRetry, onDismiss, onSwitch,
}: {
  error: VoiceError;
  copy: ConsultantCopy;
  current: VoiceLanguage;
  languageLabel: string;
  onRetry: () => void;
  onDismiss: () => void;
  onSwitch: (lang: VoiceLanguage) => void;
}) {
  const [title, body] = copy.voice.errors[error];
  const Icon = ERROR_ICON[error];
  const tone = error === 'noSpeech' || error === 'language' ? 'border-[#F5E2AE] bg-[#FFF8E6] text-[#7A5200]' : 'border-rose-200 bg-rose-50 text-rose-800';
  return (
    <div role="alert" className={cx('flex items-start gap-2 rounded-xl border px-2.5 py-2 text-[11.3px] leading-[1.45]', tone)}>
      <Icon size={14} className="mt-px shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <b>{fill(title, { language: languageLabel })}</b> {fill(body, { language: languageLabel })}
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {error === 'language' ? (
            <>
              {FALLBACK_LANGUAGES.filter((l) => l !== current).slice(0, 2).map((l) => (
                <button key={l} type="button" onClick={() => onSwitch(l)} className={cx(btn, 'h-7 px-2.5 text-[11px]')}>
                  {fill(copy.voice.useLanguage, { language: VOICE_LANGUAGES.find((v) => v.code === l)?.label ?? l })}
                </button>
              ))}
            </>
          ) : (
            error !== 'permission' && (
              <button type="button" onClick={onRetry} className={cx(btn, 'h-7 px-2.5 text-[11px]')}>
                <RotateCcw size={12} aria-hidden="true" />{copy.voice.retry}
              </button>
            )
          )}
        </div>
      </div>
      <button type="button" onClick={onDismiss} aria-label={copy.voice.dismiss} className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md opacity-70 hover:opacity-100 cursor-pointer">
        <X size={13} aria-hidden="true" />
      </button>
    </div>
  );
}

export function VoiceDisclosure({ copy }: { copy: ConsultantCopy }) {
  return (
    <p className="flex items-start gap-1.5 text-[10.3px] leading-[1.4] text-[#64748B]">
      <ShieldCheck size={12} className="mt-px shrink-0 text-[#94A3B8]" aria-hidden="true" />
      <span>{copy.voice.disclosure}</span>
    </p>
  );
}

/** The listening bar: live text, timer, language, Cancel and Stop. */
export function VoiceBar({
  copy, seconds, finalText, interim, language, onLanguage, onCancel, onStop,
}: {
  copy: ConsultantCopy;
  seconds: number;
  finalText: string;
  interim: string;
  language: VoiceLanguage;
  onLanguage: (lang: VoiceLanguage) => void;
  onCancel: () => void;
  onStop: () => void;
}) {
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-[#C9DAFF] bg-[linear-gradient(180deg,#F5F8FF,#FFFFFF)] px-2.5 py-2">
      <div className="flex items-center gap-2 text-[11.8px] font-extrabold text-[#0A1F6B]" role="status" aria-live="polite">
        <span className="h-[9px] w-[9px] shrink-0 rounded-full bg-[#E11D48] shadow-[0_0_0_4px_rgba(225,29,72,.18)] motion-safe:animate-pulse" aria-hidden="true" />
        {copy.voice.listening}
        <span className="ml-1 text-[11px] font-extrabold tabular-nums text-[#64748B]">{time}</span>
        <label className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#EEF4FF] py-0.5 pl-2 pr-1 text-[10.8px] font-bold text-[#145BFF]">
          <Globe size={11} aria-hidden="true" />
          <span className="sr-only">{copy.voice.language}</span>
          <select
            value={language}
            onChange={(e) => onLanguage(e.target.value as VoiceLanguage)}
            className="max-w-[128px] cursor-pointer bg-transparent text-[10.8px] font-bold text-[#145BFF] outline-none"
          >
            {VOICE_LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
        </label>
      </div>
      <div className="flex h-[26px] items-center gap-[3px]" aria-hidden="true">
        {Array.from({ length: 30 }, (_, i) => (
          <i
            key={i}
            className="w-[3px] rounded-[3px] bg-[linear-gradient(180deg,#145BFF,#48B900)] motion-safe:animate-pulse"
            style={{ height: `${6 + ((i * 7) % 20)}px`, animationDelay: `${(i % 6) * 120}ms` }}
          />
        ))}
      </div>
      <div dir="auto" className="min-h-[18px] text-[12.8px] leading-[1.45] text-[#08162D]" aria-live="polite">
        {finalText}
        {interim && <i className="text-[#64748B]">{finalText ? ' ' : ''}{interim}</i>}
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={onCancel} className={btn}>
          <X size={14} aria-hidden="true" />{copy.voice.cancel}
        </button>
        <button
          type="button"
          onClick={onStop}
          aria-label={copy.voice.stopLabel}
          className="inline-flex h-9 min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-0 bg-[#E11D48] px-3.5 text-[12.5px] font-bold text-white transition-colors hover:bg-[#BE123C] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D48]/40 focus-visible:ring-offset-1"
        >
          <Square size={13} aria-hidden="true" />{copy.voice.stop}
        </button>
      </div>
      <VoiceDisclosure copy={copy} />
    </div>
  );
}

/** Small mic used inside free-text form fields. Appends the spoken text to the field. */
export function FieldMic({
  copy, lang, onText,
}: { copy: ConsultantCopy; lang: VoiceLanguage; onText: (text: string) => void }) {
  const voice = useVoiceInput(onText);
  if (!voice.supported) return null;
  return (
    <button
      type="button"
      onClick={() => (voice.listening ? voice.stop() : voice.start(lang))}
      aria-pressed={voice.listening}
      aria-label={voice.listening ? copy.voice.stopLabel : copy.voice.fieldMic}
      title={voice.listening ? copy.voice.stopLabel : copy.voice.fieldMic}
      className={cx(
        'absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-lg cursor-pointer',
        voice.listening ? 'bg-[#E11D48] text-white motion-safe:animate-pulse' : 'bg-[#EEF4FF] text-[#145BFF] hover:bg-[#DCE7FF]',
      )}
    >
      {voice.listening ? <Square size={12} aria-hidden="true" /> : <Mic size={14} aria-hidden="true" />}
    </button>
  );
}

/* ----------------------------------------------------------- Text to speech */

let speakingOwner: string | null = null;

/** Reads bot answers aloud with the browser's own voices. Never starts on its own. */
export function useSpeakText() {
  const [supported, setSupported] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  useEffect(() => {
    setSupported(typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window);
  }, []);

  const stop = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    speakingOwner = null;
    setSpeakingId(null);
  }, []);

  const speak = useCallback((id: string, text: string, lang: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang.replace('_', '-').toLowerCase().startsWith(lang.toLowerCase().slice(0, 2)));
    if (voice) u.voice = voice;
    u.onend = () => {
      if (speakingOwner === id) {
        speakingOwner = null;
        setSpeakingId(null);
      }
    };
    u.onerror = u.onend;
    speakingOwner = id;
    setSpeakingId(id);
    window.speechSynthesis.speak(u);
  }, []);

  useEffect(() => () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && speakingOwner) window.speechSynthesis.cancel();
  }, []);

  return { supported, speakingId, speak, stop };
}

export function ListenButton({
  playing, onToggle, copy,
}: { playing: boolean; onToggle: () => void; copy: ConsultantCopy }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={playing}
      aria-label={playing ? copy.listen.stopLabel : copy.listen.label}
      className="inline-flex h-6 items-center gap-1 rounded-full border border-[#DCE7F5] bg-white px-2 text-[10.8px] font-bold text-[#475569] hover:border-[#9DBBFF] hover:text-[#145BFF] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145BFF]/40"
    >
      {playing ? <Square size={11} className="text-[#E11D48]" aria-hidden="true" /> : <Volume2 size={13} className="text-[#145BFF]" aria-hidden="true" />}
      {playing ? copy.listen.stop : copy.listen.play}
    </button>
  );
}
