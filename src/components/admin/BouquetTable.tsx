'use client';

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Bouquet } from '@/lib/types';
import { formatPrice, PLACEHOLDER_IMAGE } from '@/lib/format';
import { deleteBouquet, setAvailability } from '@/app/admin/actions';
import { useToast } from './Toast';

export default function BouquetTable({ bouquets }: { bouquets: Bouquet[] }) {
  const router = useRouter();
  const [items, setItems] = useState(bouquets);
  const [query, setQuery] = useState('');
  const [toDelete, setToDelete] = useState<Bouquet | null>(null);
  const [pending, start] = useTransition();
  const { show, node } = useToast();

  useEffect(() => setItems(bouquets), [bouquets]);

  const filtered = items.filter((b) => b.name.toLowerCase().includes(query.trim().toLowerCase()));

  const toggle = (b: Bouquet) => {
    const next = b.availability === 'available' ? 'sold_out' : 'available';
    start(async () => {
      const res = await setAvailability(b.id, next);
      if (!res.ok) return show('error', res.error || 'Could not update.');
      setItems((list) => list.map((x) => (x.id === b.id ? { ...x, availability: next } : x)));
      show('success', `${b.name} is now ${next === 'available' ? 'available' : 'sold out'}.`);
      router.refresh();
    });
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    const b = toDelete;
    start(async () => {
      const res = await deleteBouquet(b.id);
      setToDelete(null);
      if (!res.ok) return show('error', res.error || 'Could not delete.');
      setItems((list) => list.filter((x) => x.id !== b.id));
      show('success', `${b.name} was deleted.`);
      router.refresh();
    });
  };

  return (
    <div>
      <input type="search" className="input mb-4 sm:max-w-sm" placeholder="Search bouquets" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search bouquets" />
      {filtered.length === 0 ? (
        <p className="rounded-2xl bg-paper p-8 text-center text-muted">{items.length ? 'No bouquets match your search.' : 'No bouquets yet.'}</p>
      ) : (
        <ul className="divide-y divide-ink/10 rounded-2xl bg-paper">
          {filtered.map((b) => (
            <li key={b.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center gap-4">
                <img src={b.image_url || PLACEHOLDER_IMAGE} alt="" className="h-20 w-16 rounded-lg object-cover" />
                <div>
                  <p className="font-medium">{b.name}{b.featured && <span className="ml-2 rounded-full bg-blush px-2 py-0.5 text-xs">Featured</span>}</p>
                  <p className="text-sm text-muted">{b.categories.join(' · ')}</p>
                  <p className="text-sm">{formatPrice(b.price)}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button disabled={pending} onClick={() => toggle(b)} className={`chip ${b.availability === 'available' ? '' : 'border-red-300 text-red-800'}`} aria-label={`Toggle availability of ${b.name}`}>
                  {b.availability === 'available' ? 'Available' : 'Sold out'}
                </button>
                <Link href={`/admin/bouquets/${b.id}`} className="btn btn-ghost btn-sm">Edit</Link>
                <button disabled={pending} onClick={() => setToDelete(b)} className="btn btn-ghost btn-sm text-red-700">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {toDelete && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/50 p-4" onClick={() => setToDelete(null)}>
          <div role="alertdialog" aria-modal="true" aria-labelledby="del-title" className="w-full max-w-sm rounded-2xl bg-paper p-6" onClick={(e) => e.stopPropagation()}>
            <h2 id="del-title" className="text-2xl">Delete this bouquet?</h2>
            <p className="mt-2 text-muted">"{toDelete.name}" and its photo will be removed from the shop. This cannot be undone.</p>
            <div className="mt-6 flex gap-3">
              <button className="btn btn-ghost flex-1" onClick={() => setToDelete(null)}>Cancel</button>
              <button className="btn btn-danger flex-1" disabled={pending} onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
      {node}
    </div>
  );
}
