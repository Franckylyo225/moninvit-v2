import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AppShellDesktopProps {
  sidebar: ReactNode;
  children: ReactNode;
  className?: string;
}

export function AppShellDesktop({ sidebar, children, className }: AppShellDesktopProps) {
  return (
    <div className="flex min-h-dvh bg-greige">
      <aside className="sticky top-0 flex h-dvh w-[248px] shrink-0 flex-col border-r border-encre-100 bg-white">
        {sidebar}
      </aside>
      <main className={cn("flex-1 px-8 py-6", className)}>{children}</main>
    </div>
  );
}
