import {defineRouting} from 'next-intl/routing';
import {createNavigation} from 'next-intl/navigation';

export const routing = defineRouting({
  locales: ['en', 'es'],
  defaultLocale: 'en',
  // hreflang is declared in the page <head> (lib/site-url.ts). The automatic Link header
  // listed untranslated pages and a different x-default, contradicting it.
  alternateLinks: false
});

export const {Link, redirect, usePathname, useRouter, getPathname} =
  createNavigation(routing);
