import { Navigation } from '@/components/navigation';
import { Footer } from '@/components/footer';
import { setRequestLocale } from 'next-intl/server';
import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { JsonLd } from '@/components/json-ld';
import { websiteSchema } from '@/lib/seo';
import { buildAlternates } from '@/lib/site-url';
import { getHomeContent } from '@/components/homepage-v2/content';
import { HeroV2 } from '@/components/homepage-v2/hero-v2';
import { ProductsSection } from '@/components/homepage-v2/products-section';
import {
  StatsStrip,
  ServicesSection,
  TrustedSection,
  RegistrationsSection,
  WhyChooseSection,
  OfficesSection,
  FinalCtaV2,
} from '@/components/homepage-v2/sections';

const ThemeObserver = dynamic(() => import('@/components/homepage/theme-observer').then(m => m.ThemeObserver));

interface Props {
  params: Promise<{ locale: string }>;
}

// Title, description and social tags come from the layout defaults.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return { alternates: buildAlternates(locale) };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const c = getHomeContent(locale);

  return (
    <main className="relative w-full max-w-full min-w-0 overflow-x-hidden bg-[var(--landing-light)]">
      <JsonLd schemas={[websiteSchema()]} />

      {/* Client theme observer to monitor scrolling states */}
      <ThemeObserver />

      <Navigation />

      {/* 1. Cinematic hero: 3D laptop + phone, AI tools panel */}
      <HeroV2 c={c} />

      {/* 2. Credibility strip (no unverified figures) */}
      <StatsStrip c={c} />

      {/* 3. Services */}
      <ServicesSection c={c} />

      {/* 4. Flagship software carousel */}
      <ProductsSection c={c} />

      {/* 5. Clients & partners: renders only verified entries */}
      <TrustedSection c={c} locale={locale} />

      {/* 6. Company registrations: renders only verified entries */}
      <RegistrationsSection c={c} locale={locale} />

      {/* 7. Why choose HyperCode */}
      <WhyChooseSection c={c} />

      {/* 8. Global offices */}
      <OfficesSection c={c} locale={locale} />

      {/* 9. Final CTA */}
      <FinalCtaV2 c={c} />

      <Footer />
    </main>
  );
}
