import Image from 'next/image';
import type { DashboardMock as DashboardMockData, SoftwareCategoryId } from '@/lib/software/types';
import { CATEGORY_THEME } from './category-theme';
import { cn } from '@/lib/utils';

/** Deterministic pseudo-random series so each product's chart differs but never changes between renders. */
function seriesFor(seed: string, count: number): number[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    out.push(38 + (Math.abs(h) % 55));
  }
  return out;
}

interface DashboardMockProps {
  mock: DashboardMockData;
  category: SoftwareCategoryId;
  /** Compact variant hides the table and sidebar (for cards). */
  variant?: 'full' | 'compact';
  className?: string;
  /** Accessible description of the illustration. */
  label: string;
}

/**
 * Code-rendered product concept illustration.
 * Not a screenshot of shipping software — always shown with a "Product concept · sample data" label.
 */
export function DashboardMock({ mock, category, variant = 'full', className, label }: DashboardMockProps) {
  const theme = CATEGORY_THEME[category];
  const bars = seriesFor(mock.title, variant === 'compact' ? 10 : 14);
  const compact = variant === 'compact';

  return (
    <figure
      role="img"
      aria-label={`${label} (product concept illustration with sample data)`}
      className={cn(
        'relative w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-left shadow-[0_18px_50px_-20px_rgba(8,22,45,0.35)]',
        className,
      )}
    >
      {/* Window chrome */}
      <div className="flex items-center gap-2 border-b border-white/10 bg-[#071A3A] px-3 py-2">
        <span className="flex gap-1" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-white/25" />
          <span className="h-2 w-2 rounded-full bg-white/25" />
          <span className="h-2 w-2 rounded-full bg-white/25" />
        </span>
        <span className="ml-1 flex h-[22px] w-[25px] shrink-0 items-center justify-center rounded-[5px] bg-white p-[2px]">
          <Image src="/hypercodeit.logo-nav.png" alt="" width={417} height={368} className="h-full w-full object-contain" />
        </span>
        <span className="min-w-0 truncate text-[0.6875rem] font-semibold tracking-wide text-white/85">{mock.title}</span>
        <span
          className="ml-auto hidden shrink-0 rounded-full px-2 py-0.5 text-[0.5625rem] font-semibold uppercase tracking-[0.08em] text-white sm:inline"
          style={{ background: theme.gradient }}
        >
          Concept
        </span>
      </div>

      <div className="flex">
        {!compact && (
          <div className="hidden w-[7.5rem] shrink-0 flex-col gap-0.5 border-r border-slate-100 bg-slate-50/70 p-2 sm:flex" aria-hidden="true">
            {mock.modules.map((m, i) => (
              <span
                key={m}
                className={cn(
                  'truncate rounded-md px-2 py-1.5 text-[0.625rem] font-medium',
                  i === 0 ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500',
                )}
                style={i === 0 ? { boxShadow: `inset 2px 0 0 ${theme.accent}` } : undefined}
              >
                {m}
              </span>
            ))}
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-2.5 p-2.5 sm:p-3" aria-hidden="true">
          <div className="grid grid-cols-3 gap-2">
            {mock.kpis.map((kpi) => (
              <div key={kpi.label} className="min-w-0 rounded-lg border border-slate-100 bg-white p-2">
                <p className="truncate text-[0.5625rem] font-medium uppercase tracking-[0.06em] text-slate-400">{kpi.label}</p>
                <p className="mt-0.5 flex items-baseline gap-1 truncate text-[0.8125rem] font-bold text-slate-900 sm:text-sm">
                  {kpi.value}
                  {kpi.trend && <span className="text-[0.5625rem] font-semibold text-[#009640]">{kpi.trend}</span>}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-slate-100 bg-white p-2">
            <p className="mb-1.5 text-[0.5625rem] font-semibold uppercase tracking-[0.06em] text-slate-400">{mock.chartLabel}</p>
            <div className={cn('flex items-end gap-[3px]', compact ? 'h-12' : 'h-16')}>
              {bars.map((v, i) => (
                <span
                  key={i}
                  className="flex-1 rounded-t-[3px]"
                  style={{
                    height: `${v}%`,
                    background: i === bars.length - 3 ? theme.gradient : `${theme.accent}${i % 2 ? '33' : '22'}`,
                  }}
                />
              ))}
            </div>
          </div>

          {!compact && (
            <div className="overflow-hidden rounded-lg border border-slate-100">
              <table className="w-full table-fixed text-[0.625rem]">
                <thead className="bg-slate-50 text-slate-400">
                  <tr>
                    {mock.table.columns.map((col) => (
                      <th key={col} className="truncate px-2 py-1.5 text-left font-semibold uppercase tracking-[0.05em]">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {mock.table.rows.map((row, r) => (
                    <tr key={r} className="border-t border-slate-100 text-slate-600">
                      {row.map((cell, i) => (
                        <td key={i} className={cn('truncate px-2 py-1.5', i === 0 && 'font-semibold text-slate-800')}>
                          {i === row.length - 1 ? (
                            <span className="rounded px-1.5 py-0.5 font-semibold" style={{ background: theme.soft, color: theme.accent }}>
                              {cell}
                            </span>
                          ) : (
                            cell
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <figcaption className="flex items-center justify-end gap-1.5 border-t border-slate-100 bg-slate-50/80 px-3 py-1.5 text-[0.5625rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: theme.accent }} aria-hidden="true" />
        Product concept · sample data
      </figcaption>
    </figure>
  );
}
