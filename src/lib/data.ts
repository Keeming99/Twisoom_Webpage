import { createClient } from './supabase/server';
import type { Bouquet, Category } from './types';

const normalise = (r: Bouquet): Bouquet => ({ ...r, price: Number(r.price) });

export async function getBouquets(): Promise<Bouquet[]> {
  const supabase = createClient();
  const { data, error } = await supabase.from('bouquets').select('*').order('created_at', { ascending: false });
  if (error) {
    console.error('getBouquets:', error.message);
    return [];
  }
  return (data as Bouquet[]).map(normalise);
}

export async function getCategories(): Promise<Category[]> {
  const supabase = createClient();
  const { data, error } = await supabase.from('categories').select('*').order('sort_order').order('name');
  if (error) {
    console.error('getCategories:', error.message);
    return [];
  }
  return data as Category[];
}
