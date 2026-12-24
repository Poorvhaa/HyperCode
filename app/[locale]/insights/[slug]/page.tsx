import { Navigation } from '@/components/navigation';
import { Footer } from '@/components/footer';
import Image from 'next/image';
import { ArrowLeft, Calendar, Clock, User, Share2, Mail } from 'lucide-react';
import { BrandButton } from '@/components/brand-button';
import { Link } from '@/i18n/routing';
import { notFound } from 'next/navigation';
import { getArticleLocales, getLocalizedArticle, getLocalizedArticles } from '@/lib/insights-localizer';
import { ARTICLE_IMAGES, ARTICLE_ALT_TEXTS } from '@/lib/insights';
import { routing } from '@/i18n/routing';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Metadata } from 'next';
import { db } from '@/lib/db';
import { localeUrl, localeAlternates, absoluteUrl } from '@/lib/site-url';
import { breadcrumbSchema, homeCrumb, organizationRef } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';
import { ArticleBrandLogo } from '@/components/article-brand-logo';

const ALLOWED_ARTICLE_SLUGS = new Set([
  'enterprise-generative-ai-strategic-innovation',
  'ai-in-healthcare',
  'scaling-success-custom-enterprise-software',
  'choosing-right-enterprise-ai-platform-for-scale',
  'how-to-build-an-enterprise-ai-strategy',
  'top-5-ai-enterprise-software-use-cases-2026',
  'maximizing-roi-with-enterprise-automation-tools',
  'building-intelligent-systems-enterprise-ai-companies-2026',
  'lifecycle-of-custom-software-design-and-development',
  'enterprise-software-development-modernizing-core-systems',
  'why-enterprises-need-custom-software-development-solutions',
  'the-roi-of-custom-business-software-development',
  'selecting-a-custom-software-development-firm',
  'strategic-it-staff-augmentation-for-engineering-teams',
  'how-to-evaluate-staff-augmentation-consulting-services',
  'scaling-fast-with-it-staff-augmentation-agencies',
  'competitive-edge-of-it-staff-augmentation-firms',
  'enterprise-digital-transformation-strategy',
  'erp-software-development-services-benefits',
  'it-staff-augmentation-company-benefits',
  'what-is-an-erp-system'
]);

