import { Check, Loader2, AlertCircle } from "lucide-react";
import type { SaveStatus } from "@/lib/autosave-context";

export function SaveIndicator({ status }: { status: SaveStatus }) {
  if (status === "idle" || status === "pending") return null;

  const config = {
    saving: {
      icon: <Loader2 className="size-3.5 animate-spin" />,
      label: "Enregistrement…",
      cls: "bg-v3-ink text-white",
    },
    saved: {
      icon: <Check className="size-3.5" />,
      label: "Enregistré",
      cls: "bg-[#1F8A55] text-white",
    },
    error: {
      icon: <AlertCircle className="size-3.5" />,
      label: "Échec, réessayez",
      cls: "bg-framboise-700 text-white",
    },
  }[status];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--page-dock-h,0px)+1rem)] z-40 flex justify-center px-4">
      <div
        className={`animate-fade-in inline-flex items-center gap-2 h-8 rounded-pilule px-3.5 font-site text-[12.5px] font-bold shadow-lg ${config.cls}`}
      >
        {config.icon}
        {config.label}
      </div>
    </div>
  );
}
