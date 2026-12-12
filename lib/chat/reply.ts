/**
 * Reads the AI model's JSON answer leniently: the answer text is required,
 * every other part is optional and dropped on its own when malformed, so a
 * small format slip no longer throws away a good answer.
 */
import type { ChatAction, ChatRecommendation } from './shared';

export interface ParsedReply {
  reply: string;
  products: string[];
  recommendation: ChatRecommendation | null;
  suggestions: string[];
  actions: ChatAction[];
  /** Parts that were dropped, for the server log. */
  dropped: string[];
}

export type ParseOutcome = { ok: true; value: ParsedReply } | { ok: false; reason: string };

const str = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');

const ACTION_WORDS: [RegExp, ChatAction][] = [
  [/demo/i, 'demo'],
  [/quot|price|estimate/i, 'quote'],
  [/consult/i, 'consultation'],
  [/expert|human|team|callback|call back|contact/i, 'expert'],
];

function toAction(value: unknown): ChatAction | null {
  const s = str(value).toLowerCase();
  if (!s) return null;
  if (s === 'demo' || s === 'quote' || s === 'expert' || s === 'consultation') return s;
  for (const [re, action] of ACTION_WORDS) if (re.test(s)) return action;
  return null;
}

export function parseModelReply(raw: string): ParseOutcome {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, reason: 'reply is not valid JSON' };
  }
  if (!data || typeof data !== 'object') return { ok: false, reason: 'reply is not a JSON object' };
  const o = data as Record<string, unknown>;

  const reply = str(o.reply ?? o.message ?? o.answer).replace(/\*\*/g, '');
  if (!reply) return { ok: false, reason: 'reply text is missing' };

  const dropped: string[] = [];

  const products = Array.isArray(o.products)
    ? o.products.map(str).filter((s) => s && s.length <= 80).slice(0, 6)
    : [];
  if (o.products !== undefined && o.products !== null && !Array.isArray(o.products)) dropped.push('products');

  let recommendation: ChatRecommendation | null = null;
  const rec = o.recommendation;
  if (rec && typeof rec === 'object' && !Array.isArray(rec)) {
    const r = rec as Record<string, unknown>;
    const title = str(r.title).slice(0, 160);
    const sections = Array.isArray(r.sections)
      ? r.sections
          .map((s) => (s && typeof s === 'object' ? (s as Record<string, unknown>) : {}))
          .map((s) => ({ label: str(s.label).slice(0, 80), text: str(s.text).slice(0, 600) }))
          .filter((s) => s.label && s.text)
          .slice(0, 8)
      : [];
    if (title && sections.length) recommendation = { title, sections };
    else if (Object.keys(r).length) dropped.push('recommendation');
  }

  const suggestions = Array.isArray(o.suggestions)
    ? o.suggestions.map(str).filter((s) => s && s.length <= 120).slice(0, 4)
    : [];
  if (Array.isArray(o.suggestions) && suggestions.length < Math.min(o.suggestions.length, 4)) dropped.push('suggestions (some)');

  const actions = Array.isArray(o.actions)
    ? [...new Set(o.actions.map(toAction).filter((a): a is ChatAction => a !== null))].slice(0, 4)
    : [];
  if (Array.isArray(o.actions) && actions.length < o.actions.length) dropped.push('actions (some)');

  return { ok: true, value: { reply: reply.slice(0, 2500), products, recommendation, suggestions, actions, dropped } };
}

/** A short, key-free description of an OpenAI or network error for the server log. */
export function describeAiError(err: unknown): string {
  if (!err || typeof err !== 'object') return String(err);
  const e = err as { status?: number; code?: string; type?: string; name?: string; message?: string };
  const parts = [
    e.status ? `HTTP ${e.status}` : '',
    e.code ? `code=${e.code}` : '',
    e.type ? `type=${e.type}` : '',
    e.name && e.name !== 'Error' ? e.name : '',
    e.message ? e.message.replace(/sk-[A-Za-z0-9_-]{6,}/g, 'sk-***') : '',
  ].filter(Boolean);
  return parts.join(' · ') || 'unknown error';
}
