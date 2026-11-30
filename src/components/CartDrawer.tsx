'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useCart } from '@/context/CartContext';
import { SHOP } from '@/lib/config';
import { formatPrice, PLACEHOLDER_IMAGE, todayLocal } from '@/lib/format';
import { buildOrderMessage, whatsappUrl, type OrderForm, type PaymentChoice } from '@/lib/whatsapp';
import QuantityStepper from './QuantityStepper';

type Step = 'cart' | 'details' | 'payment' | 'done';
const EMPTY: OrderForm = { name: '', phone: '', date: '', method: 'Pickup', address: '', remarks: '' };
const TITLES: Record<Step, string> = { cart: 'Your cart', details: 'Your details', payment: 'Payment', done: 'Almost done' };

export default function CartDrawer() {
  const { items, subtotal, setQty, removeItem, clear, isOpen, closeCart } = useCart();
  const [step, setStep] = useState<Step>('cart');
  const [form, setForm] = useState<OrderForm>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [choice, setChoice] = useState<PaymentChoice>('full');
  const [qrFailed, setQrFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [waUrl, setWaUrl] = useState('');

  useEffect(() => { if (isOpen) setStep((s) => (s === 'done' ? 'cart' : s)); }, [isOpen]);
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeCart();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const set = <K extends keyof OrderForm>(k: K, v: OrderForm[K]) => setForm((f) => ({ ...f, [k]: v }));
  const deposit = Math.round(subtotal * SHOP.depositPercent) / 100;
  const amountFor = (c: PaymentChoice) => (c === 'full' ? subtotal : c === 'deposit' ? deposit : 0);
  const payAmount = amountFor(choice);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Please enter your name.';
    if (form.phone.replace(/\D/g, '').length < 8) e.phone = 'Please enter a valid contact number.';
    if (!form.date) e.date = 'Please choose a date.';
    else if (form.date < todayLocal()) e.date = 'Please choose today or a later date.';
    if (form.method === 'Delivery' && !form.address.trim()) e.address = 'Please enter the delivery address.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const toPayment = (ev: FormEvent) => {
    ev.preventDefault();
    if (!items.length || !validate()) return;
    setStep('payment');
  };

  const sendToWhatsApp = () => {
    const msg = buildOrderMessage(items, subtotal, form, { choice, amount: payAmount, balance: subtotal - payAmount });
    const url = whatsappUrl(msg);
    setWaUrl(url);
    setStep('done');
    const w = window.open(url, '_blank');
    if (!w) window.location.href = url; // popup blocked: open in the same tab
  };

  const copyAmount = async () => {
    try { await navigator.clipboard.writeText(payAmount.toFixed(2)); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ }
  };

  const err = (k: string) => errors[k] && <p className="mt-1 text-sm text-red-700">{errors[k]}</p>;
  const qrName = SHOP.paymentQr.split('/').pop() || 'payment-qr.jpg';

  const options: { id: PaymentChoice; title: string; text: string }[] = [
    { id: 'full', title: `Pay in full - ${formatPrice(subtotal)}`, text: 'Scan the QR and pay the full amount now.' },
    { id: 'deposit', title: `Pay a deposit (${SHOP.depositPercent}%) - ${formatPrice(deposit)}`, text: `Balance of ${formatPrice(subtotal - deposit)} is paid later, before collection or delivery.` },
    { id: 'chat', title: 'Chat with customer service first', text: 'No payment now. Send your order on WhatsApp and we will help you.' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink/50" onClick={closeCart}>
      <aside role="dialog" aria-modal="true" aria-label="Shopping cart" onClick={(e) => e.stopPropagation()} className="flex h-full w-full max-w-md flex-col bg-paper">
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
          <h2 className="text-2xl">{TITLES[step]}</h2>
          <button onClick={closeCart} aria-label="Close cart" className="flex h-10 w-10 items-center justify-center rounded-full text-2xl hover:bg-blush">&times;</button>
        </div>

        {step === 'done' ? (
          <div className="flex-1 overflow-y-auto p-6">
            <p className="font-medium">Your order message is ready in WhatsApp.</p>
            {choice === 'chat' ? (
              <p className="mt-2 text-muted">Press <b>Send</b> in WhatsApp. Our team will reply to confirm your order and payment.</p>
            ) : (
              <p className="mt-2 text-muted">
                Before you press <b>Send</b>, <b>attach your payment screenshot</b> (tap the + or paperclip icon in WhatsApp). We will check it and confirm your order.
              </p>
            )}
            <a className="btn btn-primary mt-6 w-full" href={waUrl} target="_blank" rel="noopener noreferrer">Open WhatsApp again</a>
            <button className="btn btn-ghost mt-3 w-full" onClick={() => setStep('payment')}>Back to payment</button>
            <button className="mt-6 text-sm underline" onClick={() => { clear(); setForm(EMPTY); setStep('cart'); closeCart(); }}>I have sent my order, clear the cart</button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex-1 p-6 text-center">
            <p className="mt-10 text-muted">Your cart is empty.</p>
            <button className="btn btn-primary mt-5" onClick={closeCart}>Continue browsing</button>
          </div>
        ) : step === 'cart' ? (
          <>
            <ul className="flex-1 divide-y divide-ink/10 overflow-y-auto px-5">
              {items.map((it) => (
                <li key={it.id} className="flex gap-3 py-4">
                  <img src={it.image_url || PLACEHOLDER_IMAGE} alt="" className="h-20 w-16 rounded-lg object-cover" />
                  <div className="flex-1">
                    <p className="font-medium">{it.name}</p>
                    <p className="text-sm text-muted">{formatPrice(it.price)}</p>
                    <div className="mt-2 flex items-center gap-3">
                      <QuantityStepper value={it.qty} onChange={(n) => setQty(it.id, n)} />
                      <button className="text-sm underline" onClick={() => removeItem(it.id)}>Remove</button>
                    </div>
                  </div>
                  <p className="font-medium">{formatPrice(it.price * it.qty)}</p>
                </li>
              ))}
            </ul>
            <div className="border-t border-ink/10 p-5">
              <div className="flex justify-between text-lg"><span>Subtotal</span><b>{formatPrice(subtotal)}</b></div>
              <p className="mt-1 text-xs text-muted">{SHOP.deliveryNote}</p>
              <button className="btn btn-primary mt-4 w-full" onClick={() => setStep('details')}>Continue to order details</button>
            </div>
          </>
        ) : step === 'details' ? (
          <form onSubmit={toPayment} noValidate className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <div><label className="label" htmlFor="o-name">Full name</label><input id="o-name" className="input" autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} />{err('name')}</div>
              <div><label className="label" htmlFor="o-phone">Contact number</label><input id="o-phone" type="tel" inputMode="tel" className="input" autoComplete="tel" placeholder="e.g. 012-345 6789" value={form.phone} onChange={(e) => set('phone', e.target.value)} />{err('phone')}</div>
              <fieldset>
                <legend className="label">Pickup or delivery</legend>
                <div className="grid grid-cols-2 gap-2">
                  {(['Pickup', 'Delivery'] as const).map((m) => (
                    <button type="button" key={m} aria-pressed={form.method === m} onClick={() => set('method', m)} className={`chip py-3 ${form.method === m ? 'chip-active' : ''}`}>{m}</button>
                  ))}
                </div>
              </fieldset>
              <div><label className="label" htmlFor="o-date">Preferred {form.method === 'Delivery' ? 'delivery' : 'collection'} date</label><input id="o-date" type="date" min={todayLocal()} className="input" value={form.date} onChange={(e) => set('date', e.target.value)} />{err('date')}</div>
              {form.method === 'Delivery' && (
                <div><label className="label" htmlFor="o-addr">Delivery address</label><textarea id="o-addr" rows={3} className="input" autoComplete="street-address" value={form.address} onChange={(e) => set('address', e.target.value)} />{err('address')}</div>
              )}
              <div><label className="label" htmlFor="o-notes">Additional notes (optional)</label><textarea id="o-notes" rows={3} className="input" placeholder="Card message, colour preference, special requests" value={form.remarks} onChange={(e) => set('remarks', e.target.value)} /></div>
            </div>
            <div className="border-t border-ink/10 p-5">
              <div className="flex justify-between"><span>Subtotal ({items.reduce((n, i) => n + i.qty, 0)} items)</span><b>{formatPrice(subtotal)}</b></div>
              <button type="submit" className="btn btn-primary mt-4 w-full">Continue to payment</button>
              <button type="button" className="btn btn-ghost mt-2 w-full" onClick={() => setStep('cart')}>Back to cart</button>
            </div>
          </form>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              <div role="radiogroup" aria-label="Payment option" className="space-y-2">
                {options.map((o) => (
                  <button key={o.id} type="button" role="radio" aria-checked={choice === o.id} onClick={() => setChoice(o.id)}
                    className={`w-full rounded-2xl border p-4 text-left transition-colors ${choice === o.id ? 'border-sage-deep bg-sage-light' : 'border-ink/15 bg-white hover:border-sage-deep'}`}>
                    <span className="block font-medium">{o.title}</span>
                    <span className="mt-0.5 block text-sm text-muted">{o.text}</span>
                  </button>
                ))}
              </div>

              {choice !== 'chat' && (
                <div className="rounded-2xl bg-white p-4 text-center">
                  <p className="text-sm text-muted">Amount to pay now</p>
                  <p className="font-serif text-4xl text-berry">{formatPrice(payAmount)}</p>
                  <button type="button" onClick={copyAmount} className="mt-1 text-sm underline">{copied ? 'Copied' : 'Copy amount'}</button>
                  {SHOP.paymentName && <p className="mt-2 text-sm">Pay to: <b>{SHOP.paymentName}</b></p>}
                  {qrFailed ? (
                    <p className="mt-4 rounded-xl bg-blush p-3 text-sm">The payment QR is not available right now. Please choose "Chat with customer service first".</p>
                  ) : (
                    <>
                      <img src={SHOP.paymentQr} alt="Payment QR code" onError={() => setQrFailed(true)} className="mx-auto mt-4 w-full max-w-[240px] rounded-xl" />
                      <a href={SHOP.paymentQr} download={qrName} className="btn btn-ghost btn-sm mt-3">Save QR image</a>
                      <p className="mt-3 text-xs text-muted">On a phone? Save the QR image, then open your banking or e-wallet app and scan it from your gallery. Please type the exact amount above.</p>
                    </>
                  )}
                  <p className="mt-3 text-xs text-muted">Delivery fee, if any, is confirmed with you on WhatsApp.</p>
                </div>
              )}
              <p className="text-xs text-muted">Your order is only confirmed after we check your message on WhatsApp.</p>
            </div>
            <div className="border-t border-ink/10 p-5">
              <button type="button" className="btn btn-primary w-full" onClick={sendToWhatsApp} disabled={choice !== 'chat' && qrFailed}>
                {choice === 'chat' ? 'Continue to WhatsApp' : 'I have paid, continue to WhatsApp'}
              </button>
              <button type="button" className="btn btn-ghost mt-2 w-full" onClick={() => setStep('details')}>Back to details</button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
