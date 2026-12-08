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
    if (open) { setTyped(""); setPhase("ask"); setProgress(100); }
  }, [open]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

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
    if (undoable) { setPhase("done"); startUndoTimer(); }
    else { onConfirm(); onOpenChange(false); }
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
        <div role="status" className="relative flex items-center gap-3 rounded-2xl bg-encre-900 px-4 py-3 text-white" style={{ boxShadow: "0 10px 28px rgba(32,26,28,.3)" }}>
          <Check className="size-[18px] shrink-0 text-emerald-400" strokeWidth={2.6} />
          <span className="flex-1 text-[14.5px] font-bold">{doneMessage ?? "Supprimé"}</span>
          <button type="button" onClick={handleUndo} className="flex h-[38px] items-center gap-1.5 rounded-[10px] bg-white/12 px-3 font-extrabold text-sm text-white">
            <Undo2 className="size-4" strokeWidth={2.2} />
            Annuler
          </button>
          <span className="absolute inset-x-4 bottom-0 h-[3px] rounded-full bg-white/15">
            <span className="block h-[3px] rounded-full bg-framboise-500 transition-none" style={{ width: `${progress}%` }} />
          </span>
        </div>
      </div>
    );
  }

  /* Dialog principal */
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="!p-0 !gap-0 !rounded-t-[24px] !rounded-b-none sm:!rounded-[24px] fixed bottom-0 left-0 right-0 sm:relative sm:bottom-auto sm:max-w-[420px] border-0" style={{ boxShadow: "0 -10px 30px rgba(32,26,28,.18)" }}>
        <div className="flex justify-center pt-2.5 sm:hidden">
          <span className="h-[5px] w-10 rounded-full bg-encre-100" />
        </div>

        <AlertDialogHeader className="p-4 pb-0">
          <div className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-erreur-fond">
              {icon ?? <Trash2 className="size-[22px] text-erreur-texte" strokeWidth={1.75} />}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <AlertDialogTitle className="font-titre text-[22px] font-semibold leading-[27px]">{title}</AlertDialogTitle>
              {resolvedSubtitle && <AlertDialogDescription className="text-[13px] leading-[18px] text-encre-500">{resolvedSubtitle}</AlertDialogDescription>}
            </div>
          </div>
        </AlertDialogHeader>

        <div className="flex flex-col gap-3.5 px-4 pt-3.5 pb-5">
          {items && items.length > 0 && (
            <div className="flex flex-col gap-2 rounded-bouton bg-greige p-3">
              <span className="text-[12.5px] font-extrabold text-encre-700">Ce qui sera supprimé</span>
              {items.map((item) => (
                <span key={item.text} className="flex items-start gap-2 text-sm leading-[19px]">
                  <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-erreur" />
                  {item.text}
                </span>
              ))}
            </div>
          )}

          {note && <span className="text-[13px] leading-[18px] text-encre-700">{note}</span>}

          {alternative && (
            <button type="button" onClick={alternative.onClick} className="flex items-center gap-3 rounded-bouton border-[1.5px] border-encre-100 p-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-encre-100">
                <Power className="size-[18px]" strokeWidth={1.75} />
              </span>
              <span className="flex flex-1 flex-col text-left">
                <strong className="text-[14.5px]">{alternative.label}</strong>
                <span className="text-[12.5px] leading-[17px] text-encre-500">{alternative.description}</span>
              </span>
              <ChevronRight className="size-[18px] text-encre-500" strokeWidth={1.75} />
            </button>
          )}

          {requireTyping && (
            <label className="flex flex-col gap-1.5 text-[13px] font-bold text-encre-900">
              Pour confirmer, tapez SUPPRIMER
              <input
                type="text" value={typed} onChange={(e) => setTyped(e.target.value)}
                autoComplete="off" autoCapitalize="characters" placeholder="SUPPRIMER"
                className="h-[50px] rounded-[12px] border-[1.5px] border-encre-100 px-3.5 font-mi-ui text-base tracking-wide text-encre-900 outline-none focus:border-framboise-500 focus:ring-2 focus:ring-framboise-100"
              />
            </label>
          )}

          <div className="flex flex-col gap-2">
            <button type="button" onClick={handleConfirm} disabled={!canConfirm}
              className="h-[52px] rounded-bouton font-extrabold text-base transition-colors disabled:cursor-not-allowed"
              style={{
                background: canConfirm ? (destructive ? "#D33A3A" : "var(--framboise)") : (destructive ? "#F1D5D5" : "var(--framboise-light)"),
                color: canConfirm ? "#FFFFFF" : (destructive ? "#B98C8C" : "var(--framboise)"),
              }}>
              {confirmLabel}
            </button>
            <button type="button" onClick={() => onOpenChange(false)}
              className="h-12 rounded-bouton bg-encre-100 font-extrabold text-[15px] text-encre-900">
              {cancelLabel}
            </button>
          </div>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
