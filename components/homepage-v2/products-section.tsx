import { getConsultationHref, getPortfolioEntry, getPortfolioNav } from '@/lib/software/portfolio';
import { ProductCarousel, type ShowcaseProduct } from './product-carousel';
import type { HomeContent } from './content';

/** Links come from the central software catalog, so destinations and demo eligibility stay in one place. */
function buildProducts(c: HomeContent): ShowcaseProduct[] {
  const items = getPortfolioNav().categories.flatMap((cat) => cat.items);
  const consult = (id: string) => {
    const e = getPortfolioEntry(id);
    return e ? getConsultationHref(e) : '/consultation?service=Software+Development';
  };
  const pms = items.find((i) => i.id === 'healthcare-pms');
  const hrefs: Record<string, { primary: string; secondary?: string }> = {
    'smart-retail-os': { primary: consult('smart-retail-os'), secondary: '/software/pos-software' },
    // A demo is offered only because the catalog marks Healthcare PMS as demo-ready.
    'healthcare-pms': { primary: pms?.action === 'demo' ? pms.actionHref : consult('healthcare-pms'), secondary: '/software/healthcare-pms' },
    'manufacturing-erp': { primary: '/software/manufacturing', secondary: consult('manufacturing-erp') },
    'real-estate-crm': { primary: consult('real-estate-crm') },
    'warehouse-management-system': { primary: '/software/warehouse-billing-software', secondary: consult('warehouse-management-system') },
  };
  return c.products.items.map((p) => ({ ...p, primaryHref: hrefs[p.id].primary, secondaryHref: hrefs[p.id].secondary }));
}

export function ProductsSection({ c }: { c: HomeContent }) {
  const v = c.products;
  return (
    <section data-section-theme="light" aria-labelledby="home-products" className="relative overflow-hidden bg-[#061230] py-20 text-white lg:py-24">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_0%,rgba(20,91,255,0.35),transparent_70%),radial-gradient(30%_40%_at_90%_100%,rgba(45,189,62,0.18),transparent_70%)]" />
      <div className="relative mx-auto max-w-3xl px-5 text-center sm:px-8">
        <p className="text-[0.75rem] font-semibold uppercase tracking-[0.2em] text-[#5fe06f]">{v.eyebrow}</p>
        <h2 id="home-products" className="mt-3 text-[1.9rem] font-bold leading-tight tracking-[-0.03em] sm:text-[2.4rem]">{v.title}</h2>
        <p className="mt-3 text-slate-300">{v.subtitle}</p>
      </div>
      <div className="relative mt-8">
        <ProductCarousel products={buildProducts(c)} labels={v.carousel} start={1} />
      </div>
    </section>
  );
}
