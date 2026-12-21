'use client';

import { useLocale } from 'next-intl';
import { defineDemo, ScriptedDemo } from '@/components/software/demo-engine/ScriptedDemo';
import type { ShowcaseProductCopy } from './content';
import s from './product-demos.module.css';

/* Animated interface illustrations for the homepage product carousel. Not screenshots of shipping software:
   the carousel labels every one "Illustrative interface · sample data". All names and figures are invented. */

interface DemoProps {
  t: Copy;
  active: boolean;
  running: boolean;
}

const EN = {
  retail: { items: ['Shirt', 'Mug', 'Cap', 'Tea', 'Lamp', 'Bag', 'Socks', 'Pen', 'Book'], cart: 'Cart', total: 'Total', charge: 'Charge', paid: 'Paid', toast: 'Receipt ready' },
  health: {
    nav: ['Front desk', 'Calendar', 'Patients', 'Billing'], visit: 'Check-up', patient: 'Sample patient', checkIn: 'Check in', done: 'Checked in',
    patients: 'Patients', status: ['Checked in', 'Booked', 'Booked', 'Completed'], profile: 'Profile opened', toastIn: 'Patient checked in',
  },
  factory: { kpis: ['Work orders', 'Output', 'Purchases'], stages: ['Cutting', 'Welding', 'Assembly', 'Quality', 'Packing'], toastOut: 'Showing output', toastStage: 'Assembly updated', toastQc: 'Quality check passed' },
  estate: { cols: ['Leads', 'Site visits', 'Offers', 'Closed'], homes: ['Lake Villa', 'Oak Flat', 'Hill Plot', 'Park Loft', 'Sun Court', 'Elm House', 'Bay Studio'], offer: 'Offer accepted', close: 'Mark closed', toastVisit: 'Site visit booked', toastClosed: 'Deal closed' },
  store: {
    tabs: ['Inbound', 'Picking', 'Dispatch'], goods: ['Cartons', 'Labels', 'Cables', 'Filters', 'Gloves'], states: ['Received', 'To pick', 'Packed'], picked: 'Picked', shipped: 'Shipped',
    toastPick: 'Item picked', toastShip: 'Order dispatched',
  },
};
type Copy = typeof EN;

const ES: Copy = {
  retail: { items: ['Camisa', 'Taza', 'Gorra', 'Té', 'Lámpara', 'Bolso', 'Medias', 'Pluma', 'Libro'], cart: 'Carrito', total: 'Total', charge: 'Cobrar', paid: 'Pagado', toast: 'Recibo listo' },
  health: {
    nav: ['Recepción', 'Calendario', 'Pacientes', 'Facturas'], visit: 'Revisión', patient: 'Paciente de ejemplo', checkIn: 'Registrar', done: 'Registrado',
    patients: 'Pacientes', status: ['Registrado', 'Reservado', 'Reservado', 'Completado'], profile: 'Perfil abierto', toastIn: 'Paciente registrado',
  },
  factory: { kpis: ['Órdenes', 'Producción', 'Compras'], stages: ['Corte', 'Soldadura', 'Montaje', 'Calidad', 'Empaque'], toastOut: 'Vista de producción', toastStage: 'Montaje al día', toastQc: 'Calidad aprobada' },
  estate: { cols: ['Prospectos', 'Visitas', 'Ofertas', 'Cerrados'], homes: ['Villa Lago', 'Piso Roble', 'Lote Cerro', 'Loft Parque', 'Patio Sol', 'Casa Olmo', 'Estudio Sur'], offer: 'Oferta aceptada', close: 'Cerrar trato', toastVisit: 'Visita agendada', toastClosed: 'Trato cerrado' },
  store: {
    tabs: ['Entrada', 'Picking', 'Despacho'], goods: ['Cajas', 'Etiquetas', 'Cables', 'Filtros', 'Guantes'], states: ['Recibido', 'Por recoger', 'Empacado'], picked: 'Recogido', shipped: 'Enviado',
    toastPick: 'Artículo listo', toastShip: 'Pedido enviado',
  },
};

