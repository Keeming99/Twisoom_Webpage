import { SHOP } from './config';

export const formatPrice = (n: number) => `${SHOP.currency} ${Number(n).toFixed(2)}`;

export const PLACEHOLDER_IMAGE = '/placeholder.svg';

/** Today's date as YYYY-MM-DD in the visitor's own time zone. */
export const todayLocal = () => new Date().toLocaleDateString('en-CA');

/** Today's date (YYYY-MM-DD) in the shop's time zone. */
export const shopToday = () => new Date().toLocaleDateString('en-CA', { timeZone: SHOP.timezone });

const parts = (iso: string) => iso.split('-').map(Number) as [number, number, number];

export function addDays(iso: string, n: number): string {
  const [y, m, d] = parts(iso);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/** Whole days from today (shop time) to the given date. Negative = in the past. */
export function daysFromToday(iso: string): number {
  const [y, m, d] = parts(iso);
  const [ty, tm, td] = parts(shopToday());
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(ty, tm - 1, td)) / 86400000);
}

export function longDate(iso: string): string {
  const [y, m, d] = parts(iso);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  });
}
