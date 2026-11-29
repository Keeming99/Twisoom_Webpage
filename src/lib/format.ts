import { SHOP } from './config';

export const formatPrice = (n: number) => `${SHOP.currency} ${Number(n).toFixed(2)}`;

export const PLACEHOLDER_IMAGE = '/placeholder.svg';

/** Today's date as YYYY-MM-DD in the visitor's own time zone. */
export const todayLocal = () => new Date().toLocaleDateString('en-CA');
