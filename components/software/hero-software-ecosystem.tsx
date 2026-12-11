import Image from 'next/image';
import { SoftwareIcon } from './software-icon';
import type { SoftwareIconKey } from '@/lib/software/types';
import { cn } from '@/lib/utils';

interface EcosystemNode {
  label: string;
  icon: SoftwareIconKey;
  /** Position in % of the visual box. */
  x: number;
  y: number;
  accent: string;
  highlight?: boolean;
}

const NODES: EcosystemNode[] = [
  { label: 'Retail', icon: 'store', x: 15, y: 13, accent: '#25B5FF' },
  { label: 'Distribution', icon: 'truck', x: 50, y: 6, accent: '#2DBD8F' },
  { label: 'Manufacturing', icon: 'factory', x: 85, y: 13, accent: '#4E86FF' },
  { label: 'Healthcare PMS', icon: 'heart-pulse', x: 89, y: 50, accent: '#48B900', highlight: true },
  { label: 'Pharmacy', icon: 'pill', x: 85, y: 87, accent: '#25B5FF' },
  { label: 'AI & Automation', icon: 'bot', x: 50, y: 94, accent: '#9B8CFF' },
  { label: 'Business Analytics', icon: 'chart', x: 15, y: 87, accent: '#2DBD8F' },
  { label: 'Cloud Solutions', icon: 'cloud', x: 11, y: 50, accent: '#25B5FF' },
];

function curve(x: number, y: number): string {
  const cx = (50 + x) / 2 + (y - 50) * 0.18;
  const cy = (50 + y) / 2 - (x - 50) * 0.18;
  return `M50 50 Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x} ${y}`;
}

const CHART_POINTS = [62, 58, 64, 55, 49, 52, 44, 40, 43, 34, 30, 24];

/**
 * Homepage hero visual: the HyperCode platform dashboard connected to eight
 * software and technology modules. Pure SVG/CSS — no video, no canvas — and
 * every animation is disabled under prefers-reduced-motion (see globals.css).
 */
