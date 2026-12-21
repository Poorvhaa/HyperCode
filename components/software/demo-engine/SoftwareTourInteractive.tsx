'use client';

import { useEffect, useState } from 'react';
import { SoftwareDemoStage } from './SoftwareDemoStage';

interface SoftwareTourInteractiveProps {
  demoId: string;
  modules: string[];
  accent: string;
  label: string;
}

/**
 * Product Tour (Section 7) interactive wrapper: clicking any screen in
 * "Screens in this concept" switches the animated laptop live AND listens to
 * workflow card clicks from Section 6 (#workflow).
 */
export function SoftwareTourInteractive({
  demoId,
  modules,
  accent,
  label,
}: SoftwareTourInteractiveProps) {
  const [selectedStep, setSelectedStep] = useState<number | null>(null);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ demoId?: string; stepIdx?: number }>).detail;
      if (detail?.demoId === demoId && typeof detail.stepIdx === 'number') {
        setSelectedStep(detail.stepIdx);
      }
    };
    window.addEventListener('hc-demo-step', handler);
    return () => window.removeEventListener('hc-demo-step', handler);
  }, [demoId]);

  return (
    <div className="mt-10 grid items-center gap-8 lg:grid-cols-[1.35fr_0.65fr]">
      <SoftwareDemoStage
        demoId={demoId}
        surface="light"
        variant="tour"
        label={label}
        externalStep={selectedStep}
        onStepChange={setActiveStep}
      />
      <div>
        <h3 className="text-lg font-bold text-slate-900">Screens in this concept</h3>
        <ul className="mt-4 space-y-2">
          {modules.map((m, idx) => {
            const isActive = idx === activeStep % modules.length;
            return (
              <li key={m}>
                <button
                  type="button"
                  onClick={() => setSelectedStep(idx)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[0.9375rem] font-medium transition-colors ${
                    isActive ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200' : 'text-slate-700 hover:bg-white/70'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full transition-transform"
                    style={{ background: accent, transform: isActive ? 'scale(1.25)' : 'scale(1)' }}
                    aria-hidden="true"
                  />
                  <span>{m}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-5 text-[0.8125rem] leading-relaxed text-slate-500">
          Click any screen above or use the playback bar to pause and explore. Figures and names are fictional sample data.
        </p>
      </div>
    </div>
  );
}
