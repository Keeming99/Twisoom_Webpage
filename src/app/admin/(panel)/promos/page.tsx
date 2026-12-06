import { getPromos } from '@/lib/data';
import PromoManager from '@/components/admin/PromoManager';

export default async function PromosPage() {
  const promos = await getPromos();
  return (
    <div className="max-w-3xl">
      <h1 className="mb-2 text-4xl">Promo codes</h1>
      <p className="mb-6 text-muted">Customers type the code in their cart. A code works only between its start and end dates.</p>
      <PromoManager promos={promos} />
    </div>
  );
}
