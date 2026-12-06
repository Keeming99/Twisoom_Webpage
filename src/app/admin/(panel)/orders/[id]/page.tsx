import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getOrder } from '@/lib/data';
import { formatPrice, longDate } from '@/lib/format';
import { dueText, PAYMENT_CHOICE_LABEL, waPhone } from '@/lib/orders';
import OrderEditor from '@/components/admin/OrderEditor';

export default async function OrderDetail({ params }: { params: { id: string } }) {
  const o = await getOrder(params.id);
  if (!o) notFound();
  const created = new Date(o.created_at).toLocaleString('en-GB', { timeZone: 'Asia/Kuala_Lumpur', dateStyle: 'medium', timeStyle: 'short' });
  const wa = `https://wa.me/${waPhone(o.phone)}?text=${encodeURIComponent(`Hi ${o.customer_name}, this is regarding your order ${o.order_no}.`)}`;

  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/admin/orders" className="text-sm underline">Back to orders</Link>
      <div>
        <h1 className="text-4xl">{o.order_no}</h1>
        <p className="text-sm text-muted">Placed {created}</p>
      </div>

      <section className="grid gap-4 rounded-2xl bg-paper p-5 sm:grid-cols-2 sm:p-6">
        <div>
          <p className="text-sm text-muted">Needed by</p>
          <p className="font-medium">{longDate(o.needed_date)}{o.time_slot ? `, ${o.time_slot}` : ''}</p>
          <p className="text-sm text-berry">{dueText(o.needed_date)}</p>
        </div>
        <div>
          <p className="text-sm text-muted">{o.method}</p>
          <p className="font-medium">{o.method === 'Delivery' ? o.address : 'Customer collects'}</p>
        </div>
        <div>
          <p className="text-sm text-muted">Customer</p>
          <p className="font-medium">{o.customer_name}</p>
          <p className="text-sm">{o.phone}</p>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm underline">Message on WhatsApp</a>
        </div>
        <div>
          <p className="text-sm text-muted">Customer's notes</p>
          <p className="whitespace-pre-line">{o.remarks || 'None'}</p>
        </div>
      </section>

      <section className="rounded-2xl bg-paper p-5 sm:p-6">
        <h2 className="mb-3 text-2xl">Items</h2>
        <ul className="divide-y divide-ink/10">
          {o.items.map((i) => (
            <li key={i.id} className="flex justify-between gap-3 py-2 text-sm">
              <span><b>{i.qty} x</b> {i.name}</span>
              <span>{formatPrice(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 space-y-1 border-t border-ink/10 pt-3 text-sm">
          {o.discount > 0 && (
            <>
              <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(o.subtotal)}</span></div>
              <div className="flex justify-between text-sage-deep"><span>Promo {o.promo_code}</span><span>-{formatPrice(o.discount)}</span></div>
            </>
          )}
          <div className="flex justify-between text-lg"><span>Total</span><b>{formatPrice(o.total)}</b></div>
          <div className="flex justify-between text-muted"><span>Customer chose: {PAYMENT_CHOICE_LABEL[o.payment_choice]}</span><span>Due now {formatPrice(o.amount_due_now)}</span></div>
          {o.payment_choice === 'deposit' && <div className="flex justify-between text-muted"><span>Balance later</span><span>{formatPrice(o.total - o.amount_due_now)}</span></div>}
          {o.method === 'Delivery' && <p className="pt-1 text-xs text-muted">Delivery fee is not included. Confirm it with the customer.</p>}
        </div>
      </section>

      <OrderEditor order={o} />
    </div>
  );
}
