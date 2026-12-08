import { cn } from "@/lib/utils";

interface SegmentedProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  className?: string;
}

export function Segmented<T extends string>({ value, onChange, options, className }: SegmentedProps<T>) {
  return (
    <div className={cn("inline-flex gap-0.5 rounded-bouton bg-encre-100 p-1", className)}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={cn(
            "rounded-champ px-4 py-2 text-[13px] font-bold transition-colors",
            opt.value === value
              ? "bg-white text-encre-900 shadow-sm"
              : "text-encre-500 hover:text-encre-700",
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
