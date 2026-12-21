'use client';

import type { ComponentType, ReactNode } from 'react';
import { defineDemo, ScriptedDemo, type DemoScript, type DemoTarget } from '@/components/software/demo-engine/ScriptedDemo';
import { SERVICE_DEMOS } from './registry';
import type { DemoOf, ServiceDemoConfig, Text } from './types';
import s from './service-demo.module.css';

/* Animated interface illustrations for the "What We Do" services. Not screenshots of real products: all data is invented.
   Each interface below is drawn for one step number; its script says where the cursor goes to reach the next step. */

type Kind = ServiceDemoConfig['kind'];
type Step = { step: number };
type Tr = (text: Text) => string;
interface ViewProps<K extends Kind> {
  d: DemoOf<K>;
  /** Number of script steps completed so far. */
  step: number;
  at: DemoTarget;
  tr: Tr;
}

/** [target, hold ms, moves only (no click)] */
type Move = [to: string, hold?: number, moveOnly?: boolean];
const script = (start: string, ...moves: Move[]) =>
  defineDemo<Step>({ step: 0 }, start, moves.map(([to, hold, moveOnly], i) => ({ to, hold, click: !moveOnly, set: { step: i + 1 } })));

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');
const Button = ({ on, done, className, children, ...rest }: { on?: boolean; done?: boolean; className?: string; children: ReactNode }) => (
  <span {...rest} className={cx(s.btn, on && s.btnOn, done && s.btnDone, className)}>{children}</span>
);
const Toast = ({ show, children }: { show: boolean; children: ReactNode }) => (show ? <div className={s.toast}>{children}</div> : null);

/* ---------- Assistant: type a prompt, get an answer, act on it ---------- */

function ChatView({ d, step, at, tr }: ViewProps<'chat'>) {
  return (
    <div className={s.chat}>
      <div className={s.head}><i className={s.spark} /><b>{tr(d.name)}</b></div>
      <div className={s.thread}>
        {step >= 2 && <span className={cx(s.bubble, s.mine, s.pop)}>{tr(d.prompt)}</span>}
        {step === 2 && <span className={cx(s.bubble, s.dots)}><i /><i /><i /></span>}
        {step >= 3 && (
          <div {...at('answer')} className={cx(s.bubble, d.doc && s.doc, s.pop)}>
            {d.answer.map((line, i) => <span key={i} className={s.reveal} style={{ animationDelay: `${i * 0.16}s` }}>{i === 0 && d.doc ? <b>{tr(line)}</b> : tr(line)}</span>)}
            <Button {...at('act')} done={step >= 4}>{step >= 4 ? `✓ ${tr(d.done)}` : tr(d.action)}</Button>
          </div>
        )}
      </div>
      <div className={cx(s.field, step === 1 && s.fieldOn)}>
        <span {...at('input')} className={s.fieldText}>{step === 1 && <span className={s.typed}>{tr(d.prompt)}</span>}</span>
        <Button {...at('send')}>↑</Button>
      </div>
    </div>
  );
}

/* ---------- Pipeline: run it and watch each stage finish ---------- */

const FLOW_DONE = [0, 1, 3, 5, 6];

function FlowView({ d, step, at, tr }: ViewProps<'flow'>) {
  const finished = FLOW_DONE[step];
  return (
    <div className={s.flow}>
      <div className={s.head}><b>{tr(d.note)}</b><Button {...at('run')} done={step >= 4}>{step >= 4 ? '✓' : '▶'} {tr(d.run)}</Button></div>
      <div className={s.nodes}>
        {d.nodes.map((label, i) => (
          <div key={i} {...at(`node-${i}`)} className={cx(s.card, s.node, i < finished && s.nodeDone, step > 0 && i === finished && s.nodeBusy)}>
            <i>{i < finished ? '✓' : i + 1}</i><b>{tr(label)}</b>
          </div>
        ))}
      </div>
      <div className={s.track}><i style={{ transform: `scaleX(${finished / 6})` }} /></div>
      <Toast show={step >= 4}>{tr(d.result)}</Toast>
    </div>
  );
}

