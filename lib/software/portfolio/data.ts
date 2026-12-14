/**
 * HyperCode software portfolio — centralized catalog (server-only data).
 *
 * Rules:
 * - Destinations use existing routes only. An entry without a page leads to the
 *   existing consultation workflow; nothing here creates a page or a route.
 * - Status is a claim: every entry stays `statusVerified: false` until management
 *   confirms it. Unverified offerings are custom development capabilities.
 * - Copy for entries with an existing page comes from that page (lib/software/catalog);
 *   new descriptions are null until written and approved.
 */
import type {
  ConsultationService,
  PortfolioCategory,
  PortfolioCategoryId,
  PortfolioDestination,
  PortfolioEntry,
  PortfolioStatus,
  DemoEligibility,
} from './types';

/* ---------- destination helpers ---------- */
const page = (slug: string, anchor?: string): PortfolioDestination => ({
  kind: 'software-page',
  href: `/software/${anchor ? `healthcare-pms#${anchor}` : slug}`,
  catalogSlug: slug,
});
const service = (slug: string): PortfolioDestination => ({ kind: 'service-page', href: `/solutions/${slug}` });
const consult = (s: ConsultationService = 'Software Development'): PortfolioDestination => ({ kind: 'consultation', service: s });

interface Def {
  id: string;
  name: string;
  label?: string;
  dest?: PortfolioDestination;
  status?: PortfolioStatus | null;
  demo?: DemoEligibility;
  family?: boolean;
  related?: string[];
  merged?: string[];
}

function build(category: PortfolioCategoryId, defs: Def[]): PortfolioEntry[] {
  return defs.map((d) => {
    const destination = d.dest ?? consult();
    const hasPage = destination.kind !== 'consultation';
    return {
      id: d.id,
      name: d.name,
      menuLabel: d.label ?? d.name.replace(/\s+Software$/, ''),
      category,
      description: null,
      features: [],
      integrations: [],
      destination,
      status: d.status === undefined ? 'custom-solution' : d.status,
      statusVerified: false,
      demo: d.demo ?? (destination.kind === 'software-page' ? 'unconfirmed' : 'none'),
      family: d.family,
      related: d.related ?? [],
      seo: hasPage ? { source: 'existing-page', path: destination.kind === 'consultation' ? '' : destination.href.split('#')[0] } : null,
      mergedSlugs: d.merged,
    };
  });
}

