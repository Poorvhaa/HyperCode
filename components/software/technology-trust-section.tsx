import { useTranslations } from 'next-intl';
import { Building2, Layers, MapPin, ShieldCheck, SlidersHorizontal, Handshake, ExternalLink, Star } from 'lucide-react';
import { VERIFIED_REVIEW_PROFILES } from '@/lib/software/catalog';
import type { ReviewPlatformProfile } from '@/lib/software/types';

const PILLARS = [
  { id: 'industry', icon: Layers },
  { id: 'transparent', icon: SlidersHorizontal },
  { id: 'security', icon: ShieldCheck },
  { id: 'scalable', icon: Building2 },
  { id: 'offices', icon: MapPin },
  { id: 'partnership', icon: Handshake },
] as const;

/**
 * Review-platform card. Only rendered for entries in VERIFIED_REVIEW_PROFILES,
 * which must hold verified figures and approved brand usage.
 */
export function ReviewPlatformCard({ profile }: { profile: ReviewPlatformProfile }) {
  return (
    <a
      href={profile.profileUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-white transition-colors hover:bg-white/[0.07]"
    >
      <div className="min-w-0">
        <p className="text-sm font-semibold">{profile.platform}</p>
        <p className="mt-1 flex items-center gap-1.5 text-[0.8125rem] text-[#B5C3D6]">
          <Star size={14} className="fill-[#B7F400] text-[#B7F400]" aria-hidden="true" />
          {profile.rating.toFixed(1)} · {profile.reviewCount} reviews
        </p>
        <p className="mt-1 text-[0.6875rem] text-[#7D90A8]">Verified {profile.verifiedOn}</p>
      </div>
      <ExternalLink size={16} className="ml-auto shrink-0 text-[#7D90A8]" aria-hidden="true" />
    </a>
  );
}

/** Section 14 — "Technology Built on Trust". Value pillars only; no invented numbers, reviews or awards. */
export function TechnologyTrustSection() {
  const t = useTranslations('SoftwareSections.trust');
  const reviews = VERIFIED_REVIEW_PROFILES.filter((p) => p.brandUsageApproved);

  return (
    <section
      data-section-theme="dark"
      aria-labelledby="technology-trust-heading"
      className="relative w-full max-w-full min-w-0 overflow-x-clip bg-[#071A3A] text-white"
    >
      <div className="pointer-events-none absolute inset-0 landing-grid-dark opacity-30" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-40 top-0 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(72,185,0,0.16),transparent_70%)]" aria-hidden="true" />
      <div className="relative mx-auto max-w-[90rem] min-w-0 px-5 py-14 sm:px-8 sm:py-16 lg:px-12 lg:py-20 xl:px-16">
        <div className="max-w-3xl">
          <p className="landing-eyebrow landing-eyebrow-dark">
            <span className="mr-2 text-white/30">//</span>
            {t('eyebrow')}
          </p>
          <h2 id="technology-trust-heading" className="mt-5 landing-headline text-white">
            {t('title')}
          </h2>
          <p className="mt-5 max-w-[40rem] landing-lead text-[#B5C3D6]">{t('description')}</p>
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map(({ id, icon: Icon }) => (
            <li key={id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[linear-gradient(135deg,rgba(20,91,255,0.5),rgba(72,185,0,0.4))]">
                <Icon size={20} aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-semibold leading-snug">{t(`pillars.${id}.title`)}</h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-[#B5C3D6]">{t(`pillars.${id}.text`)}</p>
            </li>
          ))}
        </ul>

        {reviews.length > 0 && (
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {reviews.map((profile) => (
              <ReviewPlatformCard key={profile.platform} profile={profile} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
