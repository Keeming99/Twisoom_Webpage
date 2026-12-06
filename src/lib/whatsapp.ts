import { SHOP } from './config';
import { formatPrice } from './format';
import type { PaymentChoice } from './types';
export type { PaymentChoice };

export interface CartLine { id: string; name: string; price: number; qty: number }
export interface OrderForm {
  name: string;
  phone: string;
  date: string;
  slot: string;
  method: 'Pickup' | 'Delivery';
  address: string;
  remarks: string;
}
export interface OrderResult {
  order_no: string;
  items: CartLine[];
  subtotal: number;
  discount: number;
  total: number;
  amount_due_now: number;
}

export function formatDate(iso: string): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

export function buildOrderMessage(r: OrderResult, form: OrderForm, choice: PaymentChoice, promoCode?: string): string {
  const lines: string[] = [`*New Order - ${SHOP.name}*`, `Order no: ${r.order_no}`, '', '*Bouquets*'];
  r.items.forEach((it, i) => {
    lines.push(`${i + 1}. ${it.name}`, `    ${it.qty} x ${formatPrice(it.price)} = ${formatPrice(it.qty * it.price)}`);
  });
  lines.push('');
  if (r.discount > 0) {
    lines.push(`Subtotal: ${formatPrice(r.subtotal)}`, `Promo ${promoCode ?? ''}: -${formatPrice(r.discount)}`);
  }
  lines.push(`*Total: ${formatPrice(r.total)}*`);
  if (form.method === 'Delivery') lines.push('_(Delivery fee to be confirmed)_');
  lines.push('', '*Customer details*');
  lines.push(`Name: ${form.name.trim()}`);
  lines.push(`Phone: ${form.phone.trim()}`);
  lines.push(`Needed by: ${formatDate(form.date)}${form.slot ? `, ${form.slot}` : ''}`);
  lines.push(`Method: ${form.method}`);
  if (form.method === 'Delivery') lines.push(`Address: ${form.address.trim()}`);
  if (form.remarks.trim()) lines.push(`Notes: ${form.remarks.trim()}`);
  lines.push('', '*Payment*');
  if (choice === 'full') lines.push(`Full payment: ${formatPrice(r.amount_due_now)}`, 'My payment screenshot is attached.');
  else if (choice === 'deposit') lines.push(`Deposit paid: ${formatPrice(r.amount_due_now)}`, `Balance to pay later: ${formatPrice(r.total - r.amount_due_now)}`, 'My payment screenshot is attached.');
  else lines.push('Not paid yet. I would like to chat with customer service first.');
  lines.push('', 'Thank you!');
  return lines.join('\n');
}

export function whatsappUrl(message: string): string {
  const number = String(SHOP.whatsappNumber).replace(/\D/g, '');
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export const generalChatUrl = () =>
  whatsappUrl(`Hi ${SHOP.name}, I'd like to ask about your bouquets.`);
