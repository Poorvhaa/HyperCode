/**
 * Section 10 capability matrix — client-safe (no product data imports).
 * Each capability lists the product categories it is relevant to; it never
 * implies that every product in a category includes it.
 */
import type { FeatureStatus, SoftwareCategoryId, SoftwareIconKey } from './types';

export interface CapabilityContext {
  title: string;
  icon: SoftwareIconKey;
  categories: SoftwareCategoryId[];
  status: FeatureStatus;
}

export const BUSINESS_CAPABILITIES: CapabilityContext[] = [
  { title: 'POS & Billing', icon: 'barcode', categories: ['retail', 'healthcare'], status: 'customization' },
  { title: 'GST Invoicing', icon: 'file-text', categories: ['retail', 'distribution', 'manufacturing'], status: 'customization' },
  { title: 'E-Invoicing', icon: 'file-text', categories: ['distribution', 'manufacturing'], status: 'customization' },
  { title: 'E-Way Bill', icon: 'route', categories: ['distribution', 'manufacturing'], status: 'customization' },
  { title: 'Inventory Management', icon: 'boxes', categories: ['retail', 'distribution', 'manufacturing'], status: 'customization' },
  { title: 'Barcode Management', icon: 'scan', categories: ['retail', 'distribution', 'manufacturing'], status: 'customization' },
  { title: 'Customer Management', icon: 'users', categories: ['retail', 'distribution'], status: 'customization' },
  { title: 'Vendor Management', icon: 'building', categories: ['distribution', 'manufacturing'], status: 'customization' },
  { title: 'Accounting Integration', icon: 'calculator', categories: ['retail', 'distribution', 'manufacturing', 'healthcare'], status: 'customization' },
  { title: 'Tally Integration', icon: 'link', categories: ['retail', 'distribution', 'manufacturing'], status: 'customization' },
  { title: 'Payment Gateway Integration', icon: 'credit-card', categories: ['retail', 'healthcare'], status: 'customization' },
  { title: 'Multi-location Management', icon: 'network', categories: ['retail', 'distribution', 'manufacturing', 'healthcare'], status: 'customization' },
  { title: 'Business Analytics', icon: 'chart', categories: ['retail', 'distribution', 'manufacturing', 'healthcare'], status: 'customization' },
  { title: 'Mobile Applications', icon: 'smartphone', categories: ['retail', 'distribution', 'healthcare'], status: 'customization' },
  { title: 'Cloud Deployment', icon: 'cloud', categories: ['retail', 'distribution', 'manufacturing', 'healthcare'], status: 'customization' },
  { title: 'AI & Automation', icon: 'bot', categories: ['distribution', 'manufacturing', 'healthcare'], status: 'customization' },
  { title: 'WhatsApp Integration', icon: 'message', categories: ['retail', 'distribution'], status: 'customization' },
  { title: 'Production Management', icon: 'factory', categories: ['manufacturing'], status: 'customization' },
  { title: 'Patient Management', icon: 'heart-pulse', categories: ['healthcare'], status: 'customization' },
  { title: 'Appointment Scheduling', icon: 'calendar', categories: ['healthcare'], status: 'customization' },
];
