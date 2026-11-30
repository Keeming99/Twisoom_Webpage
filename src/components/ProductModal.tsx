'use client';

import { useEffect, useState } from 'react';
import type { Bouquet } from '@/lib/types';
import { formatPrice, PLACEHOLDER_IMAGE } from '@/lib/format';
import { useCart } from '@/context/CartContext';
import QuantityStepper from './QuantityStepper';

export default function ProductModal({ bouquet, onClose }: { bouquet: Bouquet; onClose: () => void }) {
  const { addItem, openCart } = useCart();
  const [qty, setQty] = useState(1);
  const soldOut = bouquet.availability === 'sold_out';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const add = (goToCart: boolean) => {
    addItem(bouquet, qty);
    onClose();
    if (goToCart) openCart();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/50 sm:items-center sm:p-6" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={bouquet.name} onClick={(e) => e.stopPropagation()}
        className="relative grid max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-t-3xl bg-paper sm:rounded-3xl md:grid-cols-2">
        <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-2xl">&times;</button>
        <div className="aspect-[4/5] bg-blush md:aspect-auto md:min-h-[520px]">
          <img src={bouquet.image_url || PLACEHOLDER_IMAGE} alt={bouquet.name} className="h-full w-full object-cover" />
        </div>
        <div className="flex flex-col p-6 sm:p-8">
          <p className="text-sm text-muted">{bouquet.categories.join(' · ')}</p>
          <h2 className="mt-1 text-3xl">{bouquet.name}</h2>
          <p className="mt-3 font-serif text-3xl text-berry">{formatPrice(bouquet.price)}</p>
          <p className={`mt-2 text-sm font-medium ${soldOut ? 'text-red-700' : 'text-sage-deep'}`}>{soldOut ? 'Sold out' : 'Available'}</p>
          <p className="mt-5 whitespace-pre-line text-muted">{bouquet.description || 'A hand-tied bouquet made fresh to order.'}</p>
          <div className="mt-8 flex items-center gap-3">
            <QuantityStepper value={qty} onChange={setQty} />
            <button className="btn btn-primary flex-1" disabled={soldOut} onClick={() => add(false)}>
              {soldOut ? 'Sold out' : `Add to cart - ${formatPrice(bouquet.price * qty)}`}
            </button>
          </div>
          {!soldOut && <button className="mt-3 text-sm underline" onClick={() => add(true)}>Add and go to cart</button>}
        </div>
      </div>
    </div>
  );
}
