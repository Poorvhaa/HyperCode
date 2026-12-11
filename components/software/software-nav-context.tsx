'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { SoftwareNavCategory } from '@/lib/software/links';

const SoftwareNavContext = createContext<SoftwareNavCategory[]>([]);

/** Supplies the light Software menu model (built on the server) to the header. */
export function SoftwareNavProvider({ value, children }: { value: SoftwareNavCategory[]; children: ReactNode }) {
  return <SoftwareNavContext.Provider value={value}>{children}</SoftwareNavContext.Provider>;
}

export function useSoftwareNav(): SoftwareNavCategory[] {
  return useContext(SoftwareNavContext);
}
