'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { PortfolioNav } from '@/lib/software/portfolio/types';

const EMPTY: PortfolioNav = { categories: [], demoHref: '/software/request-demo', consultHref: '/consultation', hubHref: '/software' };
const SoftwareNavContext = createContext<PortfolioNav>(EMPTY);

/** Supplies the light Software menu model (built on the server) to the header. */
export function SoftwareNavProvider({ value, children }: { value: PortfolioNav; children: ReactNode }) {
  return <SoftwareNavContext.Provider value={value}>{children}</SoftwareNavContext.Provider>;
}

export function useSoftwareNav(): PortfolioNav {
  return useContext(SoftwareNavContext);
}
