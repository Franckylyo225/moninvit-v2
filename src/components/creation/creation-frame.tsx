import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { LivePhone } from "@/components/creation/live-phone";
import type { CreationDraft } from "@/lib/creation-draft";
import { THEMES } from "@/lib/wedding-theme";
import type { ThemeId } from "@/lib/wedding-store";

const WIDE = "(min-width: 1024px)";

/** Un écran assez large pour le téléphone à côté. Faux sur mobile : rien n'y est chargé. */
export function useWide(): boolean {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(WIDE);
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

/**
 * Le cadre du parcours. Sur téléphone : l'écran du wizard, seul. Sur
 * ordinateur : les questions à gauche, l'invitation qui se compose à droite.
 * Le téléphone reste en place d'un écran à l'autre.
 */
export function CreationFrame({
  draft,
  children,
}: {
  draft: CreationDraft | null | undefined;
  children: ReactNode;
}) {
  const wide = useWide();
  const theme = (draft?.look || draft?.theme) as ThemeId | undefined;
  const def = theme ? THEMES[theme] : null;

  return (
    <div className="v3-app min-h-dvh bg-v3-bg font-site text-v3-ink lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(440px,46%)]">
      <div>
        <div
          className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-5 lg:pt-3"
          style={{ paddingTop: "env(safe-area-inset-top)" }}
        >
          {children}
        </div>
      </div>
      <aside
        className="sticky top-0 hidden h-dvh flex-col items-center justify-center gap-5 overflow-hidden border-l border-v3-border lg:flex"
        style={{
          background:
            "radial-gradient(62% 52% at 50% 44%, rgba(224,30,76,.13), rgba(224,30,76,0) 72%), #ECE5DE",
        }}
        aria-label="Aperçu en direct"
      >
        {wide ? (
          <>
            <Link
              to="/"
              aria-label="MonInvit, retour à l'accueil"
              className="absolute top-5 right-7 inline-flex h-11 items-center"
            >
              <img src="/media/a53d13c7-logo-moninvit.png" alt="MonInvit" className="h-6 w-auto" />
            </Link>
            <LivePhone />
            <p className="inline-flex h-8 items-center gap-2 rounded-pilule bg-white px-3.5 text-[13px] font-bold">
              <i className="size-1.5 rounded-full bg-framboise-500" aria-hidden="true" />
              En direct{def ? ` · ${def.name}` : ""}
            </p>
          </>
        ) : null}
      </aside>
    </div>
  );
}
