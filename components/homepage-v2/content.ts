/**
 * Homepage copy and links (English + Spanish), kept with the homepage so no shared message file changes.
 *
 * Accuracy rules:
 * - No company statistics are published until they are verified.
 * - Client names and company registrations render only when `verified: true` is set for that entry
 *   (relationship, permission to display and official logo / registration details confirmed by HyperCode).
 * - Interface illustrations are always labelled as sample data.
 * - Consultation `service=` values stay in English: they preselect options in the existing form.
 */

export type HomeLocale = 'en' | 'es';
export type IconKey =
  | 'code' | 'target' | 'layers' | 'globe' | 'workflow' | 'shop' | 'phone' | 'megaphone' | 'bot' | 'cloud' | 'erp'
  | 'palette' | 'card' | 'shield' | 'building' | 'landmark' | 'badge' | 'file' | 'briefcase' | 'trend' | 'headset' | 'factory';

interface Cta { label: string; href: string }
interface Titled { icon: IconKey; title: string; text: string }

/** Verified client / partner entries. Empty until HyperCode confirms each relationship and supplies the logo file. */
export interface TrustedEntry {
  name: string;
  /** Path under /public to the official logo file. */
  logo: string;
  /** Relationship shown to visitors, e.g. "Client", "Partner", "Venture". */
  relationship?: { en: string; es: string };
  verified: boolean;
}
export const TRUSTED_ENTRIES: TrustedEntry[] = [
  // Proposed in the design brief; pending verification, permission and logo files:
  // Nomani Agency, MediDost, Sigma University, Arni Realty, MLS Insurance Group Inc., Regency Realty Inc.
];

/** Company registrations. Shown only when verified details are approved for public display. */
export interface RegistrationEntry {
  icon: IconKey;
  title: { en: string; es: string };
  lines: { en: string[]; es: string[] };
  verified: boolean;
}
export const REGISTRATION_ENTRIES: RegistrationEntry[] = [
  { icon: 'building', title: { en: 'HyperCode LLC — USA', es: 'HyperCode LLC — EE. UU.' }, lines: { en: ['Schaumburg, Illinois, United States'], es: ['Schaumburg, Illinois, Estados Unidos'] }, verified: false },
  { icon: 'landmark', title: { en: 'HyperCode — India', es: 'HyperCode — India' }, lines: { en: ['Vadodara, Gujarat, India'], es: ['Vadodara, Gujarat, India'] }, verified: false },
  { icon: 'badge', title: { en: 'MSME / Udyam Registration', es: 'Registro MSME / Udyam' }, lines: { en: [], es: [] }, verified: false },
  { icon: 'file', title: { en: 'GST Registration', es: 'Registro GST' }, lines: { en: [], es: [] }, verified: false },
];

export interface ShowcaseProductCopy {
  id: string;
  name: string;
  visual: 'retail' | 'healthcare' | 'manufacturing' | 'realestate' | 'warehouse';
  badge: string;
  badgeTone: 'green' | 'blue' | 'amber' | 'slate';
  description: string;
  capabilitiesLabel: string;
  capabilities: string[];
  primaryLabel: string;
  secondaryLabel?: string;
}