const cx = (...c: (string | false)[]) => c.filter(Boolean).join(' ');
const Toast = ({ text }: { text: string | false }) => (text ? <div key={text} className={s.toast}><i />{text}</div> : null);

/* ---------- Retail: add items, take payment ---------- */

const PRICES = [48, 36, 14, 6, 32, 54, 8, 4, 18];
const retail = defineDemo({ cart: [0, 1], paid: false }, 'cart', [
  { to: 'item-3', set: { cart: [0, 1, 3] } },
  { to: 'item-5', set: { cart: [0, 1, 3, 5] } },
  { to: 'charge', set: { paid: true }, hold: 1700 },
]);

function RetailDemo({ t, ...run }: DemoProps) {
  const r = t.retail;
  return (
    <ScriptedDemo script={retail} {...run}>
      {(ui, at) => (
        <div className={cx(s.frame, s.retail)}>
          <div className={s.tiles}>
            {r.items.map((name, i) => (
              <div key={i} {...at(`item-${i}`)} className={cx(s.box, s.tile, ui.cart.includes(i) && s.tileOn)}>
                <i className={s.thumb} />
                <span className={s.split}><b>{name}</b><span>${PRICES[i]}</span></span>
              </div>
            ))}
          </div>
          <div className={cx(s.box, s.cart)}>
            <b {...at('cart')}>{r.cart} ({ui.cart.length})</b>
            {ui.cart.map((i) => <span key={i} className={cx(s.split, s.pop)}><span>{r.items[i]}</span><span>${PRICES[i]}</span></span>)}
            <span className={cx(s.split, s.cartTotal)}><b>{r.total}</b><b>${ui.cart.reduce((sum, i) => sum + PRICES[i], 0)}.00</b></span>
            <span {...at('charge')} className={cx(s.btn, ui.paid && s.btnDone)}>{ui.paid ? `✓ ${r.paid}` : r.charge}</span>
          </div>
          <Toast text={ui.paid && r.toast} />
        </div>
      )}
    </ScriptedDemo>
  );
}

/* ---------- Healthcare: open an appointment, check in, view patients ---------- */

const BOOKED: Record<number, string> = { 1: '9:00', 3: '9:00', 6: '10:30', 8: '10:30', 12: '12:00', 14: '12:00' };
const health = defineDemo({ view: 'calendar', open: false, done: false, row: -1 }, 'nav-1', [
  { to: 'slot-6', set: { open: true } },
  { to: 'check-in', set: { done: true }, hold: 1150 },
  { to: 'nav-2', set: { view: 'patients', open: false } },
  { to: 'patient-1', set: { row: 1 }, hold: 1300 },
  { to: 'nav-1', set: { view: 'calendar', row: -1 }, hold: 700 },
]);

function HealthDemo({ t, ...run }: DemoProps) {
  const h = t.health;
  return (
    <ScriptedDemo script={health} {...run}>
      {(ui, at) => (
        <div className={cx(s.frame, s.health)}>
          <div className={cx(s.box, s.nav)}>
            {h.nav.map((label, i) => (
              <span key={i} {...at(`nav-${i}`)} className={cx(s.navItem, i === (ui.view === 'calendar' ? 1 : 2) && s.navOn)}>{label}</span>
            ))}
          </div>
          <div className={cx(s.box, s.pane)}>
            {ui.view === 'calendar' ? (
              <div key="calendar" className={cx(s.calendar, s.pop)}>
                {Array.from({ length: 15 }).map((_, i) => (
                  <span key={i} {...at(`slot-${i}`)} className={cx(s.slot, BOOKED[i] !== undefined && (i === 3 || i === 14 ? s.slotBlue : s.slotTeal), i === 6 && ui.open && s.slotOpen, i === 6 && ui.done && s.slotDone)}>
                    {i === 6 && ui.done ? '✓ ' : ''}{BOOKED[i]}
                  </span>
                ))}
              </div>
            ) : (
              <div key="patients" className={cx(s.rows, s.pop)}>
                {h.status.map((status, i) => (
                  <span key={i} {...at(`patient-${i}`)} className={cx(s.row, i === ui.row && s.rowOn)}>
                    <i className={s.avatar} /><b>{h.patient} {i + 1}</b><span className={cx(s.tag, i === 0 && s.tagGreen)}>{status}</span>
                  </span>
                ))}
              </div>
            )}
            {ui.open && (
              <div className={cx(s.popover, s.healthPopover)}>
                <b>{h.visit} · 10:30</b>
                <span>{h.patient}</span>
                <span {...at('check-in')} className={cx(s.btn, ui.done && s.btnDone)}>{ui.done ? `✓ ${h.done}` : h.checkIn}</span>
              </div>
            )}
          </div>
          <Toast text={ui.row >= 0 ? h.profile : ui.done && ui.open && h.toastIn} />
        </div>
      )}
    </ScriptedDemo>
  );
}

