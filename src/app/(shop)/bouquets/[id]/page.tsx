import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SHOP } from '@/lib/config';
import { getBouquet } from '@/lib/data';
import ProductDetail from '@/components/ProductDetail';

export const dynamic = 'force-dynamic';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const b = await getBouquet(params.id);
  if (!b) return { title: 'Bouquet not found' };
  const description = b.description.trim().slice(0, 160) || `${b.name} by ${SHOP.name}`;
  return {
    metadataBase: new URL(siteUrl),
    title: b.name,
    description,
    openGraph: { title: b.name, description, type: 'website', images: b.image_url ? [{ url: b.image_url }] : undefined },
    twitter: { card: 'summary_large_image', title: b.name, description, images: b.image_url ? [b.image_url] : undefined },
  };
}

export default async function BouquetPage({ params }: { params: { id: string } }) {
  const bouquet = await getBouquet(params.id);
  if (!bouquet) notFound();
  return (
    <div className="container-x py-8 md:py-12">
      <Link href="/bouquets" className="mb-6 inline-block text-sm underline">Back to all bouquets</Link>
      <ProductDetail bouquet={bouquet} />
    </div>
  );
}
