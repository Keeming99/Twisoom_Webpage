'use client';

export default function QuantityStepper({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const btn = 'flex h-9 w-9 items-center justify-center rounded-full text-lg text-ink hover:bg-blush disabled:opacity-40';
  return (
    <div className="inline-flex items-center rounded-full border border-ink/15 bg-white" role="group" aria-label="Quantity">
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">-</button>
      <span className="w-8 text-center text-sm font-medium" aria-live="polite">{value}</span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= 99} aria-label="Increase quantity">+</button>
    </div>
  );
}