/* ---------- Integration hub: connect apps to the centre ---------- */

const CORNERS = [[14, 16], [86, 16], [14, 84], [86, 84]];

function HubView({ d, step, at, tr }: ViewProps<'hub'>) {
  const connected = (i: number) => (i === 3 ? step >= 4 : step > i);
  return (
    <div className={s.hub}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        {CORNERS.map(([x, y], i) => <line key={i} x1={x} y1={y} x2="50" y2="50" vectorEffect="non-scaling-stroke" className={cx(s.wire, connected(i) && s.wireOn)} />)}
      </svg>
      {d.apps.map((label, i) => (
        <div key={i} {...at(`app-${i}`)} className={cx(s.card, s.app, connected(i) && s.appOn)}><b>{tr(label)}</b><i /></div>
      ))}
      <div className={cx(s.core, step >= 4 && s.coreOn)}><b>{tr(d.core)}</b></div>
      <Toast show={step >= 4}>{tr(d.result)}</Toast>
    </div>
  );
}

/* ---------- Code editor: open a file, run it, read the output ---------- */

const TOKENS = /('[^']*'|"[^"]*")|\b(export|async|function|return|const|let|for|of|import|from|await|struct|var|some|in|class|extends|fun|FROM|WORKDIR|COPY|RUN|CMD|SELECT|SUM|AS|GROUP|BY|ORDER|DESC|CREATE|TABLE|DIVISION|ADD|TO|DISPLAY|STOP)\b|\b(\d[\d.]*)\b/g;

function Code({ lines }: { lines: string[] }) {
  return (
    <div className={s.code}>
      {lines.map((line, i) => {
        const parts: ReactNode[] = [];
        let last = 0;
        for (const m of line.matchAll(TOKENS)) {
          parts.push(line.slice(last, m.index), <span key={m.index} className={m[1] ? s.str : m[2] ? s.kw : s.num}>{m[0]}</span>);
          last = m.index + m[0].length;
        }
        return <span key={i} className={s.line} style={{ animationDelay: `${i * 0.05}s` }}><i>{i + 1}</i>{parts}{line.slice(last)}</span>;
      })}
    </div>
  );
}

function EditorView({ d, step, at, tr }: ViewProps<'editor'>) {
  const file = step >= 1 ? 1 : 0;
  return (
    <div className={cx(s.dark, s.editor)}>
      <div className={s.tabs}>
        {d.files.map((name, i) => <span key={name} {...at(`file-${i}`)} className={cx(s.tab, i === file && s.tabOn)}>{name}</span>)}
        <Button {...at('run')} done={step >= 3}>▶ {tr(d.run)}</Button>
      </div>
      <Code key={file} lines={d.code[file]} />
      <div {...at('output')} className={s.output}>
        {step >= 2 && d.log.slice(0, step >= 3 ? 3 : 1).map((line, i) => (
          <span key={i} className={cx(s.reveal, !tr(line).startsWith('$') && s.logOk)}>{tr(line).startsWith('$') ? '' : '✓ '}{tr(line)}</span>
        ))}
        {step >= 2 && d.rows?.slice(0, step >= 3 ? 4 : 1).map((row, i) => (
          <span key={i} className={cx(s.reveal, s.result, i === 0 && s.resultHead)} style={{ animationDelay: `${i * 0.08}s` }}>{row.map((cell, c) => <span key={c}>{tr(cell)}</span>)}</span>
        ))}
      </div>
    </div>
  );
}

/* ---------- API console: pick an endpoint, send, read the JSON ---------- */

