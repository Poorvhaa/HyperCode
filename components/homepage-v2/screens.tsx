import s from './home-v2.module.css';
import type { HomeContent, ShowcaseProductCopy } from './content';

type Dash = HomeContent['dashboard'];
type ProductVisual = ShowcaseProductCopy['visual'];

/* Code-rendered interface illustrations. Not screenshots of shipping software:
   every instance is labelled "Illustrative interface · sample data". */

const BAR_H = [46, 62, 54, 78, 70, 88, 96];

export function LaptopDashboard({ d }: { d: Dash }) {
  return (
    <div className={s.dash} aria-hidden="true">
      <div className={s.dashTop}>
        <span style={{ fontWeight: 800, letterSpacing: '-0.02em', fontSize: '1.7cqw' }}>
          <span style={{ color: '#0a1f6b' }}>Hyper</span>
          <span style={{ color: '#2dbd3e' }}>Code</span>
        </span>
        <span style={{ color: '#6b7a96', fontSize: '1.3cqw' }}>{d.product}</span>
        <span style={{ flex: 1 }} />
        <span className={s.samplePill}>{d.sample}</span>
        <span style={{ width: '2.6cqw', height: '2.6cqw', borderRadius: 99, background: 'linear-gradient(135deg,#145bff,#2dbd3e)' }} />
      </div>
      <div className={s.dashBody}>
        <div className={s.dashSide}>
          {d.nav.map((n, i) => (
            <div key={n} className={`${s.dashNav} ${i === 0 ? s.dashNavActive : ''}`}>
              <span style={{ width: '1.2cqw', height: '1.2cqw', borderRadius: '0.3cqw', background: i === 0 ? '#25b5ff' : 'rgba(184,199,230,.45)' }} />
              {n}
            </div>
          ))}
        </div>
        <div className={s.dashMain}>
          <div className={s.kpis}>
            {[
              [d.kpis[0], '48.2K', '#145bff'],
              [d.kpis[1], '126', '#0a1f6b'],
              [d.kpis[2], '3,840', '#0a1f6b'],
              [d.kpis[3], '7', '#c2410c'],
            ].map(([l, v, c]) => (
              <div key={l} className={s.kpi}>
                <div className={s.kpiLbl}>{l}</div>
                <div className={s.kpiVal} style={{ color: c }}>{v}</div>
              </div>
            ))}
          </div>
          <div className={s.card}>
            <div className={s.cardTitle}>
              <span>{d.weekly}</span>
              <span style={{ color: '#2dbd3e', fontSize: '1.1cqw' }}>{d.trend}</span>
            </div>
            <div className={s.bars}>
              {BAR_H.map((h, i) => (
                <div key={i} className={`${s.bar} ${i === 6 ? s.barAlt : ''}`} style={{ height: `${h}%`, animationDelay: `${i * 0.08}s` }} />
              ))}
            </div>
            <div className={s.lineClip}>
              <div className={s.lineInner}>
                <svg className={s.lineSvg} viewBox="0 0 100 100" preserveAspectRatio="none">
                  <path className={s.lineDraw} d="M2 62 L18 48 L34 54 L50 30 L66 36 L82 18 L98 8" />
                </svg>
              </div>
            </div>
          </div>
          <div className={s.card}>
            <div className={s.cardTitle}><span>{d.orders}</span><span style={{ color: '#6b7a96', fontWeight: 500 }}>{d.live}</span></div>
            {[
              ['#1042', d.orderTypes[0], '$84.00'],
              ['#1043', d.orderTypes[1], '$212.50'],
              ['#1044', d.orderTypes[2], '$1,140'],
            ].map(([id, t, a], i) => (
              <div key={id} className={s.order} style={{ animationDelay: `${0.5 + i * 0.45}s` }}>
                <span style={{ width: '2.4cqw', height: '2.4cqw', borderRadius: '0.6cqw', background: i === 2 ? '#e7f8ea' : '#e8f0ff' }} />
                <span style={{ flex: 1 }}>
                  <b style={{ display: 'block', fontSize: '1.2cqw' }}>{id}</b>
                  <span style={{ color: '#6b7a96', fontSize: '1.05cqw' }}>{t}</span>
                </span>
                <b style={{ fontSize: '1.2cqw' }}>{a}</b>
              </div>
            ))}
          </div>
          <div className={s.inv}>
            {[
              [d.stockCats[0], 0.82],
              [d.stockCats[1], 0.56],
              [d.stockCats[2], 0.71],
            ].map(([l, w]) => (
              <div key={l as string} className={s.kpi}>
                <div className={s.kpiLbl}>{d.stock} · {l}</div>
                <div className={s.invTrack}><div className={s.invFill} style={{ ['--w' as string]: w }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className={s.toast}>
        <span style={{ width: '1.6cqw', height: '1.6cqw', borderRadius: 99, background: '#2dbd3e' }} />
        {d.toast}
      </div>
    </div>
  );
}

export function PhoneApp({ p }: { p: Dash['phone'] }) {
  const tabs = p.tabs;
  return (
    <div className={s.app} aria-hidden="true">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <b style={{ fontSize: '7cqw' }}>{p.title}</b>
        <span style={{ fontSize: '4.4cqw', padding: '1cqw 3cqw', borderRadius: 99, background: 'rgba(255,196,0,.18)', color: '#ffd76a' }}>{p.sample}</span>
      </div>
      <div className={s.appTabs}>
        {tabs.map((t) => <span key={t}>{t}</span>)}
        <span className={s.appTabBar} />
      </div>
      <div className={s.appPanels}>
        <div className={s.appPanel} style={{ animationDelay: '0s' }}>
          <div className={s.appCard}>
            <div style={{ color: '#8fa3c8', fontSize: '5cqw' }}>{p.todaySales}</div>
            <div className={s.appBig}>48.2K</div>
            <div className={s.appMini}>{[40, 62, 50, 80, 72, 96].map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}</div>
          </div>
          <div className={s.appRow}><span>{p.orders}</span><b>126</b></div>
        </div>
        <div className={s.appPanel} style={{ animationDelay: '3s' }}>
          <div className={s.appCard}><div style={{ color: '#8fa3c8', fontSize: '5cqw' }}>{p.inStock}</div><div className={s.appBig}>3,840</div></div>
          <div className={s.appRow}><span>{p.lowStock}</span><b style={{ color: '#ffb06a' }}>{p.lowStockVal}</b></div>
          <div className={s.appRow}><span>{p.reorder}</span><b>3</b></div>
        </div>
        <div className={s.appPanel} style={{ animationDelay: '6s' }}>
          <div className={s.appCard}><div style={{ color: '#8fa3c8', fontSize: '5cqw' }}>{p.purchaseOrders}</div><div className={s.appBig}>14</div></div>
          <div className={s.appRow}><span>{p.awaiting}</span><b>5</b></div>
          <div className={s.appRow}><span>{p.received}</span><b>2</b></div>
        </div>
        <div className={s.appPanel} style={{ animationDelay: '9s' }}>
          <div className={s.appCard}><div style={{ color: '#8fa3c8', fontSize: '5cqw' }}>{p.reports}</div><div className={s.appBig} style={{ fontSize: '8cqw' }}>{p.pnl}</div></div>
          <div className={s.appRow}><span>{p.salesSummary}</span><b style={{ color: '#5fe06f' }}>{p.ready}</b></div>
          <div className={s.appRow}><span>{p.valuation}</span><b style={{ color: '#5fe06f' }}>{p.ready}</b></div>
        </div>
      </div>
    </div>
  );
}

/** Small product illustrations for the software carousel (CSS only). */
export function ProductArt({ visual }: { visual: ProductVisual }) {
  const frame = 'absolute inset-0 grid gap-2 p-3';
  const box = 'rounded-md bg-white/90 shadow-sm';
  if (visual === 'retail') {
    return (
      <div className={`${frame} grid-cols-[1.6fr_1fr]`} aria-hidden="true">
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className={`${box} flex flex-col justify-end p-1.5`}>
              <div className="h-5 rounded bg-gradient-to-br from-[#dbe7ff] to-[#eaf8ec]" />
              <div className="mt-1 h-1 w-2/3 rounded bg-slate-300" />
            </div>
          ))}
        </div>
        <div className={`${box} flex flex-col gap-1.5 p-2`}>
          <div className="text-[9px] font-bold text-slate-700">Cart</div>
          {[70, 52, 64].map((w, i) => <div key={i} className="h-1.5 rounded bg-slate-200" style={{ width: `${w}%` }} />)}
          <div className="mt-auto flex items-center justify-between rounded bg-[#0a1f6b] px-1.5 py-1 text-[8px] font-semibold text-white"><span>Total</span><span>$84.00</span></div>
          <div className="flex h-4 items-end gap-[2px]">{Array.from({ length: 16 }).map((_, i) => <i key={i} className="block h-full bg-slate-700" style={{ width: i % 3 === 0 ? 2 : 1 }} />)}</div>
        </div>
      </div>
    );
  }
  if (visual === 'healthcare') {
    return (
      <div className={`${frame} grid-cols-[0.7fr_2fr]`} aria-hidden="true">
        <div className={`${box} flex flex-col gap-1.5 p-2`}>
          {['Front desk', 'Calendar', 'Patients', 'Billing'].map((t, i) => (
            <div key={t} className={`rounded px-1.5 py-1 text-[8px] font-semibold ${i === 1 ? 'bg-[#e6fbf7] text-[#0b7a6b]' : 'text-slate-500'}`}>{t}</div>
          ))}
        </div>
        <div className={`${box} grid grid-cols-5 gap-1 p-2`}>
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className={`h-5 rounded ${[1, 7, 8, 12, 18].includes(i) ? 'bg-[#14b8a6]/80' : [3, 14].includes(i) ? 'bg-[#145bff]/70' : 'bg-slate-100'}`} />
          ))}
        </div>
      </div>
    );
  }
  if (visual === 'manufacturing') {
    return (
      <div className={`${frame} grid-rows-[auto_1fr]`} aria-hidden="true">
        <div className="grid grid-cols-3 gap-2">
          {['Work orders', 'Output', 'Purchases'].map((t) => (
            <div key={t} className={`${box} p-1.5`}><div className="text-[7px] uppercase tracking-wide text-slate-500">{t}</div><div className="mt-0.5 h-2 w-1/2 rounded bg-[#0a1f6b]/80" /></div>
          ))}
        </div>
        <div className={`${box} flex flex-col justify-center gap-1.5 p-2`}>
          {[[0, 45], [20, 55], [35, 40], [10, 70], [55, 35]].map(([l, w], i) => (
            <div key={i} className="relative h-2.5 rounded bg-slate-100">
              <div className={`absolute inset-y-0 rounded ${i % 2 ? 'bg-[#f59e0b]/80' : 'bg-[#145bff]/75'}`} style={{ left: `${l}%`, width: `${w}%` }} />
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (visual === 'realestate') {
    return (
      <div className={`${frame} grid-cols-4`} aria-hidden="true">
        {['Leads', 'Site visits', 'Offers', 'Closed'].map((t, c) => (
          <div key={t} className="flex flex-col gap-1.5 rounded-md bg-white/60 p-1.5">
            <div className="text-[7.5px] font-bold uppercase tracking-wide text-slate-600">{t}</div>
            {Array.from({ length: 3 - (c === 3 ? 1 : 0) }).map((_, i) => (
              <div key={i} className={`${box} p-1`}>
                <div className="h-4 rounded bg-gradient-to-br from-[#e0e7ff] to-[#fde68a]/60" />
                <div className="mt-1 h-1 w-3/4 rounded bg-slate-300" />
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className={`${frame} grid-rows-[auto_1fr]`} aria-hidden="true">
      <div className="flex gap-2">
        {['Inbound', 'Picking', 'Dispatch'].map((t, i) => (
          <div key={t} className={`${box} flex-1 p-1.5`}><div className="text-[7px] uppercase tracking-wide text-slate-500">{t}</div><div className="mt-0.5 h-2 rounded bg-[#2dbd3e]/70" style={{ width: `${40 + i * 18}%` }} /></div>
        ))}
      </div>
      <div className={`${box} flex flex-col gap-1 p-2`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="grid grid-cols-[1fr_2fr_1fr] gap-2">
            <div className="h-1.5 rounded bg-slate-300" /><div className="h-1.5 rounded bg-slate-200" /><div className="h-1.5 rounded bg-[#145bff]/50" />
          </div>
        ))}
      </div>
    </div>
  );
}
