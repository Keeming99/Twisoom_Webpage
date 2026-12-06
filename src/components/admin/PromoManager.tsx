'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { PromoCode } from '@/lib/types';
import { deletePromo, savePromo, setPromoActive } from '@/app/admin/actions';
import { formatPrice, longDate, shopToday } from '@/lib/format';
import { useToast } from './Toast';

export default function PromoManager({ promos }: { promos: PromoCode[] }) {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [kind, setKind] = useState<'percent' | 'fixed'>('percent');
  const [value, setValue] = useState('');
  const [min, setMin] = useState('');
  const [starts, setStarts] = useState('');
  const [ends, setEnds] = useState('');
  const [maxUses, setMaxUses] = useState('');
  const [pending, start] = useTransition();
  const { show, node } = useToast();

  const create = (e: FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await savePromo({
        code, kind, value: Number(value), min_spend: Number(min) || 0,
        starts_on: starts, ends_on: ends, max_uses: maxUses.trim() === '' ? null : Number(maxUses),
      });
      if (!res.ok) return show('error', res.error || 'Could not save.');
      setCode(''); setValue(''); setMin(''); setStarts(''); setEnds(''); setMaxUses('');
      show('success', 'Promo code created.');
      router.refresh();
    });
  };

  const toggle = (p: PromoCode) => start(async () => {
    const res = await setPromoActive(p.id, !p.active);
    if (!res.ok) return show('error', res.error || 'Could not update.');
    router.refresh();
  });

  const remove = (p: PromoCode) => {
    if (!window.confirm(`Delete the code ${p.code}?`)) return;
    start(async () => {
      const res = await deletePromo(p.id);
      if (!res.ok) return show('error', res.error || 'Could not delete.');
      show('success', 'Promo code deleted.');
      router.refresh();
    });
  };

  const today = shopToday();
  const state = (p: PromoCode) => {
    if (!p.active) return 'Off';
    if (p.ends_on && today > p.ends_on) return 'Expired';
    if (p.starts_on && today < p.starts_on) return 'Scheduled';
    if (p.max_uses !== null && p.uses_count >= p.max_uses) return 'Used up';
    return 'Live';
  };

  return (
    <div className="space-y-8">
      <form onSubmit={create} className="space-y-5 rounded-2xl bg-paper p-5 sm:p-8">
        <h2 className="text-2xl">New promo code</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div><label className="label" htmlFor="pc">Code</label><input id="pc" className="input uppercase" maxLength={30} placeholder="LOVE10" value={code} onChange={(e) => setCode(e.target.value)} /></div>
          <div>
            <span className="label">Type</span>
            <div className="flex gap-2">
              <button type="button" aria-pressed={kind === 'percent'} className={`chip ${kind === 'percent' ? 'chip-active' : ''}`} onClick={() => setKind('percent')}>Percent off</button>
              <button type="button" aria-pressed={kind === 'fixed'} className={`chip ${kind === 'fixed' ? 'chip-active' : ''}`} onClick={() => setKind('fixed')}>RM off</button>
            </div>
          </div>
          <div><label className="label" htmlFor="pv">{kind === 'percent' ? 'Percent off (1-100)' : 'Amount off (RM)'}</label><input id="pv" type="number" min="0" step="0.01" className="input" value={value} onChange={(e) => setValue(e.target.value)} /></div>
          <div><label className="label" htmlFor="pm">Minimum spend (RM, optional)</label><input id="pm" type="number" min="0" step="0.01" className="input" value={min} onChange={(e) => setMin(e.target.value)} /></div>
          <div><label className="label" htmlFor="ps">Starts on (optional)</label><input id="ps" type="date" className="input" value={starts} onChange={(e) => setStarts(e.target.value)} /></div>
          <div><label className="label" htmlFor="pe">Ends on (optional, included)</label><input id="pe" type="date" className="input" value={ends} onChange={(e) => setEnds(e.target.value)} /></div>
          <div><label className="label" htmlFor="pu">Maximum uses (optional)</label><input id="pu" type="number" min="1" className="input" value={maxUses} onChange={(e) => setMaxUses(e.target.value)} /></div>
        </div>
        <button className="btn btn-primary" disabled={pending || !code.trim() || !value}>{pending ? 'Saving...' : 'Create code'}</button>
      </form>

      <section>
        <h2 className="mb-3 text-2xl">Your codes</h2>
        {promos.length ? (
          <ul className="space-y-3">
            {promos.map((p) => {
              const st = state(p);
              return (
                <li key={p.id} className="rounded-2xl bg-paper p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p><b className="font-mono text-lg">{p.code}</b> <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${st === 'Live' ? 'bg-sage-light text-sage-deep' : 'bg-ink/10'}`}>{st}</span></p>
                    <p className="font-medium text-berry">{p.kind === 'percent' ? `${p.value}% off` : `${formatPrice(p.value)} off`}</p>
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {p.min_spend > 0 ? `Min spend ${formatPrice(p.min_spend)}. ` : ''}
                    {p.starts_on ? `From ${longDate(p.starts_on)}. ` : ''}{p.ends_on ? `Until ${longDate(p.ends_on)}. ` : ''}
                    Used {p.uses_count}{p.max_uses ? ` of ${p.max_uses}` : ''} times.
                  </p>
                  <div className="mt-3 flex gap-4 text-sm">
                    <button className="underline" disabled={pending} onClick={() => toggle(p)}>{p.active ? 'Switch off' : 'Switch on'}</button>
                    <button className="text-red-700 underline" disabled={pending} onClick={() => remove(p)}>Delete</button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : <p className="rounded-2xl bg-paper p-8 text-center text-muted">No promo codes yet.</p>}
      </section>
      {node}
    </div>
  );
}
