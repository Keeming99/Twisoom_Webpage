'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { addBlockedDate, removeBlockedDate, saveSettings } from '@/app/admin/actions';
import { longDate, shopToday } from '@/lib/format';
import { useToast } from './Toast';

interface Props {
  settings: { accepting_orders: boolean; closed_message: string; min_notice_days: number; max_days_ahead: number; max_orders_per_day: number | null; deposit_percent: number };
  blocked: { day: string; reason: string }[];
}

export default function DatesManager({ settings, blocked }: Props) {
  const router = useRouter();
  const [accepting, setAccepting] = useState(settings.accepting_orders);
  const [message, setMessage] = useState(settings.closed_message);
  const [notice, setNotice] = useState(String(settings.min_notice_days));
  const [ahead, setAhead] = useState(String(settings.max_days_ahead));
  const [cap, setCap] = useState(settings.max_orders_per_day == null ? '' : String(settings.max_orders_per_day));
  const [deposit, setDeposit] = useState(String(settings.deposit_percent));
  const [day, setDay] = useState('');
  const [reason, setReason] = useState('');
  const [pending, start] = useTransition();
  const { show, node } = useToast();

  const save = (e: FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await saveSettings({
        accepting_orders: accepting, closed_message: message,
        min_notice_days: Number(notice), max_days_ahead: Number(ahead),
        max_orders_per_day: cap.trim() === '' ? null : Number(cap), deposit_percent: Number(deposit),
      });
      if (!res.ok) return show('error', res.error || 'Could not save.');
      show('success', 'Settings saved.');
      router.refresh();
    });
  };

  const add = (e: FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await addBlockedDate(day, reason);
      if (!res.ok) return show('error', res.error || 'Could not add.');
      setDay(''); setReason('');
      show('success', 'Date blocked.');
      router.refresh();
    });
  };

  const remove = (d: string) => start(async () => {
    const res = await removeBlockedDate(d);
    if (!res.ok) return show('error', res.error || 'Could not remove.');
    show('success', 'Date is open again.');
    router.refresh();
  });

  return (
    <div className="space-y-8">
      <form onSubmit={save} className="space-y-5 rounded-2xl bg-paper p-5 sm:p-8">
        <h2 className="text-2xl">Ordering rules</h2>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-[#55694a]" checked={accepting} onChange={(e) => setAccepting(e.target.checked)} /> Accepting online orders (untick to pause, e.g. when you are on holiday)</label>
        {!accepting && (
          <div><label className="label" htmlFor="cm">Message shown to customers</label><input id="cm" className="input" maxLength={300} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="We are on a short break and will be back on 5 Jan." /></div>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <div><label className="label" htmlFor="mn">Minimum notice (days)</label><input id="mn" type="number" min="0" max="60" className="input" value={notice} onChange={(e) => setNotice(e.target.value)} /><p className="mt-1 text-xs text-muted">1 = customers must order at least tomorrow. Bouquets with extra preparation days need more.</p></div>
          <div><label className="label" htmlFor="ah">How far ahead customers can book (days)</label><input id="ah" type="number" min="7" max="365" className="input" value={ahead} onChange={(e) => setAhead(e.target.value)} /></div>
          <div><label className="label" htmlFor="cp">Maximum orders per day</label><input id="cp" type="number" min="1" max="500" className="input" value={cap} onChange={(e) => setCap(e.target.value)} placeholder="No limit" /><p className="mt-1 text-xs text-muted">A day that reaches this number cannot be chosen any more. Leave empty for no limit.</p></div>
          <div><label className="label" htmlFor="dp">Deposit percentage</label><input id="dp" type="number" min="10" max="90" className="input" value={deposit} onChange={(e) => setDeposit(e.target.value)} /><p className="mt-1 text-xs text-muted">Offered at checkout (10 to 90).</p></div>
        </div>
        <button className="btn btn-primary" disabled={pending}>{pending ? 'Saving...' : 'Save settings'}</button>
      </form>

      <section className="space-y-4 rounded-2xl bg-paper p-5 sm:p-8">
        <h2 className="text-2xl">Blocked dates</h2>
        <p className="text-sm text-muted">Days you are closed or fully booked (for example public holidays). Customers cannot choose these dates.</p>
        <form onSubmit={add} className="flex flex-col gap-2 sm:flex-row">
          <input type="date" className="input sm:max-w-[200px]" min={shopToday()} value={day} onChange={(e) => setDay(e.target.value)} aria-label="Date to block" />
          <input className="input" placeholder="Reason (optional)" maxLength={100} value={reason} onChange={(e) => setReason(e.target.value)} aria-label="Reason" />
          <button className="btn btn-primary" disabled={pending || !day}>Block date</button>
        </form>
        {blocked.length ? (
          <ul className="divide-y divide-ink/10">
            {blocked.map((b) => (
              <li key={b.day} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span><b>{longDate(b.day)}</b>{b.reason ? ` - ${b.reason}` : ''}</span>
                <button className="text-red-700 underline" disabled={pending} onClick={() => remove(b.day)}>Open again</button>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-muted">No blocked dates.</p>}
      </section>
      {node}
    </div>
  );
}
