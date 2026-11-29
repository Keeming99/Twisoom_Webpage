'use client';

import { useCart } from '@/context/CartContext';

export default function CartToast() {
  const { toast } = useCart();
  if (!toast) return null;
  return (
    <div role="status" className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-sm text-white shadow-lg">
      {toast}
    </div>
  );
}
