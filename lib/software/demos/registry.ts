import type { SoftwareDemoConfig } from './types';

/**
 * Lazy-loading split registry for HyperCode's Live Software Demonstration Engine.
 * Each /software/[slug] page downloads ONLY its own category chunk via dynamic
 * import(), keeping page bundles lightweight while guaranteeing 100% unique,
 * domain-specific animated demonstrations across all 29 /software pages and
 * all 104 consultation-routed Software Mega Menu solutions.
 */

const HUB_AND_RETAIL_IDS = new Set([
  '__hub__',
  'retail',
  'pos-software',
  'pharmacy-software',
  'grocery-store-software',
  'jewellery-management-software',
  'restaurant-management-software',
  'garment-software',
  'salon-management-software',
  'clinic-billing-software',
]);

const DISTRIBUTION_IDS = new Set([
  'distribution',
  'pharma-distribution-software',
  'fmcg-distribution-software',
  'warehouse-billing-software',
  'wholesale-distribution-software',
  'automobile-distribution-software',
  'supply-chain-management-software',
  'multi-location-management-software',
]);

const MANUFACTURING_IDS = new Set([
  'manufacturing',
  'erp-software',
  'pharmaceutical-manufacturing-software',
  'ayurvedic-manufacturing-software',
  'automobile-industry-software',
  'textile-manufacturing-software',
  'assembly-industry-software',
  'process-manufacturing-software',
  'food-beverage-manufacturing-software',
]);

const HEALTHCARE_IDS = new Set(['healthcare', 'healthcare-pms']);

const PORTFOLIO_CONCEPT_IDS = new Set([
  'smart-retail-os',
  'electronics-retail',
  'hardware-store-management',
  'multi-store-management',
  'ecommerce-management',
  'agricultural-distribution',
  'dealer-management',
  'import-export-management',
  'manufacturing-execution-system',
  'material-requirements-planning',
  'chemical-manufacturing',
  'plastic-packaging-manufacturing',
  'engineering-machinery-manufacturing',
  'production-planning',
  'quality-management',
  'industrial-maintenance',
  'hospital-management',
  'electronic-medical-records',
  'dental-practice-management',
  'laboratory-management',
  'telemedicine',
  'veterinary-clinic-management',
  'healthcare-inventory-management',
  'hotel-property-management',
  'restaurant-pos',
  'cloud-kitchen-management',
  'resort-management',
  'table-reservation',
  'catering-management',
  'travel-agency-management',
  'event-management',
  'real-estate-crm',
  'property-management',
  'construction-erp',
  'rental-management',
  'property-listing-platform',
  'builder-management',
  'construction-project-management',
  'contractor-management',
  'facility-management',
  'housing-society-management',
  'school-management',
  'college-university-erp',
  'learning-management-system',
  'coaching-institute-management',
  'student-information-system',
  'online-examination',
  'admission-fee-management',
  'library-management',
  'training-institute-management',
  'fleet-management',
  'transport-management',
  'gps-tracking-integration',
  'courier-delivery-management',
  'freight-management',
  'shipment-tracking',
  'route-optimization',
  'equipment-rental-management',
  'vehicle-maintenance-management',
  'financial-management',
  'insurance-agency-management',
  'loan-origination-system',
  'loan-management',
  'financial-crm',
  'accounting-reconciliation',
  'investment-portfolio-platform',
  'financial-reporting',
  'agriculture-erp',
  'farm-management',
  'dairy-management',
  'milk-collection',
  'agricultural-commodity-management',
  'seed-fertilizer-management',
  'cold-storage-management',
  'food-processing-management',
  'agricultural-supply-chain',
  'petrol-pump-management',
  'fuel-inventory-management',
  'fuel-station-billing',
  'ev-charging-station-management',
  'solar-business-management',
  'energy-monitoring',
  'utility-billing',
  'industrial-asset-management',
  'equipment-maintenance-management',
  'recruitment-agency-management',
  'legal-practice-management',
  'consultancy-management',
  'ngo-nonprofit-management',
  'membership-management',
  'gym-fitness-management',
  'inspection-audit-management',
  'field-service-management',
  'public-sector-solutions',
  'custom-industry-software',
  'hrms',
  'applicant-tracking-system',
  'document-management',
  'helpdesk-ticketing',
  'project-management',
  'ai-business-solutions',
  'payment-management',
  'procurement-management',
  'compliance-management',
]);

/** Synchronous check used to decide whether a demo exists before lazy-loading. */
export function hasSoftwareDemo(id: string): boolean {
  return (
    HUB_AND_RETAIL_IDS.has(id) ||
    DISTRIBUTION_IDS.has(id) ||
    MANUFACTURING_IDS.has(id) ||
    HEALTHCARE_IDS.has(id) ||
    PORTFOLIO_CONCEPT_IDS.has(id)
  );
}

/** Lazily loads only the single chunk needed for the requested software page or portfolio solution. */
export async function loadSoftwareDemo(id: string): Promise<SoftwareDemoConfig | null> {
  if (HUB_AND_RETAIL_IDS.has(id)) {
    const { HUB_AND_RETAIL_DEMOS } = await import('./hub-and-retail');
    return HUB_AND_RETAIL_DEMOS[id] ?? null;
  }
  if (DISTRIBUTION_IDS.has(id)) {
    const { DISTRIBUTION_DEMOS } = await import('./distribution');
    return DISTRIBUTION_DEMOS[id] ?? null;
  }
  if (MANUFACTURING_IDS.has(id)) {
    const { MANUFACTURING_DEMOS } = await import('./manufacturing');
    return MANUFACTURING_DEMOS[id] ?? null;
  }
  if (HEALTHCARE_IDS.has(id)) {
    const { HEALTHCARE_DEMOS } = await import('./healthcare');
    return HEALTHCARE_DEMOS[id] ?? null;
  }
  if (PORTFOLIO_CONCEPT_IDS.has(id)) {
    const { getPortfolioConceptDemo } = await import('./portfolio-concepts');
    return getPortfolioConceptDemo(id);
  }
  return null;
}

export const REGISTERED_DEMO_COUNTS = {
  hubAndRetail: HUB_AND_RETAIL_IDS.size,
  distribution: DISTRIBUTION_IDS.size,
  manufacturing: MANUFACTURING_IDS.size,
  healthcare: HEALTHCARE_IDS.size,
  portfolioConcepts: PORTFOLIO_CONCEPT_IDS.size,
  total:
    HUB_AND_RETAIL_IDS.size +
    DISTRIBUTION_IDS.size +
    MANUFACTURING_IDS.size +
    HEALTHCARE_IDS.size +
    PORTFOLIO_CONCEPT_IDS.size,
};