function ApiView({ d, step, at, tr }: ViewProps<'api'>) {
  const [method, path] = d.endpoints[step >= 1 ? 1 : 0];
  return (
    <div className={s.api}>
      <div className={s.side}>
        {d.endpoints.map(([m, p], i) => (
          <span key={p} {...at(`endpoint-${i}`)} className={cx(s.sideItem, i === (step >= 1 ? 1 : 0) && s.sideOn)}><b className={m === 'POST' ? s.post : s.get}>{m}</b> {p.split('/').pop()}</span>
        ))}
      </div>
      <div className={s.main}>
        <div className={s.field}><span className={s.fieldText}><b className={method === 'POST' ? s.post : s.get}>{method}</b> {path}</span><Button {...at('send')}>▶</Button></div>
        <div {...at('response')} className={cx(s.dark, s.response)}>
          {step === 2 && <span className={s.dots}><i /><i /><i /></span>}
          {step >= 3 && <><span className={cx(s.logOk, s.reveal)}>201 · 84 ms</span><Code lines={d.json} /></>}
        </div>
        <Button {...at('hook')} on={step < 3} done={step >= 4}>{step >= 4 ? `✓ ${tr(d.sent)}` : `${tr(d.hook)} →`}</Button>
      </div>
    </div>
  );
}

/* ---------- Dashboard: switch view, inspect a mark, act ---------- */

const RING = 2 * Math.PI * 15;
const linePoints = (values: number[], from: number) => values.map((v, i) => `${(from + i) * (100 / 6)},${100 - v}`).join(' ');

function ChartView({ d, step, at, tr }: ViewProps<'chart'>) {
  const second = step >= 1;
  const values = second && d.chart !== 'line' ? d.after : d.before;
  const top = d.after.indexOf(Math.max(...d.after));
  const tip = step === 2 && <span className={cx(s.tip, s.pop)}>{tr(d.tip)}</span>;
  return (
    <div className={s.dash}>
      <div className={s.head}>
        <span className={s.segment}>{d.tabs.map((label, i) => <span key={i} {...at(`tab-${i}`)} className={cx(i === Number(second) && s.segmentOn)}>{tr(label)}</span>)}</span>
        <Button {...at('act')} done={step >= 3}>{step >= 3 ? '✓' : tr(d.action)}</Button>
      </div>
      <div className={s.kpis}>{d.kpis.map(([label, a, b], i) => <div key={i} className={s.card}><span>{tr(label)}</span><b>{second ? b : a}</b></div>)}</div>
      <div className={cx(s.card, s.plot)}>
        {d.chart === 'rank' && (
          <div className={s.rank}>
            {d.labels.map((label, i) => (
              <div key={i}><span>{tr(label)}</span><span className={s.rankTrack}><i {...at(i === top ? 'mark' : `mark-${i}`)} className={cx(i === top && second && s.fillOn)} style={{ width: `${values[i]}%` }} /></span></div>
            ))}
            {tip}
          </div>
        )}
        {d.chart === 'bars' && (
          <div className={s.bars}>
            {d.labels.map((label, i) => (
              <div key={i}><span className={s.barSlot}><i {...at(i === top ? 'mark' : `mark-${i}`)} className={cx(i === top && step >= 2 && s.fillOn)} style={{ transform: `scaleY(${values[i] / 100})` }} /></span><span>{tr(label)}</span></div>
            ))}
            {tip}
          </div>
        )}
        {d.chart === 'line' && (
          <div className={s.linePlot}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              {[25, 50, 75].map((y) => <line key={y} x1="0" x2="100" y1={y} y2={y} vectorEffect="non-scaling-stroke" className={s.gridLine} />)}
              {second && <polygon points={`66.7,42 83.3,20 100,4 100,32 83.3,40`} className={cx(s.band, s.pop)} />}
              <polyline points={linePoints(d.before, 0)} vectorEffect="non-scaling-stroke" className={s.actual} />
              {second && <polyline points={linePoints(d.after, 4)} vectorEffect="non-scaling-stroke" className={cx(s.future, s.pop)} />}
            </svg>
            <span {...at('mark')} className={cx(s.point, second && s.pointOn)} />
            {tip}
          </div>
        )}
        {d.chart === 'donut' && (
          <div className={s.donut}>
            <span {...at('mark')}>
              <svg viewBox="0 0 40 40">
                {values.map((v, i) => (
                  <circle key={i} cx="20" cy="20" r="15" className={cx(s.arc, step === 2 && i > 0 && s.dim)}
                    style={{ strokeDasharray: `${(v / 100) * RING - 1} ${RING}`, strokeDashoffset: -(values.slice(0, i).reduce((a, b) => a + b, 0) / 100) * RING }} />
                ))}
              </svg>
            </span>
            <div>{d.labels.map((label, i) => <span key={i} className={cx(s.legend, step === 2 && i > 0 && s.dim)}><i /><span>{tr(label)}</span><b>{values[i]}%</b></span>)}</div>
          </div>
        )}
      </div>
      <Toast show={step >= 3}>{tr(d.done)}</Toast>
    </div>
  );
}

