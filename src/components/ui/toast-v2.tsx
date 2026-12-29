import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { cn, randomId } from "@/lib/utils";

interface Toast {
  id: string;
  message: string;
  undoAction?: () => void;
  duration?: number;
}

let addToastFn: ((toast: Omit<Toast, "id">) => void) | null = null;

export function showToast(message: string, options?: { undoAction?: () => void; duration?: number }) {
  addToastFn?.({ message, ...options });
}

export function ToastProvider() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const removeToast = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((toast: Omit<Toast, "id">) => {
    const id = randomId();
    const duration = toast.duration ?? (toast.undoAction ? 10000 : 4000);
    setToasts((prev) => [...prev, { ...toast, id }]);
    const timer = setTimeout(() => removeToast(id), duration);
    timers.current.set(id, timer);
  }, [removeToast]);

  useEffect(() => {
    addToastFn = addToast;
    return () => { addToastFn = null; };
  }, [addToast]);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-6 z-[100] flex flex-col items-center gap-2 px-4 pointer-events-none">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={() => removeToast(toast.id)} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  const duration = toast.duration ?? (toast.undoAction ? 10000 : 4000);

  return (
    <div
      role="status"
      className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-bouton bg-nuit px-4 py-3 text-white shadow-feuille animate-in slide-in-from-bottom-4"
    >
      <span className="flex-1 text-[13.5px] leading-snug">{toast.message}</span>
      {toast.undoAction && (
        <button
          type="button"
          onClick={() => {
            toast.undoAction?.();
            onDismiss();
          }}
          className="shrink-0 rounded-champ px-3 py-1 text-[13px] font-bold text-framboise-100 transition-colors hover:bg-white/10"
        >
          Annuler
        </button>
      )}
      <button
        type="button"
        onClick={onDismiss}
        className="shrink-0 text-white/60 hover:text-white"
        aria-label="Fermer"
      >
        <X className="size-4" />
      </button>
      {toast.undoAction && (
        <div className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden rounded-b-bouton">
          <div
            className="h-full bg-framboise-500 origin-left"
            style={{ animation: `shrink ${duration}ms linear forwards` }}
          />
        </div>
      )}
    </div>
  );
}
