'use client';

import type { Bouquet } from '@/lib/types';
import ProductCard from './ProductCard';

export default function ProductGrid({ bouquets }: { bouquets: Bouquet[] }) {
  return (
    <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {bouquets.map((b) => <ProductCard key={b.id} bouquet={b} />)}
    </div>
  );
}
