'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  VolumeX,
  X,
} from 'lucide-react';
import {
  DEFAULT_CONCEPT_NOTICE,
  DEFAULT_FLAGSHIP_NOTICE,
  type DemoSceneMode,
  type SoftwareDemoConfig,
} from '@/lib/software/demos/types';
import { loadSoftwareDemo } from '@/lib/software/demos/registry';
import s from './demo-stage.module.css';

export interface SoftwareDemoStageProps {
  /** Slug or portfolio ID resolved lazily via lib/software/demos/registry. */
  demoId?: string;
  /** Optional pre-loaded config (avoids async flash when passed directly). */
  initialConfig?: SoftwareDemoConfig;
  /** Visual surface context ('dark' for dark hero, 'light' for light Product Tour / Consultation). */
  surface?: 'dark' | 'light';
  /** Optional className for outer layout sizing. */
  className?: string;
  /** Controlled workflow step index synced with page Section 6 (#workflow). */
  externalStep?: number | null;
  /** Callback when scene changes so Section 6 (#workflow) highlights in sync. */
  onStepChange?: (stepIdx: number) => void;
  /** Accessible description for screen readers. */
  label?: string;
  /** Presentation sizing variant. */
  variant?: 'hero' | 'tour' | 'consultation';
}

/** Compute smooth scripted cursor & micro-interaction state inside a scene (phase 0..1). */
function computeMicroState(mode: DemoSceneMode, phase: number, textLen: number, nextModIdx: number) {
  const lerp = (a: number, b: number, t: number) => {
    const k = Math.max(0, Math.min(1, t));
    const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    return a + (b - a) * e;
  };

  if (mode === 'entry') {
    if (phase < 0.18) {
      const t = phase / 0.18;
      return {
        x: lerp(13, 35, t),
        y: lerp(34, 33, t),
        clickKey: phase > 0.13 ? 'inp' : '',
        hoverMod: -1,
        typedChars: 0,
        dropOpen: false,
        dropHover: -1,
        ctaPressed: false,
        modalChecks: 4,
        barScale: 1,
        showToast: false,
      };
    }
    if (phase < 0.52) {
      const t = (phase - 0.18) / 0.34;
      return {
        x: 42 + t * 8,
        y: 34,
        clickKey: '',
        hoverMod: -1,
        typedChars: Math.round(textLen * t),
        dropOpen: false,
        dropHover: -1,
        ctaPressed: false,
        modalChecks: 4,
        barScale: 1,
        showToast: false,
      };
    }
    if (phase < 0.74) {
      const t = (phase - 0.52) / 0.22;
      return {
        x: lerp(46, 36, t),
        y: lerp(34, 57, t),
        clickKey: phase > 0.68 ? 'drop' : '',
        hoverMod: -1,
        typedChars: textLen,
        dropOpen: true,
        dropHover: phase < 0.6 ? 1 : 0,
        ctaPressed: false,
        modalChecks: 4,
        barScale: 1,
        showToast: false,
      };
    }
    const t = (phase - 0.74) / 0.26;
    return {
      x: lerp(36, 76, t),
      y: lerp(57, 68, t),
      clickKey: phase > 0.87 ? 'cta' : '',
      hoverMod: -1,
      typedChars: textLen,
      dropOpen: phase < 0.8,
      dropHover: 0,
      ctaPressed: phase > 0.87,
      modalChecks: 4,
      barScale: 1,
      showToast: phase > 0.88,
    };
  }

  if (mode === 'modal') {
    const checks = Math.min(4, Math.floor(phase * 6) + 1);
    const t = Math.min(1, phase / 0.84);
    return {
      x: lerp(46, 78, t),
      y: lerp(42, 69, t),
      clickKey: phase > 0.84 ? 'modal-ok' : '',
      hoverMod: -1,
      typedChars: textLen,
      dropOpen: false,
      dropHover: -1,
      ctaPressed: phase > 0.84,
      modalChecks: checks,
      barScale: 1,
      showToast: phase > 0.85,
    };
  }

  // Dashboard / Report / Route mode
  const targetY = 23 + Math.min(nextModIdx, 4) * 11.5;
  const movingToSide = phase > 0.62;
  const sideT = movingToSide ? (phase - 0.62) / 0.38 : 0;
  return {
    x: movingToSide ? lerp(58, 12, sideT) : lerp(30, 58, Math.min(1, phase / 0.62)),
    y: movingToSide ? lerp(46, targetY, sideT) : lerp(40, 46, Math.min(1, phase / 0.62)),
    clickKey: phase > 0.88 ? `side-${nextModIdx}` : '',
    hoverMod: phase > 0.78 ? nextModIdx : -1,
    typedChars: textLen,
    dropOpen: false,
    dropHover: -1,
    ctaPressed: false,
    modalChecks: 4,
    barScale: 0.62 + 0.38 * Math.min(1, phase / 0.35),
    showToast: phase > 0.2,
  };
}

