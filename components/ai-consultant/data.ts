'use client';

import { useEffect, useState } from 'react';
import {
  CalendarCheck, MessagesSquare, LayoutGrid, Code, Globe, Smartphone, Megaphone, Bot, Cloud, ScanLine, Calculator, Headset,
  Sparkles, Layers, TrendingUp, Users, LifeBuoy, RotateCcw, CreditCard, Handshake, Mail, Languages,
  type LucideIcon,
} from 'lucide-react';
import type { ChatCatalogCategory, ChatLanguageCode, ChatRequestResult } from '@/lib/chat/shared';

/** Everything a tile, menu item, sidebar entry or AI suggestion can trigger. */
export type PanelAction =
  | 'demo' | 'catalog' | 'custom' | 'web' | 'mobile' | 'marketing' | 'ai' | 'cloud' | 'assessment' | 'quote'
  | 'expert' | 'modernize' | 'support' | 'payments' | 'staffing' | 'partnership' | 'services' | 'language'
  | 'contact' | 'consultation' | 'chat' | 'home' | 'industry' | 'menu';

/** Actions answered by sending a preset question to the AI. */
export const PROMPT_ACTIONS = [
  'custom', 'web', 'mobile', 'marketing', 'ai', 'cloud', 'assessment', 'modernize', 'payments', 'staffing', 'partnership', 'services',
] as const;
export type PromptAction = (typeof PROMPT_ACTIONS)[number];
export const isPromptAction = (a: PanelAction): a is PromptAction => (PROMPT_ACTIONS as readonly string[]).includes(a);

export type TileKey = 'catalog' | 'custom' | 'web' | 'mobile' | 'marketing' | 'ai' | 'cloud' | 'assessment' | 'quote' | 'expert';

export const TILES: { key: TileKey; icon: LucideIcon; accent?: boolean }[] = [
  { key: 'catalog', icon: LayoutGrid },
  { key: 'custom', icon: Code },
  { key: 'web', icon: Globe },
  { key: 'mobile', icon: Smartphone },
  { key: 'marketing', icon: Megaphone, accent: true },
  { key: 'ai', icon: Bot },
  { key: 'cloud', icon: Cloud },
  { key: 'assessment', icon: ScanLine, accent: true },
  { key: 'quote', icon: Calculator, accent: true },
  { key: 'expert', icon: Headset },
];

export type MenuItemKey =
  | 'demo' | 'consultation' | 'assessment' | 'quote' | 'catalog' | 'custom' | 'modernize' | 'web' | 'mobile' | 'payments'
  | 'marketing' | 'ai' | 'cloud' | 'staffing' | 'partnership' | 'services' | 'support' | 'expert' | 'contact' | 'language';

export const MENU_GROUPS: {
  key: 'start' | 'solutions' | 'grow' | 'partner' | 'help';
  icon: LucideIcon;
  items: { key: MenuItemKey; icon: LucideIcon }[];
}[] = [
  { key: 'start', icon: Sparkles, items: [
    { key: 'demo', icon: CalendarCheck }, { key: 'consultation', icon: MessagesSquare }, { key: 'assessment', icon: ScanLine },
    { key: 'quote', icon: Calculator },
  ] },
  { key: 'solutions', icon: Layers, items: [
    { key: 'catalog', icon: LayoutGrid }, { key: 'custom', icon: Code }, { key: 'modernize', icon: RotateCcw },
    { key: 'web', icon: Globe }, { key: 'mobile', icon: Smartphone }, { key: 'payments', icon: CreditCard },
  ] },
  { key: 'grow', icon: TrendingUp, items: [
    { key: 'marketing', icon: Megaphone }, { key: 'ai', icon: Bot }, { key: 'cloud', icon: Cloud },
  ] },
  { key: 'partner', icon: Users, items: [
    { key: 'staffing', icon: Users }, { key: 'partnership', icon: Handshake }, { key: 'services', icon: Layers },
  ] },
  { key: 'help', icon: LifeBuoy, items: [
    { key: 'support', icon: LifeBuoy }, { key: 'expert', icon: Headset }, { key: 'contact', icon: Mail }, { key: 'language', icon: Languages },
  ] },
];

/** India-based visitors see the India office first and INR as the default currency. */
export function isIndiaTimezone(): boolean {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    return tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta';
  } catch {
    return false;
  }
}

export function getTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    return '';
  }
}

let catalogCache: ChatCatalogCategory[] | null = null;
let catalogPromise: Promise<ChatCatalogCategory[]> | null = null;

function loadCatalog(): Promise<ChatCatalogCategory[]> {
  if (catalogCache) return Promise.resolve(catalogCache);
  catalogPromise ??= fetch('/api/chat/catalog')
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then((d: { categories: ChatCatalogCategory[] }) => {
      catalogCache = d.categories;
      return d.categories;
    })
    .catch((err) => {
      catalogPromise = null;
      throw err;
    });
  return catalogPromise;
}

/** Lazily loads the compact software catalog once per page. */
export function useCatalog(): { categories: ChatCatalogCategory[] | null; failed: boolean } {
  const [categories, setCategories] = useState<ChatCatalogCategory[] | null>(catalogCache);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (catalogCache) return;
    let alive = true;
    loadCatalog()
      .then((c) => alive && setCategories(c))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, []);
  return { categories, failed };
}

/** One id per form; retries reuse it so the server saves the request only once. */
export function newRequestId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `r-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/**
 * Sends a request. Success is reported only when the server says so; network
 * errors, time-outs and unreadable replies all come back as a retryable failure.
 */
export async function submitChatRequest(body: Record<string, unknown>): Promise<ChatRequestResult> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 25_000);
  try {
    const res = await fetch('/api/chat/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const data = (await res.json().catch(() => null)) as ChatRequestResult | null;
    if (!data || typeof data.success !== 'boolean') return { success: false, errorKind: 'server' };
    if (!res.ok && data.success) return { success: false, errorKind: 'server' };
    return data;
  } catch {
    return { success: false, errorKind: 'server' };
  } finally {
    window.clearTimeout(timer);
  }
}

/** Shared context every request widget needs. */
export interface RequestContext {
  sessionId: string;
  locale: 'en' | 'es';
  chatLanguage: ChatLanguageCode;
  /** Return to the dashboard / focus the message box after a request is sent. */
  goHome: () => void;
  askQuestion: () => void;
}
