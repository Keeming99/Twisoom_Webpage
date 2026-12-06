'use client';

import Link from 'next/link';
import type { Bouquet } from '@/lib/types';
import { formatPrice, PLACEHOLDER_IMAGE } from '@/lib/format';
import { useCart } from '@/context/CartContext';

export default function ProductCard({ bouquet }: { bouquet: Bouquet }) {
  const { addItem } = useCart();
  const soldOut = bouquet.availability === 'sold_out';
  const href = `/bouquets/${bouquet.id}`;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-paper shadow-[0_1px_0_rgba(58,53,53,0.06)]">
      <Link href={href} className="relative block aspect-[4/5] w-full overflow-hidden bg-blush" aria-label={`View details of ${bouquet.name}`}>
        <img src={bouquet.image_url || PLACEHOLDER_IMAGE} alt={bouquet.name} loading="lazy" className={`h-full w-full object-cover ${soldOut ? 'opacity-70' : ''}`} />
        <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-medium ${soldOut ? 'bg-ink text-white' : 'bg-white/90 text-sage-deep'}`}>
          {soldOut ? 'Sold out' : 'Available'}
        </span>
        {bouquet.video_url && <span className="absolute bottom-3 left-3 rounded-full bg-ink/80 px-3 py-1 text-xs text-white">Video</span>}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs text-muted">{bouquet.categories.join(' · ')}</p>
        <h3 className="mt-1 text-xl leading-snug">{bouquet.name}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted">{bouquet.description}</p>
        <p className="mt-3 font-serif text-xl text-berry">{formatPrice(bouquet.price)}</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link href={href} className="btn btn-ghost btn-sm">View details</Link>
          <button className="btn btn-primary btn-sm" disabled={soldOut} onClick={() => addItem(bouquet)}>
            {soldOut ? 'Sold out' : 'Add to cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
