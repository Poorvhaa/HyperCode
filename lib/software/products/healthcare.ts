import type { SoftwareProduct, SoftwareCapability, SoftwareIconKey } from '../types';

const c = (title: string, description?: string): SoftwareCapability => ({ title, description, status: 'customization' });

export const HEALTHCARE_PRODUCTS: SoftwareProduct[] = [
  {
    slug: 'healthcare-pms',
    category: 'healthcare',
    name: 'Healthcare PMS — Practice Management System',
    brandName: 'HyperCode Healthcare PMS',
    icon: 'heart-pulse',
    summary:
      'An intelligent practice management platform designed to connect appointments, patient information, administrative workflows and billing operations.',
    capabilities: [
      c('Patient registration'),
      c('Appointment scheduling'),
      c('Doctor and provider management'),
      c('Patient encounter management'),
      c('Front desk management'),
      c('Medical document management'),
      c('Patient alerts'),
      c('Billing and invoicing'),
      c('Automatic invoice delivery'),
      c('Practice reporting'),
      c('Role-based access'),
      c('Multi-clinic management'),
    ],
    businessTypes: ['healthcare-provider', 'multi-location', 'small-business'],
    industries: ['Healthcare'],
    keywords: ['healthcare PMS software', 'practice management system', 'clinic management software', 'patient management software', 'doctor appointment software'],
    featured: true,
    page: {
      kind: 'dedicated',
      detail: {
        heroTitle: 'Simplify Your Practice. Focus More on Patient Care.',
        heroSubtitle:
          'An intelligent practice management platform designed to connect appointments, patient information, administrative workflows and billing operations.',
        intro: [
          'Practices lose hours every week to phone scheduling, paperwork, chasing documents and preparing invoices. That time comes out of patient care.',
          'HyperCode Healthcare PMS brings the front desk, providers and billing team onto one connected platform — configured around your specialties, providers, rooms and locations.',
        ],
        problems: [
          { title: 'Front-desk bottlenecks', text: 'Calls, walk-ins and check-ins compete for limited staff time.' },
          { title: 'Information in too many places', text: 'Patient details, documents and visit notes are spread across paper and separate tools.' },
          { title: 'Missed follow-ups and alerts', text: 'Important follow-ups depend on memory instead of structured reminders.' },
          { title: 'Slow, manual billing', text: 'Invoices are prepared after the visit and delivered days later.' },
        ],
        workflow: [
          { title: 'Patient Registration', text: 'Capture demographics, contacts and documents once at the front desk.' },
          { title: 'Appointment Booking', text: 'Book by provider, room and visit type with real-time availability.' },
          { title: 'Doctor Consultation', text: 'Providers open the encounter with history and alerts in view.' },
          { title: 'Patient Records', text: 'Encounter notes and documents are filed to the patient profile.' },
          { title: 'Billing', text: 'Invoices are generated from the visit and delivered automatically.' },
          { title: 'Follow-up', text: 'Follow-up visits and patient alerts are scheduled before the patient leaves.' },
        ],
        benefits: [
          { title: 'More time for care', text: 'Less administrative work for providers and staff.' },
          { title: 'A calmer front desk', text: 'One dashboard for arrivals, queues and bookings.' },
          { title: 'Faster revenue cycle', text: 'Visit-linked invoices and automatic delivery.' },
          { title: 'Practice-wide insight', text: 'Reports on appointments, providers, clinics and revenue.' },
        ],
        integrations: [
          { name: 'Email and SMS appointment reminders', status: 'customization' },
          { name: 'Payment gateway for invoice payments', status: 'customization' },
          { name: 'Accounting software export', status: 'customization' },
          { name: 'Lab, imaging or e-prescription interfaces', status: 'customization', note: 'Assessed per vendor and region' },
          { name: 'WhatsApp notifications (where permitted by your policies)', status: 'customization' },
        ],
        platforms: {
          desktop: 'Front-desk and billing workstations.',
          web: 'Secure browser access for providers, managers and administrators.',
          mobile: 'Provider schedules and alerts on mobile devices, where included in scope.',
        },
        customization: [
          'Specialty-specific encounter templates and forms',
          'Clinic, provider, room and resource structures',
          'Invoice formats, taxes and payment workflows by region',
          'Role-based access aligned with your privacy and security policies',
          'Integrations with existing lab, imaging or accounting systems',
        ],
        faqs: [
          { q: 'Who is HyperCode Healthcare PMS designed for?', a: 'Clinics, specialty practices, polyclinics and multi-clinic groups that want to connect scheduling, patient information, encounters and billing.' },
          { q: 'Is HyperCode Healthcare PMS HIPAA certified?', a: 'HyperCode does not claim HIPAA certification or guaranteed regulatory compliance for the product. Security, privacy and regulatory requirements are reviewed with each healthcare client and addressed in the implementation scope.' },
          { q: 'Can it support multiple clinics?', a: 'Yes. Multi-clinic structures with location-level scheduling, access and reporting can be configured.' },
          { q: 'Is real patient data used in demos or on this page?', a: 'No. Every visual on this page is a product concept with fictional sample data. Demonstrations also use fictional data.' },
          { q: 'Can the system be customised for our specialty?', a: 'Encounter templates, forms, alerts and reports can be tailored to your specialty and workflows.' },
        ],
        related: ['clinic-billing-software', 'pharmacy-software', 'pharma-distribution-software'],
        mock: {
          title: 'Healthcare PMS · Front Desk Dashboard',
          modules: ['Front Desk', 'Calendar', 'Patients', 'Encounters', 'Documents', 'Invoices', 'Analytics'],
          kpis: [
            { label: "Today's appointments", value: '64' },
            { label: 'Checked in', value: '21' },
            { label: 'Invoices delivered', value: '18' },
          ],
          table: {
            caption: 'Patient queue (fictional sample data)',
            columns: ['Time', 'Patient ID', 'Provider', 'Status'],
            rows: [
              ['09:00', 'PT-10482', 'Provider 01', 'In consult'],
              ['09:15', 'PT-10517', 'Provider 02', 'Checked in'],
              ['09:30', 'PT-10233', 'Provider 01', 'Waiting'],
              ['09:45', 'PT-10609', 'Provider 03', 'Booked'],
            ],
          },
          chartLabel: 'Appointments this week',
        },
        seo: {
          title: 'Healthcare PMS Software — Practice Management System | HyperCode',
          description:
            'HyperCode Healthcare PMS connects patient registration, appointment scheduling, encounters, documents, alerts, billing and multi-clinic reporting. Book a free demo.',
          keywords: ['healthcare PMS software', 'practice management software', 'clinic management software', 'patient management software', 'doctor appointment software', 'medical billing software'],
        },
        insights: ['ai-in-healthcare'],
        services: [
          { label: 'Custom Software Development', href: '/solutions/custom-software-development' },
          { label: 'AI Integration', href: '/solutions/ai-integration' },
        ],
      },
    },
  },
  {
    slug: 'patient-management-software',
    category: 'healthcare',
    name: 'Patient Management Software',
    brandName: 'HyperCode Healthcare PMS',
    icon: 'users',
    summary: 'Patient registration, profiles, documents and alerts — delivered through HyperCode Healthcare PMS.',
    capabilities: [c('Patient registration'), c('Patient profiles and history'), c('Medical document library'), c('Patient alerts')],
    businessTypes: ['healthcare-provider'],
    industries: ['Healthcare'],
    keywords: ['patient management software'],
    page: { kind: 'section', href: '/software/healthcare-pms#patients', reason: 'Covered by the Healthcare PMS patient modules.' },
  },
  {
    slug: 'clinic-management-software',
    category: 'healthcare',
    name: 'Clinic Management Software',
    brandName: 'HyperCode Healthcare PMS',
    icon: 'stethoscope',
    summary: 'Front desk, providers, rooms and multi-clinic operations — delivered through HyperCode Healthcare PMS.',
    capabilities: [c('Front desk dashboard'), c('Provider management'), c('Multi-clinic management'), c('Practice analytics')],
    businessTypes: ['healthcare-provider', 'multi-location'],
    industries: ['Healthcare'],
    keywords: ['clinic management software'],
    page: { kind: 'section', href: '/software/healthcare-pms#clinic-operations', reason: 'Covered by the Healthcare PMS clinic operations modules.' },
  },
  {
    slug: 'appointment-management-software',
    category: 'healthcare',
    name: 'Appointment Management Software',
    brandName: 'HyperCode Healthcare PMS',
    icon: 'calendar',
    summary: 'Provider calendars, online and front-desk booking and reminders — delivered through HyperCode Healthcare PMS.',
    capabilities: [c('Appointment calendar'), c('Provider availability'), c('Appointment reminders'), c('Follow-up scheduling')],
    businessTypes: ['healthcare-provider', 'small-business'],
    industries: ['Healthcare'],
    keywords: ['doctor appointment software', 'appointment management software'],
    page: { kind: 'section', href: '/software/healthcare-pms#appointments', reason: 'Covered by the Healthcare PMS appointment calendar.' },
  },
  {
    slug: 'medical-billing-software',
    category: 'healthcare',
    name: 'Medical Billing Software',
    brandName: 'HyperCode Healthcare PMS',
    icon: 'receipt',
    summary: 'Visit-linked invoices, automatic invoice delivery and payment tracking — delivered through HyperCode Healthcare PMS.',
    capabilities: [c('Invoice management'), c('Automatic invoice delivery'), c('Payment tracking'), c('Revenue reports')],
    businessTypes: ['healthcare-provider'],
    industries: ['Healthcare'],
    keywords: ['medical billing software'],
    page: { kind: 'section', href: '/software/healthcare-pms#billing', reason: 'Covered by the Healthcare PMS invoice management module.' },
  },
];

