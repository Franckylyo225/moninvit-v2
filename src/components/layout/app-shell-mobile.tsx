import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AppShellMobileProps {
  header?: ReactNode;
  tabs?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function AppShellMobile({ header, tabs, children, className }: AppShellMobileProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-greige">
      {header && (
        <header className="sticky top-0 z-30 flex h-14 items-center border-b border-encre-100 bg-white px-4">
          {header}
        </header>
      )}
      <main className={cn("flex-1 px-4 py-5", className)}>{children}</main>
      {tabs && (
        <nav className="sticky bottom-0 z-30 flex h-16 items-center justify-around border-t border-encre-100 bg-white pb-[env(safe-area-inset-bottom)]">
          {tabs}
        </nav>
      )}
    </div>
  );
}
