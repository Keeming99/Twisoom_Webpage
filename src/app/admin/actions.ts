'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getAdmin } from '@/lib/admin';
import { createClient } from '@/lib/supabase/server';
import { STORAGE_BUCKET } from '@/lib/config';

export interface ActionResult { ok: boolean; error?: string }
export interface BouquetInput {
  id?: string;
  name: string;
  price: number;
  categories: string[];
  description: string;
  availability: string;
  featured: boolean;
  image_url: string | null;
  image_path: string | null;
}

const NOT_ALLOWED: ActionResult = { ok: false, error: 'You are not authorised to do this. Please log in again.' };

function refreshShop() {
  ['/', '/bouquets', '/admin', '/admin/bouquets'].forEach((p) => revalidatePath(p));
}

// Every action below re-checks on the SERVER that the caller is a logged-in admin.
// The database (RLS) enforces the same rule a second time.

export async function saveBouquet(input: BouquetInput): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return NOT_ALLOWED;
  const { supabase } = admin;

  const name = (input.name || '').trim();
  const price = Number(input.price);
  const description = (input.description || '').trim();
  if (!name || name.length > 120) return { ok: false, error: 'Please enter a bouquet name (max 120 characters).' };
  if (!Number.isFinite(price) || price < 0 || price > 100000) return { ok: false, error: 'Please enter a valid price.' };
  const cats = Array.isArray(input.categories) ? Array.from(new Set(input.categories.map(String))) : [];
  if (cats.length < 1 || cats.length > 10) return { ok: false, error: 'Please choose 1 to 10 categories.' };
  const { data: known } = await supabase.from('categories').select('name').in('name', cats);
  if ((known?.length ?? 0) !== cats.length) return { ok: false, error: 'One of the categories no longer exists. Please refresh and try again.' };
  if (description.length > 2000) return { ok: false, error: 'Description is too long (max 2000 characters).' };
  if (!['available', 'sold_out'].includes(input.availability)) return { ok: false, error: 'Invalid availability.' };
  if (!input.image_url || !input.image_path) return { ok: false, error: 'Please add a photograph.' };

  // Only accept images that live in OUR storage bucket
  const prefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/`;
  if (!input.image_url.startsWith(prefix) || !input.image_path.startsWith('bouquets/')) {
    return { ok: false, error: 'Invalid photograph.' };
  }

  const row = {
    name, price, description,
    categories: cats,
    availability: input.availability,
    featured: Boolean(input.featured),
    image_url: input.image_url,
    image_path: input.image_path,
  };

  if (input.id) {
    const { data: old } = await supabase.from('bouquets').select('image_path').eq('id', input.id).maybeSingle();
    const { error } = await supabase.from('bouquets').update(row).eq('id', input.id);
    if (error) return { ok: false, error: error.message };
    if (old?.image_path && old.image_path !== input.image_path) {
      await supabase.storage.from(STORAGE_BUCKET).remove([old.image_path]); // tidy up replaced photo
    }
  } else {
    const { error } = await supabase.from('bouquets').insert(row);
    if (error) return { ok: false, error: error.message };
  }
  refreshShop();
  return { ok: true };
}

export async function setAvailability(id: string, availability: 'available' | 'sold_out'): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return NOT_ALLOWED;
  if (!['available', 'sold_out'].includes(availability)) return { ok: false, error: 'Invalid availability.' };
  const { error } = await admin.supabase.from('bouquets').update({ availability }).eq('id', id);
  if (error) return { ok: false, error: error.message };
  refreshShop();
  return { ok: true };
}

export async function deleteBouquet(id: string): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return NOT_ALLOWED;
  const { supabase } = admin;
  const { data: old } = await supabase.from('bouquets').select('image_path').eq('id', id).maybeSingle();
  const { error } = await supabase.from('bouquets').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  if (old?.image_path) await supabase.storage.from(STORAGE_BUCKET).remove([old.image_path]);
  refreshShop();
  return { ok: true };
}

export async function addCategory(rawName: string): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return NOT_ALLOWED;
  const name = (rawName || '').trim();
  if (!name || name.length > 60) return { ok: false, error: 'Please enter a category name (max 60 characters).' };
  const { data: last } = await admin.supabase.from('categories').select('sort_order').order('sort_order', { ascending: false }).limit(1).maybeSingle();
  const { error } = await admin.supabase.from('categories').insert({ name, sort_order: (last?.sort_order ?? 0) + 1 });
  if (error) return { ok: false, error: error.code === '23505' ? 'That category already exists.' : error.message };
  refreshShop();
  revalidatePath('/admin/categories');
  return { ok: true };
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return NOT_ALLOWED;
  const { data: cat } = await admin.supabase.from('categories').select('name').eq('id', id).maybeSingle();
  if (cat) {
    const { count } = await admin.supabase.from('bouquets').select('id', { count: 'exact', head: true }).contains('categories', [cat.name]);
    if (count) return { ok: false, error: 'Some bouquets still use this category. Move or delete them first.' };
  }
  const { error } = await admin.supabase.from('categories').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  refreshShop();
  revalidatePath('/admin/categories');
  return { ok: true };
}

export async function signOut() {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect('/admin/login');
}
