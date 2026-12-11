import type { SoftwareCategory, SoftwareCapability } from './types';

/** Shorthand: every capability defaults to "customization" until a product owner verifies it. */
const c = (title: string, description?: string): SoftwareCapability => ({
  title,
  description,
  status: 'customization',
});

export const SOFTWARE_CATEGORIES: SoftwareCategory[] = [
  {
    id: 'retail',
    slug: 'retail',
    name: 'Retail Software',
    nameEs: 'Software para Retail',
    flagshipName: 'HyperCode Retail ERP',
    icon: 'store',
    tagline: 'Billing, inventory and customer tools for stores, outlets and retail chains.',
    description:
      'Designed to simplify retail operations through billing, inventory management, customer management and business performance insights.',
    flagshipCapabilities: [
      c('POS billing'),
      c('Barcode scanning'),
      c('Inventory management'),
      c('Customer and vendor management'),
      c('Sales reporting'),
      c('GST invoicing'),
      c('Multi-store management'),
      c('Mobile accessibility'),
    ],
    exploreLabel: 'Explore Retail Solutions',
    demoLabel: 'Request Demo',
    flagshipHref: '/software/retail',
    visualAlt:
      'Concept illustration of the HyperCode Retail ERP point-of-sale dashboard showing billing, stock and sales panels',
    detail: {
      heroTitle: 'Retail ERP built around the way your stores sell',
      heroSubtitle:
        'Connect billing counters, stock rooms and store managers through one HyperCode retail platform — configured for your products, pricing and tax rules.',
      intro: [
        'Retailers lose time and margin when billing, stock and customer records live in separate tools. HyperCode Retail ERP brings point-of-sale billing, inventory, purchasing and reporting into one connected system.',
        'Each implementation starts with how your stores actually operate — product variants, pricing schemes, loyalty programs and tax requirements — and the platform is configured or custom-built to match.',
      ],
      problems: [
        { title: 'Slow billing queues', text: 'Manual item entry and disconnected payment steps keep customers waiting at the counter.' },
        { title: 'Stock you cannot trust', text: 'Sales and purchases are not reflected in inventory in real time, leading to stock-outs and dead stock.' },
        { title: 'Scattered customer data', text: 'Purchase history, credit balances and loyalty points sit in notebooks or separate apps.' },
        { title: 'No single view across stores', text: 'Owners wait for end-of-day calls or spreadsheets to understand how each outlet is performing.' },
      ],
      workflow: [
        { title: 'Purchase & receive', text: 'Raise purchase orders, receive goods against them and update stock with batch, size or variant details.' },
        { title: 'Price & label', text: 'Set MRP, selling price, schemes and print barcode labels for shelves and items.' },
        { title: 'Bill at the counter', text: 'Scan, apply discounts, accept split payments and issue tax-ready invoices.' },
        { title: 'Engage customers', text: 'Capture customer profiles, credit sales and loyalty activity at the point of sale.' },
        { title: 'Review performance', text: 'Track sales, margins, fast and slow movers by store, category and staff member.' },
      ],
      benefits: [
        { title: 'Faster checkout', text: 'Barcode-driven billing and saved payment modes shorten queue times.' },
        { title: 'Accurate inventory', text: 'Every sale, return and transfer updates stock so reorders are based on real numbers.' },
        { title: 'Better margins', text: 'Margin and movement reports highlight what to reorder, discount or discontinue.' },
        { title: 'Owner visibility', text: 'Dashboards consolidate store performance for remote review on desktop or mobile.' },
      ],
      integrations: [
        { name: 'GST invoicing and e-invoicing workflows (India)', status: 'customization' },
        { name: 'Tally and accounting software export', status: 'customization' },
        { name: 'Payment gateways and UPI/card terminals', status: 'customization' },
        { name: 'Barcode scanners, label and receipt printers', status: 'customization' },
        { name: 'WhatsApp and SMS notifications', status: 'customization' },
        { name: 'E-commerce storefront sync', status: 'customization' },
      ],
      platforms: {
        desktop: 'Counter billing on Windows desktops with offline-tolerant workflows where required.',
        web: 'Browser-based back office for purchasing, pricing and reporting.',
        mobile: 'Owner dashboards and stock look-ups on Android and iOS devices.',
      },
      customization: [
        'Industry-specific item attributes such as size, colour, batch, expiry or weight',
        'Custom invoice formats, loyalty rules and approval steps',
        'Role-based access for cashiers, store managers and owners',
        'Regional tax configuration for India, the United States and other markets',
      ],
      faqs: [
        { q: 'Can HyperCode Retail ERP work for a single store?', a: 'Yes. Implementations can start with one billing counter and expand to additional counters or stores as the business grows.' },
        { q: 'Does it support GST invoicing?', a: 'GST-ready invoice formats can be configured for Indian businesses. Exact scope, including e-invoicing, is confirmed during your requirements review.' },
        { q: 'Can we migrate data from our current billing software?', a: 'Item masters, customers, vendors and opening stock can usually be imported. We assess data quality and format during scoping.' },
        { q: 'Is pricing available online?', a: 'Pricing depends on modules, users, stores and customization. Request a demo and we will share a proposal based on your requirements.' },
      ],
      related: ['pos-software', 'grocery-store-software', 'pharmacy-software', 'garment-software'],
      mock: {
        title: 'Retail ERP · Store Overview',
        modules: ['POS Billing', 'Inventory', 'Purchases', 'Customers', 'Reports'],
        kpis: [
          { label: "Today's bills", value: '486', trend: '+8%' },
          { label: 'Items low on stock', value: '23' },
          { label: 'Active stores', value: '4' },
        ],
        table: {
          caption: 'Recent bills (sample data)',
          columns: ['Bill #', 'Counter', 'Items', 'Mode'],
          rows: [
            ['B-20481', 'Counter 1', '12', 'UPI'],
            ['B-20480', 'Counter 2', '4', 'Card'],
            ['B-20479', 'Counter 1', '9', 'Cash'],
            ['B-20478', 'Counter 3', '2', 'UPI'],
          ],
        },
        chartLabel: 'Hourly sales',
      },
      seo: {
        title: 'Retail ERP & Billing Software | HyperCode Retail ERP',
        description:
          'HyperCode Retail ERP connects POS billing, inventory, customers and multi-store reporting. Retail billing software configured for your stores. Request a free demo.',
        keywords: ['retail billing software', 'retail ERP', 'retail management software', 'GST billing software', 'multi-store POS'],
      },
      insights: ['what-is-an-erp-system', 'erp-software-development-services-benefits'],
      services: [
        { label: 'Custom Software Development', href: '/solutions/custom-software-development' },
        { label: 'E-commerce Development', href: '/solutions/ecommerce-websites' },
      ],
    },
  },
  {
    id: 'distribution',
    slug: 'distribution',
    name: 'Distribution Software',
    nameEs: 'Software de Distribución',
    flagshipName: 'HyperCode Distribution ERP',
    icon: 'truck',
    tagline: 'Order, warehouse and delivery management for distributors and wholesalers.',
    description:
      'Connect distribution, warehousing, order processing and supply chain workflows through a unified business management solution.',
    flagshipCapabilities: [
      c('Purchase and sales orders'),
      c('Warehouse inventory'),
      c('Distributor management'),
      c('Batch tracking'),
      c('Order processing'),
      c('Delivery management'),
      c('Multi-location operations'),
      c('Business reporting'),
    ],
    exploreLabel: 'Explore Distribution Solutions',
    demoLabel: 'Request Demo',
    flagshipHref: '/software/distribution',
    visualAlt:
      'Concept illustration of the HyperCode Distribution ERP dashboard showing orders, warehouse stock and delivery status',
    detail: {
      heroTitle: 'Distribution ERP that keeps orders, stock and deliveries in step',
      heroSubtitle:
        'From purchase to proof of delivery, HyperCode Distribution ERP connects your warehouse, sales team and accounts on one platform.',
      intro: [
        'Distributors manage thousands of SKUs, retailer accounts and delivery routes on thin margins. Small errors in orders, batches or credit limits quickly become lost revenue.',
        'HyperCode Distribution ERP is configured around your supply chain — principal companies, schemes, salesmen, beats and warehouses — so teams work from the same live data.',
      ],
      problems: [
        { title: 'Order errors and delays', text: 'Phone and paper orders are re-keyed, leading to wrong items, quantities or prices.' },
        { title: 'Batch and expiry blind spots', text: 'Without batch tracking, near-expiry goods are dispatched late or written off.' },
        { title: 'Credit risk', text: 'Outstanding balances are not visible when salesmen book new orders.' },
        { title: 'Delivery uncertainty', text: 'Dispatch, route and delivery confirmation updates arrive late or not at all.' },
      ],
      workflow: [
        { title: 'Procure from principals', text: 'Create purchase orders, receive stock with batch details and record schemes and discounts.' },
        { title: 'Capture orders', text: 'Salesmen or retailers place orders with live stock, pricing and credit checks.' },
        { title: 'Pick, pack & invoice', text: 'Warehouse teams pick by batch, generate invoices and prepare dispatch documents.' },
        { title: 'Deliver', text: 'Assign routes and vehicles, track deliveries and capture confirmations or returns.' },
        { title: 'Collect & reconcile', text: 'Record collections, manage outstanding balances and reconcile with accounts.' },
      ],
      benefits: [
        { title: 'Fewer order errors', text: 'Structured order capture with live stock and price lists reduces rework.' },
        { title: 'Lower expiry losses', text: 'Batch-wise stock and FEFO picking help move goods before they expire.' },
        { title: 'Healthier cash flow', text: 'Credit limits and outstanding reports help teams collect on time.' },
        { title: 'Connected locations', text: 'Warehouses and branches share stock, transfers and reporting.' },
      ],
      integrations: [
        { name: 'GST, e-invoicing and e-way bill workflows (India)', status: 'customization' },
        { name: 'Tally and accounting software export', status: 'customization' },
        { name: 'Salesman order-booking mobile app', status: 'customization' },
        { name: 'Barcode and handheld scanner support', status: 'customization' },
        { name: 'WhatsApp order confirmations and reminders', status: 'customization' },
      ],
      platforms: {
        desktop: 'Back-office and warehouse operations on Windows desktops.',
        web: 'Browser access for managers, branches and accounts teams.',
        mobile: 'Field sales order booking and delivery updates on Android devices.',
      },
      customization: [
        'Scheme, discount and price-list logic per principal or customer group',
        'Beat, route and territory structures for field teams',
        'Approval workflows for credit overrides and returns',
        'Custom MIS and principal-wise reporting formats',
      ],
      faqs: [
        { q: 'Which distribution businesses is this designed for?', a: 'Pharmaceutical, FMCG, automobile parts and general wholesale distributors are common fits. Workflows are configured for your product and channel structure.' },
        { q: 'Can field salesmen book orders on mobile?', a: 'A mobile order-booking app can be included in your implementation scope. Availability and features are confirmed during scoping.' },
        { q: 'Does it handle multiple warehouses?', a: 'Yes, multi-location stock, inter-branch transfers and consolidated reporting are part of the platform design.' },
      ],
      related: ['pharma-distribution-software', 'fmcg-distribution-software', 'warehouse-billing-software', 'supply-chain-management-software'],
      mock: {
        title: 'Distribution ERP · Operations',
        modules: ['Orders', 'Warehouse', 'Dispatch', 'Collections', 'Reports'],
        kpis: [
          { label: 'Open orders', value: '142' },
          { label: 'Dispatches today', value: '38', trend: '+5' },
          { label: 'Near-expiry batches', value: '11' },
        ],
        table: {
          caption: 'Dispatch queue (sample data)',
          columns: ['Order', 'Route', 'Lines', 'Status'],
          rows: [
            ['SO-7731', 'North-2', '18', 'Packed'],
            ['SO-7730', 'City-1', '7', 'Invoiced'],
            ['SO-7728', 'East-4', '25', 'On route'],
            ['SO-7725', 'City-3', '11', 'Delivered'],
          ],
        },
        chartLabel: 'Orders by route',
      },
      seo: {
        title: 'Distribution ERP Software for Distributors | HyperCode',
        description:
          'HyperCode Distribution ERP manages purchase and sales orders, batch-wise warehouse stock, deliveries and collections for distributors and wholesalers.',
        keywords: ['distribution ERP', 'distributor management software', 'wholesale distribution software', 'FMCG distribution software', 'batch tracking software'],
      },
      insights: ['what-is-an-erp-system', 'erp-software-development-services-benefits'],
      services: [
        { label: 'Enterprise Software', href: '/solutions/enterprise-software' },
        { label: 'API Development & Integration', href: '/solutions/api-development' },
      ],
    },
  },
  {
    id: 'manufacturing',
    slug: 'manufacturing',
    name: 'Manufacturing Software',
    nameEs: 'Software de Manufactura',
    flagshipName: 'HyperCode Manufacturing ERP',
    icon: 'factory',
    tagline: 'Production planning, materials and quality workflows for manufacturers.',
    description:
      'Build connected manufacturing operations with software designed for production planning, inventory, procurement and operational visibility.',
    flagshipCapabilities: [
      c('Production management'),
      c('Bill of materials'),
      c('Raw material inventory'),
      c('Production planning'),
      c('Vendor management'),
      c('Quality control'),
      c('Production costing'),
      c('Dispatch management'),
      c('Operational reporting'),
    ],
    exploreLabel: 'Explore Manufacturing Solutions',
    demoLabel: 'Request Demo',
    flagshipHref: '/software/manufacturing',
    visualAlt:
      'Concept illustration of the HyperCode Manufacturing ERP production dashboard showing work orders, material status and output',
    detail: {
      heroTitle: 'Manufacturing ERP for connected, visible production',
      heroSubtitle:
        'Plan production, control materials and track quality and cost from purchase to dispatch with HyperCode Manufacturing ERP.',
      intro: [
        'Manufacturers juggle bills of materials, raw-material availability, machine capacity and customer deadlines. When planning lives in spreadsheets, shortages and cost overruns are discovered too late.',
        'HyperCode Manufacturing ERP connects procurement, stores, production, quality and dispatch so planners and owners can see what is being made, with what material, at what cost.',
      ],
      problems: [
        { title: 'Material shortages mid-production', text: 'Requirements are not calculated from the BOM, so purchases start late.' },
        { title: 'Unknown true cost', text: 'Material, labour and overhead costs per batch or job are estimated rather than measured.' },
        { title: 'Quality issues found late', text: 'Inspection results are recorded on paper and not linked to batches or suppliers.' },
        { title: 'Limited shop-floor visibility', text: 'Owners rely on daily meetings to learn production status.' },
      ],
      workflow: [
        { title: 'Plan', text: 'Convert sales orders or forecasts into production plans and material requirements.' },
        { title: 'Procure', text: 'Raise purchase orders, manage vendors and receive raw materials with inspection.' },
        { title: 'Produce', text: 'Issue materials against work orders, record output, scrap and work-in-progress.' },
        { title: 'Inspect', text: 'Capture in-process and final quality checks against defined parameters.' },
        { title: 'Dispatch & analyse', text: 'Pack, invoice and dispatch finished goods, then review cost and efficiency.' },
      ],
      benefits: [
        { title: 'Reliable planning', text: 'BOM-driven requirements show shortages before they stop production.' },
        { title: 'Cost clarity', text: 'Batch and job costing highlight where margin is gained or lost.' },
        { title: 'Traceability', text: 'Link raw-material lots, batches and quality results for faster investigation.' },
        { title: 'Shared visibility', text: 'Dashboards give planners, supervisors and owners the same view of progress.' },
      ],
      integrations: [
        { name: 'GST, e-invoicing and e-way bill workflows (India)', status: 'customization' },
        { name: 'Tally and accounting software export', status: 'customization' },
        { name: 'Barcode and label printing for materials and finished goods', status: 'customization' },
        { name: 'Machine or IoT data capture', status: 'customization', note: 'Assessed per site and equipment' },
      ],
      platforms: {
        desktop: 'Planning, stores and accounts on Windows desktops.',
        web: 'Browser dashboards for management and multi-plant visibility.',
        mobile: 'Shop-floor entries and approvals on tablets and phones where suitable.',
      },
      customization: [
        'Discrete, batch, process or job-work production models',
        'Industry-specific quality parameters and inspection plans',
        'Costing methods aligned with your accounting practice',
        'Plant, line and shift structures for multi-site operations',
      ],
      faqs: [
        { q: 'Is HyperCode Manufacturing ERP suitable for small manufacturers?', a: 'Yes. Implementations can start with core modules such as BOM, stores and production entry, then expand to planning, quality and costing.' },
        { q: 'Can it handle job work and subcontracting?', a: 'Job-work and subcontracting flows can be configured as part of your implementation scope.' },
        { q: 'Does it guarantee regulatory compliance?', a: 'No software can guarantee compliance. The platform can support documentation and traceability workflows that your quality team uses to meet its obligations.' },
      ],
      related: ['erp-software', 'process-manufacturing-software', 'pharmaceutical-manufacturing-software', 'textile-manufacturing-software'],
      mock: {
        title: 'Manufacturing ERP · Production',
        modules: ['Planning', 'BOM', 'Stores', 'Work Orders', 'Quality'],
        kpis: [
          { label: 'Work orders in progress', value: '17' },
          { label: 'Material shortages', value: '3' },
          { label: 'First-pass yield', value: '96.4%' },
        ],
        table: {
          caption: 'Work orders (sample data)',
          columns: ['WO #', 'Product', 'Qty', 'Stage'],
          rows: [
            ['WO-3108', 'Assembly A2', '1,200', 'Machining'],
            ['WO-3107', 'Batch P-14', '800 kg', 'Mixing'],
            ['WO-3105', 'Kit K-07', '450', 'QC'],
            ['WO-3101', 'Assembly B1', '300', 'Packed'],
          ],
        },
        chartLabel: 'Planned vs actual output',
      },
      seo: {
        title: 'Manufacturing ERP Software | HyperCode Manufacturing ERP',
        description:
          'HyperCode Manufacturing ERP connects production planning, BOM, raw materials, quality control, costing and dispatch. Manufacturing ERP software for growing manufacturers.',
        keywords: ['manufacturing ERP software', 'production planning software', 'BOM software', 'production costing', 'manufacturing management system'],
      },
      insights: ['what-is-an-erp-system', 'erp-software-development-services-benefits'],
      services: [
        { label: 'Enterprise Software', href: '/solutions/enterprise-software' },
        { label: 'Data Analytics Services', href: '/solutions/data-analytics-services' },
      ],
    },
  },
  {
    id: 'healthcare',
    slug: 'healthcare',
    name: 'Healthcare Software',
    nameEs: 'Software para Salud',
    flagshipName: 'HyperCode Healthcare PMS',
    flagshipFullName: 'HyperCode Healthcare Practice Management System',
    icon: 'heart-pulse',
    tagline: 'Practice, patient, appointment and billing workflows for clinics and practices.',
    description:
      'Help healthcare professionals simplify administrative workflows, manage patient information, organize appointments and improve practice efficiency through a connected digital platform.',
    flagshipCapabilities: [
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
    exploreLabel: 'Explore Healthcare PMS',
    demoLabel: 'Book a Healthcare Demo',
    flagshipHref: '/software/healthcare-pms',
    visualAlt:
      'Concept illustration of the HyperCode Healthcare PMS front-desk dashboard with appointments, patient queue and billing panels (sample data only)',
    detail: {
      heroTitle: 'Healthcare software that gives time back to care teams',
      heroSubtitle:
        'HyperCode Healthcare PMS connects front desk, providers and billing so clinics spend less time on administration.',
      intro: [
        'Clinics and practices run on appointments, patient records and billing — and administrative work often crowds out patient time.',
        'HyperCode healthcare software is centred on the HyperCode Healthcare PMS, a practice management platform that is configured around your specialties, providers and locations.',
      ],
      problems: [
        { title: 'Front-desk overload', text: 'Phone bookings, walk-ins and paperwork compete for the same staff.' },
        { title: 'Fragmented records', text: 'Patient details, documents and visit notes are spread across files and systems.' },
        { title: 'Missed follow-ups', text: 'Follow-up visits and alerts depend on memory rather than reminders.' },
        { title: 'Billing delays', text: 'Invoices are prepared manually after the visit and delivered late.' },
      ],
      workflow: [
        { title: 'Register', text: 'Capture patient demographics and documents at the front desk.' },
        { title: 'Book', text: 'Schedule appointments by provider, room and visit type.' },
        { title: 'Consult', text: 'Providers record encounters and attach relevant documents.' },
        { title: 'Bill', text: 'Generate invoices from the visit and deliver them automatically.' },
        { title: 'Follow up', text: 'Schedule follow-ups and trigger patient alerts.' },
      ],
      benefits: [
        { title: 'Smoother front desk', text: 'A single dashboard for arrivals, queue and bookings.' },
        { title: 'Organised information', text: 'Patient profiles and documents in one structured place.' },
        { title: 'Faster billing', text: 'Visit-linked invoices reduce manual preparation.' },
        { title: 'Practice insight', text: 'Reports on appointments, providers and revenue trends.' },
      ],
      integrations: [
        { name: 'Email and SMS appointment reminders', status: 'customization' },
        { name: 'Payment gateway for invoice payments', status: 'customization' },
        { name: 'Accounting software export', status: 'customization' },
        { name: 'Lab or imaging system interfaces', status: 'customization', note: 'Assessed per vendor' },
      ],
      platforms: {
        desktop: 'Front desk and billing workstations.',
        web: 'Secure browser access for providers and administrators.',
        mobile: 'Schedule and alert views for providers on the go, where included in scope.',
      },
      customization: [
        'Specialty-specific encounter templates',
        'Clinic, provider and room structures for multi-location practices',
        'Custom invoice formats and payment workflows',
        'Role-based access aligned with your privacy policies',
      ],
      faqs: [
        { q: 'Is HyperCode Healthcare PMS HIPAA certified?', a: 'HyperCode does not claim HIPAA certification for the product. Security, privacy and regulatory requirements are reviewed with each healthcare client during implementation.' },
        { q: 'Can multiple clinics share one system?', a: 'Multi-clinic structures with location-level access and reporting can be configured.' },
        { q: 'Do you use real patient data in demonstrations?', a: 'No. Demonstrations and product visuals use fictional sample data only.' },
      ],
      related: ['healthcare-pms', 'clinic-billing-software', 'pharmacy-software'],
      mock: {
        title: 'Healthcare PMS · Front Desk',
        modules: ['Front Desk', 'Calendar', 'Patients', 'Encounters', 'Billing'],
        kpis: [
          { label: "Today's appointments", value: '64' },
          { label: 'Checked in', value: '21' },
          { label: 'Invoices sent', value: '18' },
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
        title: 'Healthcare Software for Clinics & Practices | HyperCode',
        description:
          'Healthcare software from HyperCode: practice management, patient management, appointment scheduling, clinic management and medical billing workflows.',
        keywords: ['healthcare software', 'clinic management software', 'patient management software', 'doctor appointment software', 'medical billing software'],
      },
      insights: ['ai-in-healthcare'],
      services: [{ label: 'Custom Software Development', href: '/solutions/custom-software-development' }],
    },
  },
];

export const CATEGORY_BY_ID = Object.fromEntries(SOFTWARE_CATEGORIES.map((cat) => [cat.id, cat])) as Record<
  SoftwareCategory['id'],
  SoftwareCategory
>;
