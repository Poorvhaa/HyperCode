'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, CheckCircle2, Copy, Grid2x2, Info, Mail, MessageCircle, MessageSquare, Pencil, Phone, RotateCcw, ShieldCheck, TriangleAlert, LoaderCircle } from 'lucide-react';
import { GENERAL_CONTACT, OFFICIAL_OFFICES } from '@/lib/offices';
import type { ChatRequestResult } from '@/lib/chat/shared';
import type { ConsultantCopy } from './copy';
import { Note, btn, btnPrimary, cx } from './ui';

const WHATSAPP_HREF = 'https://wa.me/919023124162';
const WHATSAPP_DISPLAY = '+91 90231 24162';

/** Shown only after the server confirmed the save and issued a reference. */
export function SuccessCard({
  copy, title, meta, message, reference, duplicate, redacted, emailSent, next, onHome, onAsk,
}: {
  copy: ConsultantCopy;
  title: string;
  meta: string;
  message: string;
  reference: string;
  duplicate?: boolean;
  redacted?: boolean;
  /** True only when the email provider accepted the visitor's confirmation email. */
  emailSent?: boolean;
  next: string[];
  onHome: () => void;
  onAsk: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  const copyRef = async () => {
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable: the reference stays selectable */
    }
  };

  return (
    <div role="status" className="rounded-[18px] border border-[#CFEDBD] bg-[linear-gradient(180deg,#F3FBEE_0%,#FFFFFF_60%)] p-3.5">
      <div className="mb-2 flex items-center gap-2.5">
        <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#48B900,#2F9A00)] text-white shadow-[0_8px_18px_-8px_rgba(72,185,0,.7)]">
          <Check size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h4 ref={headingRef} tabIndex={-1} className="text-[14.5px] font-extrabold tracking-[-0.01em] text-[#08162D] outline-none">{title}</h4>
          <div className="text-[11px] font-bold text-[#2F7A0A]">{copy.outcome.saved} · {meta}</div>
        </div>
      </div>
      <p className="mb-2.5 text-[12.5px] leading-[1.55] text-[#334155]">{message}</p>
      <div className="mb-2.5 flex items-center gap-2 rounded-xl border border-dashed border-[#9DBBFF] bg-[#F5F8FF] px-2.5 py-2">
        <div className="min-w-0">
          <div className="text-[9.5px] font-extrabold uppercase tracking-[0.08em] text-[#64748B]">{copy.outcome.reference}</div>
          <div className="select-all font-mono text-[13px] font-extrabold tracking-[0.02em] text-[#0A1F6B]">{reference}</div>
        </div>
        <button type="button" onClick={copyRef} className={cx(btn, 'ml-auto h-[30px] px-2.5 text-[11.5px]')}>
          {copied ? <CheckCircle2 size={13} className="text-[#2F7A0A]" aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
          <span aria-live="polite">{copied ? copy.outcome.copied : copy.outcome.copy}</span>
        </button>
      </div>
      {duplicate && <div className="mb-2.5"><Note>{copy.outcome.duplicate}</Note></div>}
      {emailSent && !duplicate && <div className="mb-2.5"><Note>{copy.outcome.emailSent}</Note></div>}
      {next.length > 0 && (
        <ol className="mb-2.5 flex flex-col gap-1.5">
          {next.map((t, i) => (
            <li key={t} className="flex gap-2 text-[11.8px] leading-[1.45] text-[#334155]">
              <b className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md bg-[#EEF4FF] text-[10.5px] text-[#145BFF]">{i + 1}</b>
              <span dir="auto">{t}</span>
            </li>
          ))}
        </ol>
      )}
      {redacted && <div className="mb-2.5"><Note tone="warn">{copy.result.redacted}</Note></div>}
      <div className="flex gap-2">
        <button type="button" onClick={onHome} className={cx(btn, 'flex-1')}><Grid2x2 size={14} aria-hidden="true" />{copy.outcome.home}</button>
        <button type="button" onClick={onAsk} className={cx(btn, 'flex-1')}><MessageSquare size={14} aria-hidden="true" />{copy.outcome.ask}</button>
      </div>
    </div>
  );
}

/** Dry-run (local / preview): validated, not saved, no reference. */
export function PreviewNote({ copy }: { copy: ConsultantCopy }) {
  return (
    <Note tone="warn">
      <b>{copy.result.testTitle}.</b> {copy.result.testBody}
    </Note>
  );
}

/** Shown when the request could not be saved. Every value the visitor entered is kept. */
export function FailureCard({
  copy, result, kept, onRetry, onEdit, retrying,
}: {
  copy: ConsultantCopy;
  result: ChatRequestResult;
  kept: string[];
  onRetry: () => void;
  onEdit: () => void;
  retrying: boolean;
}) {
  const body = result.errorKind === 'validation' ? copy.outcome.validationBody : result.errorKind === 'busy' ? copy.outcome.busyBody : copy.outcome.failBody;
  const contact = 'flex min-w-0 items-center gap-2 rounded-xl border border-[#DCE7F5] bg-white px-2 py-1.5 hover:border-[#9DBBFF]';
  const icon = 'flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px]';
  const k = 'text-[9.5px] font-extrabold uppercase tracking-[0.06em] text-[#64748B]';
  const v = 'whitespace-nowrap text-[11px] font-extrabold text-[#08162D]';
  return (
    <div role="alert" className="rounded-[18px] border border-rose-200 bg-[linear-gradient(180deg,#FFF1F2_0%,#FFFFFF_55%)] p-3.5">
      <div className="mb-2 flex items-center gap-2.5">
        <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#F43F5E,#E11D48)] text-white shadow-[0_8px_18px_-8px_rgba(225,29,72,.6)]">
          <TriangleAlert size={19} aria-hidden="true" />
        </span>
        <h4 className="text-[14.5px] font-extrabold tracking-[-0.01em] text-[#08162D]">{copy.outcome.failTitle}</h4>
      </div>
      <p className="mb-2.5 text-[12.5px] leading-[1.55] text-[#334155]">{body}</p>
      {kept.length > 0 && (
        <div className="mb-2.5 flex flex-wrap gap-1">
          {kept.map((t) => (
            <span key={t} dir="auto" className="inline-flex items-center gap-1 rounded-[7px] bg-[#F1F5F9] px-1.5 py-0.5 text-[10.8px] font-bold text-[#334155]">
              <Check size={11} className="text-[#3FA30A]" aria-hidden="true" />{t}
            </span>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <button type="button" onClick={onRetry} disabled={retrying} className={cx(btnPrimary, 'flex-1')}>
          {retrying ? <LoaderCircle size={14} className="animate-spin" aria-hidden="true" /> : <RotateCcw size={14} aria-hidden="true" />}
          {retrying ? copy.steps.submitting : copy.outcome.retry}
        </button>
        <button type="button" onClick={onEdit} disabled={retrying} className={btn}><Pencil size={13} aria-hidden="true" />{copy.outcome.edit}</button>
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-[10.5px] text-[#64748B]"><ShieldCheck size={12} aria-hidden="true" />{copy.outcome.retrySafe}</p>
      <div className="my-2.5 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#94A3B8] before:h-px before:flex-1 before:bg-[#E2E8F0] after:h-px after:flex-1 after:bg-[#E2E8F0]">
        {copy.outcome.or}
      </div>
      <div className="grid grid-cols-1 gap-1.5 min-[360px]:grid-cols-2">
        <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" className={contact}>
          <span className={cx(icon, 'bg-[#E9F9EF] text-[#128C4A]')}><MessageCircle size={14} aria-hidden="true" /></span>
          <span className="min-w-0"><span className={cx(k, 'block')}>WhatsApp</span><span className={cx(v, 'block')}>{WHATSAPP_DISPLAY}</span></span>
          <span className="sr-only"> {copy.handoff.newTab}</span>
        </a>
        <a href={`${GENERAL_CONTACT.emailHref}?subject=${encodeURIComponent('HyperCode IT — Business Inquiry')}`} className={contact}>
          <span className={cx(icon, 'bg-[#EEF4FF] text-[#145BFF]')}><Mail size={14} aria-hidden="true" /></span>
          <span className="min-w-0"><span className={cx(k, 'block')}>{copy.handoff.email}</span><span className="block truncate text-[11px] font-extrabold text-[#08162D]">{GENERAL_CONTACT.email}</span></span>
        </a>
        {OFFICIAL_OFFICES.map((o) => (
          <a key={o.id} href={o.phoneHref} className={contact}>
            <span className={cx(icon, 'bg-[#EEF4FF] text-[#145BFF]')}><Phone size={14} aria-hidden="true" /></span>
            <span className="min-w-0">
              <span className={cx(k, 'block')}>{o.id === 'usa' ? copy.outcome.usa : copy.outcome.india}</span>
              <span className={cx(v, 'block')}>{o.phoneDisplay}</span>
            </span>
          </a>
        ))}
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-[10.5px] text-[#64748B]"><Info size={12} aria-hidden="true" />{copy.outcome.hours}</p>
    </div>
  );
}
