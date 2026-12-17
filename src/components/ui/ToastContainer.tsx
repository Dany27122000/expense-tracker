'use client';

import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { useToastStore } from '@/store/useToastStore';

export function ToastContainer() {
  const toasts = useToastStore((state) => state.toasts);
  const removeToast = useToastStore((state) => state.removeToast);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center justify-between gap-3 rounded-lg border-2 bg-white px-4 py-3.5 shadow-lg text-sm font-medium text-zinc-900 transition-all ${
            toast.variant === 'error' ? 'border-rose-500' : 'border-emerald-500'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {toast.variant === 'error' ? (
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => removeToast(toast.id)}
            aria-label="Закрыть уведомление"
            className="cursor-pointer text-zinc-400 hover:text-zinc-900 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