const EN = {
  hero: {
    eyebrow: 'Your Digital Transformation Partner',
    h1: [[{ t: 'Smart Software,' }], [{ t: 'AI Automation &' }], [{ t: 'Digital Growth', hl: true }, { t: ' Solutions' }]],
    services: ['Custom Software', 'Industry ERP', 'Mobile Apps', 'AI Solutions', 'Digital Marketing', 'Cloud & Enterprise Systems'],
    description:
      'Build smarter operations, automate your business processes and accelerate digital growth with intelligent technology solutions designed around your business.',
    primary: { label: 'Book a Free Consultation', href: '/consultation' },
    // No approved company video exists, so the secondary action opens the software hub instead.
    secondary: { label: 'Explore Our Software', href: '/software' },
    values: ['Business Growth & Automation', 'Secure & Scalable Solutions', 'End-to-End Technology Support'],
    illustrative: 'Illustrative interface · sample data, not customer figures',
    devicesLabel: 'Illustration: a HyperCode retail dashboard on a laptop and a phone, showing sample data',
  },
  dashboard: {
    product: 'Smart Retail OS · illustrative',
    sample: 'Sample data',
    nav: ['Dashboard', 'Sales', 'Inventory', 'Orders', 'Purchases', 'Reports'],
    kpis: ['Sales today', 'Orders', 'Items in stock', 'Low-stock alerts'],
    weekly: 'Weekly sales',
    trend: '▲ sample trend',
    orders: 'Recent orders',
    live: 'Live',
    orderTypes: ['Counter sale', 'Online order', 'Wholesale'],
    stock: 'Stock',
    stockCats: ['Grocery', 'Apparel', 'Electronics'],
    toast: 'Monthly sales report ready',
    phone: {
      title: 'Store overview', sample: 'Sample', tabs: ['Sales', 'Stock', 'Buy', 'Reports'],
      todaySales: "Today's sales", orders: 'Orders', inStock: 'Items in stock', lowStock: 'Low stock', lowStockVal: '7 items', reorder: 'Reorder due',
      purchaseOrders: 'Purchase orders', awaiting: 'Awaiting delivery', received: 'Received today',
      reports: 'Reports', pnl: 'Monthly P&L', salesSummary: 'Sales summary', valuation: 'Stock valuation', ready: 'Ready',
    },
  },
  ai: {
    title: 'AI-Powered Business Tools',
    subtitle: 'Solutions we design and build for you',
    items: [
      { label: 'AI Calling Solutions', href: '/solutions/ai-voice-agents' },
      { label: 'Intelligent Lead Management', href: '/solutions/crm-development' },
      // No existing page covers WhatsApp automation, so it opens the consultation form.
      { label: 'WhatsApp Automation', href: '/consultation?service=AI+%26+Automation' },
      { label: 'Business Analytics', href: '/solutions/business-intelligence' },
      { label: 'AI Chatbots', href: '/solutions/ai-chatbot-development' },
      { label: 'Workflow Automation', href: '/solutions/ai-workflow-automation' },
    ],
    more: { label: 'Explore AI solutions', href: '/solutions#ai-automation' },
  },
  statsLabel: 'Why businesses work with HyperCode',
  stats: [
    { icon: 'code', title: 'Custom Technology Solutions', text: 'Software shaped around your workflows' },
    { icon: 'target', title: 'Business-Focused Development', text: 'Outcomes first, features second' },
    { icon: 'layers', title: 'Multi-Industry Expertise', text: 'Retail, healthcare, manufacturing and more' },
    { icon: 'globe', title: 'USA + India Presence', text: 'Schaumburg, IL · Vadodara, Gujarat' },
    { icon: 'workflow', title: 'End-to-End IT Services', text: 'Strategy, build, launch and support' },
  ] as Titled[],
  services: {
    eyebrow: 'Our services',
    title: 'Everything Your Business Needs to Grow',
    learnMore: 'Learn more',
    all: { label: 'Explore All Services', href: '/solutions' },
    items: [
      { icon: 'code', title: 'Custom Software & Web Applications', text: 'Business software and web apps built for how you operate.', href: '/solutions#software-development' },
      { icon: 'shop', title: 'Website & E-Commerce Development', text: 'Fast, search-ready websites and online stores that sell.', href: '/solutions#web-development' },
      { icon: 'phone', title: 'Mobile Application Development', text: 'Android, iOS and cross-platform apps for teams and customers.', href: '/solutions#mobile-development' },
      { icon: 'megaphone', title: 'Digital Marketing', text: 'SEO, paid campaigns and social marketing that drive enquiries.', href: '/solutions#digital-marketing' },
      { icon: 'bot', title: 'AI & Business Automation', text: 'Chatbots, voice agents and automated workflows.', href: '/solutions#ai-automation' },
      { icon: 'cloud', title: 'Cloud & Server Solutions', text: 'Cloud migration, servers, DevOps and monitoring.', href: '/solutions#cloud-devops' },
      { icon: 'erp', title: 'ERP & Enterprise Business Systems', text: 'ERP, CRM, inventory and billing systems in one flow.', href: '/solutions/erp-development' },
      { icon: 'palette', title: 'Branding & Business Growth', text: 'Brand identity and growth strategy for new and scaling firms.', href: '/solutions/branding' },
      { icon: 'card', title: 'Payment Gateway Integrations', text: 'Secure checkout and payment integrations for your platforms.', href: '/solutions/payment-gateway-integration' },
      { icon: 'shield', title: 'Cybersecurity & IT Consulting', text: 'Security assessments and technology consulting.', href: '/solutions#cybersecurity' },
    ] as (Titled & { href: string })[],
  },
  products: {
    eyebrow: 'Flagship software',
    title: 'Intelligent Software Platforms for Modern Businesses',
    subtitle: 'Industry-Focused • Scalable • Business-Centric',
    carousel: {
      region: 'HyperCode software platforms', prev: 'Previous platform', next: 'Next platform', show: 'Show',
      pause: 'Pause automatic rotation', resume: 'Resume automatic rotation', of: 'of', illustrative: 'Illustrative interface · sample data',
    },
    items: [
      {
        id: 'smart-retail-os', name: 'HyperCode Smart Retail OS', visual: 'retail', badge: 'Product family · Status to be confirmed', badgeTone: 'amber',
        description: 'A retail product family for point of sale, billing and stock, from single shops to multi-store chains.',
        capabilitiesLabel: 'Scope · pending confirmation', capabilities: ['POS', 'Billing', 'Inventory', 'Barcode', 'Sales', 'Stock'],
        primaryLabel: 'Discuss Your Requirements', secondaryLabel: 'POS Software',
      },
      {
        id: 'healthcare-pms', name: 'HyperCode Healthcare PMS', visual: 'healthcare', badge: 'Flagship · Free demo', badgeTone: 'green',
        description: 'An intelligent practice management platform designed to connect appointments, patient information, administrative workflows and billing operations.',
        capabilitiesLabel: 'Modules on the product page',
        capabilities: ['Appointment calendar', 'Patient profiles', 'Encounter management', 'Document library', 'Invoicing', 'Practice analytics'],
        primaryLabel: 'Request a Free Demo', secondaryLabel: 'Explore Healthcare PMS',
      },
      {
        id: 'manufacturing-erp', name: 'Manufacturing ERP', visual: 'manufacturing', badge: 'Custom solution', badgeTone: 'slate',
        description: 'Production, purchasing, inventory and reporting connected in one ERP workflow for manufacturers.',
        capabilitiesLabel: 'What we build', capabilities: ['Production planning', 'Purchases', 'Inventory', 'Business reporting', 'ERP workflows'],
        primaryLabel: 'Explore Manufacturing', secondaryLabel: 'Discuss Your Requirements',
      },
      {
        id: 'real-estate-crm', name: 'Real Estate Software Solutions', visual: 'realestate', badge: 'Custom solution', badgeTone: 'slate',
        description: 'Listings, leads and deal pipelines for developers, brokers and property managers, built to your process.',
        capabilitiesLabel: 'What we build', capabilities: ['Property listings', 'Lead management', 'CRM', 'Deals', 'Client management'],
        primaryLabel: 'Discuss Your Requirements',
      },
      {
        id: 'warehouse-management-system', name: 'Warehouse & Billing Software', visual: 'warehouse', badge: 'Custom solution', badgeTone: 'blue',
        description: 'Inbound, picking, dispatch and billing for distributors and warehouses.',
        capabilitiesLabel: 'What we build', capabilities: ['Stock movements', 'Picking & dispatch', 'Barcode scanning', 'Billing'],
        primaryLabel: 'Explore Warehouse Software', secondaryLabel: 'Discuss Your Requirements',
      },
    ] as ShowcaseProductCopy[],
  },
  trusted: { eyebrow: 'Trusted across industries', title: 'Clients, Partners & Business Ventures' },
  registrations: { eyebrow: 'Transparency', title: 'Our Company Registrations', note: 'Registrations are listed for transparency and do not imply government endorsement.' },
  why: {
    eyebrow: 'Why HyperCode',
    title: 'Why Choose HyperCode',
    items: [
      { icon: 'briefcase', title: 'Business-First Approach', text: 'Technology solutions designed around genuine business challenges.' },
      { icon: 'trend', title: 'Scalable & Future-Ready', text: 'Flexible software architecture designed to grow with changing business requirements.' },
      { icon: 'headset', title: 'Dedicated Technology Support', text: 'Guidance from project planning to implementation and ongoing support, subject to agreed service terms.' },
      { icon: 'shield', title: 'Secure & Reliable Development', text: 'Development practices that prioritise security, reliability and appropriate data protection.' },
      { icon: 'factory', title: 'Industry-Specific Solutions', text: 'Customised technology for different industries and operational requirements.' },
      { icon: 'globe', title: 'USA & India Presence', text: 'An international business perspective supported by our USA and India offices.' },
    ] as Titled[],
  },
  offices: { eyebrow: 'USA + India', title: 'Our Global Offices', directions: 'Get Directions', whatsapp: 'WhatsApp', call: 'Call', newTab: '(opens in a new tab)' },
  finalCta: {
    title: "Let's Build Your Next Solution Together",
    text: 'Get expert guidance, discover our software and explore a customised technology solution for your business.',
    primary: { label: 'Schedule a Free Consultation', href: '/consultation' },
    secondary: { label: 'Request a Free Software Demo', href: '/software/request-demo' },
  },
};