/* ---------- Manufacturing: filter by KPI, focus production stages ---------- */

const BARS = [[0, 45], [20, 55], [35, 40], [10, 70], [55, 35]];
const factory = defineDemo({ kpi: 0, stage: -1, progress: [100, 74, 48, 30, 12], toast: '' as '' | 'toastOut' | 'toastStage' | 'toastQc' }, 'kpi-0', [
  { to: 'kpi-1', set: { kpi: 1, progress: [100, 82, 60, 38, 20], toast: 'toastOut' } },
  { to: 'bar-2', set: { stage: 2, progress: [100, 82, 92, 38, 20], toast: 'toastStage' }, hold: 1250 },
  { to: 'bar-3', set: { stage: 3, progress: [100, 82, 92, 100, 20], toast: 'toastQc' }, hold: 1250 },
  { to: 'kpi-0', set: { kpi: 0, stage: -1, progress: [100, 74, 48, 30, 12], toast: '' }, hold: 700 },
]);

function FactoryDemo({ t, ...run }: DemoProps) {
  const f = t.factory;
  return (
    <ScriptedDemo script={factory} {...run}>
      {(ui, at) => (
        <div className={cx(s.frame, s.stacked)}>
          <div className={s.thirds}>
            {f.kpis.map((label, i) => (
              <div key={i} {...at(`kpi-${i}`)} className={cx(s.box, s.kpi, ui.kpi === i && s.kpiOn)}>
                <span>{label}</span><b>{['24', ui.kpi === 1 ? '91%' : '86%', '5'][i]}</b>
              </div>
            ))}
          </div>
          <div className={cx(s.box, s.gantt)}>
            {BARS.map(([left, width], i) => (
              <div key={i} className={cx(s.lane, ui.stage >= 0 && ui.stage !== i && s.laneDim, ui.stage === i && s.laneOn)}>
                <span>{f.stages[i]}</span>
                <span className={s.laneTrack}>
                  <span {...at(`bar-${i}`)} className={cx(s.bar, i % 2 === 1 && s.barAmber)} style={{ left: `${left}%`, width: `${width}%` }}>
                    <i style={{ transform: `scaleX(${ui.progress[i] / 100})` }} />
                  </span>
                </span>
                <b>{ui.progress[i]}%</b>
              </div>
            ))}
          </div>
          <Toast text={ui.toast && f[ui.toast]} />
        </div>
      )}
    </ScriptedDemo>
  );
}

/* ---------- Real estate: drag a deal, close an offer ---------- */

const estate = defineDemo({ cols: [[0, 1], [2, 3], [4, 5], [6]], carry: -1, open: false, toast: '' as '' | 'toastVisit' | 'toastClosed' }, 'col-1', [
  { to: 'deal-0', set: { carry: 0 }, hold: 260 },
  { to: 'col-1', click: false, hold: 640 },
  { to: 'col-1', travel: 0, set: { cols: [[1], [2, 3, 0], [4, 5], [6]], carry: -1, toast: 'toastVisit' }, hold: 1000 },
  { to: 'deal-4', set: { open: true, toast: '' }, hold: 800 },
  { to: 'close', set: { cols: [[1], [2, 3, 0], [5], [6, 4]], open: false, toast: 'toastClosed' }, hold: 1600 },
]);

