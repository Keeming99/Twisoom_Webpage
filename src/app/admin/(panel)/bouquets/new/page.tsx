import { getCategories } from '@/lib/data';
import BouquetForm from '@/components/admin/BouquetForm';

export default async function NewBouquet() {
  const categories = await getCategories();
  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-4xl">Add a bouquet</h1>
      <BouquetForm categories={categories.map((c) => c.name)} />
    </div>
  );
}
