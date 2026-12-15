import { Link } from '@/i18n/routing';
import { ArrowRight, Check, Rocket, ShieldCheck, Headset, Compass } from 'lucide-react';
import s from './home-v2.module.css';
import type { HomeContent } from './content';
import { LaptopDashboard, PhoneApp } from './screens';
import { DeviceStage } from './motion';

const VALUE_ICONS = [Rocket, ShieldCheck, Headset];
const PARTICLES = [
  [62, 18, 0], [71, 64, 1.5], [83, 30, 3], [90, 72, 4.2], [57, 80, 2.2], [96, 12, 5.4], [76, 46, 6.3],
] as const;

export function HeroV2({ c }: { c: HomeContent }) {
  const h = c.hero;
  return (
    <section data-section-theme="hero" aria-labelledby="home-title" className={`${s.hero} pt-[112px] pb-[150px] sm:pt-[124px] lg:pb-[170px]`}>
      <div className={s.heroBg} />
      <div className={s.grid} />
      <svg className={s.waves} viewBox="0 0 1440 520" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="hv2-wave" x1="0" x2="1">
            <stop offset="0" stopColor="#25b5ff" stopOpacity="0" />
            <stop offset=".45" stopColor="#25b5ff" stopOpacity=".55" />
            <stop offset="1" stopColor="#2dbd3e" stopOpacity=".5" />
          </linearGradient>
          <linearGradient id="hv2-trail" x1="0" x2="1">
            <stop offset="0" stopColor="#7fe7ff" />
            <stop offset="1" stopColor="#5fe06f" />
          </linearGradient>
        </defs>
        <path className={s.wave} stroke="url(#hv2-wave)" d="M0 380 C 240 300, 420 460, 720 360 S 1180 250, 1440 330" />
        <path className={s.wave} stroke="url(#hv2-wave)" strokeOpacity=".6" d="M0 420 C 260 350, 470 500, 760 400 S 1200 300, 1440 380" />
        <path className={s.wave} stroke="url(#hv2-wave)" strokeOpacity=".35" d="M0 460 C 300 400, 520 520, 800 440 S 1220 350, 1440 430" />
        <path className={s.trail} stroke="url(#hv2-trail)" d="M0 380 C 240 300, 420 460, 720 360 S 1180 250, 1440 330" />
        <path className={`${s.trail} ${s.trailB}`} stroke="url(#hv2-trail)" d="M0 460 C 300 400, 520 520, 800 440 S 1220 350, 1440 430" />
      </svg>
      {PARTICLES.map(([x, y, d], i) => (
        <span key={i} className={s.particle} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }} aria-hidden="true" />
      ))}

      <div className="relative mx-auto grid w-full max-w-[1320px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.22fr)] lg:gap-8 xl:gap-10">
        <div className="min-w-0">
          <p className={`${s.rise} inline-flex items-center gap-2 rounded-full border border-[#25b5ff]/30 bg-[#25b5ff]/[0.08] px-3.5 py-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[#8fdcff]`}>
            <span className={s.pulseDot} aria-hidden="true" />
            {h.eyebrow}
          </p>
          <h1 id="home-title" className={`${s.riseSolid} mt-6 text-[2.35rem] font-bold leading-[1.05] tracking-[-0.035em] sm:text-[3rem] lg:text-[3.15rem] xl:text-[3.7rem]`}>
            {h.h1.map((line, i) => (
              <span key={i} className="block">
                {line.map((seg, j) => (seg.hl ? <span key={j} className={s.gradText}>{seg.t}</span> : <span key={j}>{seg.t}</span>))}
                {/* Keeps a word space between lines in the page text (search engines, screen readers). */}
                {i < h.h1.length - 1 ? ' ' : null}
              </span>
            ))}
          </h1>
          <p className={`${s.rise} mt-5 text-[0.95rem] font-medium leading-relaxed text-[#9cc7ff]`} style={{ animationDelay: '0.16s' }}>
            {h.services.join(' • ')}
          </p>
          <p className={`${s.rise} mt-4 max-w-[34rem] text-[1.02rem] leading-relaxed text-slate-300`} style={{ animationDelay: '0.22s' }}>
            {h.description}
          </p>
          <div className={`${s.rise} mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap`} style={{ animationDelay: '0.3s' }}>
            <Link href={h.primary.href} className={`${s.ctaPrimary} inline-flex min-h-[50px] items-center justify-center gap-2 whitespace-nowrap rounded-xl px-6 text-[0.95rem] font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25b5ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#030a14]`}>
              {h.primary.label}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link href={h.secondary.href} className="inline-flex min-h-[50px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/20 bg-white/[0.04] px-6 text-[0.95rem] font-semibold text-white transition hover:border-white/40 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25b5ff]">
              <Compass className="size-4 text-[#5fe06f]" aria-hidden="true" />
              {h.secondary.label}
            </Link>
          </div>
          <ul className={`${s.rise} mt-9 grid gap-3 sm:grid-cols-3`} style={{ animationDelay: '0.38s' }}>
            {h.values.map((v, i) => {
              const Icon = VALUE_ICONS[i];
              return (
                <li key={v} className="flex items-center gap-2.5 text-[0.84rem] font-medium leading-snug text-slate-200">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.05] text-[#5fe06f]">
                    <Icon className="size-[18px]" aria-hidden="true" />
                  </span>
                  {v}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="relative min-w-0">
          <DeviceStage label={h.devicesLabel}>
            <div className={s.rig}>
              <div className={`${s.floatSlow} ${s.laptopPos}`}>
                <div className={s.laptop}>
                  <div className={s.lid}>
                    <span className={s.cam} />
                    <div className={s.screen}>
                      <LaptopDashboard d={c.dashboard} />
                      <span className={s.sheen} />
                    </div>
                  </div>
                  <div className={s.base} />
                  <div className={s.groundShadow} />
                </div>
              </div>
              <div className={`${s.floatFast} ${s.phonePos}`}>
                <div className={s.phoneIn}>
                  <div className={s.phone}>
                    <div className={s.phoneScreen}>
                      <span className={s.notch} />
                      <PhoneApp p={c.dashboard.phone} />
                    </div>
                  </div>
                </div>
              </div>
              <div className={`${s.floatSlow} ${s.aiPos} hidden md:block`} style={{ animationDelay: '0.6s' }}>
                <div className={s.aiIn} data-hv2="ai-panel">
                  <AiPanel c={c} />
                </div>
              </div>
            </div>
          </DeviceStage>
          <p className="mt-10 text-center text-[0.7rem] font-medium tracking-wide text-slate-400 md:mt-8">{h.illustrative}</p>
          {/* Small screens: the AI panel sits below the devices, flat. */}
          <div className="mt-6 md:hidden">
            <AiPanel c={c} />
          </div>
        </div>
      </div>
    </section>
  );
}

function AiPanel({ c }: { c: HomeContent }) {
  const a = c.ai;
  return (
    <div className={s.aiPanel}>
      <div className="flex items-center gap-2">
        <span className={s.pulseDot} aria-hidden="true" />
        <p className="text-[0.82rem] font-semibold text-white">{a.title}</p>
      </div>
      <p className="mt-0.5 text-[0.68rem] text-slate-400">{a.subtitle}</p>
      <ul className="mt-2.5 space-y-0.5">
        {a.items.map((it, i) => (
          <li key={it.label}>
            <Link href={it.href} className={`${s.aiItem} flex items-center gap-2 px-1.5 py-[5px] text-[0.74rem] text-slate-200 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#25b5ff]`} style={{ animationDelay: `${2.2 + i * 1.5}s` }}>
              <span className="grid size-[18px] shrink-0 place-items-center rounded-full bg-[#2dbd3e]/20 text-[#5fe06f]">
                <Check className="size-3" strokeWidth={3} aria-hidden="true" />
              </span>
              {it.label}
            </Link>
          </li>
        ))}
      </ul>
      <Link href={a.more.href} className="mt-2 inline-flex items-center gap-1 px-1.5 text-[0.7rem] font-semibold text-[#8fdcff] hover:text-white">
        {a.more.label}
        <ArrowRight className="size-3" aria-hidden="true" />
      </Link>
    </div>
  );
}
