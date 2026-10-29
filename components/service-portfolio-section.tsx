'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { ExternalLink, Layers } from 'lucide-react';
import { getApprovedPortfolioForService, PortfolioItem } from '@/data/portfolio-projects';

interface ServicePortfolioSectionProps {
  serviceSlug: string;
  locale: string;
}

export function ServicePortfolioSection({ serviceSlug, locale }: ServicePortfolioSectionProps) {
  const t = useTranslations('ServicePortfolio');
  const isEs = locale === 'es';

  const approvedProjects: PortfolioItem[] = getApprovedPortfolioForService(serviceSlug);

  // If no approved portfolio exists for this service, omit the section cleanly
  if (!approvedProjects || approvedProjects.length === 0) {
    return null;
  }

  const gridColsClass = approvedProjects.length === 1
    ? 'max-w-xl mx-auto grid-cols-1'
    : approvedProjects.length === 2
      ? 'max-w-4xl mx-auto grid-cols-1 md:grid-cols-2'
      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <section
      id="service-portfolio"
      data-section-theme="light"
      aria-labelledby="portfolio-heading"
      className="section-padding bg-slate-50/60 border-b border-slate-200 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16 space-y-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-royal-blue bg-royal-blue/10 px-3 py-1 rounded-full">
            <span className="text-royal-blue/60">//</span>
            {t('badge')}
          </span>
          <h2
            id="portfolio-heading"
            className="text-h2 text-slate-900 leading-tight"
          >
            {t('heading')}
          </h2>
          <p className="text-body text-slate-655 max-w-2xl mx-auto">
            {t('description')}
          </p>
        </div>

        {/* Portfolio Cards Grid */}
        <div className={`grid gap-8 ${gridColsClass}`}>
          {approvedProjects.map((project) => {
            const title = project.title;
            const description = isEs ? project.description.es : project.description.en;
            const category = isEs ? project.category.es : project.category.en;
            const imageAlt = isEs ? project.imageAlt.es : project.imageAlt.en;

            return (
              <article
                key={project.id}
                className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:border-royal-blue/30 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Card Image */}
                  <div className="relative w-full aspect-[16/10] overflow-hidden bg-slate-100">
                    <Image
                      src={project.image}
                      alt={imageAlt}
                      fill
                      loading="lazy"
                      sizes="(min-width: 1280px) 380px, (min-width: 768px) 50vw, 100vw"
                      className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full bg-slate-900/80 text-white backdrop-blur-sm shadow-sm">
                        <Layers size={12} className="text-royal-blue" />
                        {category}
                      </span>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-6 space-y-3">
                    <h3 className="text-xl font-bold text-slate-900 group-hover:text-royal-blue transition-colors leading-snug">
                      {title}
                    </h3>
                    <p className="text-body-sm text-slate-655 line-clamp-3">
                      {description}
                    </p>

                    {/* Technologies */}
                    {project.technologies && project.technologies.length > 0 && (
                      <div className="pt-2">
                        <div className="flex flex-wrap gap-1.5">
                          {project.technologies.map((tech, idx) => (
                            <span
                              key={idx}
                              className="inline-block text-xs font-medium px-2.5 py-1 rounded-md bg-slate-100 text-slate-700"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Optional View Project Footer Link */}
                {project.projectUrl && (
                  <div className="p-6 pt-0">
                    <a
                      href={project.projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-royal-blue hover:text-blue-700 transition-colors"
                    >
                      <span>{t('viewProject')}</span>
                      <ExternalLink size={14} />
                    </a>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
