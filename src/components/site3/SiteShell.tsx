import * as React from "react";
import { useRouterState } from "@tanstack/react-router";
import "@/styles/site3.css";
import { ShellCss, ShellFooter, ShellHeader } from "./ShellParts";
import { MenuMenu } from "./MenuPart";
import { setupReveal } from "./reveal";
import { StickyCta } from "./StickyCta";

/**
 * Gabarit du site vitrine V3 : en-tête, menu mobile (maquette W00), pied de page.
 * `css` reçoit les règles mobiles générées pour la page.
 */
export function SiteShell({ css, children }: { css?: string; children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const mainRef = React.useRef<HTMLElement>(null);
  // Révélation des sections au défilement, relancée à chaque page.
  React.useEffect(() => {
    if (!mainRef.current) return;
    return setupReveal(mainRef.current);
  }, [pathname]);

  return (
    <div className="site3">
      <style dangerouslySetInnerHTML={{ __html: ShellCss + (css ?? "") }} />
      <Site3Header />
      <main ref={mainRef}>{children}</main>
      <ShellFooter />
      <StickyCta />
    </div>
  );
}

/** En-tête seul (avec son menu mobile), pour les pages qui gardent leur propre mise en page. */
export function Site3Header() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => setOpen(false), [pathname]);
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      <ShellHeader onMenu={() => setOpen(true)} />
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 60,
            background: "#F6F3EF",
            overflowY: "auto",
          }}
        >
          <MenuMenu onMenu={() => setOpen(false)} />
        </div>
      )}
    </>
  );
}
