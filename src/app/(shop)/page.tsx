import Link from 'next/link';
import { SHOP } from '@/lib/config';
import { getBouquets } from '@/lib/data';
import { generalChatUrl } from '@/lib/whatsapp';
import ProductGrid from '@/components/ProductGrid';

export const dynamic = 'force-dynamic'; // always show the latest catalogue

export default async function HomePage() {
  const all = (await getBouquets()).filter((b) => b.availability === 'available');
  const featured = all.filter((b) => b.featured);
  const shown = (featured.length ? featured : all).slice(0, 4);

  return (
    <>
      <section className="container-x grid items-center gap-10 py-12 md:grid-cols-2 md:py-20">
        <div>
          <h1 className="text-5xl leading-[1.05] sm:text-6xl">Flowers, tied by hand for the people you love</h1>
          <p className="mt-5 max-w-lg text-lg text-muted">
            {SHOP.name} is a small boutique florist. Every bouquet is wrapped to order with fresh stems,
            soft paper and a ribbon. Choose your bouquet, then send your order to us on WhatsApp.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/bouquets" className="btn btn-primary">Browse bouquets</Link>
            <a href={generalChatUrl()} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">Order on WhatsApp</a>
          </div>
        </div>
        <div className="mx-auto w-full max-w-md">
          <div className="overflow-hidden rounded-t-full bg-blush">
            <img src="/hero.svg" alt="A hand-tied bouquet of pink and cream roses in cream paper" className="aspect-[4/5] w-full object-cover" />
          </div>
        </div>
      </section>

      <section className="container-x py-10" aria-labelledby="featured-title">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 id="featured-title" className="text-4xl">Featured bouquets</h2>
            <p className="mt-2 text-muted">Our favourites this season.</p>
          </div>
          <Link href="/bouquets" className="text-sm underline">See all bouquets</Link>
        </div>
        {shown.length ? (
          <ProductGrid bouquets={shown} />
        ) : (
          <p className="rounded-2xl bg-paper p-10 text-center text-muted">Our bouquets are being prepared. Please check back soon.</p>
        )}
      </section>
    </>
  );
}
