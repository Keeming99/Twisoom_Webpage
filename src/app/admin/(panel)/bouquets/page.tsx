import Link from 'next/link';
import { getBouquets } from '@/lib/data';
import BouquetTable from '@/components/admin/BouquetTable';

export default async function AdminBouquets() {
  const bouquets = await getBouquets();
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl">Bouquets</h1>
        <Link href="/admin/bouquets/new" className="btn btn-primary">Add a bouquet</Link>
      </div>
      <BouquetTable bouquets={bouquets} />
    </div>
  );
}
