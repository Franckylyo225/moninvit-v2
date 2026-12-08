import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface ChipProps {
  children: ReactNode;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}

export function Chip({ children, active = false, onClick, className }: ChipProps) {
  const Tag = onClick ? "button" : "span";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pilule px-3 py-1.5 text-[13px] font-semibold transition-colors",
        active
          ? "bg-framboise-500 text-white"
          : "bg-encre-100 text-encre-700 hover:bg-encre-100/70",
        onClick && "cursor-pointer",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
