'use client';

import { Link } from '@/i18n/routing';
import Image from 'next/image';
import { Mail, Phone, ArrowRight, ShieldCheck } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { useState, type FormEvent, type ReactNode } from 'react';
import { EMAIL_REGEX } from '@/lib/validation';
import { useFormValidation } from '@/hooks/use-form-validation';
import { footerServicesList, footerSoftwareCategoryIds, getFooterSoftwareHref } from '@/lib/navigation-links';
import { NewsletterMorphInput } from '@/components/ui/newsletter-morph-input';
import { FooterOfficeMap } from '@/components/footer-office-map';
import { useSoftwareNav } from '@/components/software/software-nav-context';

function FooterHeading({ children }: { children: ReactNode }) {
  return (
    <h4 className="mb-2.5 text-sm font-semibold text-white sm:mb-3">
      {children}
    </h4>
  );
}

const footerFocusClass =
  'rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B9AFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071A3A]';

const footerLinkTextClass =
  'bg-gradient-to-r from-[#25B5FF] to-[#2DBD3E] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-300 group-hover:bg-[length:100%_1px] motion-reduce:transition-none';

/** Desktop columns: the three link lists take their natural width; brand and newsletter share the rest. Spanish labels are longer, so its gaps are tighter. */
const footerColumns = {
  en: 'lg:grid-cols-[minmax(17.25rem,1.4fr)_auto_auto_auto_minmax(11rem,1fr)] xl:gap-x-10',
  es: 'lg:grid-cols-[minmax(19rem,1.4fr)_auto_auto_auto_minmax(11rem,1fr)] xl:grid-cols-[minmax(20.75rem,1.4fr)_fit-content(11rem)_auto_auto_minmax(11rem,1fr)] xl:gap-x-7 min-[90rem]:grid-cols-[minmax(20.75rem,1.4fr)_auto_auto_auto_minmax(11rem,1fr)]',
} as const;

function FooterNavLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <li className="flex sm:block">
      <Link
        href={href}
        className={`group inline-flex min-h-[40px] items-center sm:py-0.5 text-body-sm leading-[1.25] text-[#AFC0D7] transition-colors duration-200 hover:text-[#7FE3D4] sm:min-h-0 sm:leading-[1.55] ${footerFocusClass}`}
      >
        <span className={footerLinkTextClass}>{children}</span>
      </Link>
    </li>
  );
}

function FooterViewAllLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <li className="flex pt-1 sm:block">
      <Link
        href={href}
        className={`group inline-flex min-h-[40px] items-center gap-1.5 text-body-sm font-semibold text-[#5B9AFF] transition-colors duration-200 hover:text-[#7FE3D4] sm:min-h-0 ${footerFocusClass}`}
      >
        {children}
        <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
      </Link>
    </li>
  );
}

const socialLinkClass =
  'inline-flex h-12 w-12 shrink-0 rounded-[11px] shadow-[0_4px_10px_rgba(0,0,0,0.35)] transition duration-200 hover:-translate-y-0.5 hover:brightness-110 motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B9AFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071A3A]';

const socialLinks = [
  {
    href: 'https://www.linkedin.com/company/hypercode-llc/',
    label: 'Connect with HyperCode on LinkedIn',
    logo: '/images/social/linkedin.svg',
  },
  {
    href: 'https://www.instagram.com/hypercodeit?utm_source=qr',
    label: 'Follow HyperCode on Instagram',
    logo: '/images/social/instagram.svg',
  },
  {
    href: 'https://www.facebook.com/share/1HMv6H2YzC/?mibextid=wwXIfr',
    label: 'HyperCode on Facebook',
    logo: '/images/social/facebook.svg',
  },
] as const;

function SocialLinks() {
  return (
    <div className="flex items-center gap-4">
      {socialLinks.map((link) => (
        <a
          key={link.href}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={link.label}
          className={socialLinkClass}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={link.logo} alt="" width={48} height={48} className="h-12 w-12" />
        </a>
      ))}
    </div>
  );
}

