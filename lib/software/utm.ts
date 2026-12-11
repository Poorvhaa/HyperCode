/** First-touch UTM capture for lead attribution (browser only, session-scoped, no cookies). */
const STORAGE_KEY = 'hc_utm';
const KEYS = ['source', 'medium', 'campaign', 'term', 'content'] as const;

export type UtmParams = Record<(typeof KEYS)[number], string>;

const EMPTY: UtmParams = { source: '', medium: '', campaign: '', term: '', content: '' };

export function captureUtmParams(): void {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    const found = KEYS.some((key) => params.get(`utm_${key}`));
    if (!found || sessionStorage.getItem(STORAGE_KEY)) return;
    const utm = { ...EMPTY };
    for (const key of KEYS) utm[key] = (params.get(`utm_${key}`) ?? '').slice(0, 150);
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(utm));
  } catch {
    // Storage unavailable (private mode, blocked) — attribution is optional.
  }
}

export function readUtmParams(): UtmParams {
  if (typeof window === 'undefined') return { ...EMPTY };
  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = { ...EMPTY };
    let urlHasUtm = false;
    for (const key of KEYS) {
      fromUrl[key] = (params.get(`utm_${key}`) ?? '').slice(0, 150);
      if (fromUrl[key]) urlHasUtm = true;
    }
    if (urlHasUtm) return fromUrl;
    const stored = sessionStorage.getItem(STORAGE_KEY);
    return stored ? { ...EMPTY, ...(JSON.parse(stored) as Partial<UtmParams>) } : { ...EMPTY };
  } catch {
    return { ...EMPTY };
  }
}
