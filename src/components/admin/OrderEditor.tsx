'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { Order, OrderStatus, PaymentStatus } from '@/lib/types';
import { PAYMENT_LABEL, STATUS_LABEL, STATUS_ORDER } from '@/lib/orders';
import { deleteOrder, updateOrder } from '@/app/admin/actions';
import { useToast } from './Toast';

export default function OrderEditor({ order }: { order: Order }) {
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [pay, setPay] = useState<PaymentStatus>(order.payment_status);
  const [notes, setNotes] = useState(order.admin_notes);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, start] = useTransition();
  const { show, node } = useToast();

  const save = () => start(async () => {
    const res = await updateOrder(order.id, { status, payment_status: pay, admin_notes: notes });
    if (!res.ok) return show('error', res.error || 'Could not save.');
    show('success', 'Order updated.');
    router.refresh();
  });

  const remove = () => start(async () => {
    const res = await deleteOrder(order.id);
    if (!res.ok) { setConfirmDelete(false); return show('error', res.error || 'Could not delete.'); }
    router.push('/admin/orders');
    router.refresh();
  });

  return (
    <div className="space-y-5 rounded-2xl bg-paper p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="os">Order status</label>
          <select id="os" className="input" value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)}>
            {STATUS_ORDER.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="ps">Payment status</label>
          <select id="ps" className="input" value={pay} onChange={(e) => setPay(e.target.value as PaymentStatus)}>
            {(Object.keys(PAYMENT_LABEL) as PaymentStatus[]).map((p) => <option key={p} value={p}>{PAYMENT_LABEL[p]}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="on">Your private notes</label>
        <textarea id="on" rows={4} maxLength={2000} className="input" placeholder="e.g. deposit received, customer wants pink ribbon" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      <div className="flex flex-wrap gap-3">
        <button className="btn btn-primary" onClick={save} disabled={pending}>{pending ? 'Saving...' : 'Save changes'}</button>
        <button className="btn btn-ghost text-red-700" onClick={() => setConfirmDelete(true)} disabled={pending}>Delete order</button>
      </div>

      {confirmDelete && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/50 p-4" onClick={() => setConfirmDelete(false)}>
          <div role="alertdialog" aria-modal="true" className="w-full max-w-sm rounded-2xl bg-paper p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl">Delete this order?</h2>
            <p className="mt-2 text-muted">{order.order_no} will be removed permanently. If you only want to stop it, set the status to Cancelled instead.</p>
            <div className="mt-6 flex gap-3">
              <button className="btn btn-ghost flex-1" onClick={() => setConfirmDelete(false)}>Cancel</button>
              <button className="btn btn-danger flex-1" onClick={remove} disabled={pending}>Delete</button>
            </div>
          </div>
        </div>
      )}
      {node}
    </div>
  );
}
