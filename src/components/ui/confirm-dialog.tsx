import { useState, useEffect, useCallback, useRef, type ReactNode } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Trash2, Power, ChevronRight, Undo2, Check } from "lucide-react";

/* ─── Types ───────────────────────────────────────────── */

export interface DeleteItem {
  text: string;
}

export interface Alternative {
  label: string;
  description: string;
  onClick: () => void;
}

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  subtitle?: string;
  /** Alias V1 compat pour subtitle */
  description?: string;
  /** Raccourci : 1 = undoable, 2 = requireTyping */
  level?: 1 | 2;
  items?: DeleteItem[];
  note?: string;
  alternative?: Alternative;
  /** Niveau 2 : l'utilisateur doit taper SUPPRIMER */
  requireTyping?: boolean;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Niveau 1 : toast « Annuler » pendant 10 s */
  undoable?: boolean;
  undoTimeout?: number;
  onConfirm: () => void;
  onUndo?: () => void;
  doneMessage?: string;
  icon?: ReactNode;
  destructive?: boolean;
}

/* ─── Composant ───────────────────────────────────────── */

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  subtitle,
  description,
  level,
  items,
  note,
  alternative,
  requireTyping: requireTypingProp = false,
  confirmLabel = "Supprimer",
  cancelLabel = "Annuler",
  undoable: undoableProp = false,
  undoTimeout = 10_000,
  onConfirm,
  onUndo,
  doneMessage,
  icon,
  destructive = true,
}: ConfirmDialogProps) {
  const resolvedSubtitle = subtitle ?? description;
  const requireTyping = level === 2 || requireTypingProp;
  const undoable = level === 1 || undoableProp;

  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState<"ask" | "done">("ask");
  const [progress, setProgress] = useState(100);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(null);
  const startRef = useRef(0);
  const rafRef = useRef<number>(0);

  const canConfirm = !requireTyping || typed.trim().toUpperCase() === "SUPPRIMER";

  useEffect(() => {
    if (open) {
      setTyped("");
      setPhase("ask");
      setProgress(100);
    }
  }, [open]);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const startUndoTimer = useCallback(() => {
    startRef.current = Date.now();
    const tick = () => {
      const elapsed = Date.now() - startRef.current;
      const pct = Math.max(0, 100 - (elapsed / undoTimeout) * 100);
      setProgress(pct);
      if (pct > 0) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    timerRef.current = setTimeout(() => {
      onConfirm();
      onOpenChange(false);
    }, undoTimeout);
  }, [undoTimeout, onConfirm, onOpenChange]);

  const handleConfirm = () => {
    if (!canConfirm) return;
    if (undoable) {
      setPhase("done");
      startUndoTimer();
    } else {
      onConfirm();
      onOpenChange(false);
    }
  };

  const handleUndo = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    onUndo?.();
    onOpenChange(false);
  };

  if (!open) return null;

  /* Toast undo (niveau 1) */
  if (phase === "done" && undoable) {
    return (
      <div className="fixed inset-x-4 bottom-6 z-50">
        <div
          role="status"
          className="relative flex items-center gap-3 rounded-[18px] bg-v3-ink px-4 py-3 font-site text-white"
          style={{ boxShadow: "0 10px 28px rgba(32,26,28,.3)" }}
        >
          <Check className="size-[18px] shrink-0 text-emerald-400" strokeWidth={2.6} />
          <span className="flex-1 text-[14.5px] font-bold">{doneMessage ?? "Supprimé"}</span>
          <button
            type="button"
            onClick={handleUndo}
            className="flex h-11 items-center gap-1.5 rounded-pilule bg-white/12 px-3.5 text-sm font-bold text-white"
          >
            <Undo2 className="size-4" strokeWidth={2.2} />
            Annuler
          </button>
          <span className="absolute inset-x-4 bottom-0 h-[3px] rounded-full bg-white/15">
            <span
              className="block h-[3px] rounded-full bg-framboise-500 transition-none"
              style={{ width: `${progress}%` }}
            />
          </span>
        </div>
      </div>
    );
  }

  /* Dialog principal */
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent
        className="!p-0 !gap-0 !rounded-t-[30px] !rounded-b-none sm:!rounded-[28px] border-0 bg-white font-site text-v3-ink !top-auto !bottom-0 !left-0 !right-0 !translate-x-0 !translate-y-0 sm:!top-[50%] sm:!bottom-auto sm:!left-[50%] sm:!right-auto sm:!translate-x-[-50%] sm:!translate-y-[-50%] sm:max-w-[420px]"
        style={{ boxShadow: "0 -18px 40px rgba(22,17,15,.14)" }}
      >
        <div className="flex justify-center pt-2.5 sm:hidden">
          <span className="h-[5px] w-10 rounded-[5px] bg-[#E0D8D2]" />
        </div>

        <AlertDialogHeader className="px-5 pt-4 pb-0 text-left">
          <div className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-pilule bg-[#FDECEC]">
              {icon ?? <Trash2 className="size-[21px] text-[#B3261E]" strokeWidth={1.8} />}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <AlertDialogTitle className="font-site text-[19px] leading-[24px] font-bold tracking-tight">
                {title}
              </AlertDialogTitle>
              {resolvedSubtitle && (
                <AlertDialogDescription className="text-[13.5px] leading-[19px] font-medium text-v3-muted">
                  {resolvedSubtitle}
                </AlertDialogDescription>
              )}
            </div>
          </div>
        </AlertDialogHeader>

        <div
          className="flex flex-col gap-3.5 px-5 pt-4"
          style={{ paddingBottom: "max(20px, env(safe-area-inset-bottom))" }}
        >
          {items && items.length > 0 && (
            <div className="flex flex-col gap-2 rounded-[16px] bg-v3-bg p-3.5">
              <span className="text-[12.5px] font-extrabold text-v3-ink">Ce qui sera supprimé</span>
              {items.map((item) => (
                <span key={item.text} className="flex items-start gap-2 text-sm leading-[19px]">
                  <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-[#B3261E]" />
                  {item.text}
                </span>
              ))}
            </div>
          )}

          {note && (
            <span className="text-[13px] leading-[18px] font-medium text-v3-muted">{note}</span>
          )}

          {alternative && (
            <button
              type="button"
              onClick={alternative.onClick}
              className="flex items-center gap-3 rounded-[16px] border-[1.5px] border-v3-border-soft p-3"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-v3-bg">
                <Power className="size-[18px]" strokeWidth={1.75} />
              </span>
              <span className="flex flex-1 flex-col text-left">
                <strong className="text-[14.5px]">{alternative.label}</strong>
                <span className="text-[12.5px] leading-[17px] text-v3-muted">
                  {alternative.description}
                </span>
              </span>
              <ChevronRight className="size-[18px] text-v3-muted" strokeWidth={1.75} />
            </button>
          )}

          {requireTyping && (
            <label className="flex flex-col gap-1.5 text-[13px] font-bold text-v3-ink">
              Pour confirmer, tapez SUPPRIMER
              <input
                type="text"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                autoComplete="off"
                autoCapitalize="characters"
                placeholder="SUPPRIMER"
                className="h-12 rounded-[16px] border-[1.5px] border-v3-border-soft px-4 font-site text-base tracking-wide text-v3-ink outline-none focus:border-v3-ink"
              />
            </label>
          )}

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!canConfirm}
              className="h-12 rounded-pilule text-[15px] font-bold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100"
              style={{
                background: canConfirm
                  ? destructive
                    ? "#B3261E"
                    : "var(--framboise)"
                  : destructive
                    ? "#F1D5D5"
                    : "var(--framboise-light)",
                color: canConfirm ? "#FFFFFF" : destructive ? "#B98C8C" : "var(--framboise)",
              }}
            >
              {confirmLabel}
            </button>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="h-12 rounded-pilule border-[1.5px] border-v3-border-soft bg-white text-[15px] font-bold text-v3-ink transition active:scale-[0.98]"
            >
              {cancelLabel}
            </button>
          </div>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