/* ---------- Records: open a row, take action, see its status change ---------- */

function TableView({ d, step, at, tr }: ViewProps<'table'>) {
  return (
    <div className={s.table}>
      <div className={s.head}><b>{tr(d.heading)}</b></div>
      <div className={s.rows}>
        {d.rows.map(([name, detail, status], i) => {
          const changed = i === 1 && step >= 3;
          return (
            <div key={i} {...at(`row-${i}`)} className={cx(s.card, s.row, i === 1 && step >= 1 && s.rowOn)}>
              <b>{tr(name)}</b><span>{tr(detail)}</span><span className={cx(s.tag, i === 1 && !changed && s.tagWarn, changed && s.tagDone)}>{tr(changed ? d.done : status)}</span>
            </div>
          );
        })}
      </div>
      <div className={cx(s.card, s.detail, step >= 1 && s.detailOn)}>
        <div>{d.fields.map(([label, value], i) => <span key={i}>{tr(label)}<b>{tr(value)}</b></span>)}</div>
        <Button {...at('act')} done={step >= 3}>{step >= 3 ? `✓ ${tr(d.done)}` : step === 2 ? `${tr(d.working)}…` : tr(d.action)}</Button>
        <span className={s.track}><i style={{ transform: `scaleX(${step >= 3 ? 1 : step === 2 ? 0.6 : 0})` }} /></span>
      </div>
    </div>
  );
}

/* ---------- Board: drag a card to the next column ---------- */

const boardColumns = (step: number) => (step >= 3 ? [[1], [2, 0], [3, 4]] : [[0, 1], [2], [3, 4]]);

function BoardView({ d, step, at, tr }: ViewProps<'board'>) {
  const held = step === 1 || step === 2;
  return (
    <div className={s.board}>
      {d.columns.map((title, c) => (
        <div key={c} {...at(`column-${c}`)} className={cx(s.column, c === 1 && held && s.columnOn)}>
          <span className={s.columnHead}><b>{tr(title)}</b><i>{boardColumns(step)[c].length}</i></span>
          {boardColumns(step)[c].map((id) => (
            <div key={id} {...at(`card-${id}`)} className={cx(s.card, s.ticket, id === 0 && held && s.ghost, id === 0 && step >= 3 && s.ticketOn)}><b>{tr(d.cards[id])}</b><i /></div>
          ))}
        </div>
      ))}
      <Toast show={step >= 3}>{tr(d.done)}</Toast>
    </div>
  );
}

/* ---------- Access control: pick a person, change permissions, save ---------- */

function AccessView({ d, step, at, tr }: ViewProps<'access'>) {
  const person = step >= 1 ? 1 : 0;
  const allowed = person === 0 ? [true, true, true] : [step >= 2, step < 3, true];
  return (
    <div className={s.access}>
      <div className={s.side}>
        {d.people.map(([name, role], i) => <span key={i} {...at(`person-${i}`)} className={cx(s.sideItem, s.person, i === person && s.sideOn)}><b>{tr(name)}</b><span>{tr(role)}</span></span>)}
      </div>
      <div className={s.main}>
        {d.rules.map((label, i) => <div key={i} className={cx(s.card, s.rule)}><span>{tr(label)}</span><i {...at(`rule-${i}`)} className={cx(s.toggle, allowed[i] && s.toggleOn)} /></div>)}
        <Button {...at('save')} done={step >= 4}>{step >= 4 ? `✓ ${tr(d.done)}` : tr(d.save)}</Button>
      </div>
    </div>
  );
}

/* ---------- Scan: run checks, fix the one that fails ---------- */