export type HomeContent = typeof EN;

const ES: HomeContent = {
  hero: {
    eyebrow: 'Su socio en transformación digital',
    h1: [[{ t: 'Software inteligente,' }], [{ t: 'automatización con IA' }], [{ t: 'y soluciones de ' }, { t: 'crecimiento digital', hl: true }]],
    services: ['Software a medida', 'ERP por industria', 'Apps móviles', 'Soluciones de IA', 'Marketing digital', 'Nube y sistemas empresariales'],
    description:
      'Optimice sus operaciones, automatice sus procesos de negocio y acelere su crecimiento digital con soluciones tecnológicas inteligentes diseñadas en torno a su empresa.',
    primary: { label: 'Agendar una consulta gratuita', href: '/consultation' },
    secondary: { label: 'Explorar nuestro software', href: '/software' },
    values: ['Crecimiento y automatización', 'Soluciones seguras y escalables', 'Soporte tecnológico integral'],
    illustrative: 'Interfaz ilustrativa · datos de ejemplo, no cifras de clientes',
    devicesLabel: 'Ilustración: un panel de HyperCode para retail en una laptop y un teléfono, con datos de ejemplo',
  },
  dashboard: {
    product: 'Smart Retail OS · ilustrativo',
    sample: 'Datos de ejemplo',
    nav: ['Panel', 'Ventas', 'Inventario', 'Pedidos', 'Compras', 'Reportes'],
    kpis: ['Ventas de hoy', 'Pedidos', 'Artículos en stock', 'Alertas de stock bajo'],
    weekly: 'Ventas semanales',
    trend: '▲ tendencia de ejemplo',
    orders: 'Pedidos recientes',
    live: 'En vivo',
    orderTypes: ['Venta en mostrador', 'Pedido en línea', 'Mayoreo'],
    stock: 'Stock',
    stockCats: ['Abarrotes', 'Ropa', 'Electrónica'],
    toast: 'Reporte mensual de ventas listo',
    phone: {
      title: 'Resumen de tienda', sample: 'Ejemplo', tabs: ['Ventas', 'Stock', 'Compras', 'Reportes'],
      todaySales: 'Ventas de hoy', orders: 'Pedidos', inStock: 'Artículos en stock', lowStock: 'Stock bajo', lowStockVal: '7 artículos', reorder: 'Por reabastecer',
      purchaseOrders: 'Órdenes de compra', awaiting: 'Por recibir', received: 'Recibidas hoy',
      reports: 'Reportes', pnl: 'Resultados del mes', salesSummary: 'Resumen de ventas', valuation: 'Valuación de stock', ready: 'Listo',
    },
  },
  ai: {
    title: 'Herramientas empresariales con IA',
    subtitle: 'Soluciones que diseñamos y desarrollamos para usted',
    items: [
      { label: 'Soluciones de llamadas con IA', href: '/solutions/ai-voice-agents' },
      { label: 'Gestión inteligente de prospectos', href: '/solutions/crm-development' },
      { label: 'Automatización de WhatsApp', href: '/consultation?service=AI+%26+Automation' },
      { label: 'Analítica de negocio', href: '/solutions/business-intelligence' },
      { label: 'Chatbots con IA', href: '/solutions/ai-chatbot-development' },
      { label: 'Automatización de flujos de trabajo', href: '/solutions/ai-workflow-automation' },
    ],
    more: { label: 'Explorar soluciones de IA', href: '/solutions#ai-automation' },
  },
  statsLabel: 'Por qué las empresas trabajan con HyperCode',
  stats: [
    { icon: 'code', title: 'Soluciones tecnológicas a medida', text: 'Software adaptado a sus flujos de trabajo' },
    { icon: 'target', title: 'Desarrollo enfocado en el negocio', text: 'Primero los resultados, después las funciones' },
    { icon: 'layers', title: 'Experiencia multisectorial', text: 'Retail, salud, manufactura y más' },
    { icon: 'globe', title: 'Presencia en EE. UU. e India', text: 'Schaumburg, IL · Vadodara, Gujarat' },
    { icon: 'workflow', title: 'Servicios de TI integrales', text: 'Estrategia, desarrollo, lanzamiento y soporte' },
  ],
  services: {
    eyebrow: 'Nuestros servicios',
    title: 'Todo lo que su negocio necesita para crecer',
    learnMore: 'Más información',
    all: { label: 'Ver todos los servicios', href: '/solutions' },
    items: [
      { icon: 'code', title: 'Software y aplicaciones web a medida', text: 'Software empresarial y aplicaciones web creados para su forma de trabajar.', href: '/solutions#software-development' },
      { icon: 'shop', title: 'Desarrollo web y comercio electrónico', text: 'Sitios web y tiendas en línea rápidos, optimizados para buscadores y listos para vender.', href: '/solutions#web-development' },
      { icon: 'phone', title: 'Desarrollo de aplicaciones móviles', text: 'Apps para Android, iOS y multiplataforma para equipos y clientes.', href: '/solutions#mobile-development' },
      { icon: 'megaphone', title: 'Marketing digital', text: 'SEO, campañas pagadas y redes sociales que generan consultas.', href: '/solutions#digital-marketing' },
      { icon: 'bot', title: 'IA y automatización empresarial', text: 'Chatbots, agentes de voz y flujos de trabajo automatizados.', href: '/solutions#ai-automation' },
      { icon: 'cloud', title: 'Soluciones en la nube y servidores', text: 'Migración a la nube, servidores, DevOps y monitoreo.', href: '/solutions#cloud-devops' },
      { icon: 'erp', title: 'ERP y sistemas empresariales', text: 'ERP, CRM, inventario y facturación en un solo flujo.', href: '/solutions/erp-development' },
      { icon: 'palette', title: 'Branding y crecimiento empresarial', text: 'Identidad de marca y estrategia de crecimiento para empresas nuevas y en expansión.', href: '/solutions/branding' },
      { icon: 'card', title: 'Integración de pasarelas de pago', text: 'Pagos seguros integrados en sus plataformas.', href: '/solutions/payment-gateway-integration' },
      { icon: 'shield', title: 'Ciberseguridad y consultoría de TI', text: 'Evaluaciones de seguridad y consultoría tecnológica.', href: '/solutions#cybersecurity' },
    ],
  },
  products: {
    eyebrow: 'Software destacado',
    title: 'Plataformas de software inteligentes para empresas modernas',
    subtitle: 'Enfocadas en la industria • Escalables • Centradas en el negocio',
    carousel: {
      region: 'Plataformas de software de HyperCode', prev: 'Plataforma anterior', next: 'Plataforma siguiente', show: 'Mostrar',
      pause: 'Pausar la rotación automática', resume: 'Reanudar la rotación automática', of: 'de', illustrative: 'Interfaz ilustrativa · datos de ejemplo',
    },
    items: [
      {
        id: 'smart-retail-os', name: 'HyperCode Smart Retail OS', visual: 'retail', badge: 'Familia de productos · Estado por confirmar', badgeTone: 'amber',
        description: 'Una familia de productos para retail con punto de venta, facturación e inventario, desde tiendas individuales hasta cadenas.',
        capabilitiesLabel: 'Alcance · pendiente de confirmación', capabilities: ['POS', 'Facturación', 'Inventario', 'Código de barras', 'Ventas', 'Stock'],
        primaryLabel: 'Hable sobre sus requisitos', secondaryLabel: 'Software POS',
      },
      {
        id: 'healthcare-pms', name: 'HyperCode Healthcare PMS', visual: 'healthcare', badge: 'Producto insignia · Demo gratuita', badgeTone: 'green',
        description: 'Una plataforma inteligente de gestión de consultorios que conecta citas, información de pacientes, flujos administrativos y facturación.',
        capabilitiesLabel: 'Módulos en la página del producto',
        capabilities: ['Calendario de citas', 'Perfiles de pacientes', 'Gestión de consultas', 'Biblioteca de documentos', 'Facturación', 'Analítica del consultorio'],
        primaryLabel: 'Solicitar una demostración gratuita', secondaryLabel: 'Explorar Healthcare PMS',
      },
      {
        id: 'manufacturing-erp', name: 'ERP para manufactura', visual: 'manufacturing', badge: 'Solución a medida', badgeTone: 'slate',
        description: 'Producción, compras, inventario y reportes conectados en un solo flujo ERP para fabricantes.',
        capabilitiesLabel: 'Lo que desarrollamos', capabilities: ['Planificación de producción', 'Compras', 'Inventario', 'Reportes de negocio', 'Flujos ERP'],
        primaryLabel: 'Explorar manufactura', secondaryLabel: 'Hable sobre sus requisitos',
      },
      {
        id: 'real-estate-crm', name: 'Soluciones de software inmobiliario', visual: 'realestate', badge: 'Solución a medida', badgeTone: 'slate',
        description: 'Listados, prospectos y embudos de venta para desarrolladores, corredores y administradores de propiedades, adaptados a su proceso.',
        capabilitiesLabel: 'Lo que desarrollamos', capabilities: ['Listados de propiedades', 'Gestión de prospectos', 'CRM', 'Negociaciones', 'Gestión de clientes'],
        primaryLabel: 'Hable sobre sus requisitos',
      },
      {
        id: 'warehouse-management-system', name: 'Software de almacén y facturación', visual: 'warehouse', badge: 'Solución a medida', badgeTone: 'blue',
        description: 'Recepción, surtido, despacho y facturación para distribuidores y almacenes.',
        capabilitiesLabel: 'Lo que desarrollamos', capabilities: ['Movimientos de stock', 'Surtido y despacho', 'Escaneo de códigos de barras', 'Facturación'],
        primaryLabel: 'Explorar software de almacén', secondaryLabel: 'Hable sobre sus requisitos',
      },
    ],
  },
  trusted: { eyebrow: 'Con la confianza de diversas industrias', title: 'Clientes, socios y emprendimientos' },
  registrations: { eyebrow: 'Transparencia', title: 'Nuestros registros empresariales', note: 'Los registros se muestran por transparencia y no implican respaldo gubernamental.' },
  why: {
    eyebrow: 'Por qué HyperCode',
    title: 'Por qué elegir HyperCode',
    items: [
      { icon: 'briefcase', title: 'Enfoque en el negocio', text: 'Soluciones tecnológicas diseñadas en torno a desafíos reales de su negocio.' },
      { icon: 'trend', title: 'Escalable y preparado para el futuro', text: 'Arquitectura de software flexible, diseñada para crecer con los requisitos cambiantes de su negocio.' },
      { icon: 'headset', title: 'Soporte tecnológico dedicado', text: 'Acompañamiento desde la planificación hasta la implementación y el soporte continuo, según los términos de servicio acordados.' },
      { icon: 'shield', title: 'Desarrollo seguro y confiable', text: 'Prácticas de desarrollo que priorizan la seguridad, la confiabilidad y la protección adecuada de los datos.' },
      { icon: 'factory', title: 'Soluciones por industria', text: 'Tecnología personalizada para distintas industrias y requisitos operativos.' },
      { icon: 'globe', title: 'Presencia en EE. UU. e India', text: 'Una perspectiva internacional respaldada por nuestras oficinas en EE. UU. e India.' },
    ],
  },
  offices: { eyebrow: 'EE. UU. + India', title: 'Nuestras oficinas globales', directions: 'Cómo llegar', whatsapp: 'WhatsApp', call: 'Llamar', newTab: '(se abre en una pestaña nueva)' },
  finalCta: {
    title: 'Construyamos juntos su próxima solución',
    text: 'Reciba asesoría experta, conozca nuestro software y explore una solución tecnológica a la medida de su negocio.',
    primary: { label: 'Agendar una consulta gratuita', href: '/consultation' },
    secondary: { label: 'Solicitar una demostración gratuita', href: '/software/request-demo' },
  },
};

export function getHomeContent(locale: string): HomeContent {
  return locale === 'es' ? ES : EN;
}

export function homeLocale(locale: string): HomeLocale {
  return locale === 'es' ? 'es' : 'en';
}
