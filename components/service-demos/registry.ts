import type { ServiceDemoConfig } from './types';

/**
 * One entry per service in the "What We Do" menu, keyed by its slug in lib/navigation-links.ts.
 * To cover a new service, add an entry here that picks one of the interfaces in service-demo.tsx.
 */
export const SERVICE_DEMOS: Record<string, ServiceDemoConfig> = {
  /* AI & Automation */
  'ai-consulting': {
    kind: 'chart', title: 'ai-roadmap', chart: 'rank', tabs: [['Effort', 'Esfuerzo'], ['Value', 'Valor']],
    kpis: [[['Use cases', 'Casos'], '12', '12'], [['Shortlist', 'Elegidos'], '5', '3']],
    labels: [['Support', 'Soporte'], ['Invoices', 'Facturas'], ['Forecast', 'Pronóstico'], ['Search', 'Búsqueda']],
    before: [62, 48, 80, 35], after: [92, 78, 54, 40], tip: ['Best first pilot', 'Mejor piloto inicial'],
    action: ['Plan pilot', 'Planear piloto'], done: ['Pilot added to roadmap', 'Piloto en la hoja de ruta'],
  },
  'generative-ai-solutions': {
    kind: 'chat', title: 'ai-studio', name: ['Content studio', 'Estudio de contenido'], doc: true,
    prompt: ['Draft a product launch email', 'Redacta un correo de lanzamiento'],
    answer: [['Meet your new workspace', 'Conoce tu nuevo espacio'], ['Everything your team needs,', 'Todo lo que tu equipo necesita,'], ['now in one place.', 'ahora en un solo lugar.']],
    action: ['Use draft', 'Usar borrador'], done: ['Saved to campaign', 'Guardado en campaña'],
  },
  'ai-chatbot-development': {
    kind: 'chat', title: 'support-chat', name: ['Support assistant', 'Asistente de soporte'],
    prompt: ['Where is my order?', '¿Dónde está mi pedido?'],
    answer: [['Order 1042 is on its way.', 'El pedido 1042 va en camino.'], ['It should arrive today.', 'Debería llegar hoy.']],
    action: ['Track order', 'Seguir pedido'], done: ['Tracking opened', 'Seguimiento abierto'],
  },
  'ai-workflow-automation': {
    kind: 'flow', title: 'workflow', run: ['Run', 'Ejecutar'],
    nodes: [['Invoice in', 'Factura'], ['Read data', 'Leer datos'], ['Check rules', 'Validar'], ['Approve', 'Aprobar'], ['Post', 'Registrar'], ['Notify', 'Avisar']],
    result: ['Invoice processed', 'Factura procesada'], note: ['6 steps, no typing', '6 pasos automáticos'],
  },
  'ai-integration': {
    kind: 'hub', title: 'integrations', core: ['AI layer', 'Capa de IA'],
    apps: ['CRM', 'ERP', ['Email', 'Correo'], ['Files', 'Archivos']], result: ['4 systems connected', '4 sistemas conectados'],
  },

  /* Software Development */
  'custom-software-development': {
    kind: 'editor', title: 'code-editor', files: ['order.ts', 'order.test.ts'],
    code: [
      ['export function total(items) {', '  return items.reduce(', '    (sum, i) => sum + i.price,', '    0', '  );', '}'],
      ["import { total } from './order';", '', "test('adds prices', () => {", '  const cart = [{ price: 20 }];', '  expect(total(cart)).toBe(20);', '});'],
    ],
    run: ['Run tests', 'Probar'], log: ['$ npm test', ['order.test.ts passed', 'order.test.ts aprobado'], ['Build ready', 'Compilación lista']],
  },
  'enterprise-software': {
    kind: 'table', title: 'operations', heading: ['Purchase requests', 'Solicitudes de compra'],
    rows: [[['Office chairs', 'Sillas'], '$1,240', ['Approved', 'Aprobado']], [['Laptops', 'Portátiles'], '$8,600', ['Pending', 'Pendiente']], [['Licences', 'Licencias'], '$2,150', ['Approved', 'Aprobado']], [['Packaging', 'Empaques'], '$640', ['Draft', 'Borrador']]],
    fields: [[['Team', 'Equipo'], ['Operations', 'Operaciones']], [['Budget', 'Presupuesto'], ['Within limit', 'Dentro del límite']]],
    action: ['Approve', 'Aprobar'], working: ['Approving', 'Aprobando'], done: ['Approved', 'Aprobado'],
  },
  'api-development': {
    kind: 'api', title: 'api-console', endpoints: [['GET', '/v1/customers'], ['POST', '/v1/orders'], ['GET', '/v1/invoices']],
    json: ['{', '  "id": "ord_1042",', '  "status": "created",', '  "total": 128.50', '}'],
    hook: ['Send to CRM', 'Enviar al CRM'], sent: ['CRM updated', 'CRM actualizado'],
  },
  'saas-development': {
    kind: 'table', title: 'admin-console', heading: ['Workspaces', 'Espacios de trabajo'],
    rows: [['Northwind', ['12 seats', '12 usuarios'], 'Pro'], ['Bluebird', ['4 seats', '4 usuarios'], ['Trial', 'Prueba']], ['Oakline', ['28 seats', '28 usuarios'], 'Pro'], ['Fernhill', ['7 seats', '7 usuarios'], 'Basic']],
    fields: [[['Trial ends', 'Fin de prueba'], ['3 days', '3 días']], [['Next plan', 'Próximo plan'], 'Pro']],
    action: ['Upgrade plan', 'Mejorar plan'], working: ['Updating', 'Actualizando'], done: 'Pro',
  },
  'legacy-modernization': {
    kind: 'editor', title: 'modernizer', files: ['ORDERS.CBL', 'orders.ts'],
    code: [
      ['IDENTIFICATION DIVISION.', 'PROGRAM-ID. ORDERS.', 'PROCEDURE DIVISION.', '  ADD PRICE TO TOTAL.', '  DISPLAY TOTAL.', '  STOP RUN.'],
      ['export async function orders() {', '  const rows = await db.orders();', '  let total = 0;', '  for (const r of rows) {', '    total += r.price;', '  }', '  return total;', '}'],
    ],
    run: ['Compare', 'Comparar'], log: [['Old total: 4,820.00', 'Total anterior: 4,820.00'], ['New total: 4,820.00', 'Total nuevo: 4,820.00'], ['Results match', 'Los resultados coinciden']],
  },

  /* Web & Mobile */
  'web-development-services': {
    kind: 'site', title: 'site-builder', url: 'yourcompany.com', headline: ['Your business, online', 'Tu negocio, en línea'],
    cta: ['Get started', 'Comenzar'], publish: ['Publish', 'Publicar'], done: ['Site published', 'Sitio publicado'],
  },
  'ecommerce-websites': {
    kind: 'shop', title: 'storefront', url: 'yourstore.com/shop', items: [[['Backpack', 'Mochila'], 64], [['Bottle', 'Botella'], 18], [['Jacket', 'Chaqueta'], 96], [['Lamp', 'Lámpara'], 42]],
    cart: ['Cart', 'Carrito'], pay: ['Checkout', 'Pagar'], done: ['Order placed', 'Pedido realizado'],
  },
  'ios-apps': {
    kind: 'device', title: 'ios-simulator', os: 'ios', code: ['struct Classes: View {', '  var body: some View {', '    List(classes) { item in', '      ClassRow(item)', '    }', '  }', '}'],
    run: ['Run', 'Ejecutar'], app: ['Classes', 'Clases'], items: ['Yoga', 'Pilates', 'Boxing'], action: ['Book', 'Reservar'], done: ['Booked', 'Reservado'],
  },
  'android-apps': {
    kind: 'device', title: 'android-emulator', os: 'android', code: ['@Composable', 'fun Deliveries() {', '  LazyColumn {', '    items(stops) { stop ->', '      StopCard(stop)', '    }', '  }', '}'],
    run: ['Run', 'Ejecutar'], app: ['Deliveries', 'Entregas'], items: ['Lake St 12', 'Oak Ave 40', 'Hill Rd 7'], action: ['Deliver', 'Entregar'], done: ['Delivered', 'Entregado'],
  },
  'flutter-development': {
    kind: 'device', title: 'flutter-hot-reload', os: 'both', code: ['class Shop extends', '    StatelessWidget {', '  Widget build(ctx) {', '    return ListView(', '      children: items,', '    );', '  }', '}'],
    run: ['Hot reload', 'Recargar'], app: ['Shop', 'Tienda'], items: [['Coffee', 'Café'], ['Tea', 'Té'], ['Cocoa', 'Cacao']], action: ['Order', 'Pedir'], done: ['Ordered', 'Pedido'],
  },

  /* Cloud & DevOps */
  'cloud-migration': {
    kind: 'table', title: 'migration-console', heading: ['Workloads', 'Cargas de trabajo'],
    rows: [[['Website', 'Sitio web'], '2 VM', ['In cloud', 'En la nube']], [['Database', 'Base de datos'], '480 GB', ['On site', 'Local']], [['File store', 'Archivos'], '1.2 TB', ['On site', 'Local']], [['Email', 'Correo'], ['60 users', '60 usuarios'], ['In cloud', 'En la nube']]],
    fields: [[['Backup', 'Respaldo'], ['Complete', 'Completo']], [['Target', 'Destino'], ['Private cloud', 'Nube privada']]],
    action: ['Migrate', 'Migrar'], working: ['Copying', 'Copiando'], done: ['In cloud', 'En la nube'],
  },
  'infrastructure-automation': {
    kind: 'flow', title: 'deploy-pipeline', run: ['Deploy', 'Desplegar'],
    nodes: [['Commit', 'Commit'], ['Build', 'Compilar'], ['Test', 'Probar'], ['Scan', 'Analizar'], ['Staging', 'Pruebas'], ['Live', 'Producción']],
    result: ['Release 2.4 is live', 'Versión 2.4 publicada'], note: ['Rollback ready', 'Reversión lista'],
  },
  'docker-containerization': {
    kind: 'editor', title: 'containers', files: ['Dockerfile', 'compose.yml'],
    code: [
      ['FROM node:22-alpine', 'WORKDIR /app', 'COPY . .', 'RUN npm ci', 'CMD ["npm", "start"]'],
      ['services:', '  web:', '    build: .', '    ports: ["80:3000"]', '  db:', '    image: postgres:17'],
    ],
    run: ['Compose up', 'Iniciar'], log: ['$ docker compose up -d', ['web  running', 'web  en ejecución'], ['db   running', 'db   en ejecución']],
  },
  'managed-it-services': {
    kind: 'table', title: 'it-monitor', heading: ['Systems', 'Sistemas'],
    rows: [[['Mail server', 'Correo'], '99%', ['Healthy', 'Estable']], [['File server', 'Archivos'], '71%', ['Alert', 'Alerta']], [['Firewall', 'Cortafuegos'], '98%', ['Healthy', 'Estable']], [['Backups', 'Respaldos'], '96%', ['Healthy', 'Estable']]],
    fields: [[['Cause', 'Causa'], ['Disk almost full', 'Disco casi lleno']], [['Fix', 'Solución'], ['Extend volume', 'Ampliar volumen']]],
    action: ['Resolve', 'Resolver'], working: ['Resolving', 'Resolviendo'], done: ['Healthy', 'Estable'],
  },

  /* Data & Analytics */
  'data-engineering-solutions': {
    kind: 'flow', title: 'data-pipeline', run: ['Run', 'Ejecutar'],
    nodes: [['Sources', 'Orígenes'], ['Extract', 'Extraer'], ['Clean', 'Limpiar'], ['Join', 'Unir'], ['Validate', 'Validar'], ['Load', 'Cargar']],
    result: ['48,200 rows loaded', '48,200 filas cargadas'], note: ['0 failed checks', '0 errores'],
  },
  'data-warehousing-services': {
    kind: 'editor', title: 'warehouse-sql', files: ['schema.sql', 'sales.sql'],
    code: [
      ['CREATE TABLE sales (', '  region TEXT,', '  amount NUMERIC,', '  sold_at DATE', ');'],
      ['SELECT region,', '  SUM(amount) AS total', 'FROM sales', 'GROUP BY region', 'ORDER BY total DESC;'],
    ],
    run: ['Run query', 'Consultar'], log: [], rows: [[['region', 'región'], 'total'], [['North', 'Norte'], '84,200'], [['West', 'Oeste'], '61,750'], [['South', 'Sur'], '47,300']],
  },
  'data-visualization': {
    kind: 'chart', title: 'chart-builder', chart: 'donut', tabs: [['Orders', 'Pedidos'], ['Revenue', 'Ingresos']],
    kpis: [[['Total', 'Total'], '1,284', '$96k'], [['Top channel', 'Canal líder'], 'Web', 'Web']],
    labels: ['Web', ['Store', 'Tienda'], ['Partner', 'Socio']], before: [44, 34, 22], after: [58, 27, 15],
    tip: ['Web: 58%', 'Web: 58%'], action: ['Share', 'Compartir'], done: ['Chart shared', 'Gráfico compartido'],
  },
  'data-analytics-services': {
    kind: 'chart', title: 'forecast', chart: 'line', tabs: [['Actual', 'Real'], ['Forecast', 'Pronóstico']],
    kpis: [[['Demand', 'Demanda'], '640', '780'], [['Stock', 'Inventario'], '710', '710']],
    labels: [['Jan', 'Ene'], ['Mar', 'Mar'], ['May', 'May'], ['Jul', 'Jul']], before: [28, 40, 36, 52, 58], after: [58, 70, 84],
    tip: ['Expected: 780', 'Esperado: 780'], action: ['Plan stock', 'Planear stock'], done: ['Reorder planned', 'Reposición planeada'],
  },
  'business-intelligence-consulting': {
    kind: 'chart', title: 'executive-dashboard', chart: 'bars', tabs: [['Month', 'Mes'], ['Quarter', 'Trimestre']],
    kpis: [[['Revenue', 'Ingresos'], '$182k', '$540k'], [['Margin', 'Margen'], '31%', '34%']],
    labels: [['North', 'Norte'], ['East', 'Este'], ['South', 'Sur'], ['West', 'Oeste']], before: [46, 34, 52, 40], after: [72, 58, 90, 64],
    tip: ['South leads', 'Sur lidera'], action: ['Send report', 'Enviar informe'], done: ['Report sent', 'Informe enviado'],
  },

  /* Cybersecurity */
  'security-assessment': {
    kind: 'scan', title: 'security-center', run: ['Scan', 'Analizar'],
    checks: [[['Firewall', 'Cortafuegos'], 'ok'], [['Endpoints', 'Equipos'], 'ok'], [['Open port', 'Puerto abierto'], 'warn'], [['Encryption', 'Cifrado'], 'ok']],
    score: [72, 94], scoreLabel: ['Protection', 'Protección'], fix: ['Close port', 'Cerrar puerto'], fixed: ['Port closed', 'Puerto cerrado'],
  },
  'security-audits': {
    kind: 'scan', title: 'audit-checklist', run: ['Start audit', 'Iniciar'],
    checks: [[['Access logs', 'Registros'], 'ok'], [['Password policy', 'Contraseñas'], 'ok'], [['Backup proof', 'Respaldo'], 'warn'], [['Data handling', 'Manejo de datos'], 'ok']],
    score: [75, 100], scoreLabel: ['Controls met', 'Controles'], fix: ['Add evidence', 'Añadir prueba'], fixed: ['Evidence added', 'Prueba añadida'],
  },
  'identity-access-management': {
    kind: 'access', title: 'access-control', people: [['Alex', ['Finance', 'Finanzas']], ['Sam', ['Contractor', 'Contratista']], ['Robin', ['Support', 'Soporte']]],
    rules: [['Two-step sign-in', 'Acceso en dos pasos'], ['Payroll access', 'Acceso a nómina'], ['Shared files', 'Archivos compartidos']],
    save: ['Save', 'Guardar'], done: ['Access updated', 'Acceso actualizado'],
  },

  /* Talent & Staffing */
  'it-staffing-solutions': {
    kind: 'board', title: 'hiring-pipeline', columns: [['Matched', 'Afines'], ['Interview', 'Entrevista'], ['Placed', 'Contratado']],
    cards: [['React dev', 'Dev. React'], ['Data lead', 'Ing. datos'], ['QA analyst', 'Analista QA'], ['Cloud lead', 'Ing. nube'], ['IT support', 'Soporte TI']],
    done: ['Interview booked', 'Entrevista agendada'],
  },
  'dedicated-teams': {
    kind: 'board', title: 'sprint-board', columns: [['To do', 'Por hacer'], ['In progress', 'En curso'], ['Done', 'Hecho']],
    cards: [['Login page', 'Acceso'], ['Search', 'Búsqueda'], ['Payments', 'Pagos'], ['Reports', 'Informes'], ['Setup', 'Ajustes']],
    done: ['Task started', 'Tarea iniciada'],
  },
  'executive-search': {
    kind: 'table', title: 'executive-shortlist', heading: ['Shortlist', 'Candidatos'],
    rows: [[['Candidate A', 'Candidato A'], 'CTO', ['Reviewed', 'Revisado']], [['Candidate B', 'Candidato B'], 'CTO', ['New', 'Nuevo']], [['Candidate C', 'Candidato C'], 'CIO', ['Reviewed', 'Revisado']], [['Candidate D', 'Candidato D'], 'CIO', ['On hold', 'En pausa']]],
    fields: [[['Experience', 'Experiencia'], ['15 years', '15 años']], [['Notice', 'Preaviso'], ['30 days', '30 días']]],
    action: ['Invite', 'Invitar'], working: ['Sending', 'Enviando'], done: ['Invited', 'Invitado'],
  },

  /* Digital & Experience */
  'ui-design': {
    kind: 'design', title: 'design-canvas', system: false, layers: [['Header', 'Cabecera'], ['Image', 'Imagen'], ['Button', 'Botón']],
    button: ['Book now', 'Reservar'], publish: ['Share', 'Compartir'], done: ['Prototype shared', 'Prototipo compartido'],
  },
  'design-systems': {
    kind: 'design', title: 'component-library', system: true, layers: [['Buttons', 'Botones'], ['Inputs', 'Campos'], ['Badges', 'Etiquetas']],
    button: ['Button', 'Botón'], publish: ['Publish', 'Publicar'], done: ['Library updated', 'Biblioteca al día'],
  },
  'digital-marketing': {
    kind: 'chart', title: 'campaign-manager', chart: 'bars', tabs: [['Clicks', 'Clics'], ['Leads', 'Contactos']],
    kpis: [[['Results', 'Resultados'], '3,410', '126'], [['Budget', 'Presupuesto'], '$2.4k', '$2.4k']],
    labels: [['Search', 'Búsqueda'], ['Social', 'Redes'], ['Email', 'Correo'], ['Video', 'Video']], before: [70, 82, 38, 55], after: [64, 42, 88, 30],
    tip: ['Email converts best', 'El correo convierte más'], action: ['Shift budget', 'Mover fondos'], done: ['Budget moved to email', 'Más fondos para correo'],
  },
  'local-seo': {
    kind: 'search', title: 'local-search', query: ['bakery near me', 'panadería cerca de mí'], results: [['Corner Bakes', 'Pan de Barrio'], ['Daily Bread', 'Pan Diario']],
    own: ['Your business', 'Tu negocio'], action: ['Directions', 'Cómo llegar'], done: ['Route opened', 'Ruta abierta'],
  },
};