function ScanView({ d, step, at, tr }: ViewProps<'scan'>) {
  const score = d.score[step >= 3 ? 1 : 0];
  return (
    <div className={s.scan}>
      <div className={s.gauge}>
        <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" /><circle cx="20" cy="20" r="15" className={cx(s.gaugeValue, step >= 3 && s.gaugeGood)} style={{ strokeDasharray: `${step >= 2 ? (score / 100) * RING : 0} ${RING}` }} /></svg>
        <b>{step >= 2 ? `${score}%` : '–'}</b>
        <span>{tr(d.scoreLabel)}</span>
        <Button {...at('run')} on={step === 1}>{step === 1 ? '…' : tr(d.run)}</Button>
      </div>
      <div className={s.main}>
        {d.checks.map(([label, state], i) => {
          const open = state === 'warn' && step < 3;
          return (
            <div key={i} {...at(`check-${i}`)} className={cx(s.card, s.check, step < 1 && s.dim, step === 1 && s.scanning, step >= 2 && (open ? s.checkWarn : s.checkOk))} style={{ transitionDelay: step === 2 ? `${i * 0.1}s` : undefined }}>
              <i>{step < 2 ? '' : open ? '!' : '✓'}</i><span>{tr(label)}</span>
            </div>
          );
        })}
        <Button {...at('fix')} on={step < 2} done={step >= 3}>{step >= 3 ? `✓ ${tr(d.fixed)}` : tr(d.fix)}</Button>
      </div>
    </div>
  );
}

/* ---------- Mobile: run the code, use the app in the simulator ---------- */

