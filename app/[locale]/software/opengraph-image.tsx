import { OG_SIZE, renderSoftwareOgImage } from '@/lib/software/og-image';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'HyperCode business software solutions for retail, distribution, manufacturing and healthcare';

export default async function Image() {
  return renderSoftwareOgImage({
    eyebrow: 'HyperCode Software',
    title: 'Find the Right Software for Your Business',
    subtitle: 'Retail ERP · Distribution ERP · Manufacturing ERP · Healthcare PMS',
  });
}
