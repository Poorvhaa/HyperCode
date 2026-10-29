/**
 * Shared, typed portfolio data source for HyperCode services.
 *
 * Rules:
 * - Only items with `approved: true` are rendered publicly.
 * - If approval is missing or pending client consent/authorized screenshots,
 *   records remain `approved: false` and are cleanly omitted from public display.
 * - Private client information, unverified outcomes, or unauthorized screenshots
 *   must never be published.
 */

export interface PortfolioItem {
  id: string;
  title: string;
  category: {
    en: string;
    es: string;
  };
  description: {
    en: string;
    es: string;
  };
  image: string;
  imageAlt: {
    en: string;
    es: string;
  };
  relatedServiceIds: string[]; // Service slugs or categories matching SERVICE_REGISTRY
  technologies: string[];
  projectUrl?: string; // Optional destination URL, only if verified and approved
  approved: boolean; // Publication / approval status
  approvalNotes?: string; // Internal record of approval requirements
}

export const PORTFOLIO_PROJECTS: PortfolioItem[] = [
  {
    id: 'healthcare-practice-management',
    title: 'Healthcare Practice Management System',
    category: {
      en: 'Healthcare Software',
      es: 'Software de Salud'
    },
    description: {
      en: 'Integrated clinical workflows, patient scheduling, and HIPAA-compliant record management system designed for multi-specialty practices.',
      es: 'Sistema integral de flujos clínicos, programación de pacientes y gestión de historiales conforme a HIPAA para centros médicos.'
    },
    image: '/images/services/healthcare-software.webp',
    imageAlt: {
      en: 'Healthcare Practice Management System interface preview',
      es: 'Vista previa de la interfaz del Sistema de Gestión de Práctica Médica'
    },
    relatedServiceIds: [
      'healthcare-software-development',
      'custom-software-development',
      'ehr-emr-software-development',
      'telemedicine-app-development',
      'medical-billing-software-development'
    ],
    technologies: ['React', 'Node.js', 'PostgreSQL', 'AWS KMS', 'HIPAA Architecture'],
    approved: false,
    approvalNotes: 'Withheld pending client public display authorization, formal clearance, and authorized screenshots.'
  },
  {
    id: 'real-estate-crm-portal',
    title: 'Real Estate CRM & Transaction Management Portal',
    category: {
      en: 'Custom Platform',
      es: 'Plataforma a Medida'
    },
    description: {
      en: 'Centralized lead distribution, property pipeline tracking, and automated document workflow platform for real estate brokerages.',
      es: 'Plataforma centralizada de distribución de prospectos, seguimiento de propiedades y gestión documental automatizada para inmobiliarias.'
    },
    image: '/images/services/enterprise-software.webp',
    imageAlt: {
      en: 'Real Estate CRM and transaction management dashboard preview',
      es: 'Vista previa del panel de CRM inmobiliario y gestión de transacciones'
    },
    relatedServiceIds: [
      'custom-software-development',
      'enterprise-software-development',
      'crm-development',
      'web-development-services'
    ],
    technologies: ['Next.js', 'TypeScript', 'Tailwind CSS', 'PostgreSQL', 'Cloud Storage'],
    approved: false,
    approvalNotes: 'Withheld pending brokerage release authorization and sanitized production screenshots.'
  },
  {
    id: 'employee-hr-payroll-portal',
    title: 'Employee HR, Attendance & Payroll Management Portal',
    category: {
      en: 'Enterprise Application',
      es: 'Aplicación Empresarial'
    },
    description: {
      en: 'Unified workforce management suite featuring biometric attendance sync, automated payroll calculation, and self-service portals.',
      es: 'Suite de gestión de personal con sincronización de asistencia biométrica, cálculo de nómina automatizado y autoservicio para empleados.'
    },
    image: '/images/services/custom-software.webp',
    imageAlt: {
      en: 'Employee HR, attendance, and payroll portal preview',
      es: 'Vista previa del portal de RRHH, asistencia y nómina de empleados'
    },
    relatedServiceIds: [
      'custom-software-development',
      'hrms-software-development',
      'enterprise-software-development',
      'managed-it-services'
    ],
    technologies: ['React', 'Node.js', 'Tailwind CSS', 'PostgreSQL', 'Docker'],
    approved: false,
    approvalNotes: 'Withheld pending enterprise client sign-off and verification of public display permissions.'
  },
  {
    id: 'business-website-development',
    title: 'Business Website Development',
    category: {
      en: 'Web Development',
      es: 'Desarrollo Web'
    },
    description: {
      en: 'High-performance enterprise web application built for optimal Core Web Vitals, dynamic localization, and structured lead capture.',
      es: 'Aplicación web corporativa de alto rendimiento optimizada para Core Web Vitals, localización dinámica y captura estructurada de prospectos.'
    },
    image: '/images/services/web-development.webp',
    imageAlt: {
      en: 'Modern responsive business website architecture preview',
      es: 'Vista previa de arquitectura moderna de sitio web empresarial responsivo'
    },
    relatedServiceIds: [
      'web-development-services',
      'custom-website-development',
      'corporate-website-design',
      'frontend-development',
      'full-stack-development'
    ],
    technologies: ['Next.js', 'TypeScript', 'Tailwind CSS', 'next-intl', 'Supabase'],
    approved: false,
    approvalNotes: 'Withheld pending client approval for public case attribution and verified live project destination URL.'
  }
];

/**
 * Returns approved portfolio items relevant to a service slug.
 * Cleanly returns empty array if no approved items match.
 */
export function getApprovedPortfolioForService(serviceSlug: string): PortfolioItem[] {
  if (!serviceSlug) return [];
  const normalized = serviceSlug.toLowerCase().trim();
  return PORTFOLIO_PROJECTS.filter(project => {
    if (!project.approved) return false;
    return project.relatedServiceIds.some(
      id => id.toLowerCase().trim() === normalized
    );
  });
}

/**
 * Returns all approved portfolio items across all services.
 */
export function getAllApprovedPortfolio(): PortfolioItem[] {
  return PORTFOLIO_PROJECTS.filter(project => project.approved);
}

/**
 * Returns portfolio items withheld pending approval (for audits/internal reporting).
 */
export function getWithheldPortfolio(): PortfolioItem[] {
  return PORTFOLIO_PROJECTS.filter(project => !project.approved);
}
