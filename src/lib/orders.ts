import { daysFromToday } from './format';
import type { Order, OrderStatus, PaymentChoice, PaymentStatus } from './types';

export const STATUS_LABEL: Record<OrderStatus, string> = {
  new: 'New', confirmed: 'Confirmed', in_progress: 'Preparing', ready: 'Ready', completed: 'Completed', cancelled: 'Cancelled',
};
export const STATUS_STYLE: Record<OrderStatus, string> = {
  new: 'bg-blush text-berry-dark', confirmed: 'bg-sage-light text-sage-deep', in_progress: 'bg-amber-100 text-amber-900',
  ready: 'bg-sage-deep text-white', completed: 'bg-ink/10 text-ink', cancelled: 'bg-red-100 text-red-800',
};
export const STATUS_ORDER: OrderStatus[] = ['new', 'confirmed', 'in_progress', 'ready', 'completed', 'cancelled'];
export const PAYMENT_LABEL: Record<PaymentStatus, string> = { unpaid: 'Unpaid', deposit_paid: 'Deposit paid', paid: 'Paid' };
export const PAYMENT_CHOICE_LABEL: Record<PaymentChoice, string> = { full: 'Full payment', deposit: 'Deposit', chat: 'Chat first' };

/** Orders that are not finished yet */
export const OPEN_STATUSES: OrderStatus[] = ['new', 'confirmed', 'in_progress', 'ready'];
/** Orders that still need to be made */
export const PREP_STATUSES: OrderStatus[] = ['new', 'confirmed', 'in_progress'];

export function dueText(iso: string): string {
  const n = daysFromToday(iso);
  if (n < 0) return `Overdue by ${-n} day${n === -1 ? '' : 's'}`;
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  return `In ${n} days`;
}

export const normaliseOrder = (r: Order): Order => ({
  ...r,
  subtotal: Number(r.subtotal),
  discount: Number(r.discount),
  total: Number(r.total),
  amount_due_now: Number(r.amount_due_now),
  items: (r.items || []).map((i) => ({ ...i, price: Number(i.price) })),
});

/** WhatsApp number for a customer phone (assumes Malaysia when it starts with 0) */
export function waPhone(phone: string): string {
  const d = phone.replace(/\D/g, '');
  return d.startsWith('0') ? `60${d.slice(1)}` : d;
}

export const itemsSummary = (o: Order) => o.items.map((i) => `${i.qty} x ${i.name}`).join(', ');
