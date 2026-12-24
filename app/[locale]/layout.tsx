import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import '../globals.css'
import { routing } from '@/i18n/routing'
import { notFound } from 'next/navigation'
import { getMessages, setRequestLocale, getTranslations } from 'next-intl/server'
import { NextIntlClientProvider } from 'next-intl'
import AIConsultant from '@/components/ai-consultant'
import { CookieProvider } from '@/components/CookieProvider'
import { CookieBanner } from '@/components/CookieBanner'
import { CookiePreferencesModal } from '@/components/CookiePreferencesModal'
import { SITE_URL } from '@/lib/site-url'
import { buildSocialMetadata, organizationSchema } from '@/lib/seo'
import { JsonLd } from '@/components/json-ld'
import { getPortfolioNav } from '@/lib/software/portfolio'
import { SoftwareNavProvider } from '@/components/software/software-nav-context'

import { Geist, Geist_Mono } from 'next/font/google';

const geistSans = Geist({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-geist-sans',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-geist-mono',
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  
  // Custom SEO titles and descriptions mapped for 2 languages
  const seoMap: Record<string, { title: string; desc: string; keywords: string[] }> = {
    en: {
      title: "HyperCode | AI Solutions, Custom Software & IT Staffing",
      desc: "HyperCode provides AI solutions, custom software and web development, IT & Non-IT staffing, digital transformation and business process automation.",
      keywords: [
        "AI Solutions",
        "IT & Non-IT Staffing",
        "Permanent Staffing",
        "Contract Staffing",
        "Executive Search",
        "Talent Acquisition",
        "Recruitment Services",
        "Staff Augmentation",
        "Business Staffing",
        "AI Consulting",
        "Digital Transformation",
        "Software Development",
        "Web Development",
        "Cloud Solutions",
        "Automation Services",
        "Enterprise AI",
        "Artificial Intelligence",
        "Machine Learning",
        "Business Intelligence",
        "Technology Consulting",
        "Hiring Solutions",
        "Workforce Solutions"
      ]
    },
    es: {
      title: "HyperCode | Soluciones de IA, Software a Medida y Personal de TI",
      desc: "HyperCode ofrece soluciones de IA, software a medida, desarrollo web, personal de TI y No TI, transformación digital y automatización de procesos.",
      keywords: [
        "Soluciones de IA",
        "Contratación de Personal de TI y No TI",
        "Personal Permanente",
        "Personal por Contrato",
        "Búsqueda Ejecutiva",
        "Adquisición de Talento",
        "Servicios de Reclutamiento",
        "Aumento de Personal",
        "Personal de Negocios",
        "Consultoría de IA",
        "Transformación Digital",
        "Desarrollo de Software",
        "Desarrollo Web",
        "Soluciones en la Nube",
        "Servicios de Automatización",
        "IA Empresarial",
        "Inteligencia Artificial",
        "Aprendizaje Automático",
        "Inteligencia de Negocios",
        "Consultoría Tecnológica",
        "Soluciones de Contratación",
        "Soluciones de Fuerza Laboral"
      ]
    }
  };

  const currentSeo = seoMap[locale] || seoMap.en;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: currentSeo.title,
      template: '%s',
    },
    description: currentSeo.desc,
    generator: 'v0.app',
    // No canonical here: child routes and 404 pages would inherit the homepage URL.
    ...buildSocialMetadata({ locale, title: currentSeo.title, description: currentSeo.desc }),
  };
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fafaf8' },
    { media: '(prefers-color-scheme: dark)', color: '#1f1f1d' },
  ],
}

export default async function RootLayout({ children, params }: LayoutProps) {
  const { locale } = await params;
  
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  // Localized JSON-LD description matching the locale
  const descriptionMap: Record<string, string> = {
    en: 'HyperCode LLC is a Schaumburg, Illinois-based technology consulting firm founded in 2014, delivering Business Intelligence, Data Analytics, enterprise solutions, software engineering, and IT staffing across the United States.',
    es: 'HyperCode LLC es una firma de consultoría tecnológica con sede en Schaumburg, Illinois, fundada en 2014, que ofrece Inteligencia de Negocios, Análisis de Datos, soluciones empresariales, ingeniería de software y dotación de personal de TI en todo Estados Unidos.'
  };

  const jsonLdDescription = descriptionMap[locale] || descriptionMap.en;

  return (
    <html lang={locale} dir="ltr" className={`${geistSans.variable} ${geistMono.variable} bg-background`}>
      <head />
      <body className="font-sans antialiased bg-background">
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-343HPGGDKS"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-343HPGGDKS');
          `}
        </Script>
        <JsonLd schemas={[organizationSchema(jsonLdDescription)]} />
        <NextIntlClientProvider messages={messages} locale={locale}>
          <CookieProvider>
            <SoftwareNavProvider value={getPortfolioNav()}>{children}</SoftwareNavProvider>
            <AIConsultant />
            <CookieBanner />
            <CookiePreferencesModal />
          </CookieProvider>
        </NextIntlClientProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