export function SoftwareDemoStage({
  demoId,
  initialConfig,
  surface = 'dark',
  className = '',
  externalStep = null,
  onStepChange,
  label,
  variant = 'hero',
}: SoftwareDemoStageProps) {
  const [config, setConfig] = useState<SoftwareDemoConfig | null>(initialConfig ?? null);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [phase, setPhase] = useState(0.35);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);

  // Lazy-load only this page's software demo script
  useEffect(() => {
    if (initialConfig) {
      setConfig(initialConfig);
      return;
    }
    if (!demoId) return;
    let alive = true;
    loadSoftwareDemo(demoId).then((loaded) => {
      if (alive && loaded) {
        setConfig(loaded);
        setSceneIdx(0);
        setPhase(0.25);
      }
    });
    return () => {
      alive = false;
    };
  }, [demoId, initialConfig]);

  // Respect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) {
        setPlaying(false);
        setPhase(0.95);
      }
    };
    apply();
    mq.addEventListener?.('change', apply);
    return () => mq.removeEventListener?.('change', apply);
  }, []);

  // Pause animation automatically when scrolled out of viewport
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.15 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Sync external workflow click -> corresponding scene
  useEffect(() => {
    if (externalStep === null || !config) return;
    const match = config.scenes.findIndex((sc) => sc.stepIdx === externalStep);
    const target = match >= 0 ? match : Math.min(externalStep, config.scenes.length - 1);
    setSceneIdx(target);
    setPhase(0.28);
  }, [externalStep, config]);

  // Close expanded view on Escape
  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded]);

  // Main lightweight playback ticker
  const activeRunning = playing && inView && !reducedMotion && Boolean(config);
  useEffect(() => {
    if (!activeRunning || !config) return;
    const scene = config.scenes[sceneIdx] ?? config.scenes[0];
    const dur = scene?.durationMs ?? 6600;
    const tickMs = 90;
    const stepDelta = tickMs / dur;

    const timer = window.setInterval(() => {
      setPhase((prev) => {
        const next = prev + stepDelta;
        if (next >= 1) {
          setSceneIdx((cur) => (cur + 1) % config.scenes.length);
          return 0;
        }
        return next;
      });
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [activeRunning, config, sceneIdx]);

  // Notify parent when active workflow step advances
  const currentScene = config ? config.scenes[sceneIdx] ?? config.scenes[0] : null;
  useEffect(() => {
    if (currentScene && onStepChange) {
      onStepChange(currentScene.stepIdx);
    }
  }, [currentScene, onStepChange]);

  const jumpToScene = useCallback(
    (idx: number, pauseAuto = true) => {
      if (!config) return;
      const safe = ((idx % config.scenes.length) + config.scenes.length) % config.scenes.length;
      setSceneIdx(safe);
      setPhase(pauseAuto ? 0.92 : 0);
      if (pauseAuto) setPlaying(false);
    },
    [config],
  );

  const handleModuleClick = useCallback(
    (modIdx: number) => {
      if (!config) return;
      const match = config.scenes.findIndex((sc) => sc.moduleIdx === modIdx);
      jumpToScene(match >= 0 ? match : modIdx % config.scenes.length, true);
    },
    [config, jumpToScene],
  );

  const handleWorkflowClick = useCallback(
    (stepIdx: number) => {
      if (!config) return;
      const match = config.scenes.findIndex((sc) => sc.stepIdx === stepIdx);
      jumpToScene(match >= 0 ? match : stepIdx % config.scenes.length, true);
    },
    [config, jumpToScene],
  );

  const handleReplay = useCallback(() => {
    setSceneIdx(0);
    setPhase(0);
    setPlaying(true);
  }, []);

  const totalScenes = config?.scenes.length ?? 1;
  const overallProgress = Math.round(((sceneIdx + phase) / totalScenes) * 100);

  const micro = useMemo(() => {
    if (!config || !currentScene) return null;
    const nextScene = config.scenes[(sceneIdx + 1) % config.scenes.length];
    return computeMicroState(
      currentScene.mode,
      phase,
      (currentScene.field1Value ?? '').length,
      nextScene?.moduleIdx ?? 0,
    );
  }, [config, currentScene, phase, sceneIdx]);

  // Lightweight skeleton before lazy script loads
  if (!config || !currentScene || !micro) {
    return (
      <div
        ref={stageRef}
        className={`${s.stage} ${variant === 'tour' ? s.stageTour : ''} ${className}`}
        aria-label={label ?? 'Interactive software demonstration loading'}
      >
        <div className={s.lid}>
          <span className={s.cam} aria-hidden="true" />
          <div className={s.screen} style={{ alignItems: 'center', justifyContent: 'center', background: '#071A3A', color: '#94A3B8', fontSize: 12 }}>
            Loading interactive software walkthrough...
          </div>
        </div>
        <div className={s.base} aria-hidden="true" />
      </div>
    );
  }

  const accent = config.accent;
  const accent2 = config.accent2;
  const accentGreen = config.accentGreen ?? '#009640';
  const noticeText =
    config.notice ?? (config.availability === 'flagship' ? DEFAULT_FLAGSHIP_NOTICE : DEFAULT_CONCEPT_NOTICE);

  const renderScreenContent = () => {
    const mode = currentScene.mode;
    if (mode === 'dashboard' || mode === 'report') {
      const bars = currentScene.bars ?? [45, 58, 66, 72, 81, 88, 92, 96];
      const pts = bars.map((v, i) => {
        const x = 6 + (i * 88) / Math.max(1, bars.length - 1);
        const y = 92 - v * micro.barScale * 0.76;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      });
      const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p}`).join(' ');

      return (
        <>
          <div className={s.wsHead}>
            <span className={s.wsTitle}>{currentScene.screenTitle}</span>
            <span className={s.wsPill} style={{ background: `${accent}18`, color: accent }}>
              {currentScene.pillLabel ?? (mode === 'report' ? 'Updated Just Now' : 'Live View')}
            </span>
          </div>
          {currentScene.kpis && (
            <div className={s.kpiGrid}>
              {currentScene.kpis.map((k, idx) => (
                <div key={k.label} className={`${s.kpiCard} ${mode === 'report' && idx === 0 ? s.kpiPulse : ''}`}>
                  <div className={s.kpiLbl}>{k.label}</div>
                  <div className={s.kpiRow}>
                    <span className={s.kpiVal}>{k.value}</span>
                    {k.trend && <span className={s.kpiTrend}>{k.trend}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className={s.chartCard}>
            <div className={s.chartHead}>
              <span className="truncate">{currentScene.chartTitle ?? 'Operational Throughput (Sample Data)'}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0, fontSize: 8.5, color: '#64748b' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <i style={{ width: 6, height: 6, borderRadius: 2, background: accent, display: 'inline-block' }} />
                  Output
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <i style={{ width: 6, height: 6, borderRadius: 2, background: accentGreen, display: 'inline-block' }} />
                  Trend
                </span>
              </span>
            </div>
            <div className={s.chartArea}>
              <div className={s.barsWrap}>
                {bars.map((v, i) => {
                  const h = Math.max(14, Math.round(v * micro.barScale));
                  const isLast = i === bars.length - 1;
                  return (
                    <div
                      key={i}
                      className={s.barCol}
                      style={{
                        height: `${h}%`,
                        background: isLast
                          ? `linear-gradient(180deg, ${accentGreen}, ${accent})`
                          : `linear-gradient(180deg, ${accent2}cc, ${accent}88)`,
                      }}
                    />
                  );
                })}
              </div>
              <svg className={s.trendSvg} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <path
                  d={lineD}
                  fill="none"
                  stroke={accentGreen}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>
          </div>
          {currentScene.tableCols && currentScene.tableRows && (
            <div className={s.tblCard}>
              <table className={s.miniTbl}>
                <thead>
                  <tr>
                    {currentScene.tableCols.map((col) => (
                      <th key={col}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {currentScene.tableRows.map((row, rIdx) => {
                    const isHi = rIdx === (currentScene.highlightRow ?? 0);
                    return (
                      <tr key={rIdx} className={isHi ? s.rowHi : ''}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className={cIdx === 0 ? s.tdBold : ''}>
                            {cIdx === row.length - 1 ? (
                              <span
                                className={`${s.stBadge} ${isHi ? s.stGreen : ''}`}
                                style={isHi ? undefined : { background: `${accent}14`, color: accent }}
                              >
                                {cell}
                              </span>
                            ) : (
                              cell
                            )}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      );
    }

    if (mode === 'entry') {
      const fullTxt = currentScene.field1Value ?? '';
      const shownTxt = fullTxt.slice(0, micro.typedChars);
      const dropItems = currentScene.dropdownItems ?? [];
      const activeDrop = micro.dropHover >= 0 ? micro.dropHover : currentScene.dropdownActive ?? 0;

      return (
        <>
          <div className={s.wsHead}>
            <span className={s.wsTitle}>{currentScene.screenTitle}</span>
            <span className={s.wsPill} style={{ background: '#00964018', color: '#009640' }}>
              {currentScene.pillLabel ?? 'Interactive Entry'}
            </span>
          </div>
          <div className={s.entryGrid}>
            <div className={s.entryLeft}>
              <div>
                <span className={s.fldLbl}>{currentScene.field1Label}</span>
                <div className={s.fldInp} style={{ borderColor: accent, boxShadow: `0 0 0 3px ${accent}1a` }}>
                  <span className="truncate">{shownTxt}</span>
                  <span className={s.caret} aria-hidden="true" />
                </div>
              </div>
              <div>
                <span className={s.fldLbl}>{currentScene.field2Label}</span>
                <div className={s.fldInp} style={{ justifyContent: 'space-between' }}>
                  <span className="truncate">{currentScene.field2Value}</span>
                  <span style={{ color: '#64748b', marginLeft: 6 }}>▾</span>
                </div>
                {micro.dropOpen && dropItems.length > 0 && (
                  <div className={s.dropMenu}>
                    {dropItems.map((it, idx) => {
                      const act = idx === activeDrop;
                      return (
                        <div
                          key={it}
                          className={s.dropItem}
                          style={act ? { background: `${accent}16`, color: accent } : undefined}
                        >
                          <span
                            style={{
                              width: 6,
                              height: 6,
                              borderRadius: 99,
                              background: act ? accent : '#cbd5e1',
                              flexShrink: 0,
                            }}
                          />
                          <span className="truncate">{it}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
            <div className={s.sumCard}>
              <div className={s.sumTitle}>{currentScene.summaryTitle ?? 'Summary'}</div>
              <div className={s.sumRows}>
                {(currentScene.summaryRows ?? []).map(([k, v], idx, arr) => (
                  <div key={k} className={`${s.sumRow} ${idx === arr.length - 1 ? s.sumTotal : ''}`}>
                    <span>{k}</span>
                    <strong>{v}</strong>
                  </div>
                ))}
              </div>
              <div
                className={`${s.entryCta} ${micro.ctaPressed ? s.ctaPressed : ''}`}
                style={{ background: `linear-gradient(135deg, ${accent}, ${accentGreen})` }}
              >
                {currentScene.ctaLabel ?? 'Continue'} →
              </div>
            </div>
          </div>
        </>
      );
    }

    if (mode === 'modal') {
      const checks = currentScene.modalChecklist ?? [];
      return (
        <>
          <div className={s.wsHead}>
            <span className={s.wsTitle}>{currentScene.screenTitle}</span>
            <span className={s.wsPill} style={{ background: `${accent}18`, color: accent }}>
              {currentScene.pillLabel ?? 'Confirmation'}
            </span>
          </div>
          <div className={s.modalStage}>
            <div className={s.modalBox}>
              <div className={s.modalTop}>
                <span className={s.modalTitle}>{currentScene.modalTitle}</span>
                <span className={s.modalBadge} style={{ background: `${accentGreen}1c`, color: accentGreen }}>
                  {currentScene.modalBadge ?? 'Sample Verification'}
                </span>
              </div>
              <div className={s.modalList}>
                {checks.map((item, idx) => {
                  const done = idx < micro.modalChecks;
                  return (
                    <div key={item.label} className={s.chkRow}>
                      <span
                        className={s.chkIcon}
                        style={done ? { background: accentGreen, borderColor: accentGreen, color: '#fff' } : undefined}
                      >
                        {done ? '✓' : ''}
                      </span>
                      <span>{item.label}</span>
                    </div>
                  );
                })}
              </div>
              <div className={s.modalActions}>
                <span style={{ fontSize: 10, fontWeight: 600, color: '#64748b' }}>Cancel</span>
                <span
                  className={`${s.modalPrimary} ${micro.ctaPressed ? s.ctaPressed : ''}`}
                  style={{ background: `linear-gradient(135deg, ${accent}, ${accentGreen})` }}
                >
                  {currentScene.modalPrimary ?? 'Confirm'}
                </span>
              </div>
            </div>
          </div>
        </>
      );
    }

    // Simulated Route Tracking mode
    const nodes = currentScene.routeNodes ?? [];
    return (
      <>
        <div className={s.wsHead}>
          <span className={s.wsTitle}>{currentScene.screenTitle}</span>
          <span className={s.wsPill} style={{ background: '#00964018', color: '#009640' }}>
            Simulated Tracking
          </span>
        </div>
        {currentScene.kpis && (
          <div className={s.kpiGrid}>
            {currentScene.kpis.map((k) => (
              <div key={k.label} className={s.kpiCard}>
                <div className={s.kpiLbl}>{k.label}</div>
                <div className={s.kpiRow}>
                  <span className={s.kpiVal}>{k.value}</span>
                  {k.trend && <span className={s.kpiTrend}>{k.trend}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
        <div className={s.routeCard}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
            <span>{currentScene.routeTitle ?? 'Simulated Corridor Telemetry'}</span>
            <span style={{ color: accentGreen }}>● Simulated Live</span>
          </div>
          <svg viewBox="0 0 400 26" style={{ width: '100%', height: 18, display: 'block' }} aria-hidden="true">
            <line x1="28" y1="13" x2="372" y2="13" stroke="#dbe5f2" strokeWidth="4" strokeLinecap="round" />
            <line x1="28" y1="13" x2="262" y2="13" stroke={accent} strokeWidth="4" strokeLinecap="round" />
            <line
              x1="28"
              y1="13"
              x2="262"
              y2="13"
              stroke="#48B900"
              strokeWidth="2.5"
              strokeDasharray="8 6"
              strokeLinecap="round"
              className={s.flowLine}
            />
          </svg>
          <div className={s.routeNodes}>
            {nodes.map((n) => (
              <div key={n.name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                <span
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: 99,
                    marginTop: -13,
                    marginBottom: 4,
                    border: '2px solid #fff',
                    background: n.done ? '#009640' : n.active ? accent : '#cbd5e1',
                    boxShadow: n.active ? `0 0 0 3px ${accent2}55` : '0 0 0 1px #cbd5e1',
                  }}
                />
                <span style={{ fontSize: 8.5, fontWeight: 700, color: '#0f172a' }}>{n.name}</span>
                <span style={{ fontSize: 7.5, color: '#64748b' }}>{n.status}</span>
              </div>
            ))}
          </div>
        </div>
        {currentScene.tableCols && currentScene.tableRows && (
          <div className={s.tblCard}>
            <table className={s.miniTbl}>
              <thead>
                <tr>
                  {currentScene.tableCols.map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {currentScene.tableRows.map((row, rIdx) => (
                  <tr key={rIdx} className={rIdx === (currentScene.highlightRow ?? 0) ? s.rowHi : ''}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className={cIdx === 0 ? s.tdBold : ''}>
                        {cIdx === row.length - 1 ? <span className={`${s.stBadge} ${s.stGreen}`}>{cell}</span> : cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </>
    );
  };

  const renderStageBody = (isModalView: boolean) => (
    <div
      ref={isModalView ? undefined : stageRef}
      data-paused={!activeRunning ? 'true' : 'false'}
      data-demo-id={config.id}
      data-demo-scene={sceneIdx}
      role="region"
      aria-label={label ?? `${config.windowTitle} interactive software demonstration`}
      className={`${s.stage} ${variant === 'tour' ? s.stageTour : ''} ${isModalView ? s.stageExpanded : ''} ${surface === 'light' ? s.stageFlat : ''} ${isModalView ? '' : className}`}
    >
      <div className={s.laptopWrap}>
        <div className={`${s.lid} ${surface === 'light' ? s.lidLight : ''}`}>
          <span className={s.cam} aria-hidden="true" />
          <div className={s.screen}>
            <div className={s.sheen} aria-hidden="true" />
            {/* Window Chrome */}
            <div className={s.chrome}>
              <span className={s.winDots} aria-hidden="true">
                <span style={{ background: '#ff5f56' }} />
                <span style={{ background: '#ffbd2e' }} />
                <span style={{ background: '#27c93f' }} />
              </span>
              <span className={s.appLogo} aria-hidden="true">
                <Image src="/hypercodeit.logo-nav.png" alt="" width={40} height={35} className="h-full w-full object-contain" />
              </span>
              <span className={s.appTitle}>{config.windowTitle}</span>
              <span className={s.sampleTag}>
                {config.availability === 'flagship' ? 'FLAGSHIP · SAMPLE DATA' : 'CONCEPT · SAMPLE DATA'}
              </span>
            </div>

            {/* Interactive Software Body */}
            <div className={s.appBody}>
              <nav className={s.sidebar} aria-label="Demo software modules">
                {config.modules.map((mod, idx) => {
                  const isActive = idx === currentScene.moduleIdx;
                  const isSimHover = idx === micro.hoverMod;
                  return (
                    <button
                      key={mod}
                      type="button"
                      onClick={() => handleModuleClick(idx)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`${s.sideBtn} ${isActive ? s.sideBtnActive : ''} ${isSimHover ? s.sideBtnHoverSim : ''}`}
                      style={isActive ? { borderLeftColor: accent } : undefined}
                    >
                      <span
                        className={s.sideDot}
                        style={{ background: isActive ? accent : isSimHover ? accent2 : '#cbd5e1' }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{mod}</span>
                    </button>
                  );
                })}
                <div className={s.sideFooter} aria-hidden="true">
                  <span className={s.livePulse} />
                  <span>{playing ? 'Auto-Guided Tour' : 'Manual Explore'}</span>
                </div>
              </nav>

              <div key={`${config.id}-${sceneIdx}`} className={s.main}>
                {renderScreenContent()}
                {micro.showToast && currentScene.toast && (
                  <div className={`${s.toast} ${currentScene.mode === 'entry' ? s.toastLeft : ''}`} role="status" aria-live="polite">
                    <span style={{ width: 7, height: 7, borderRadius: 99, background: '#48B900', flexShrink: 0 }} aria-hidden="true" />
                    <span className="truncate">{currentScene.toast}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Realistic Moving Mouse Cursor + Click Ripple */}
            {!reducedMotion && (
              <div className={s.cursorLayer} style={{ left: `${micro.x}%`, top: `${micro.y}%` }} aria-hidden="true">
                {micro.clickKey && <span key={`${sceneIdx}-${micro.clickKey}`} className={s.rippleRing} style={{ borderColor: accent2 }} />}
                <svg className={`${s.mouseSvg} ${micro.clickKey ? s.mousePress : ''}`} viewBox="0 0 24 24" width="21" height="21">
                  <path
                    d="M4 2.5L4 19.5L8.6 15.2L12.1 21.8L14.8 20.4L11.4 13.9L17.6 13.9L4 2.5Z"
                    fill="#0F172A"
                    stroke="#FFFFFF"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            )}
          </div>
        </div>
        <div className={`${s.base} hidden sm:block`} aria-hidden="true" />
        {surface === 'dark' && <div className={`${s.groundShadow} hidden sm:block`} aria-hidden="true" />}
      </div>

      {/* Synchronized Moving Workflow Strip */}
      <div className={`${s.wfStrip} ${surface === 'dark' ? s.wfStripDark : s.wfStripLight}`} aria-label="Synchronized business workflow">
        {config.workflow.map((step, i) => {
          const done = i < currentScene.stepIdx;
          const active = i === currentScene.stepIdx;
          const isDark = surface === 'dark';
          return (
            <div key={step} style={{ display: 'inline-flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
              <button
                type="button"
                onClick={() => handleWorkflowClick(i)}
                className={s.wfStepBtn}
                style={
                  active
                    ? {
                        background: isDark ? 'rgba(20,91,255,0.22)' : `${accent}12`,
                        borderColor: isDark ? 'rgba(37,181,255,0.5)' : `${accent}45`,
                        color: isDark ? '#ffffff' : '#0f172a',
                      }
                    : { color: done ? (isDark ? '#bbf7d0' : '#008a3b') : isDark ? '#94a3b8' : '#64748b' }
                }
              >
                <span
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 99,
                    fontSize: 9,
                    fontWeight: 800,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: active
                      ? `linear-gradient(135deg, ${accent}, ${accentGreen})`
                      : done
                        ? '#009640'
                        : isDark
                          ? 'rgba(255,255,255,0.1)'
                          : '#e2e8f0',
                    color: active || done ? '#fff' : isDark ? '#cbd5e1' : '#475569',
                  }}
                >
                  {done ? '✓' : i + 1}
                </span>
                <span>{step}</span>
              </button>
              {i < config.workflow.length - 1 && (
                <svg viewBox="0 0 24 12" width="18" height="10" aria-hidden="true" style={{ flexShrink: 0 }}>
                  <line
                    x1="1"
                    y1="6"
                    x2="17"
                    y2="6"
                    stroke={i < currentScene.stepIdx ? '#48B900' : i === currentScene.stepIdx ? accent2 : 'rgba(148,163,184,0.4)'}
                    strokeWidth="1.8"
                    strokeDasharray="4 3"
                    className={s.wfArrowDash}
                  />
                  <path
                    d="M15 3L20.5 6L15 9"
                    fill="none"
                    stroke={i <= currentScene.stepIdx ? accent2 : 'rgba(148,163,184,0.5)'}
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </div>
          );
        })}
      </div>

      {/* Playback Controls */}
      <div className={`${s.ctrlBar} ${surface === 'dark' ? s.ctrlBarDark : s.ctrlBarLight}`}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause software demonstration' : 'Play software demonstration'}
            className={s.ctrlBtn}
            style={{ background: 'rgba(20,91,255,0.38)', borderColor: 'rgba(37,181,255,0.5)', color: '#fff' }}
          >
            {playing ? <Pause size={11} aria-hidden="true" /> : <Play size={11} aria-hidden="true" />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
          <button type="button" onClick={() => jumpToScene(sceneIdx - 1, true)} aria-label="Previous scene" className={s.ctrlBtn}>
            <ChevronLeft size={12} aria-hidden="true" />
            <span className="hidden sm:inline">Prev</span>
          </button>
          <button type="button" onClick={() => jumpToScene(sceneIdx + 1, true)} aria-label="Next scene" className={s.ctrlBtn}>
            <span className="hidden sm:inline">Next</span>
            <ChevronRight size={12} aria-hidden="true" />
          </button>
          <button type="button" onClick={handleReplay} aria-label="Replay demonstration" className={s.ctrlBtn}>
            <RotateCcw size={11} aria-hidden="true" />
            <span className="hidden sm:inline">Replay</span>
          </button>
        </div>

        <div
          className={s.ctrlTrack}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={overallProgress}
          aria-label="Walkthrough progress"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(0.99, (e.clientX - rect.left) / rect.width));
            jumpToScene(Math.floor(ratio * totalScenes), true);
          }}
        >
          <div className={s.ctrlFill} style={{ width: `${overallProgress}%`, background: `linear-gradient(90deg, ${accent}, ${accentGreen})` }} />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span className="hidden sm:inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9.5px] font-semibold text-slate-400">
            <VolumeX size={11} aria-hidden="true" />
            Muted
          </span>
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            aria-label={isModalView ? 'Close expanded view' : 'Expand software demonstration'}
            className={s.ctrlBtn}
          >
            {isModalView ? <Minimize2 size={11} aria-hidden="true" /> : <Maximize2 size={11} aria-hidden="true" />}
            <span className="hidden sm:inline">{isModalView ? 'Close' : 'Expand'}</span>
          </button>
        </div>
      </div>

      {/* Honest Availability & Sample Data Disclosure */}
      <p
        className={`mt-2 flex items-center justify-center gap-1.5 text-center text-[10.5px] font-semibold ${
          surface === 'dark' ? 'text-slate-400' : 'text-slate-600'
        }`}
      >
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full"
          style={{ background: config.availability === 'flagship' ? '#48B900' : '#25B5FF' }}
          aria-hidden="true"
        />
        <span>{noticeText}</span>
      </p>
    </div>
  );

  return (
    <>
      {renderStageBody(false)}
      {expanded && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Expanded ${config.windowTitle} demonstration`}
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#030A14]/85 p-4 backdrop-blur-sm sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) setExpanded(false);
          }}
        >
          <div className="relative w-full max-w-[1000px] rounded-2xl border border-white/15 bg-[#041027] p-4 shadow-2xl sm:p-6">
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-label="Close expanded demonstration"
              className="absolute right-3 top-3 z-50 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white hover:bg-white/20"
            >
              <X size={16} />
            </button>
            {renderStageBody(true)}
          </div>
        </div>
      )}
    </>
  );
}
