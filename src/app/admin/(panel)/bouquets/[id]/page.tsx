import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getCategories } from '@/lib/data';
import type { Bouquet } from '@/lib/types';
import BouquetForm from '@/components/admin/BouquetForm';

export default async function EditBouquet({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data } = await supabase.from('bouquets').select('*').eq('id', params.id).maybeSingle();
  if (!data) notFound();
  const categories = await getCategories();
  const bouquet = { ...(data as Bouquet), price: Number(data.price) };
  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-4xl">Edit bouquet</h1>
      <BouquetForm bouquet={bouquet} categories={categories.map((c) => c.name)} />
    </div>
  );
}
