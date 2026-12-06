'use client';

import { useState } from 'react';
import type { Bouquet } from '@/lib/types';
import { formatPrice, PLACEHOLDER_IMAGE } from '@/lib/format';
import { videoInfo } from '@/lib/video';
import { useCart } from '@/context/CartContext';
import QuantityStepper from './QuantityStepper';

export default function ProductDetail({ bouquet }: { bouquet: Bouquet }) {
  const { addItem, openCart } = useCart();
  const [qty, setQty] = useState(1);
  const [copied, setCopied] = useState(false);
  const soldOut = bouquet.availability === 'sold_out';
  const video = videoInfo(bouquet.video_url);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: bouquet.name, url });
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    } catch { /* cancelled */ }
  };

  return (
    <div className="grid gap-8 md:grid-cols-2 md:gap-12">
      <div className="overflow-hidden rounded-3xl bg-blush">
        <img src={bouquet.image_url || PLACEHOLDER_IMAGE} alt={bouquet.name} className="aspect-[4/5] w-full object-cover" />
      </div>
      <div className="flex flex-col">
        <p className="text-sm text-muted">{bouquet.categories.join(' · ')}</p>
        <h1 className="mt-1 text-4xl sm:text-5xl">{bouquet.name}</h1>
        <p className="mt-3 font-serif text-3xl text-berry">{formatPrice(bouquet.price)}</p>
        <p className={`mt-2 text-sm font-medium ${soldOut ? 'text-red-700' : 'text-sage-deep'}`}>{soldOut ? 'Sold out' : 'Available'}</p>
        <p className="mt-5 whitespace-pre-line text-muted">{bouquet.description || 'A hand-tied bouquet made fresh to order.'}</p>
        {bouquet.lead_days > 0 && <p className="mt-3 text-sm text-muted">This bouquet needs extra preparation time. Please order at least {bouquet.lead_days + 1} days ahead.</p>}

        {video && (
          <a href={video.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-5 self-start">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            {video.label}
          </a>
        )}

        <div className="mt-8 flex items-center gap-3">
          <QuantityStepper value={qty} onChange={setQty} />
          <button className="btn btn-primary flex-1" disabled={soldOut} onClick={() => addItem(bouquet, qty)}>
            {soldOut ? 'Sold out' : `Add to cart - ${formatPrice(bouquet.price * qty)}`}
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {!soldOut && <button className="underline" onClick={() => { addItem(bouquet, qty); openCart(); }}>Add and go to cart</button>}
          <button className="underline" onClick={share}>{copied ? 'Link copied' : 'Share this bouquet'}</button>
        </div>
      </div>
    </div>
  );
}