/** Healthcare PMS module showcase (Section 9). Anchor ids are linked from the menu and directory. */
export interface PmsModule {
  id: string;
  title: string;
  description: string;
  icon: SoftwareIconKey;
  group: 'patients' | 'appointments' | 'clinic-operations' | 'billing';
}

export const HEALTHCARE_PMS_MODULES: PmsModule[] = [
  { id: 'front-desk', group: 'clinic-operations', icon: 'clipboard', title: 'Front Desk Dashboard', description: 'Arrivals, check-ins, queue status and walk-ins in one view for reception teams.' },
  { id: 'calendar', group: 'appointments', icon: 'calendar', title: 'Appointment Calendar', description: 'Provider, room and visit-type scheduling with availability and follow-up booking.' },
  { id: 'directory', group: 'patients', icon: 'users', title: 'Patient Directory', description: 'Search and register patients quickly with duplicate checks.' },
  { id: 'profiles', group: 'patients', icon: 'user-cog', title: 'Patient Profiles', description: 'Demographics, contacts, visit history and alerts on one structured profile.' },
  { id: 'encounters', group: 'clinic-operations', icon: 'stethoscope', title: 'Encounter Management', description: 'Providers record visits with specialty templates and linked documents.' },
  { id: 'documents', group: 'patients', icon: 'folder', title: 'Medical Document Library', description: 'Upload, classify and retrieve reports and documents by patient and visit.' },
  { id: 'alerts', group: 'patients', icon: 'bell', title: 'Patient Alerts', description: 'Flags and reminders for follow-ups, pending documents or care notes.' },
  { id: 'invoices', group: 'billing', icon: 'receipt', title: 'Invoice Management', description: 'Visit-linked invoices, payments and automatic invoice delivery.' },
  { id: 'analytics', group: 'clinic-operations', icon: 'chart', title: 'Practice Analytics', description: 'Appointments, provider utilisation, no-shows and revenue trends.' },
  { id: 'access', group: 'clinic-operations', icon: 'shield', title: 'User Access Management', description: 'Role-based permissions for front desk, providers, billing and administrators.' },
];