async function fetchArticle(slug: string, locale: string) {
  if (!ALLOWED_ARTICLE_SLUGS.has(slug)) {
    return null;
  }
  try {
    // 1. Look for Article in DB
    const dbArt = await db.getArticleBySlug(slug);
    if (dbArt && dbArt.is_published && dbArt.language === locale) {
      return {
        slug: dbArt.slug,
        title: dbArt.title,
        excerpt: dbArt.excerpt,
        content: dbArt.content,
        date: new Date(dbArt.created_at).toLocaleDateString(locale === 'es' ? 'es-ES' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' }),
        category: dbArt.category,
        readTime: dbArt.reading_time || `${Math.ceil(dbArt.content.split(/\s+/).length / 200)} min read`,
        author: dbArt.author ? {
          name: dbArt.author.name,
          role: dbArt.author.role,
          avatar: dbArt.author.avatar || '/placeholder-user.jpg',
          bio: dbArt.author.bio || ''
        } : {
          name: 'HyperCode Consultant',
          role: 'Technical Advisor',
          avatar: '/placeholder-user.jpg',
          bio: ''
        },
        image: ARTICLE_IMAGES[dbArt.slug],
        imageAlt: ARTICLE_ALT_TEXTS[dbArt.slug]?.[locale] || ARTICLE_ALT_TEXTS[dbArt.slug]?.en,
        related: []
      };
    }
  } catch (err) {
    console.error('Failed to load DB article by slug:', err);
  }

  return getLocalizedArticle(slug, locale);
}

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

// Generate static params dynamically at runtime instead of build time (forces dynamic rendering)
export async function generateStaticParams() {
  return [];
}

// Generate dynamic metadata for SEO
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const { locale, slug } = resolvedParams;
  const article = await fetchArticle(slug, locale);
  
  if (!article) {
    return {
      title: 'HyperCode | Article Not Found',
    };
  }

  const t = await getTranslations({ locale, namespace: 'Insights' });
  const seoTitle = 'seoTitle' in article ? article.seoTitle : undefined;
  const description = ('seoDescription' in article && article.seoDescription) ? article.seoDescription : article.excerpt;
  const articleLocales = getArticleLocales(article.slug);
  const canonical = localeUrl(articleLocales.includes(locale) ? locale : 'en', `insights/${article.slug}`);

  return {
    title: seoTitle ? { absolute: seoTitle } : `${article.title} | ${t('metadataSection')} | HyperCode`,
    description,
    alternates: {
      canonical,
      languages: localeAlternates(`insights/${article.slug}`, articleLocales),
    },
    openGraph: {
      title: seoTitle || `HyperCode | ${article.title}`,
      description,
      url: canonical,
      siteName: 'HyperCode',
      locale: locale === 'en' ? 'en_US' : 'es_ES',
      type: 'article',
      images: article.image ? [{ url: absoluteUrl(article.image), alt: article.imageAlt }] : undefined,
    },
    ...(seoTitle || article.image
      ? {
          twitter: {
            card: 'summary_large_image' as const,
            title: seoTitle || `HyperCode | ${article.title}`,
            description,
            ...(article.image ? { images: [absoluteUrl(article.image)] } : {}),
          },
        }
      : {}),
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const resolvedParams = await params;
  const { locale, slug } = resolvedParams;
  setRequestLocale(locale);

  const tc = await getTranslations('Common');
  const tInsights = await getTranslations('Insights');

  const article = await fetchArticle(slug, locale);

  if (!article) {
    notFound();
  }

  // Localized UI text maps
  const localTrans: Record<string, {
    aboutAuthor: string;
    defaultBio: string;
    readyToExecute: string;
    implementStrategies: string;
    bookConsultation: string;
    readBrief: string;
  }> = {
    en: {
      aboutAuthor: "About the Author",
      defaultBio: "Consultant at HyperCode specializing in cloud solutions, advanced database systems, and strategic enterprise architectures.",
      readyToExecute: "READY TO EXECUTE?",
      implementStrategies: "Implement These Strategies Today",
      bookConsultation: "Book Consultation",
      readBrief: "Read Brief",
    },
    es: {
      aboutAuthor: "Sobre el Autor",
      defaultBio: "Consultor en HyperCode especializado en soluciones en la nube, sistemas de bases de datos avanzados y arquitecturas empresariales estratégicas.",
      readyToExecute: "¿LISTO PARA EJECUTAR?",
      implementStrategies: "Implemente estas estrategias hoy",
      bookConsultation: "Reservar Consulta",
      readBrief: "Leer Resumen",
    }
  };

  const activeTrans = localTrans[locale] || localTrans.en;

  // Fetch related articles (only the 2 retained articles)
  let allArticles: any[] = [];
  try {
    const staticArticles = getLocalizedArticles(locale);
    allArticles = staticArticles
      .filter((a) => ALLOWED_ARTICLE_SLUGS.has(a.slug))
      .map((a) => ({
        slug: a.slug,
        title: a.title,
        excerpt: a.excerpt,
        category: a.category,
        date: a.date,
        image: a.image,
        imageAlt: a.imageAlt
      }));
  } catch (err) {
    console.error('Failed to load related articles:', err);
  }

  // Find valid related articles other than current
  const relatedArticles = allArticles.filter((art) => art.slug !== article.slug);

  const shareUrl = localeUrl(locale, `insights/${article.slug}`);
  const canonicalUrl = localeUrl(getArticleLocales(article.slug).includes(locale) ? locale : 'en', `insights/${article.slug}`);
  const shareText = encodeURIComponent(article.title);
  const ctaHeading = 'ctaHeading' in article ? article.ctaHeading : undefined;
  const ctaBody = 'ctaBody' in article ? article.ctaBody : undefined;
  const publishedIso = 'publishedIso' in article ? article.publishedIso : undefined;
  const seoDescription = 'seoDescription' in article ? article.seoDescription : undefined;
  const modifiedIso = 'modifiedIso' in article ? article.modifiedIso : undefined;
  const updatedLabel = modifiedIso && modifiedIso !== publishedIso
    ? new Date(`${modifiedIso}T12:00:00Z`).toLocaleDateString(locale === 'es' ? 'es-ES' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    : undefined;

  const articleJsonLd = publishedIso
    ? {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: article.title,
        description: seoDescription || article.excerpt,
        datePublished: publishedIso,
        dateModified: modifiedIso || publishedIso,
        author: article.author.name.startsWith('HyperCode')
          ? { ...organizationRef, name: article.author.name }
          : { '@type': 'Person', name: article.author.name },
        publisher: {
          ...organizationRef,
          logo: {
            '@type': 'ImageObject',
            url: absoluteUrl('/hypercodeit.logo.png'),
          },
        },
        mainEntityOfPage: canonicalUrl,
        ...(article.image ? { image: absoluteUrl(article.image) } : {}),
      }
    : null;

  const faqs = 'faqs' in article ? article.faqs : undefined;
  const faqJsonLd = faqs && faqs.length > 0
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      }
    : null;

  // Article bodies contain locale-less links ("/consultation") that would otherwise go through a redirect.
  const contentHtml = article.content.replace(/href="\/(?!\/|(?:en|es|images|legal)(?:[\/"?#]))/g, `href="/${locale}/`);

  const heroImage = ('heroImage' in article && article.heroImage) || article.image;
  const heroImageAlt = ('heroImage' in article && article.heroImage && article.heroImageAlt) || article.imageAlt || article.title;

  return (
    <main className="relative w-full bg-white text-left">
      <JsonLd
        schemas={[
          ...(articleJsonLd ? [articleJsonLd] : []),
          ...(faqJsonLd ? [faqJsonLd] : []),
          breadcrumbSchema(locale, [
            homeCrumb(locale),
            { name: tInsights('breadcrumbLabel'), path: 'insights' },
            { name: article.title, path: `insights/${article.slug}` },
          ]),
        ]}
      />
      <Navigation />

      {/* Hero Header Section */}
      <section className="bg-slate-50 pt-36 pb-16 border-b border-slate-100">
        <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
            <Link href="/" className="hover:text-royal-blue transition-colors">{tc('home')}</Link>
            <span>/</span>
            <Link href="/insights" className="hover:text-royal-blue transition-colors">{tInsights('breadcrumbLabel')}</Link>
            <span>/</span>
            <span className="text-slate-500 truncate max-w-[200px] sm:max-w-xs">{article.category}</span>
          </nav>

          {/* Title */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight max-w-5xl">
            {article.title}
          </h1>

          {/* Meta Information Bar */}
          <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-slate-250 text-xs font-bold text-slate-500 uppercase tracking-wider">
            {/* Author */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-600 flex-shrink-0">
                <User size={14} />
              </div>
              <div>
                <p className="text-slate-800 font-extrabold">{article.author.name}</p>
                <p className="text-caption text-slate-400 font-medium leading-tight mt-0.5">{article.author.role}</p>
              </div>
            </div>

            {/* Date */}
            <div className="flex items-center gap-2">
              <Calendar size={14} className="text-slate-400" />
              <span>{article.date}</span>
            </div>

            {updatedLabel && (
              <div className="flex items-center gap-2">
                <span>{locale === 'es' ? 'Actualizado' : 'Updated'} {updatedLabel}</span>
              </div>
            )}

            {/* Reading Time */}
            <div className="flex items-center gap-2">
              <Clock size={14} className="text-slate-400" />
              <span>{article.readTime}</span>
            </div>
          </div>

          {/* Hero Image */}
          {heroImage && (
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 shadow-sm mt-8 bg-slate-100">
              <Image
                src={heroImage}
                alt={heroImageAlt}
                fill
                priority
                sizes="(max-width: 1240px) 100vw, 1240px"
                className="object-cover"
              />
              <ArticleBrandLogo size="hero" />
            </div>
          )}
        </div>
      </section>

      {/* Main Body Section */}
      <section className="py-16 bg-white">
        <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 xl:gap-16">
            
            {/* Left/Sidebar: Share Bar */}
            <div className="w-full lg:w-44 xl:w-48 flex-shrink-0 space-y-6 lg:sticky lg:top-28 self-start">
              <Link
                href="/insights"
                className="inline-flex items-center gap-2 text-button text-royal-blue hover:text-[#0c3c66] transition-colors uppercase tracking-wider"
              >
                <ArrowLeft size={14} />
                <span>{tInsights('backToArticles')}</span>
              </Link>

              <div className="pt-6 border-t border-slate-100 space-y-4">
                <h4 className="text-eyebrow text-slate-400 flex items-center gap-1.5">
                  <Share2 size={12} />
                  <span>{tInsights('share')}</span>
                </h4>
                <div className="flex lg:flex-col gap-2">
                  {/* LinkedIn */}
                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:border-royal-blue hover:text-royal-blue hover:bg-slate-50 transition-all cursor-pointer"
                    title="Share on LinkedIn"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                    </svg>
                  </a>
                  {/* Twitter / X */}
                  <a
                    href={`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:border-black hover:text-black hover:bg-slate-50 transition-all cursor-pointer"
                    title="Share on X"
                  >
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                  </a>
                  {/* Facebook */}
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:border-blue-600 hover:text-blue-600 hover:bg-slate-50 transition-all cursor-pointer"
                    title="Share on Facebook"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1V12h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z"/>
                    </svg>
                  </a>
                  {/* Email */}
                  <a
                    href={`mailto:?subject=${shareText}&body=Check%20out%20this%20article%20from%20HyperCode:%20${shareUrl}`}
                    className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:border-slate-800 hover:text-slate-800 hover:bg-slate-50 transition-all cursor-pointer"
                    title="Share via Email"
                  >
                    <Mail size={16} />
                  </a>
                </div>
              </div>
            </div>

            {/* Center/Right: Article Content & Author Bio */}
            <div className="flex-1 min-w-0 space-y-12">
              <div 
                className="space-y-6 text-slate-700 text-sm sm:text-base leading-relaxed font-medium [&>p]:leading-relaxed [&>p]:mb-6 [&>p]:max-w-[880px] [&>ul]:max-w-[880px] [&>ol]:max-w-[880px] [&>blockquote]:max-w-[880px] [&>h2]:text-xl [&>h2]:font-extrabold [&>h2]:text-slate-900 [&>h2]:mt-8 [&>h2]:mb-4 [&>h2]:max-w-[920px] [&>h3]:text-lg [&>h3]:font-bold [&>h3]:text-slate-900 [&>h3]:mt-6 [&>h3]:mb-3 [&>h3]:max-w-[920px] [&>blockquote]:pl-4 [&>blockquote]:border-l-4 [&>blockquote]:border-royal-blue [&>blockquote]:italic [&>blockquote]:text-slate-850 [&>blockquote]:my-6 [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:space-y-2 [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:space-y-2 [&>li]:pl-1 [&>em]:text-slate-800 [&>p>strong]:text-slate-800 [&>figure]:my-8 [&>table]:w-full [&_a]:text-royal-blue [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-2"
                dangerouslySetInnerHTML={{ __html: contentHtml }}
              />

              {/* Author Bio Card */}
              <div className="max-w-[960px] p-6 sm:p-8 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row gap-6 items-start">
                <div className="w-12 h-12 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-500 flex-shrink-0">
                  <User size={20} />
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-slate-900">{activeTrans.aboutAuthor}</h4>
                  <p className="text-base font-extrabold text-royal-blue leading-none">{article.author.name}</p>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider leading-none mt-1">{article.author.role}</p>
                  <p className="text-xs sm:text-sm text-slate-655 leading-relaxed font-medium pt-2">
                    {article.author.bio || activeTrans.defaultBio}
                  </p>
                </div>
              </div>

              {/* Strong CTA Banner */}
              <div className="max-w-[960px] p-8 rounded-3xl bg-slate-900 text-white space-y-6 border border-white/5 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(15,76,129,0.2)_0%,transparent_100%)] pointer-events-none" />
                <div className="relative z-10 space-y-4">
                  {ctaHeading ? null : (
                    <h4 className="text-xs font-bold text-cyan-400 tracking-wider uppercase">{activeTrans.readyToExecute}</h4>
                  )}
                  <h3 className="text-2xl font-extrabold tracking-tight">{ctaHeading || activeTrans.implementStrategies}</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium max-w-xl">
                    {ctaBody ? ctaBody :
                     locale === 'es' ? 'Programe una consulta con nuestros directores de práctica tecnológica para evaluar sus requisitos específicos de almacenamiento de datos, inteligencia comercial o aumento de personal.' :
                     locale === 'fr' ? 'Planifiez une consultation avec nos directeurs de pratique technologique pour évaluer vos besoins spécifiques en entreposage de données, business intelligence ou renforcement de personnel.' :
                     locale === 'de' ? 'Vereinbaren Sie ein Gespräch mit unseren Technologie-Praxisdirektoren, um Ihre spezifischen Anforderungen in den Bereichen Data Warehousing, Business Intelligence oder Teamverstärkung abzustimmen.' :
                     locale === 'it' ? 'Pianifica una consulenza con i nostri direttori della pratica tecnologica per valutare i tuoi requisiti specifici di data warehousing, business intelligence o aumento del personale.' :
                     locale === 'pt' ? 'Agende uma consulta com nossos diretores de prática de tecnologia para dimensionar seus requisitos específicos de armazenamento de dados, business intelligence ou reforço de pessoal.' :
                     locale === 'nl' ? 'Plan een gesprek met onze technologiepraktijkdirecteuren om uw specifieke vereisten op het gebied van datawarehousing, business intelligence of teamuitbreiding af te stemmen.' :
                     locale === 'ja' ? 'データウェアハウス、ビジネスインテリジェンス、またはスタッフオグメンテーションに関する具体的な要件について、当社のテクノロジー部門マネージャーとの相談をご予約ください。' :
                     locale === 'ko' ? '데이터 웨어하우징, 비즈니스 인텔리전스 또는 인력 보강 요건에 대해 기술 부문 디렉터와의 전문 상담을 예약하세요.' :
                     locale === 'zh' ? '立即与我们的技术实践总监预约咨询，以评估您在数据仓库、商业智能或团队技术增援方面的具体需求。' :
                     locale === 'ar' ? 'حدد موعداً للاستشارة مع مدراء ممارسة التكنولوجيا لدينا لتقييم متطلباتك المحددة لتخزين البيانات أو ذكاء الأعمال أو زيادة الموظفين.' :
                     'Schedule a consultation with our technology practice directors to scope your specific data warehousing, business intelligence, or staff augmentation requirements.'}
                  </p>
                  <div className="pt-2">
                    <BrandButton href="/consultation" variant="primary">
                      {activeTrans.bookConsultation}
                    </BrandButton>
                  </div>
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* Related Articles Section */}
      {relatedArticles.length >= 1 && (
        <section className="py-20 bg-slate-50 border-t border-slate-200">
          <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-left">
              <h4 className="text-xs font-bold text-royal-blue tracking-widest uppercase mb-3">{tc('readMore') || 'READ MORE'}</h4>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{tInsights('relatedArticles')}</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {relatedArticles.map((art) => (
                <article
                  key={art.slug}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow hover:border-slate-300 transition-all justify-between text-left group overflow-hidden"
                >
                  {art.image && (
                    <Link href={`/insights/${art.slug}`} className="block relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
                      <Image
                        src={art.image}
                        alt={art.imageAlt || art.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 580px"
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <ArticleBrandLogo />
                    </Link>
                  )}
                  <div className="p-6 flex flex-col justify-between flex-grow">
                    <div>
                      <span className="inline-block w-fit px-2.5 py-0.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 text-caption font-semibold uppercase tracking-wider mb-3">
                        {art.category}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 mb-2 leading-snug group-hover:text-royal-blue transition-colors line-clamp-2">
                        <Link href={`/insights/${art.slug}`}>{art.title}</Link>
                      </h4>
                      <p className="text-xs text-slate-500 leading-relaxed font-medium line-clamp-3 mb-4">{art.excerpt}</p>
                    </div>
                    <div className="flex items-center justify-between text-caption text-slate-400 font-semibold uppercase tracking-wider pt-3 border-t border-slate-100">
                      <span>{art.date}</span>
                      <Link href={`/insights/${art.slug}`} className="text-royal-blue">
                        {activeTrans.readBrief}
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
}
