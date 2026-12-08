import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SiteShellProps {
  header: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function SiteShell({ header, footer, children, className }: SiteShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <header className="sticky top-0 z-40 bg-nuit">
        {header}
      </header>
      <main className={cn("flex-1", className)}>{children}</main>
      {footer && (
        <footer className="bg-nuit text-white">
          {footer}
        </footer>
      )}
    </div>
  );
}
