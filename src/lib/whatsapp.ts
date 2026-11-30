import { SHOP } from './config';
import { formatPrice } from './format';

export interface CartLine { id: string; name: string; price: number; qty: number }
export interface OrderForm {
  name: string;
  phone: string;
  date: string;
  method: 'Pickup' | 'Delivery';
  address: string;
  remarks: string;
}

export type PaymentChoice = 'full' | 'deposit' | 'chat';
export interface PaymentInfo { choice: PaymentChoice; amount: number; balance: number }

export function formatDate(iso: string): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

export function buildOrderMessage(items: CartLine[], subtotal: number, form: OrderForm, payment?: PaymentInfo): string {
  const lines: string[] = [`*New Order - ${SHOP.name}*`, '', '*Bouquets*'];
  items.forEach((it, i) => {
    lines.push(`${i + 1}. ${it.name}`, `    ${it.qty} x ${formatPrice(it.price)} = ${formatPrice(it.qty * it.price)}`);
  });
  lines.push('', `*Subtotal: ${formatPrice(subtotal)}*`);
  if (form.method === 'Delivery') lines.push('_(Delivery fee to be confirmed)_');
  lines.push('', '*Customer details*');
  lines.push(`Name: ${form.name.trim()}`);
  lines.push(`Phone: ${form.phone.trim()}`);
  lines.push(`${form.method} date: ${formatDate(form.date)}`);
  lines.push(`Method: ${form.method}`);
  if (form.method === 'Delivery') lines.push(`Address: ${form.address.trim()}`);
  if (form.remarks.trim()) lines.push(`Notes: ${form.remarks.trim()}`);
  if (payment) {
    lines.push('', '*Payment*');
    if (payment.choice === 'full') lines.push(`Full payment: ${formatPrice(payment.amount)}`, 'My payment screenshot is attached.');
    else if (payment.choice === 'deposit') lines.push(`Deposit paid: ${formatPrice(payment.amount)}`, `Balance to pay later: ${formatPrice(payment.balance)}`, 'My payment screenshot is attached.');
    else lines.push('Not paid yet. I would like to chat with customer service first.');
  }
  lines.push('', 'Thank you!');
  return lines.join('\n');
}

export function whatsappUrl(message: string): string {
  const number = String(SHOP.whatsappNumber).replace(/\D/g, '');
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export const generalChatUrl = () =>
  whatsappUrl(`Hi ${SHOP.name}, I'd like to ask about your bouquets.`);
