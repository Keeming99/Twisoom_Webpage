import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { signOut } from '../actions';

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin(); // server-side check on every admin page
  const link = 'whitespace-nowrap rounded-full px-4 py-2 text-sm hover:bg-blush';
  return (
    <div className="min-h-screen">
      <header className="border-b border-ink/10 bg-paper">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 py-3">
          <Link href="/admin" className="flex items-center gap-2 font-serif text-xl font-semibold">
            <img src="/logo.svg" alt="" width={30} height={30} /> Twisoom admin
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-muted sm:inline">{user.email}</span>
            <form action={signOut}><button className="btn btn-ghost btn-sm">Log out</button></form>
          </div>
        </div>
        <nav className="container-x flex gap-1 overflow-x-auto pb-2" aria-label="Admin">
          <Link className={link} href="/admin">Overview</Link>
          <Link className={link} href="/admin/orders">Orders</Link>
          <Link className={link} href="/admin/bouquets">Bouquets</Link>
          <Link className={link} href="/admin/bouquets/new">Add bouquet</Link>
          <Link className={link} href="/admin/categories">Categories</Link>
          <Link className={link} href="/admin/dates">Dates &amp; settings</Link>
          <Link className={link} href="/admin/promos">Promo codes</Link>
          <Link className={link} href="/" target="_blank">View shop</Link>
        </nav>
      </header>
      <main className="container-x py-8">{children}</main>
    </div>
  );
}
