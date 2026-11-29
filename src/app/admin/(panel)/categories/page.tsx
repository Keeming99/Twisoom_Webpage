import { getCategories } from '@/lib/data';
import CategoryManager from '@/components/admin/CategoryManager';

export default async function AdminCategories() {
  const categories = await getCategories();
  return (
    <div>
      <h1 className="mb-2 text-4xl">Categories</h1>
      <p className="mb-6 text-muted">Categories appear as filters in the shop. A category can only be deleted when no bouquet uses it.</p>
      <CategoryManager categories={categories} />
    </div>
  );
}
