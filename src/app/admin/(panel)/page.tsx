import Link from 'next/link';
import { getBouquets, getOrders } from '@/lib/data';
import { daysFromToday, formatPrice, longDate } from '@/lib/format';
import { dueText, OPEN_STATUSES, PREP_STATUSES } from '@/lib/orders';

export default async function AdminOverview() {
  const [bouquets, orders] = await Promise.all([getBouquets(), getOrders()]);
  const open = orders.filter((o) => OPEN_STATUSES.includes(o.status));
  const toMake = orders.filter((o) => PREP_STATUSES.includes(o.status));
  const due = (o: { needed_date: string }) => daysFromToday(o.needed_date);

  const cards = [
    { label: 'Needs confirming', value: open.filter((o) => o.status === 'new').length, tone: 'text-berry' },
    { label: 'Overdue', value: open.filter((o) => due(o) < 0).length, tone: 'text-red-700' },
    { label: 'Due today', value: open.filter((o) => due(o) === 0).length, tone: 'text-berry' },
    { label: 'Due tomorrow', value: open.filter((o) => due(o) === 1).length, tone: 'text-berry' },
    { label: 'Next 7 days', value: open.filter((o) => due(o) >= 0 && due(o) <= 7).length, tone: 'text-berry' },
  ];

  // Prepare list: what you still need to make, grouped by the day it is needed
  const byDate = new Map<string, { orders: number; items: Map<string, number> }>();
  for (const o of toMake) {
    const g = byDate.get(o.needed_date) ?? { orders: 0, items: new Map<string, number>() };
    g.orders += 1;
    for (const it of o.items) g.items.set(it.name, (g.items.get(it.name) ?? 0) + it.qty);
    byDate.set(o.needed_date, g);
  }
  const days = Array.from(byDate.entries()).sort((a, b) => a[0].localeCompare(b[0])).slice(0, 10);

  const available = bouquets.filter((b) => b.availability === 'available').length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl">Overview</h1>
        <Link href="/admin/orders" className="btn btn-primary">See all orders</Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((c) => (
          <Link key={c.label} href="/admin/orders" className="rounded-2xl bg-paper p-4 hover:bg-blush/40">
            <p className="text-sm text-muted">{c.label}</p>
            <p className={`mt-1 font-serif text-4xl ${c.tone}`}>{c.value}</p>
          </Link>
        ))}
      </div>

      <section>
        <h2 className="mb-1 text-2xl">To prepare</h2>
        <p className="mb-3 text-sm text-muted">Bouquets you still need to make, by the day they are needed. Orders already marked Ready are not counted.</p>
        {days.length ? (
          <ul className="space-y-3">
            {days.map(([day, g]) => {
              const n = daysFromToday(day);
              return (
                <li key={day} className={`rounded-2xl bg-paper p-5 ${n < 0 ? 'ring-2 ring-red-300' : ''}`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-medium">{longDate(day)} <span className={`ml-2 text-sm ${n < 0 ? 'text-red-700' : 'text-berry'}`}>{dueText(day)}</span></p>
                    <p className="text-sm text-muted">{g.orders} order{g.orders === 1 ? '' : 's'}</p>
                  </div>
                  <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
                    {Array.from(g.items.entries()).map(([name, qty]) => (
                      <li key={name}><b>{qty} x</b> {name}</li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="rounded-2xl bg-paper p-8 text-center text-muted">Nothing to prepare right now.</p>
        )}
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-paper p-5"><p className="text-sm text-muted">Bouquets in shop</p><p className="font-serif text-3xl">{bouquets.length}</p></div>
        <div className="rounded-2xl bg-paper p-5"><p className="text-sm text-muted">Available</p><p className="font-serif text-3xl">{available}</p></div>
        <div className="rounded-2xl bg-paper p-5"><p className="text-sm text-muted">Open order value</p><p className="font-serif text-3xl">{formatPrice(open.reduce((s, o) => s + o.total, 0))}</p></div>
      </section>
    </div>
  );
}
