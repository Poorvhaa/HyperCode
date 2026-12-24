import { OG_SIZE, renderSoftwareOgImage } from '@/lib/software/og-image';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'HyperCode';

/** Default social sharing image for pages without their own; never shown on the website itself. */
export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isEs = locale === 'es';
  return renderSoftwareOgImage({
    eyebrow: 'HyperCode',
    title: isEs
      ? 'Software inteligente, automatización con IA y soluciones de crecimiento digital'
      : 'Smart Software, AI Automation & Digital Growth Solutions',
    subtitle: isEs
      ? 'Soluciones de IA · Software a medida · Desarrollo web · Personal de TI'
      : 'AI Solutions · Custom Software · Web Development · IT & Non-IT Staffing',
    footer: 'hypercodeit.com',
  });
}
