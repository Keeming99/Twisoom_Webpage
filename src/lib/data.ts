import { createClient } from './supabase/server';
import { SHOP } from './config';
import { shopToday } from './format';
import { normaliseOrder } from './orders';
import type { Bouquet, Category, Order, PromoCode, ShopSettings } from './types';

const normalise = (r: Bouquet): Bouquet => ({ ...r, price: Number(r.price), lead_days: Number(r.lead_days ?? 0), video_url: r.video_url ?? null });

export async function getBouquets(): Promise<Bouquet[]> {
  const supabase = createClient();
  const { data, error } = await supabase.from('bouquets').select('*').order('created_at', { ascending: false });
  if (error) { console.error('getBouquets:', error.message); return []; }
  return (data as Bouquet[]).map(normalise);
}

export async function getBouquet(id: string): Promise<Bouquet | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = createClient();
  const { data } = await supabase.from('bouquets').select('*').eq('id', id).maybeSingle();
  return data ? normalise(data as Bouquet) : null;
}

export async function getCategories(): Promise<Category[]> {
  const supabase = createClient();
  const { data, error } = await supabase.from('categories').select('*').order('sort_order').order('name');
  if (error) { console.error('getCategories:', error.message); return []; }
  return data as Category[];
}

export async function getShopSettings(): Promise<ShopSettings> {
  const supabase = createClient();
  const [s, blocked, full] = await Promise.all([
    supabase.from('settings').select('*').eq('id', 1).maybeSingle(),
    supabase.from('blocked_dates').select('day').gte('day', shopToday()),
    supabase.rpc('full_dates'),
  ]);
  const row = s.data as Record<string, unknown> | null;
  return {
    acceptingOrders: row ? Boolean(row.accepting_orders) : true,
    closedMessage: row ? String(row.closed_message ?? '') : '',
    minNoticeDays: row ? Number(row.min_notice_days) : 1,
    maxDaysAhead: row ? Number(row.max_days_ahead) : 120,
    maxOrdersPerDay: row && row.max_orders_per_day != null ? Number(row.max_orders_per_day) : null,
    depositPercent: row ? Number(row.deposit_percent) : SHOP.depositPercent,
    blockedDates: ((blocked.data as { day: string }[] | null) ?? []).map((d) => d.day),
    fullDates: ((full.data as string[] | null) ?? []).map(String),
  };
}

export async function getOrders(): Promise<Order[]> {
  const supabase = createClient();
  const { data, error } = await supabase.from('orders').select('*').order('needed_date', { ascending: true }).order('created_at', { ascending: true });
  if (error) { console.error('getOrders:', error.message); return []; }
  return (data as Order[]).map(normaliseOrder);
}

export async function getOrder(id: string): Promise<Order | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = createClient();
  const { data } = await supabase.from('orders').select('*').eq('id', id).maybeSingle();
  return data ? normaliseOrder(data as Order) : null;
}

export async function getPromos(): Promise<PromoCode[]> {
  const supabase = createClient();
  const { data } = await supabase.from('promo_codes').select('*').order('created_at', { ascending: false });
  return ((data as PromoCode[] | null) ?? []).map((p) => ({ ...p, value: Number(p.value), min_spend: Number(p.min_spend) }));
}

export async function getBlockedDates(): Promise<{ day: string; reason: string }[]> {
  const supabase = createClient();
  const { data } = await supabase.from('blocked_dates').select('*').gte('day', shopToday()).order('day');
  return (data as { day: string; reason: string }[] | null) ?? [];
}

export async function getSettingsRow() {
  const supabase = createClient();
  const { data } = await supabase.from('settings').select('*').eq('id', 1).maybeSingle();
  return data as { accepting_orders: boolean; closed_message: string; min_notice_days: number; max_days_ahead: number; max_orders_per_day: number | null; deposit_percent: number } | null;
}
