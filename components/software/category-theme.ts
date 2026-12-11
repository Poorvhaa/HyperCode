import type { SoftwareCategoryId } from '@/lib/software/types';

/** Brand-consistent accents per software category (HyperCode blue → green spectrum). */
export interface CategoryTheme {
  /** Primary accent hex. */
  accent: string;
  /** Secondary accent hex for gradients. */
  accent2: string;
  /** Soft tinted background hex. */
  soft: string;
  /** Tailwind text colour for icons on light surfaces. */
  text: string;
  /** Linear gradient for highlights. */
  gradient: string;
}

export const CATEGORY_THEME: Record<SoftwareCategoryId, CategoryTheme> = {
  retail: {
    accent: '#145BFF',
    accent2: '#25B5FF',
    soft: '#EEF4FF',
    text: 'text-[#145BFF]',
    gradient: 'linear-gradient(135deg, #145BFF 0%, #25B5FF 100%)',
  },
  distribution: {
    accent: '#0E7FD6',
    accent2: '#2DBD8F',
    soft: '#ECF8F8',
    text: 'text-[#0E7FD6]',
    gradient: 'linear-gradient(135deg, #0E7FD6 0%, #2DBD8F 100%)',
  },
  manufacturing: {
    accent: '#0A1F6B',
    accent2: '#145BFF',
    soft: '#EEF1FA',
    text: 'text-[#2A3F9E]',
    gradient: 'linear-gradient(135deg, #0A1F6B 0%, #145BFF 100%)',
  },
  healthcare: {
    accent: '#009640',
    accent2: '#25B5FF',
    soft: '#ECF9F1',
    text: 'text-[#008A3B]',
    gradient: 'linear-gradient(135deg, #009640 0%, #25B5FF 100%)',
  },
};
