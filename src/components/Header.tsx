'use client';

import Link from 'next/link';
import { SHOP } from '@/lib/config';
import { useCart } from '@/context/CartContext';

export default function Header() {
  const { count, openCart } = useCart();
  return (
    <header className="sticky top-0 z-30 border-b border-ink/10 bg-cream/90 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5" aria-label={`${SHOP.name} home`}>
          <img src="/logo.svg" alt="" width={36} height={36} />
          <span className="font-serif text-2xl font-semibold tracking-tight">{SHOP.name}</span>
        </Link>
        <nav className="hidden items-center gap-7 text-sm sm:flex" aria-label="Main">
          <Link href="/bouquets" className="hover:text-berry">Bouquets</Link>
          <Link href="/#contact" className="hover:text-berry">Contact</Link>
        </nav>
        <button onClick={openCart} className="btn btn-ghost btn-sm relative" aria-label={`Open cart, ${count} items`}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 8h12l-1 12H7L6 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" />
          </svg>
          Cart
          {count > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-berry px-1 text-xs font-semibold text-white">{count}</span>
          )}
        </button>
      </div>
    </header>
  );
}
