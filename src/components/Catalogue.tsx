'use client';

import { useMemo, useState } from 'react';
import type { Bouquet, Category } from '@/lib/types';
import ProductGrid from './ProductGrid';

type Sort = 'newest' | 'price-asc' | 'price-desc';

export default function Catalogue({ bouquets, categories, initialCategory }: { bouquets: Bouquet[]; categories: Category[]; initialCategory?: string }) {
  const [category, setCategory] = useState(
    initialCategory && categories.some((c) => c.name === initialCategory) ? initialCategory : 'All Bouquets'
  );
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>('newest');
  const [showSoldOut, setShowSoldOut] = useState(false);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out = bouquets.filter((b) =>
      (showSoldOut || b.availability === 'available') &&
      (category === 'All Bouquets' || b.categories.includes(category)) &&
      (!q || b.name.toLowerCase().includes(q))
    );
    if (sort === 'price-asc') out.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') out.sort((a, b) => b.price - a.price);
    return out;
  }, [bouquets, category, query, sort, showSoldOut]);

  const tabs = ['All Bouquets', ...categories.map((c) => c.name)];

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input type="search" className="input sm:flex-1" placeholder="Search bouquet name" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search bouquets by name" />
        <select className="input sm:w-56" value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort bouquets">
          <option value="newest">Newest first</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
      </div>

      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Categories">
        {tabs.map((t) => (
          <button key={t} role="tab" aria-selected={category === t} className={`chip ${category === t ? 'chip-active' : ''}`} onClick={() => setCategory(t)}>{t}</button>
        ))}
      </div>

      <label className="mt-3 flex items-center gap-2 text-sm text-muted">
        <input type="checkbox" checked={showSoldOut} onChange={(e) => setShowSoldOut(e.target.checked)} className="h-4 w-4 accent-[#55694a]" />
        Also show sold-out bouquets
      </label>

      <div className="mt-8">
        {list.length ? (
          <ProductGrid bouquets={list} />
        ) : (
          <div className="rounded-2xl bg-paper p-10 text-center">
            <p className="text-muted">
              {bouquets.length === 0 ? 'No bouquets have been added yet. Please check back soon.' : 'No bouquets match your search or filters.'}
            </p>
            {bouquets.length > 0 && (
              <button className="btn btn-ghost btn-sm mt-4" onClick={() => { setQuery(''); setCategory('All Bouquets'); setShowSoldOut(true); }}>Clear filters</button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