/* ---------- categories ---------- */
export const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  {
    id: 'retail',
    name: 'Retail & E-Commerce',
    shortName: 'Retail',
    description: 'Store, POS and online retail software, from single shops to multi-store chains.',
    href: '/software/retail',
    featuredId: 'smart-retail-os',
    relatedIds: ['restaurant-cafe-management', 'inventory-management', 'accounting-billing'],
  },
  {
    id: 'distribution',
    name: 'Distribution & Wholesale',
    shortName: 'Distribution',
    description: 'Order, stock and delivery software for distributors, wholesalers and dealers.',
    href: '/software/distribution',
    featuredId: 'pharma-distribution-erp',
    relatedIds: ['fleet-management', 'transport-management', 'inventory-management'],
  },
  {
    id: 'manufacturing',
    name: 'Manufacturing & Industrial',
    shortName: 'Manufacturing',
    description: 'Production, materials and quality software for discrete and process manufacturers.',
    href: '/software/manufacturing',
    featuredId: 'manufacturing-erp',
    relatedIds: ['supply-chain-management', 'inventory-management', 'procurement-management'],
  },
  {
    id: 'healthcare',
    name: 'Healthcare & Life Sciences',
    shortName: 'Healthcare',
    description: 'Practice, patient and clinical operations software for healthcare providers.',
    href: '/software/healthcare',
    featuredId: 'healthcare-pms',
    relatedIds: ['pharmacy-management', 'pharma-distribution-erp', 'pharmaceutical-manufacturing'],
  },
  {
    id: 'hospitality',
    name: 'Hospitality, Food & Tourism',
    shortName: 'Hospitality',
    description: 'Software for hotels, restaurants, kitchens, travel and event businesses.',
    featuredId: 'restaurant-cafe-management',
    relatedIds: ['pos-software', 'inventory-management', 'accounting-billing'],
  },
  {
    id: 'real-estate',
    name: 'Real Estate & Construction',
    shortName: 'Real Estate',
    description: 'Sales, property and project software for developers, builders and property managers.',
    relatedIds: ['crm', 'document-management', 'accounting-billing'],
  },
  {
    id: 'education',
    name: 'Education & Training',
    shortName: 'Education',
    description: 'Administration, learning and examination software for schools, colleges and institutes.',
    relatedIds: ['payment-management', 'document-management', 'crm'],
  },
  {
    id: 'logistics',
    name: 'Logistics & Transportation',
    shortName: 'Logistics',
    description: 'Fleet, transport and delivery software for logistics operators.',
    relatedIds: ['supply-chain-management', 'warehouse-management-system', 'import-export-management'],
  },
  {
    id: 'finance',
    name: 'Banking, Finance & Insurance',
    shortName: 'Finance',
    description: 'Lending, insurance, accounting and reporting software for financial businesses.',
    relatedIds: ['payment-management', 'compliance-management', 'business-intelligence'],
  },
  {
    id: 'agriculture',
    name: 'Agriculture & Dairy',
    shortName: 'Agriculture',
    description: 'Farm, dairy, commodity and cold-chain software for agribusinesses.',
    relatedIds: ['agricultural-distribution', 'food-beverage-manufacturing', 'fleet-management'],
  },
  {
    id: 'energy',
    name: 'Energy, Fuel & Utilities',
    shortName: 'Energy',
    description: 'Fuel station, EV charging, solar and utility operations software.',
    relatedIds: ['industrial-maintenance', 'accounting-billing', 'payment-management'],
  },
  {
    id: 'professional-services',
    name: 'Professional Services & Other Industries',
    shortName: 'Professional Services',
    description: 'Software for agencies, practices, nonprofits, field teams and specialised industries.',
    relatedIds: ['crm', 'hrms', 'project-management'],
  },
  {
    id: 'enterprise',
    name: 'Enterprise Software',
    shortName: 'Enterprise',
    description: 'Cross-industry business systems: ERP, CRM, HR, finance, analytics and automation.',
    featuredId: 'erp',
    relatedIds: ['healthcare-pms', 'retail-erp', 'manufacturing-erp'],
  },
];