function EstateDemo({ t, ...run }: DemoProps) {
  const e = t.estate;
  const deal = (id: number) => <><i className={s.thumb} /><b>{e.homes[id]}</b></>;
  return (
    <ScriptedDemo script={estate} {...run} carry={(ui) => ui.carry >= 0 && <div className={cx(s.box, s.deal, s.dealCarried)}>{deal(ui.carry)}</div>}>
      {(ui, at) => (
        <div className={cx(s.frame, s.board)}>
          {e.cols.map((title, c) => (
            <div key={c} {...at(`col-${c}`)} className={cx(s.column, c === 1 && ui.carry >= 0 && s.columnDrop)}>
              <span className={s.split}><b>{title}</b><span className={s.count}>{ui.cols[c].length}</span></span>
              {ui.cols[c].map((id) => (
                <div key={id} {...at(`deal-${id}`)} className={cx(s.box, s.deal, s.pop, id === ui.carry && s.dealGhost, c === 3 && s.dealClosed, id === 4 && ui.open && s.dealOpen)}>{deal(id)}</div>
              ))}
            </div>
          ))}
          {ui.open && (
            <div className={cx(s.popover, s.estatePopover)}>
              <b>{e.homes[4]}</b>
              <span>{e.offer}</span>
              <span {...at('close')} className={s.btn}>{e.close}</span>
            </div>
          )}
          <Toast text={ui.toast && e[ui.toast]} />
        </div>
      )}
    </ScriptedDemo>
  );
}

/* ---------- Warehouse: switch queues, pick and dispatch ---------- */

const store = defineDemo({ tab: 0, row: -1, toast: '' as '' | 'toastPick' | 'toastShip' }, 'tab-0', [
  { to: 'tab-1', set: { tab: 1 } },
  { to: 'row-1', set: { row: 1, toast: 'toastPick' }, hold: 1150 },
  { to: 'tab-2', set: { tab: 2, row: -1, toast: '' } },
  { to: 'row-2', set: { row: 2, toast: 'toastShip' }, hold: 1300 },
  { to: 'tab-0', set: { tab: 0, row: -1, toast: '' }, hold: 700 },
]);
const LOAD = [40, 58, 76];

function StoreDemo({ t, ...run }: DemoProps) {
  const w = t.store;
  return (
    <ScriptedDemo script={store} {...run}>
      {(ui, at) => (
        <div className={cx(s.frame, s.stacked)}>
          <div className={s.thirds}>
            {w.tabs.map((label, i) => (
              <div key={i} {...at(`tab-${i}`)} className={cx(s.box, s.kpi, ui.tab === i && s.kpiOn)}>
                <span>{label}</span>
                <span className={s.meter}><i style={{ transform: `scaleX(${(LOAD[i] + (ui.tab === i && ui.row >= 0 ? 16 : 0)) / 100})` }} /></span>
              </div>
            ))}
          </div>
          <div className={cx(s.box, s.pane)}>
            <div key={ui.tab} className={cx(s.rows, s.pop)}>
              {[0, 1, 2, 3].map((i) => {
                const on = ui.row === i;
                return (
                  <span key={i} {...at(`row-${i}`)} className={cx(s.row, on && s.rowOn)}>
                    <span className={s.sku}>SKU-{ui.tab + 1}0{i + 4}</span>
                    <b>{w.goods[(i + ui.tab) % 5]}</b>
                    <span className={cx(s.tag, on && s.tagGreen)}>{on ? `✓ ${ui.tab === 1 ? w.picked : w.shipped}` : w.states[ui.tab]}</span>
                  </span>
                );
              })}
            </div>
          </div>
          <Toast text={ui.toast && w[ui.toast]} />
        </div>
      )}
    </ScriptedDemo>
  );
}

const DEMOS = { retail: RetailDemo, healthcare: HealthDemo, manufacturing: FactoryDemo, realestate: EstateDemo, warehouse: StoreDemo };

/** `active` = the centred slide; `running` = it is also on screen in a visible tab without reduced motion. */
export function ProductDemo({ visual, active, running }: { visual: ShowcaseProductCopy['visual']; active: boolean; running: boolean }) {
  const Demo = DEMOS[visual];
  return <Demo t={useLocale() === 'es' ? ES : EN} active={active} running={running} />;
}
