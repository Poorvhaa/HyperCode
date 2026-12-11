'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import { Link } from '@/i18n/routing';
import type { SoftwareListItem } from '@/lib/software/links';
import type { SoftwareCategoryId } from '@/lib/software/types';
import { SoftwareProductCard } from './software-product-card';

interface Option {
  value: string;
  label: string;
}

const selectClass =
  'block w-full min-h-[46px] rounded-lg border border-slate-300 bg-white px-3 text-[0.9375rem] text-slate-800 focus:outline-none focus:ring-2 focus:ring-royal-blue/30 focus:border-royal-blue';

/** Searchable, filterable software directory (Section 7). */
export function SoftwareDirectory({
  items,
  categories,
  industries,
  businessTypes,
}: {
  items: SoftwareListItem[];
  categories: { id: SoftwareCategoryId; name: string }[];
  industries: string[];
  businessTypes: Option[];
}) {
  const uid = useId();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [industry, setIndustry] = useState('');
  const [businessType, setBusinessType] = useState('');

  // Allow deep links such as /software?category=retail or ?q=pharmacy
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    const cat = params.get('category');
    if (q) setQuery(q.slice(0, 80));
    if (cat && categories.some((c) => c.id === cat)) setCategory(cat);
  }, [categories]);

  const results = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter((item) => {
      if (category && item.category !== category) return false;
      if (industry && !item.industries.includes(industry)) return false;
      if (businessType && !item.businessTypes.includes(businessType)) return false;
      if (!terms.length) return true;
      const haystack = [item.name, item.summary, item.categoryName, ...item.keywords, ...item.capabilities, ...item.industries]
        .join(' ')
        .toLowerCase();
      return terms.every((t) => haystack.includes(t));
    });
  }, [items, query, category, industry, businessType]);

  const filtersActive = Boolean(query || category || industry || businessType);
  const reset = () => {
    setQuery('');
    setCategory('');
    setIndustry('');
    setBusinessType('');
  };

  return (
    <div>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <label htmlFor={`${uid}-q`} className="mb-1.5 block text-[0.8125rem] font-semibold text-slate-700">
              Search software
            </label>
            <div className="relative">
              <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                id={`${uid}-q`}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. pharmacy, POS, warehouse, clinic"
                className="block w-full min-h-[46px] rounded-lg border border-slate-300 bg-white pl-10 pr-3 text-[0.9375rem] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-blue/30 focus:border-royal-blue"
              />
            </div>
          </div>
          <div>
            <label htmlFor={`${uid}-cat`} className="mb-1.5 block text-[0.8125rem] font-semibold text-slate-700">
              Category
            </label>
            <select id={`${uid}-cat`} value={category} onChange={(e) => setCategory(e.target.value)} className={selectClass}>
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${uid}-ind`} className="mb-1.5 block text-[0.8125rem] font-semibold text-slate-700">
              Industry
            </label>
            <select id={`${uid}-ind`} value={industry} onChange={(e) => setIndustry(e.target.value)} className={selectClass}>
              <option value="">All industries</option>
              {industries.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${uid}-bt`} className="mb-1.5 block text-[0.8125rem] font-semibold text-slate-700">
              Business type
            </label>
            <select id={`${uid}-bt`} value={businessType} onChange={(e) => setBusinessType(e.target.value)} className={selectClass}>
              <option value="">All business types</option>
              {businessTypes.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-2 text-sm text-slate-600" aria-live="polite" role="status">
            <SlidersHorizontal size={15} aria-hidden="true" />
            Showing <strong className="text-slate-900">{results.length}</strong> of {items.length} solutions
          </p>
          {filtersActive && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 text-sm font-semibold text-royal-blue hover:bg-royal-blue/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-blue"
            >
              <X size={14} aria-hidden="true" />
              Clear filters
            </button>
          )}
        </div>
      </div>

      {results.length > 0 ? (
        <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((item) => (
            <li key={item.slug} className="min-w-0">
              <SoftwareProductCard item={item} as="h3" />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="text-lg font-semibold text-slate-900">No exact match — we can still help.</p>
          <p className="mx-auto mt-2 max-w-xl text-slate-600">
            HyperCode builds custom business software. Tell us what you need and we will recommend the right starting point.
          </p>
          <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/software/request-demo?software=Custom+ERP+%2F+Custom+Software" className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-royal-blue px-5 text-sm font-semibold text-white">
              Request a custom solution
            </Link>
            <button type="button" onClick={reset} className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 px-5 text-sm font-semibold text-slate-700">
              Clear filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