/* ---------- entries ---------- */
export const PORTFOLIO_ENTRIES: PortfolioEntry[] = [
  ...build('retail', [
    { id: 'smart-retail-os', name: 'HyperCode Smart Retail OS', label: 'Smart Retail OS', status: null, family: true, related: ['pos-software', 'retail-erp'] },
    { id: 'pos-software', name: 'Point of Sale (POS) Software', label: 'Point of Sale (POS)', dest: page('pos-software') },
    { id: 'grocery-supermarket', name: 'Grocery & Supermarket Software', dest: page('grocery-store-software') },
    { id: 'pharmacy-management', name: 'Pharmacy Management Software', dest: page('pharmacy-software'), merged: ['pharmacy-software', 'chemist-software'] },
    { id: 'jewellery-management', name: 'Jewellery Management Software', dest: page('jewellery-management-software') },
    { id: 'apparel-fashion-retail', name: 'Apparel & Fashion Retail Software', dest: page('garment-software') },
    { id: 'electronics-retail', name: 'Electronics Retail Software' },
    { id: 'hardware-store-management', name: 'Hardware Store Management Software' },
    { id: 'retail-erp', name: 'Retail ERP', dest: page('retail'), merged: ['retail-management-software'] },
    { id: 'multi-store-management', name: 'Multi-Store Management Software' },
    { id: 'salon-spa-management', name: 'Salon & Spa Management Software', dest: page('salon-management-software') },
    { id: 'ecommerce-management', name: 'E-Commerce Management Software', dest: consult('E-commerce') },
  ]),
  ...build('distribution', [
    { id: 'pharma-distribution-erp', name: 'Pharmaceutical Distribution ERP', dest: page('pharma-distribution-software') },
    { id: 'fmcg-distribution', name: 'FMCG Distribution Software', dest: page('fmcg-distribution-software') },
    { id: 'wholesale-erp', name: 'Wholesale ERP', dest: page('wholesale-distribution-software') },
    { id: 'warehouse-management-system', name: 'Warehouse Management System (WMS)', label: 'Warehouse Management System', dest: page('warehouse-billing-software') },
    { id: 'automotive-parts-distribution', name: 'Automotive Parts Distribution Software', dest: page('automobile-distribution-software') },
    { id: 'agricultural-distribution', name: 'Agricultural Distribution Software' },
    { id: 'supply-chain-management', name: 'Supply Chain Management Software', dest: page('supply-chain-management-software') },
    { id: 'dealer-management', name: 'Dealer Management Software' },
    { id: 'import-export-management', name: 'Import & Export Management Software' },
    { id: 'multi-branch-distribution', name: 'Multi-Branch Distribution Software', dest: page('multi-location-management-software') },
  ]),
  ...build('manufacturing', [
    { id: 'manufacturing-erp', name: 'Manufacturing ERP', dest: page('manufacturing') },
    { id: 'manufacturing-execution-system', name: 'Manufacturing Execution System (MES)', label: 'Manufacturing Execution System' },
    { id: 'material-requirements-planning', name: 'Material Requirements Planning (MRP)', label: 'Material Requirements Planning' },
    { id: 'pharmaceutical-manufacturing', name: 'Pharmaceutical Manufacturing Software', dest: page('pharmaceutical-manufacturing-software') },
    { id: 'ayurveda-homeopathy-manufacturing', name: 'Ayurveda & Homeopathy Manufacturing Software', dest: page('ayurvedic-manufacturing-software') },
    { id: 'food-beverage-manufacturing', name: 'Food & Beverage Manufacturing Software', dest: page('food-beverage-manufacturing-software') },
    { id: 'textile-manufacturing', name: 'Textile Manufacturing Software', dest: page('textile-manufacturing-software') },
    { id: 'automotive-manufacturing', name: 'Automotive Manufacturing Software', dest: page('automobile-industry-software') },
    { id: 'chemical-manufacturing', name: 'Chemical Manufacturing Software' },
    { id: 'plastic-packaging-manufacturing', name: 'Plastic & Packaging Manufacturing Software' },
    { id: 'engineering-machinery-manufacturing', name: 'Engineering & Machinery Manufacturing Software' },
    { id: 'assembly-discrete-manufacturing', name: 'Assembly & Discrete Manufacturing Software', dest: page('assembly-industry-software') },
    { id: 'process-manufacturing', name: 'Process Manufacturing Software', dest: page('process-manufacturing-software') },
    { id: 'production-planning', name: 'Production Planning Software' },
    { id: 'quality-management', name: 'Quality Management System (QMS)', label: 'Quality Management' },
    { id: 'industrial-maintenance', name: 'Industrial Maintenance Management Software' },
  ]),
  ...build('healthcare', [
    { id: 'healthcare-pms', name: 'HyperCode Healthcare PMS', label: 'HyperCode Healthcare PMS', dest: page('healthcare-pms'), status: 'flagship', demo: 'available' },
    { id: 'hospital-management', name: 'Hospital Management System (HMS)', label: 'Hospital Management System' },
    { id: 'clinic-management', name: 'Clinic Management Software', dest: page('clinic-management-software', 'clinic-operations') },
    { id: 'patient-management', name: 'Patient Management Software', dest: page('patient-management-software', 'patients') },
    { id: 'electronic-medical-records', name: 'Electronic Medical Records (EMR)', label: 'Electronic Medical Records' },
    { id: 'dental-practice-management', name: 'Dental Practice Management Software' },
    { id: 'laboratory-management', name: 'Laboratory Management Software' },
    { id: 'appointment-management', name: 'Appointment Management Software', dest: page('appointment-management-software', 'appointments') },
    { id: 'medical-billing', name: 'Medical Billing Software', dest: page('medical-billing-software', 'billing') },
    { id: 'telemedicine', name: 'Telemedicine Software' },
    { id: 'veterinary-clinic-management', name: 'Veterinary Clinic Management Software' },
    { id: 'healthcare-inventory-management', name: 'Healthcare Inventory Management Software' },
    { id: 'clinic-billing', name: 'Clinic Billing Software', dest: page('clinic-billing-software') },
  ]),
  ...build('hospitality', [
    { id: 'hotel-property-management', name: 'Hotel Property Management System', label: 'Hotel Property Management' },
    { id: 'restaurant-cafe-management', name: 'Restaurant & Café Management Software', dest: page('restaurant-management-software') },
    { id: 'restaurant-pos', name: 'Restaurant POS Software' },
    { id: 'cloud-kitchen-management', name: 'Cloud Kitchen Management Software' },
    { id: 'resort-management', name: 'Resort Management Software' },
    { id: 'table-reservation', name: 'Table Reservation Software' },
    { id: 'catering-management', name: 'Catering Management Software' },
    { id: 'travel-agency-management', name: 'Travel Agency Management Software' },
    { id: 'event-management', name: 'Event Management Software' },
  ]),
  ...build('real-estate', [
    { id: 'real-estate-crm', name: 'Real Estate CRM' },
    { id: 'property-management', name: 'Property Management Software' },
    { id: 'construction-erp', name: 'Construction ERP' },
    { id: 'rental-management', name: 'Rental Management Software' },
    { id: 'property-listing-platform', name: 'Property Listing Platform' },
    { id: 'builder-management', name: 'Builder Management Software' },
    { id: 'construction-project-management', name: 'Construction Project Management Software' },
    { id: 'contractor-management', name: 'Contractor Management Software' },
    { id: 'facility-management', name: 'Facility Management Software' },
    { id: 'housing-society-management', name: 'Housing Society Management Software' },
  ]),
  ...build('education', [
    { id: 'school-management', name: 'School Management Software' },
    { id: 'college-university-erp', name: 'College & University ERP' },
    { id: 'learning-management-system', name: 'Learning Management System (LMS)', label: 'Learning Management System' },
    { id: 'coaching-institute-management', name: 'Coaching Institute Management Software' },
    { id: 'student-information-system', name: 'Student Information System (SIS)', label: 'Student Information System' },
    { id: 'online-examination', name: 'Online Examination Software' },
    { id: 'admission-fee-management', name: 'Admission & Fee Management Software' },
    { id: 'library-management', name: 'Library Management Software' },
    { id: 'training-institute-management', name: 'Training Institute Management Software' },
  ]),
  ...build('logistics', [
    { id: 'fleet-management', name: 'Fleet Management Software' },
    { id: 'transport-management', name: 'Transport Management System (TMS)', label: 'Transport Management System' },
    { id: 'gps-tracking-integration', name: 'GPS Tracking Integration', status: 'integration' },
    { id: 'courier-delivery-management', name: 'Courier & Delivery Management Software' },
    { id: 'freight-management', name: 'Freight Management Software' },
    { id: 'shipment-tracking', name: 'Shipment Tracking Software' },
    { id: 'route-optimization', name: 'Route Optimization Software' },
    { id: 'equipment-rental-management', name: 'Equipment Rental Management Software' },
    { id: 'vehicle-maintenance-management', name: 'Vehicle Maintenance Management Software' },
  ]),
  ...build('finance', [
    { id: 'financial-management', name: 'Financial Management Software' },
    { id: 'insurance-agency-management', name: 'Insurance Agency Management Software' },
    { id: 'loan-origination-system', name: 'Loan Origination System (LOS)', label: 'Loan Origination System' },
    { id: 'loan-management', name: 'Loan Management Software' },
    { id: 'financial-crm', name: 'Financial CRM' },
    { id: 'accounting-reconciliation', name: 'Accounting & Reconciliation Software' },
    { id: 'investment-portfolio-platform', name: 'Investment Portfolio Platform' },
    { id: 'financial-reporting', name: 'Financial Reporting Software' },
  ]),
  ...build('agriculture', [
    { id: 'agriculture-erp', name: 'Agriculture ERP' },
    { id: 'farm-management', name: 'Farm Management Software' },
    { id: 'dairy-management', name: 'Dairy Management Software' },
    { id: 'milk-collection', name: 'Milk Collection Software' },
    { id: 'agricultural-commodity-management', name: 'Agricultural Commodity Management Software' },
    { id: 'seed-fertilizer-management', name: 'Seed & Fertilizer Management Software' },
    { id: 'cold-storage-management', name: 'Cold Storage Management Software' },
    { id: 'food-processing-management', name: 'Food Processing Management Software' },
    { id: 'agricultural-supply-chain', name: 'Agricultural Supply Chain Software' },
  ]),
  ...build('energy', [
    { id: 'petrol-pump-management', name: 'Petrol Pump Management Software' },
    { id: 'fuel-inventory-management', name: 'Fuel Inventory Management Software' },
    { id: 'fuel-station-billing', name: 'Fuel Station Billing Software' },
    { id: 'ev-charging-station-management', name: 'EV Charging Station Management Software' },
    { id: 'solar-business-management', name: 'Solar Business Management Software' },
    { id: 'energy-monitoring', name: 'Energy Monitoring Software' },
    { id: 'utility-billing', name: 'Utility Billing Software' },
    { id: 'industrial-asset-management', name: 'Industrial Asset Management Software' },
    { id: 'equipment-maintenance-management', name: 'Equipment Maintenance Management Software' },
  ]),
  ...build('professional-services', [
    { id: 'recruitment-agency-management', name: 'Recruitment Agency Management Software' },
    { id: 'legal-practice-management', name: 'Legal Practice Management Software' },
    { id: 'consultancy-management', name: 'Consultancy Management Software' },
    { id: 'ngo-nonprofit-management', name: 'NGO & Nonprofit Management Software' },
    { id: 'membership-management', name: 'Membership Management Software' },
    { id: 'gym-fitness-management', name: 'Gym & Fitness Management Software' },
    { id: 'inspection-audit-management', name: 'Inspection & Audit Management Software' },
    { id: 'field-service-management', name: 'Field Service Management Software' },
    { id: 'public-sector-solutions', name: 'Public Sector Software Solutions', label: 'Public Sector Solutions' },
    { id: 'custom-industry-software', name: 'Custom Industry Software', label: 'Custom Industry Software' },
  ]),
  ...build('enterprise', [
    { id: 'erp', name: 'ERP Software', label: 'ERP', dest: page('erp-software') },
    { id: 'crm', name: 'CRM Software', label: 'CRM', dest: service('crm-development') },
    { id: 'hrms', name: 'Human Resource Management System (HRMS)', label: 'HRMS' },
    { id: 'applicant-tracking-system', name: 'Applicant Tracking System (ATS)', label: 'Applicant Tracking System (ATS)' },
    { id: 'accounting-billing', name: 'Accounting & Billing Software', dest: service('billing-systems') },
    { id: 'inventory-management', name: 'Inventory Management Software', dest: service('inventory-systems') },
    { id: 'business-intelligence', name: 'Business Intelligence', dest: service('business-intelligence') },
    { id: 'workflow-automation', name: 'Workflow Automation', dest: service('workflow-systems') },
    { id: 'document-management', name: 'Document Management System (DMS)', label: 'Document Management' },
    { id: 'helpdesk-ticketing', name: 'Helpdesk & Ticketing Software' },
    { id: 'project-management', name: 'Project Management Software' },
    { id: 'ai-business-solutions', name: 'AI Business Solutions', dest: consult('AI & Automation') },
    { id: 'payment-management', name: 'Payment Management Software' },
    { id: 'procurement-management', name: 'Procurement Management Software' },
    { id: 'compliance-management', name: 'Compliance Management Software' },
    { id: 'custom-software-development', name: 'Custom Software Development', dest: service('custom-software-development') },
  ]),
];