function Phone({ d, step, at, tr, os }: Omit<ViewProps<'device'>, 'at'> & { at?: DemoTarget; os: 'ios' | 'android' }) {
  const target = (id: string) => at?.(id) ?? {};
  return (
    <div className={cx(s.phone, os === 'android' && s.android)}>
      <i className={s.camera} />
      {step === 0 ? <div className={s.home}>{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div> : (
        <div key="app" className={cx(s.mobileApp, s.pop)}>
          <b className={s.mobileTitle}>{tr(d.app)}</b>
          {d.items.map((label, i) => <span key={i} {...target(`item-${i}`)} className={cx(s.mobileRow, step >= 2 && i === 1 && s.rowOn)}><i /><b>{tr(label)}</b></span>)}
          <Button {...target('act')} on={step < 2} done={step >= 3}>{step >= 3 ? `✓ ${tr(d.done)}` : tr(d.action)}</Button>
        </div>
      )}
    </div>
  );
}

function DeviceView({ d, step, at, tr }: ViewProps<'device'>) {
  return (
    <div className={cx(s.device, d.os === 'both' && s.deviceBoth)}>
      <div className={cx(s.dark, s.ide)}>
        <div className={s.tabs}><Button {...at('run')} done={step >= 1}>{step >= 1 ? '✓' : '▶'} {tr(d.run)}</Button></div>
        <Code lines={d.code} />
      </div>
      <Phone d={d} step={step} at={at} tr={tr} os={d.os === 'android' ? 'android' : 'ios'} />
      {d.os === 'both' && <Phone d={d} step={step} tr={tr} os="android" />}
    </div>
  );
}

/* ---------- Site builder: preview on a phone, go back, publish ---------- */

function SiteView({ d, step, at, tr }: ViewProps<'site'>) {
  return (
    <div className={s.site}>
      <div className={s.head}>
        <span className={s.url}>{d.url}</span>
        <span className={s.segment}>
          <span {...at('desktop')} className={cx(step !== 1 && s.segmentOn)}><i className={s.screenIcon} /></span>
          <span {...at('mobile')} className={cx(step === 1 && s.segmentOn)}><i className={cx(s.screenIcon, s.phoneIcon)} /></span>
        </span>
        <Button {...at('publish')} done={step >= 3}>{step >= 3 ? '✓' : tr(d.publish)}</Button>
      </div>
      <div className={s.canvas}>
        <div className={cx(s.page, step === 1 && s.pageNarrow)}>
          <div className={s.pageNav}><i /><span /><span /><span /></div>
          <div className={s.pageHero}><b>{tr(d.headline)}</b><Button>{tr(d.cta)}</Button></div>
          <div className={s.pageCards}><i /><i /><i /></div>
        </div>
      </div>
      <Toast show={step >= 3}>{tr(d.done)}</Toast>
    </div>
  );
}

/* ---------- Online store: add products, check out ---------- */

function ShopView({ d, step, at, tr }: ViewProps<'shop'>) {
  const inCart = [step >= 2, step >= 1, false, false];
  const total = d.items.reduce((sum, [, price], i) => sum + (inCart[i] ? price : 0), 0);
  return (
    <div className={s.shop}>
      <div className={s.head}><span className={s.url}>{d.url}</span><span className={s.cart}>{tr(d.cart)} <b key={step}>{inCart.filter(Boolean).length}</b></span></div>
      <div className={s.products}>
        {d.items.map(([name, price], i) => (
          <div key={i} {...at(`item-${i}`)} className={cx(s.card, s.product, inCart[i] && s.productOn)}><i /><span><b>{tr(name)}</b><span>${price}</span></span></div>
        ))}
      </div>
      <div className={cx(s.card, s.checkout)}><b>${total}.00</b><Button {...at('pay')} on={step < 1} done={step >= 3}>{step >= 3 ? `✓ ${tr(d.done)}` : tr(d.pay)}</Button></div>
    </div>
  );
}

/* ---------- Design tool: select, recolour, round, share ---------- */

function DesignView({ d, step, at, tr }: ViewProps<'design'>) {
  const picked = step >= 1;
  return (
    <div className={cx(s.design, step >= 2 && s.recolour, step >= 3 && s.rounded)}>
      <div className={s.side}>{d.layers.map((label, i) => <span key={i} className={cx(s.sideItem, i === (d.system ? 0 : 2) && picked && s.sideOn)}>{tr(label)}</span>)}</div>
      <div className={s.artboard}>
        {d.system ? (
          <div className={s.specimens}>
            <span {...at('object')} className={cx(s.styled, picked && s.picked)}>{tr(d.button)}</span><span className={cx(s.styled, s.styledOutline)}>{tr(d.button)}</span>
            <span className={s.specimenInput}><i /></span>
            <span className={s.styledTag}>{tr(d.layers[2])}</span><span className={s.styledSwitch}><i /></span>
          </div>
        ) : (
          <div className={s.mock}><i className={s.mockBar} /><i className={s.mockImage} /><i className={s.mockLine} /><span {...at('object')} className={cx(s.styled, picked && s.picked)}>{tr(d.button)}</span></div>
        )}
      </div>
      <div className={s.inspector}>
        <div className={s.swatches}>{[0, 1, 2, 3].map((i) => <i key={i} {...at(`colour-${i}`)} className={cx(i === (step >= 2 ? 2 : 0) && picked && s.swatchOn)} />)}</div>
        <span className={s.slider}><i className={s.sliderStart} /><i {...at('radius')} className={s.sliderEnd} /><i className={s.knob} /></span>
        <Button {...at('publish')} done={step >= 4}>{step >= 4 ? '✓' : tr(d.publish)}</Button>
      </div>
      <Toast show={step >= 4}>{tr(d.done)}</Toast>
    </div>
  );
}

/* ---------- Local search: type a query, open the business ---------- */

function SearchView({ d, step, at, tr }: ViewProps<'search'>) {
  return (
    <div className={s.search}>
      <div className={cx(s.field, step === 1 && s.fieldOn)}><span {...at('input')} className={s.fieldText}>{step >= 1 && <span className={step === 1 ? s.typed : ''}>{tr(d.query)}</span>}</span><Button {...at('go')}><i className={s.lens} /></Button></div>
      <div className={s.results}>
        {step < 2 ? [0, 1, 2].map((i) => <span key={i} className={cx(s.card, s.skeleton)} />) : [d.own, ...d.results].map((name, i) => (
          <span key={i} {...at(`result-${i}`)} className={cx(s.card, s.listing, s.pop, i === 0 && step >= 3 && s.rowOn)} style={{ animationDelay: `${i * 0.08}s` }}><b>{tr(name)}</b><span><i style={{ width: `${88 - i * 16}%` }} /></span></span>
        ))}
      </div>
      <div className={s.map}>
        {step >= 2 && [0, 1, 2].map((i) => <i key={i} className={cx(s.pin, i === 0 && step >= 3 && s.pinOn)} />)}
        <Button {...at('act')} on={step < 3} done={step >= 4}>{step >= 4 ? `✓ ${tr(d.done)}` : tr(d.action)}</Button>
      </div>
    </div>
  );
}

/* ---------- Interface + script for each kind ---------- */

const VIEWS: { [K in Kind]: { View: ComponentType<ViewProps<K>>; script: DemoScript<Step> } } = {
  chat: { View: ChatView, script: script('input', ['input', 1500], ['send', 900], ['answer', 900, true], ['act', 1700]) },
  flow: { View: FlowView, script: script('run', ['run', 750], ['node-2', 750, true], ['node-4', 750, true], ['node-5', 1800]) },
  hub: { View: HubView, script: script('app-0', ['app-0', 700], ['app-1', 700], ['app-2', 700], ['app-3', 1900]) },
  editor: { View: EditorView, script: script('file-0', ['file-1', 1300], ['run', 800], ['output', 2100, true]) },
  api: { View: ApiView, script: script('endpoint-0', ['endpoint-1', 700], ['send', 700], ['response', 1300, true], ['hook', 1700]) },
  chart: { View: ChartView, script: script('tab-0', ['tab-1', 1100], ['mark', 1500], ['act', 1700]) },
  table: { View: TableView, script: script('row-0', ['row-1', 1000], ['act', 1100], ['act', 1800, true]) },
  board: { View: BoardView, script: script('card-1', ['card-0', 280], ['column-1', 750, true], ['column-1', 1900]) },
  access: { View: AccessView, script: script('person-0', ['person-1', 800], ['rule-0', 700], ['rule-1', 700], ['save', 1700]) },
  scan: { View: ScanView, script: script('run', ['run', 1200], ['check-2', 1000, true], ['fix', 2000]) },
  device: { View: DeviceView, script: script('run', ['run', 1100], ['item-1', 800], ['act', 1900]) },
  site: { View: SiteView, script: script('desktop', ['mobile', 1500], ['desktop', 1100], ['publish', 1800]) },
  shop: { View: ShopView, script: script('item-3', ['item-1', 700], ['item-0', 700], ['pay', 1900]) },
  design: { View: DesignView, script: script('object', ['object', 700], ['colour-2', 900], ['radius', 900], ['publish', 1700]) },
  search: { View: SearchView, script: script('input', ['input', 1400], ['go', 1000], ['result-0', 900], ['act', 1700]) },
};

/** Reduced motion shows the last step as a still, so the finished interface is visible. */
const still = ({ beats }: DemoScript<Step>): DemoScript<Step> => {
  const end = beats[beats.length - 1];
  return { initial: end.ui, beats: [end] };
};

export function ServiceDemo({ slug, locale, running, reduced }: { slug: string; locale: string; running: boolean; reduced: boolean }) {
  const config = SERVICE_DEMOS[slug];
  if (!config) return null;
  const { View, script: steps } = VIEWS[config.kind] as { View: ComponentType<ViewProps<Kind>>; script: DemoScript<Step> };
  const tr: Tr = (text) => (typeof text === 'string' ? text : text[locale === 'es' ? 1 : 0]);
  return (
    <ScriptedDemo
      script={reduced ? still(steps) : steps}
      active={!reduced}
      running={running}
      carry={(ui) => config.kind === 'board' && (ui.step === 1 || ui.step === 2) && <div className={cx(s.card, s.ticket, s.carried)}><b>{tr(config.cards[0])}</b><i /></div>}
    >
      {(ui, at) => (
        <div className={s.window}>
          <div className={s.titlebar}><i /><i /><i /><b>{config.title}</b><span>{locale === 'es' ? 'Datos de ejemplo' : 'Sample data'}</span></div>
          <div className={s.body}><View d={config} step={ui.step} at={at} tr={tr} /></div>
        </div>
      )}
    </ScriptedDemo>
  );
}
