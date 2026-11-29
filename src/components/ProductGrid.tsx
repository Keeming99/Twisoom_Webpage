'use client';

import { useCallback, useState } from 'react';
import type { Bouquet } from '@/lib/types';
import ProductCard from './ProductCard';
import ProductModal from './ProductModal';

export default function ProductGrid({ bouquets }: { bouquets: Bouquet[] }) {
  const [selected, setSelected] = useState<Bouquet | null>(null);
  const close = useCallback(() => setSelected(null), []);
  return (
    <>
      <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {bouquets.map((b) => <ProductCard key={b.id} bouquet={b} onView={setSelected} />)}
      </div>
      {selected && <ProductModal bouquet={selected} onClose={close} />}
    </>
  );
}
