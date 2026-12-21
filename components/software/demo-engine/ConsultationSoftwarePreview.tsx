'use client';

import { useEffect, useState } from 'react';
import { hasSoftwareDemo } from '@/lib/software/demos/registry';
import { SoftwareDemoStage } from './SoftwareDemoStage';

/**
 * Option B (Full 140-Entry Coverage): Renders the matching live software
 * demonstration ONLY when a visitor arrives on /consultation?solution=<id>
 * from one of the Software Mega Menu items. Renders null when /consultation
 * is visited normally, keeping the standard consultation page 100% unchanged.
 */
export function ConsultationSoftwarePreview() {
  const [solutionId, setSolutionId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sol = params.get('solution')?.trim().toLowerCase() ?? '';
    if (sol && sol !== 'custom' && hasSoftwareDemo(sol)) {
      setSolutionId(sol);
    }
  }, []);

  if (!solutionId) return null;

  return (
    <section
      aria-label="Interactive Software Concept Preview"
      className="border-b border-slate-800/80 bg-[#030A14] py-10 text-white sm:py-12"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-[0.82fr_1.18fr] lg:px-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#25B5FF]">
            Interactive Software Concept Preview
          </p>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Explore How Your Solution Works Before We Meet
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Preview the animated workflow, interactive screens, and business modules tailored to this industry. Pause at any step to explore manually, then complete the consultation form below to customize it for your business.
          </p>
        </div>
        <SoftwareDemoStage demoId={solutionId} surface="dark" variant="consultation" />
      </div>
    </section>
  );
}
