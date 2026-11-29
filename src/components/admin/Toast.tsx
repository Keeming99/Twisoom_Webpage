'use client';

import { useCallback, useEffect, useState } from 'react';

export type ToastState = { type: 'success' | 'error'; text: string } | null;

export function useToast() {
  const [toast, setToast] = useState<ToastState>(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);
  const show = useCallback((type: 'success' | 'error', text: string) => setToast({ type, text }), []);
  const node = toast ? (
    <div role="status" className={`fixed bottom-6 left-1/2 z-50 max-w-[90vw] -translate-x-1/2 rounded-full px-5 py-3 text-sm text-white shadow-lg ${toast.type === 'success' ? 'bg-sage-deep' : 'bg-red-700'}`}>
      {toast.text}
    </div>
  ) : null;
  return { show, node };
}
