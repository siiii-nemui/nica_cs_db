import { useCallback, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { CircleAlert, CircleCheck } from 'lucide-react';
import { ToastContext } from './toastContext';

type Kind = 'success' | 'error';
interface Toast {
  id: number;
  kind: Kind;
  message: string;
}

const DURATION_MS: Record<Kind, number> = { success: 2500, error: 4500 };
let nextId = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const show = useCallback((kind: Kind, message: string) => {
    const id = nextId++;
    setToasts((current) => [...current, { id, kind, message }]);
    setTimeout(() => setToasts((current) => current.filter((t) => t.id !== id)), DURATION_MS[kind]);
  }, []);

  const api = useMemo(
    () => ({
      success: (message: string) => show('success', message),
      error: (message: string) => show('error', message),
    }),
    [show],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="fixed top-16 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2 px-4 w-full max-w-sm pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-center gap-2 w-full rounded-md border bg-[#1a1a1a] px-3 py-2 text-sm text-gray-200 shadow-lg ${
              t.kind === 'success' ? 'border-emerald-500' : 'border-[#e74c3c]'
            }`}
          >
            {t.kind === 'success' ? (
              <CircleCheck size={18} className="shrink-0 text-emerald-400" />
            ) : (
              <CircleAlert size={18} className="shrink-0 text-[#e74c3c]" />
            )}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
