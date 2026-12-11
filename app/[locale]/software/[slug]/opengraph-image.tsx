import { OG_SIZE, renderSoftwareOgImage } from '@/lib/software/og-image';
import { CATEGORY_BY_ID, getCategory, getProduct } from '@/lib/software/catalog';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'HyperCode software solution';

const ACCENTS = { retail: '#25B5FF', distribution: '#2DBD8F', manufacturing: '#4E86FF', healthcare: '#48B900' } as const;

export default async function Image({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (category && category.slug === slug) {
    return renderSoftwareOgImage({ eyebrow: category.name, title: category.flagshipName, subtitle: category.description, accent: ACCENTS[category.id] });
  }
  const product = getProduct(slug);
  if (product) {
    return renderSoftwareOgImage({
      eyebrow: CATEGORY_BY_ID[product.category].name,
      title: product.brandName,
      subtitle: product.summary,
      accent: ACCENTS[product.category],
    });
  }
  return renderSoftwareOgImage({ eyebrow: 'HyperCode Software', title: 'Business Software Solutions', subtitle: 'hypercodeit.com/software' });
}
