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
  video_url: string;
  lead_days: number;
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
  const lead = Math.round(Number(input.lead_days) || 0);
  if (lead < 0 || lead > 30) return { ok: false, error: 'Extra preparation days must be between 0 and 30.' };
  let video: string | null = (input.video_url || '').trim() || null;
  if (video) {
    try {
      const u = new URL(video);
      if (!['http:', 'https:'].includes(u.protocol) || video.length > 500) throw new Error('bad');
    } catch {
      return { ok: false, error: 'The video link must be a full web link starting with https://' };
    }
  }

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
    video_url: video,
    lead_days: lead,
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

// ---------------------------------------------------------------- orders

const ORDER_STATUSES = ['new', 'confirmed', 'in_progress', 'ready', 'completed', 'cancelled'];
const PAYMENT_STATUSES = ['unpaid', 'deposit_paid', 'paid'];

export async function updateOrder(id: string, patch: { status?: string; payment_status?: string; admin_notes?: string }): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return NOT_ALLOWED;
  const row: Record<string, string> = {};
  if (patch.status !== undefined) {
    if (!ORDER_STATUSES.includes(patch.status)) return { ok: false, error: 'Invalid status.' };
    row.status = patch.status;
  }
  if (patch.payment_status !== undefined) {
    if (!PAYMENT_STATUSES.includes(patch.payment_status)) return { ok: false, error: 'Invalid payment status.' };
    row.payment_status = patch.payment_status;
  }
  if (patch.admin_notes !== undefined) {
    if (patch.admin_notes.length > 2000) return { ok: false, error: 'Notes are too long.' };
    row.admin_notes = patch.admin_notes;
  }
  if (!Object.keys(row).length) return { ok: true };
  const { error } = await admin.supabase.from('orders').update(row).eq('id', id);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin');
  revalidatePath('/admin/orders');
  revalidatePath(`/admin/orders/${id}`);
  return { ok: true };
}

export async function deleteOrder(id: string): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return NOT_ALLOWED;
  const { error } = await admin.supabase.from('orders').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin');
  revalidatePath('/admin/orders');
  return { ok: true };
}

// ---------------------------------------------------------------- dates & settings

export interface SettingsInput {
  accepting_orders: boolean;
  closed_message: string;
  min_notice_days: number;
  max_days_ahead: number;
  max_orders_per_day: number | null;
  deposit_percent: number;
}

export async function saveSettings(input: SettingsInput): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return NOT_ALLOWED;
  const int = (n: unknown) => Math.round(Number(n));
  const min = int(input.min_notice_days), ahead = int(input.max_days_ahead), dep = int(input.deposit_percent);
  const cap = input.max_orders_per_day == null || String(input.max_orders_per_day) === '' ? null : int(input.max_orders_per_day);
  if (!(min >= 0 && min <= 60)) return { ok: false, error: 'Minimum notice must be 0 to 60 days.' };
  if (!(ahead >= 7 && ahead <= 365)) return { ok: false, error: 'Booking window must be 7 to 365 days.' };
  if (!(dep >= 10 && dep <= 90)) return { ok: false, error: 'Deposit must be 10% to 90%.' };
  if (cap !== null && !(cap >= 1 && cap <= 500)) return { ok: false, error: 'Daily order limit must be 1 to 500 (or empty for no limit).' };
  const { error } = await admin.supabase.from('settings').update({
    accepting_orders: Boolean(input.accepting_orders),
    closed_message: (input.closed_message || '').slice(0, 300),
    min_notice_days: min, max_days_ahead: ahead, max_orders_per_day: cap, deposit_percent: dep,
  }).eq('id', 1);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/dates');
  return { ok: true };
}

export async function addBlockedDate(day: string, reason: string): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return NOT_ALLOWED;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return { ok: false, error: 'Please choose a date.' };
  const { error } = await admin.supabase.from('blocked_dates').insert({ day, reason: (reason || '').slice(0, 100) });
  if (error) return { ok: false, error: error.code === '23505' ? 'That date is already blocked.' : error.message };
  revalidatePath('/admin/dates');
  return { ok: true };
}

export async function removeBlockedDate(day: string): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return NOT_ALLOWED;
  const { error } = await admin.supabase.from('blocked_dates').delete().eq('day', day);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/dates');
  return { ok: true };
}

// ---------------------------------------------------------------- promo codes

export interface PromoInput {
  code: string;
  kind: string;
  value: number;
  min_spend: number;
  starts_on: string;
  ends_on: string;
  max_uses: number | null;
}

export async function savePromo(input: PromoInput): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return NOT_ALLOWED;
  const code = (input.code || '').trim().toUpperCase();
  if (!/^[A-Z0-9_-]{3,30}$/.test(code)) return { ok: false, error: 'Code must be 3 to 30 letters or numbers (no spaces).' };
  if (!['percent', 'fixed'].includes(input.kind)) return { ok: false, error: 'Choose percent or fixed amount.' };
  const value = Number(input.value);
  if (!(value > 0) || (input.kind === 'percent' && value > 100) || value > 100000) return { ok: false, error: 'Please enter a valid discount value.' };
  const min = Number(input.min_spend) || 0;
  if (min < 0) return { ok: false, error: 'Minimum spend cannot be negative.' };
  const date = /^\d{4}-\d{2}-\d{2}$/;
  const starts = input.starts_on || null, ends = input.ends_on || null;
  if ((starts && !date.test(starts)) || (ends && !date.test(ends))) return { ok: false, error: 'Invalid date.' };
  if (starts && ends && ends < starts) return { ok: false, error: 'The end date must be after the start date.' };
  const maxUses = input.max_uses == null || String(input.max_uses) === '' ? null : Math.round(Number(input.max_uses));
  if (maxUses !== null && !(maxUses > 0)) return { ok: false, error: 'Maximum uses must be 1 or more.' };
  const { error } = await admin.supabase.from('promo_codes').insert({
    code, kind: input.kind, value, min_spend: min, starts_on: starts, ends_on: ends, max_uses: maxUses,
  });
  if (error) return { ok: false, error: error.code === '23505' ? 'That code already exists.' : error.message };
  revalidatePath('/admin/promos');
  return { ok: true };
}

export async function setPromoActive(id: string, active: boolean): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return NOT_ALLOWED;
  const { error } = await admin.supabase.from('promo_codes').update({ active: Boolean(active) }).eq('id', id);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/promos');
  return { ok: true };
}

export async function deletePromo(id: string): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return NOT_ALLOWED;
  const { error } = await admin.supabase.from('promo_codes').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/promos');
  return { ok: true };
}
