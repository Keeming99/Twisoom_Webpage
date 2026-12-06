'use client';

import { useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import type { Order, OrderStatus } from '@/lib/types';
import { daysFromToday, formatPrice, longDate } from '@/lib/format';
import { dueText, itemsSummary, OPEN_STATUSES, PAYMENT_CHOICE_LABEL, PAYMENT_LABEL, STATUS_LABEL, STATUS_ORDER, STATUS_STYLE } from '@/lib/orders';
import { updateOrder } from '@/app/admin/actions';
import { useToast } from './Toast';

type Tab = 'todo' | 'done' | 'cancelled' | 'all';

export default function OrdersBoard({ orders }: { orders: Order[] }) {
  const [list, setList] = useState(orders);
  const [tab, setTab] = useState<Tab>('todo');
  const [query, setQuery] = useState('');
  const [, start] = useTransition();
  const { show, node } = useToast();

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out = list.filter((o) => {
      if (tab === 'todo' && !OPEN_STATUSES.includes(o.status)) return false;
      if (tab === 'done' && o.status !== 'completed') return false;
      if (tab === 'cancelled' && o.status !== 'cancelled') return false;
      return !q || `${o.order_no} ${o.customer_name} ${o.phone}`.toLowerCase().includes(q);
    });
    out.sort((a, b) => (tab === 'todo' ? a.needed_date.localeCompare(b.needed_date) : b.needed_date.localeCompare(a.needed_date)));
    return out;
  }, [list, tab, query]);

  const setStatus = (o: Order, status: OrderStatus) => {
    start(async () => {
      const res = await updateOrder(o.id, { status });
      if (!res.ok) return show('error', res.error || 'Could not update.');
      setList((l) => l.map((x) => (x.id === o.id ? { ...x, status } : x)));
      show('success', `${o.order_no} is now ${STATUS_LABEL[status]}.`);
    });
  };

  const tabs: { id: Tab; label: string; n: number }[] = [
    { id: 'todo', label: 'To do', n: list.filter((o) => OPEN_STATUSES.includes(o.status)).length },
    { id: 'done', label: 'Completed', n: list.filter((o) => o.status === 'completed').length },
    { id: 'cancelled', label: 'Cancelled', n: list.filter((o) => o.status === 'cancelled').length },
    { id: 'all', label: 'All', n: list.length },
  ];

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-2 overflow-x-auto">
          {tabs.map((t) => (
            <button key={t.id} className={`chip ${tab === t.id ? 'chip-active' : ''}`} onClick={() => setTab(t.id)}>{t.label} ({t.n})</button>
          ))}
        </div>
        <input type="search" className="input sm:ml-auto sm:max-w-xs" placeholder="Search name, phone or order no." value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search orders" />
      </div>

      <div className="mt-5 space-y-3">
        {visible.length === 0 && <p className="rounded-2xl bg-paper p-8 text-center text-muted">No orders here.</p>}
        {visible.map((o) => {
          const n = daysFromToday(o.needed_date);
          const open = OPEN_STATUSES.includes(o.status);
          const urgent = open && n <= 1;
          return (
            <div key={o.id} className={`rounded-2xl bg-paper p-4 sm:p-5 ${open && n < 0 ? 'ring-2 ring-red-300' : ''}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link href={`/admin/orders/${o.id}`} className="font-medium underline">{o.order_no}</Link>
                  <span className="ml-2 text-sm">{o.customer_name}</span>
                  <p className="mt-1 text-sm">
                    <b className={open && n < 0 ? 'text-red-700' : urgent ? 'text-berry' : ''}>{longDate(o.needed_date)}</b>
                    {o.time_slot ? `, ${o.time_slot}` : ''}
                    {open && <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${n < 0 ? 'bg-red-100 text-red-800' : urgent ? 'bg-blush text-berry-dark' : 'bg-ink/5'}`}>{dueText(o.needed_date)}</span>}
                  </p>
                  <p className="mt-1 text-sm text-muted">{itemsSummary(o)}</p>
                  <p className="mt-1 text-xs text-muted">{o.method}{o.method === 'Delivery' && o.address ? `: ${o.address}` : ''}</p>
                </div>
                <div className="text-right">
                  <p className="font-serif text-xl text-berry">{formatPrice(o.total)}</p>
                  <p className="text-xs text-muted">{PAYMENT_CHOICE_LABEL[o.payment_choice]} - {PAYMENT_LABEL[o.payment_status]}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS_STYLE[o.status]}`}>{STATUS_LABEL[o.status]}</span>
                <select className="rounded-full border border-ink/15 bg-white px-3 py-1.5 text-sm" value={o.status} onChange={(e) => setStatus(o, e.target.value as OrderStatus)} aria-label={`Change status of ${o.order_no}`}>
                  {STATUS_ORDER.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                </select>
                <Link href={`/admin/orders/${o.id}`} className="text-sm underline">Details</Link>
              </div>
            </div>
          );
        })}
      </div>
      {node}
    </div>
  );
}
