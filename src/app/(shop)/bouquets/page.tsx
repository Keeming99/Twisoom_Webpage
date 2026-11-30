import type { Metadata } from 'next';
import { getBouquets, getCategories } from '@/lib/data';
import Catalogue from '@/components/Catalogue';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Bouquets' };

export default async function BouquetsPage({ searchParams }: { searchParams: { category?: string } }) {
  const [bouquets, categories] = await Promise.all([getBouquets(), getCategories()]);
  return (
    <div className="container-x py-10 md:py-14">
      <h1 className="text-4xl sm:text-5xl">Our bouquets</h1>
      <p className="mb-8 mt-3 max-w-xl text-muted">All prices are in Malaysian Ringgit. Flowers may vary slightly with the season.</p>
      <Catalogue key={searchParams.category ?? 'all'} bouquets={bouquets} categories={categories} initialCategory={searchParams.category} />
    </div>
  );
}