export function Footer() {
  const tNav = useTranslations('Navigation');
  const tf = useTranslations('Footer');
  const tc = useTranslations('Common');
  const locale = useLocale();
  const softwareNav = useSoftwareNav();

  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState('');

  const { formRef, focusAndScrollToError } = useFormValidation();

  const isValidEmail = EMAIL_REGEX.test(email.trim());
  const hasEmailError = (touched && !isValidEmail) || Boolean(error);

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setError('');

    if (!email.trim() || !isValidEmail) {
      setError(locale === 'es' ? 'Por favor introduzca un correo válido.' : 'Please enter a valid email address.');
      setTimeout(() => {
        focusAndScrollToError({ email: true });
      }, 0);
      return;
    }

    setSubmitting(true);
    const cleanEmail = email.trim().replace(/<[^>]*>/g, '');

    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, language: locale === 'es' ? 'es' : 'en', sourcePage: 'footer' })
      });
      const result = await res.json().catch(() => null);
      if (res.ok && result?.success) {
        setSubscribed(true);
        setEmail('');
        setTouched(false);
      } else {
        const isDuplicate = result?.code === 'DUPLICATE_SUBSCRIBER';
        setError(
          isDuplicate
            ? (locale === 'es' ? 'Ya se encuentra suscrito.' : 'You are already subscribed.')
            : (result?.error || (locale === 'es' ? 'No es posible suscribirse en este momento. Por favor, inténtelo de nuevo más tarde.' : 'Unable to subscribe right now. Please try again later.'))
        );
        setTimeout(() => {
          focusAndScrollToError({ email: true });
        }, 0);
      }
    } catch (err) {
      console.error(err);
      setError(locale === 'es' ? 'No es posible suscribirse en este momento. Por favor, inténtelo de nuevo más tarde.' : 'Unable to subscribe right now. Please try again later.');
      setTimeout(() => {
        focusAndScrollToError({ email: true });
      }, 0);
    } finally {
      setSubmitting(false);
    }
  };

  const servicesList = footerServicesList.map((s) => ({
    name: tNav(s.labelKey),
    href: s.href,
  }));

  const softwareLinks = footerSoftwareCategoryIds.flatMap((id) => {
    const category = softwareNav.categories.find((c) => c.id === id);
    const href = category && getFooterSoftwareHref(category);
    return href ? [{ id, href, label: tNav(`portfolio.categories.${id}`) }] : [];
  });

  const companyLinks = [
    { href: '/about', label: tNav('about') },
    { href: '/insights', label: tNav('insights') },
    { href: '/careers', label: tNav('careers') },
    { href: '/contact', label: tNav('contact') },
  ] as const;

  const legalLinks = [
    { href: '/PP', label: tf('privacy') },
    { href: '/TnC', label: tf('terms') },
  ] as const;

  const currentYear = new Date().getFullYear();
  const copyrightText = tf('copyright').replace('2026', currentYear.toString());

  const newsletterBlock = (
    <div className="min-w-0">
      <FooterHeading>{tf('newsletterTitle')}</FooterHeading>
      <p className="mb-2.5 text-body-sm leading-snug text-[#AFC0D7]">{tf('newsletterDesc')}</p>
      {subscribed ? (
        <div
          className="flex items-center gap-2 rounded-md border border-[#2DBD3E]/25 bg-[#2DBD3E]/10 px-3 py-2 text-body-sm font-medium text-[#7DE892]"
          role="status"
          aria-live="polite"
        >
          <ShieldCheck size={15} className="shrink-0" aria-hidden="true" />
          <span>{tf('newsletterSuccess')}</span>
        </div>
      ) : (
        // The open email field stops short of the floating WhatsApp button.
        <div className="max-sm:has-[input]:pr-16 xl:has-[input]:pr-10">
          <NewsletterMorphInput
            formRef={formRef}
            email={email}
            onEmailChange={(value) => {
              setEmail(value);
              if (error) setError('');
              if (value.length > 5) setTouched(true);
            }}
            onSubmit={handleSubscribe}
            onBlur={() => setTouched(true)}
            placeholder={tf('newsletterPlaceholder')}
            subscribeLabel={locale === 'es' ? 'Suscribirse' : 'Subscribe'}
            submitting={submitting}
            hasEmailError={hasEmailError}
            touched={touched}
            isValidEmail={isValidEmail}
            error={error}
            errorId="footer-email-error"
          />
        </div>
      )}
    </div>
  );

  return (
    <footer className="relative overflow-x-hidden bg-[#071A3A] text-left text-white">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#145BFF]/35 to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full min-w-0 max-w-[90rem] px-5 py-8 sm:px-8 sm:py-9 lg:px-12 lg:py-10 xl:px-16">
        <div className={`grid grid-cols-2 items-start gap-x-5 gap-y-7 md:grid-cols-6 md:gap-x-10 md:gap-y-8 lg:gap-x-4 lg:gap-y-0 ${footerColumns[locale === 'es' ? 'es' : 'en']}`}>
          {/* Column 1 — Brand + Contact */}
          <div className="col-span-2 flex min-w-0 flex-col gap-2.5 md:order-1 md:col-span-3 lg:order-none lg:col-span-1 lg:gap-3">
            <Link href="/" className="inline-flex w-fit rounded-md bg-white/[0.97] px-2.5 py-1.5" aria-label="HyperCode Home">
              <Image
                src="/images/hypercode-logo-horizontal.png"
                alt="HyperCode Logo"
                width={766}
                height={160}
                quality={100}
                sizes="172px"
                className="h-9 w-auto"
              />
            </Link>

            <FooterOfficeMap locale={locale === 'es' ? 'es' : 'en'} />

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-body-sm text-[#AFC0D7]">
              <a
                href="tel:+12243519727"
                className="inline-flex min-h-[40px] items-center gap-2 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B9AFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071A3A] sm:min-h-0"
              >
                <Phone className="h-4 w-4 shrink-0 text-[#2DBD3E]" aria-hidden="true" />
                <span>+1 (224) 351-9727</span>
              </a>
              <a
                href="mailto:hello@hypercodeit.com"
                className="inline-flex min-h-[40px] items-center gap-2 break-all transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B9AFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071A3A] sm:min-h-0"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#5B9AFF]" aria-hidden="true" />
                <span>hello@hypercodeit.com</span>
              </a>
            </div>
          </div>

          {/* Column 2 — What We Do */}
          <nav className="min-w-0 md:order-3 md:col-span-2 lg:order-none lg:col-span-1" aria-label={tNav('solutions')}>
            <FooterHeading>{tNav('solutions')}</FooterHeading>
            <ul className="flex flex-col">
              {servicesList.map((s) => (
                <FooterNavLink key={s.href} href={s.href}>
                  {s.name}
                </FooterNavLink>
              ))}
              <FooterViewAllLink href="/solutions">{tNav('viewAllSolutions')}</FooterViewAllLink>
            </ul>
          </nav>

          {/* Column 3 — Software */}
          <nav className="min-w-0 md:order-4 md:col-span-2 lg:order-none lg:col-span-1" aria-label={tNav('softwareMenu')}>
            <FooterHeading>{tNav('software')}</FooterHeading>
            <ul className="flex flex-col">
              {softwareLinks.map((link) => (
                <FooterNavLink key={link.id} href={link.href}>
                  {link.label}
                </FooterNavLink>
              ))}
              <FooterViewAllLink href={softwareNav.hubHref}>{tf('viewAllSoftware')}</FooterViewAllLink>
            </ul>
          </nav>

          {/* Column 4 — Company */}
          <nav className="col-span-2 min-w-0 md:order-5 lg:order-none lg:col-span-1" aria-label={tc('company')}>
            <FooterHeading>{tc('company')}</FooterHeading>
            <ul className="grid grid-cols-2 gap-x-5 md:flex md:flex-col">
              {companyLinks.map((link) => (
                <FooterNavLink key={link.href} href={link.href}>
                  {link.label}
                </FooterNavLink>
              ))}
            </ul>
          </nav>

          {/* Column 5 — Social + Newsletter */}
          <div className="col-span-2 flex min-w-0 flex-col gap-5 md:order-2 md:col-span-3 lg:order-none lg:col-span-1 lg:gap-6">
            <div>
              <FooterHeading>{tf('connect')}</FooterHeading>
              <SocialLinks />
            </div>
            {newsletterBlock}
          </div>
        </div>

        {/* Bottom bar: links sit beside the copyright, clear of the floating chat launcher. On phones the top margin leaves room for it. */}
        <div className="-mb-3 mt-[5.75rem] flex w-full flex-col items-start gap-x-8 gap-y-0.5 border-t border-white/10 pt-2.5 text-caption text-white/45 sm:mb-0 sm:mt-7 sm:pt-5 lg:flex-row lg:items-center">
          <p>{copyrightText}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {legalLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex min-h-[40px] items-center transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B9AFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071A3A] sm:min-h-0"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
