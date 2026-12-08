import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  className?: string;
}

export function Stepper({ value, onChange, min = 0, max = Infinity, className }: StepperProps) {
  return (
    <div className={cn("inline-flex items-center gap-1", className)}>
      <button
        type="button"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="flex size-10 items-center justify-center rounded-champ border border-encre-100 text-encre-700 transition-colors hover:bg-encre-100/60 disabled:opacity-40 disabled:cursor-not-allowed"
        aria-label="Diminuer"
      >
        <Minus className="size-4" />
      </button>
      <span className="min-w-[40px] text-center font-titre text-lg tabular-nums text-encre-900">
        {value}
      </span>
      <button
        type="button"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="flex size-10 items-center justify-center rounded-champ border border-encre-100 text-encre-700 transition-colors hover:bg-encre-100/60 disabled:opacity-40 disabled:cursor-not-allowed"
        aria-label="Augmenter"
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
