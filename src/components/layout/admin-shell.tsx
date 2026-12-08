import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AdminShellProps {
  sidebar: ReactNode;
  children: ReactNode;
  className?: string;
}

export function AdminShell({ sidebar, children, className }: AdminShellProps) {
  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 flex h-dvh w-[248px] shrink-0 flex-col bg-nuit text-white">
        {sidebar}
      </aside>
      <main className={cn("flex-1 bg-greige px-8 py-6", className)}>{children}</main>
    </div>
  );
}
