'use server';

import { createClient } from '@/lib/supabase/server';
import type { OrderForm, OrderResult } from '@/lib/whatsapp';
import type { PaymentChoice } from '@/lib/types';

export interface PlaceOrderInput {
  form: OrderForm;
  items: { id: string; qty: number }[];
  promo_code: string;
  payment_choice: PaymentChoice;
}
export interface PlaceOrderResponse { ok: boolean; error?: string; result?: OrderResult }

const GENERIC = 'Sorry, we could not place your order. Please try again or message us on WhatsApp.';

// The database function place_order re-checks prices, availability, dates and the promo code.
export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResponse> {
  const supabase = createClient();
  const f = input.form;
  const { data, error } = await supabase.rpc('place_order', {
    payload: {
      name: f.name, phone: f.phone, method: f.method, address: f.address, date: f.date,
      time_slot: f.slot, remarks: f.remarks, items: input.items,
      promo_code: input.promo_code, payment_choice: input.payment_choice,
    },
  });
  if (error) return { ok: false, error: error.code === 'P0001' ? error.message : GENERIC };
  const r = data as Record<string, unknown>;
  return {
    ok: true,
    result: {
      order_no: String(r.order_no),
      items: (r.items as { id: string; name: string; price: number; qty: number }[]).map((i) => ({ ...i, price: Number(i.price) })),
      subtotal: Number(r.subtotal),
      discount: Number(r.discount),
      total: Number(r.total),
      amount_due_now: Number(r.amount_due_now),
    },
  };
}

export async function checkPromo(code: string, subtotal: number): Promise<{ valid: boolean; discount: number; message: string }> {
  const trimmed = (code || '').trim();
  if (!trimmed) return { valid: false, discount: 0, message: 'Please enter a code.' };
  const supabase = createClient();
  const { data, error } = await supabase.rpc('check_promo', { p_code: trimmed, p_subtotal: subtotal });
  if (error || !data) return { valid: false, discount: 0, message: 'Could not check the code. Please try again.' };
  const r = data as { valid: boolean; discount?: number; message: string };
  return { valid: Boolean(r.valid), discount: Number(r.discount ?? 0), message: r.message };
}