export function HeroSoftwareEcosystem({ className }: { className?: string }) {
  const chartPath = CHART_POINTS.map((v, i) => `${i === 0 ? 'M' : 'L'}${(i * 100) / (CHART_POINTS.length - 1)} ${v}`).join(' ');

  return (
    <div
      role="img"
      aria-label="Illustration: the HyperCode business platform connected to Retail, Distribution, Manufacturing, Healthcare PMS, Pharmacy, AI & Automation, Business Analytics and Cloud Solutions modules."
      className={cn('relative mx-auto aspect-[6/5] w-full max-w-[640px] select-none', className)}
    >
      <div aria-hidden="true" className="absolute inset-0">
        {/* Glow */}
        <div className="hc-glow absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(20,91,255,0.42)_0%,rgba(37,181,255,0.16)_42%,transparent_70%)] blur-2xl" />
        <div
          className="hc-glow absolute left-[62%] top-[58%] h-[44%] w-[44%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(72,185,0,0.28)_0%,transparent_70%)] blur-2xl"
          style={{ animationDelay: '2.4s' }}
        />

        {/* Orbit rings */}
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <ellipse cx="50" cy="50" rx="39" ry="44" fill="none" stroke="rgba(143,163,186,0.14)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <ellipse cx="50" cy="50" rx="27" ry="30" fill="none" stroke="rgba(143,163,186,0.08)" strokeWidth="1" vectorEffect="non-scaling-stroke" strokeDasharray="2 5" />
          <defs>
            <linearGradient id="hc-eco-line" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#25B5FF" />
              <stop offset="100%" stopColor="#48B900" />
            </linearGradient>
          </defs>
          {NODES.map((node) => (
            <g key={node.label}>
              <path d={curve(node.x, node.y)} fill="none" stroke="rgba(37,181,255,0.16)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <path
                d={curve(node.x, node.y)}
                fill="none"
                stroke={node.highlight ? '#48B900' : 'url(#hc-eco-line)'}
                strokeOpacity={node.highlight ? 0.95 : 0.7}
                strokeWidth={node.highlight ? 1.6 : 1.2}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                className="hc-dash"
              />
            </g>
          ))}
        </svg>

        {/* Central platform dashboard */}
        <div className="hc-enter absolute left-1/2 top-1/2 w-[52%] -translate-x-1/2 -translate-y-1/2" style={{ ['--hc-enter-delay' as string]: '0.2s' }}>
          <div className="hc-float" style={{ ['--hc-float-duration' as string]: '8s' }}>
            <div className="overflow-hidden rounded-xl border border-white/[0.12] bg-[linear-gradient(160deg,rgba(13,32,68,0.96)_0%,rgba(6,18,40,0.96)_100%)] shadow-[0_30px_80px_-24px_rgba(20,91,255,0.55),inset_0_1px_0_rgba(255,255,255,0.06)] sm:rounded-2xl">
              <div className="flex items-center gap-1.5 border-b border-white/[0.07] px-2 py-1.5 sm:gap-2 sm:px-3 sm:py-2">
                <span className="flex h-[18px] w-[20px] shrink-0 items-center justify-center rounded-[4px] bg-white p-[2px] sm:h-6 sm:w-7 sm:rounded-md">
                  <Image src="/hypercodeit.logo-nav.png" alt="" width={417} height={368} priority className="h-full w-full object-contain" />
                </span>
                <span className="min-w-0 truncate text-[0.5rem] font-semibold tracking-wide text-white/85 sm:text-[0.6875rem]">
                  HyperCode Business Platform
                </span>
                <span className="ml-auto hidden h-1.5 w-1.5 shrink-0 rounded-full bg-[#48B900] shadow-[0_0_8px_#48B900] sm:block" />
              </div>
              <div className="space-y-1.5 p-2 sm:space-y-2.5 sm:p-3">
                <div className="grid grid-cols-3 gap-1 sm:gap-1.5">
                  {[
                    ['Sales', '+12%'],
                    ['Orders', '1,284'],
                    ['Stock', '98%'],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-md border border-white/[0.06] bg-white/[0.04] px-1.5 py-1 sm:px-2 sm:py-1.5">
                      <p className="text-[0.4375rem] uppercase tracking-[0.08em] text-[#8FA3BA] sm:text-[0.5625rem]">{k}</p>
                      <p className="text-[0.625rem] font-bold text-white sm:text-[0.8125rem]">{v}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-md border border-white/[0.06] bg-white/[0.03] p-1.5 sm:p-2">
                  <svg viewBox="0 0 100 70" preserveAspectRatio="none" className="h-8 w-full sm:h-14">
                    <defs>
                      <linearGradient id="hc-eco-area" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#25B5FF" stopOpacity="0.35" />
                        <stop offset="100%" stopColor="#25B5FF" stopOpacity="0" />
                      </linearGradient>
                      <linearGradient id="hc-eco-stroke" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#25B5FF" />
                        <stop offset="100%" stopColor="#48B900" />
                      </linearGradient>
                    </defs>
                    <path d={`${chartPath} L100 70 L0 70 Z`} fill="url(#hc-eco-area)" />
                    <path d={chartPath} fill="none" stroke="url(#hc-eco-stroke)" strokeWidth="2" vectorEffect="non-scaling-stroke" className="hc-draw" />
                  </svg>
                </div>
                <div className="hidden grid-cols-4 gap-1 sm:grid">
                  {['ERP', 'POS', 'PMS', 'AI'].map((m, i) => (
                    <span
                      key={m}
                      className={cn(
                        'rounded-[5px] py-1 text-center text-[0.5625rem] font-semibold tracking-wide',
                        i === 2 ? 'bg-[#48B900]/20 text-[#9BE15D]' : 'bg-[#145BFF]/20 text-[#8CC8FF]',
                      )}
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modules */}
        {NODES.map((node, i) => (
          <div
            key={node.label}
            className="hc-enter absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${node.x}%`, top: `${node.y}%`, ['--hc-enter-delay' as string]: `${0.45 + i * 0.08}s` }}
          >
            <div
              className="hc-float flex flex-col items-center gap-1"
              style={{ ['--hc-float-duration' as string]: `${5.5 + (i % 3) * 0.9}s`, ['--hc-float-delay' as string]: `${-i * 0.7}s` }}
            >
              <span className="relative flex h-9 w-9 items-center justify-center sm:h-12 sm:w-12">
                {node.highlight && (
                  <span className="hc-ring absolute inset-0 rounded-xl border border-[#48B900]/70 sm:rounded-2xl" />
                )}
                <span
                  className={cn(
                    'relative flex h-full w-full items-center justify-center rounded-xl border backdrop-blur-md sm:rounded-2xl',
                    node.highlight
                      ? 'border-[#48B900]/60 bg-[linear-gradient(145deg,rgba(72,185,0,0.32),rgba(0,150,64,0.18))] shadow-[0_0_28px_-4px_rgba(72,185,0,0.65)]'
                      : 'border-white/[0.12] bg-[linear-gradient(145deg,rgba(20,91,255,0.22),rgba(8,22,45,0.65))] shadow-[0_10px_30px_-12px_rgba(37,181,255,0.6)]',
                  )}
                >
                  <SoftwareIcon name={node.icon} className="h-4 w-4 sm:h-[22px] sm:w-[22px]" style={{ color: node.highlight ? '#B7F400' : node.accent }} strokeWidth={1.8} />
                </span>
              </span>
              <span
                className={cn(
                  'max-w-[5.5rem] whitespace-nowrap rounded-full border px-1.5 py-0.5 text-center text-[0.5625rem] font-semibold leading-tight sm:max-w-none sm:px-2.5 sm:text-[0.6875rem]',
                  node.highlight ? 'border-[#48B900]/40 bg-[#0A2A12]/80 text-[#C9F27A]' : 'border-white/[0.08] bg-[#071A3A]/75 text-[#C5D3E3]',
                )}
              >
                {node.label}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
