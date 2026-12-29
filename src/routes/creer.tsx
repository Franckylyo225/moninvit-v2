import {
  createFileRoute,
  Outlet,
  redirect,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { CreationFrame } from "@/components/creation/creation-frame";
import { CreationCatalogCtx } from "@/components/creation/catalog-context";
import { themesForFamily } from "@/components/onboarding/steps/theme-step";
import { getCreationCatalog } from "@/lib/creation.functions";
import { hasStarted, readCreation, updateCreation, useCreation } from "@/lib/creation-draft";
import type { ThemeId } from "@/lib/wedding-store";

const TRIAL = "mi-creation-essai";
const SAVING = "/creer/enregistrement";

/**
 * Créer son invitation sans compte : quatre questions, l'invitation, puis
 * seulement l'inscription. L'interrupteur est côté serveur ; fermé, on retrouve
 * l'ancien parcours.
 */
export const Route = createFileRoute("/creer")({
  loader: async ({ location }) => {
    const search = siteSearch(location.search);
    const entry = /^\/creer(\/evenement)?\/?$/.test(location.pathname);
    const catalog = await getCreationCatalog({ data: { finishing: !entry } }).catch((e) => {
      console.error("[creation] catalogue", e);
      return { mode: "off" as const, prices: {}, themes: [] };
    });
    // Parcours coupé : plus de nouvelle invitation, mais celles commencées se
    // finissent (le navigateur les connaît, voir `useAllowed`).
    if (catalog.mode === "off" && entry)
      throw redirect({ to: "/bienvenue", search, replace: true });
    return catalog;
  },
  staleTime: 60_000,
  head: () => ({
    meta: [
      { title: "Créer mon invitation — MonInvit" },
      { name: "robots", content: "noindex, follow" },
    ],
  }),
  component: CreationLayout,
});

/** Le type et le modèle cliqués suivent jusqu'à la page d'inscription. */
function siteSearch(s: unknown): { type?: string; theme?: string } {
  const { type, theme } = (s ?? {}) as Record<string, unknown>;
  return {
    ...(typeof type === "string" ? { type } : {}),
    ...(typeof theme === "string" ? { theme } : {}),
  };
}

function useAllowed(mode: string, saving: boolean): boolean {
  const navigate = useNavigate();
  const [allowed, setAllowed] = useState(mode === "on");
  useEffect(() => {
    if (mode === "on") setAllowed(true);
    if (mode === "off" && !saving && !allowed) {
      if (window.location.pathname === "/creer/reprendre" || hasStarted(readCreation()))
        setAllowed(true);
      else void navigate({ to: "/bienvenue", replace: true });
    }
    if (mode !== "test" || saving) return;
    let trial = false;
    try {
      // Un lien de reprise vient forcément d'un navigateur déjà à l'essai.
      if (
        new URLSearchParams(window.location.search).get("essai") === "1" ||
        window.location.pathname === "/creer/reprendre"
      )
        localStorage.setItem(TRIAL, "1");
      trial = localStorage.getItem(TRIAL) === "1";
    } catch {
      /* mémoire refusée : pas d'essai */
    }
    // Une invitation déjà commencée se finit, quel que soit l'interrupteur.
    if (trial || hasStarted(readCreation())) setAllowed(true);
    else
      void navigate({
        to: "/bienvenue",
        search: siteSearch(Object.fromEntries(new URLSearchParams(window.location.search))),
        replace: true,
      });
  }, [mode, saving, allowed, navigate]);
  return allowed || saving;
}

function CreationLayout() {
  const catalog = Route.useLoaderData();
  const draft = useCreation();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const allowed = useAllowed(catalog.mode, pathname === SAVING);

  // Le téléphone montre toujours quelque chose : sans choix, le premier thème
  // du type d'événement.
  const family = draft?.family ?? "mariage";
  const list = useMemo(() => themesForFamily(catalog.themes, family).list, [catalog, family]);
  const look = draft?.look;
  const theme = draft?.theme;
  const lookFamily = draft?.lookFamily;
  useEffect(() => {
    // Un type cliqué puis abandonné (retour sans valider) ne suit pas plus loin.
    if (lookFamily && pathname !== "/creer/evenement") updateCreation({ lookFamily: undefined });
  }, [lookFamily, pathname]);
  useEffect(() => {
    // Pendant le choix du type, c'est l'écran qui décide du thème montré.
    if (!draft || list.length === 0 || pathname === "/creer/evenement") return;
    const fits = (id: string | undefined) => !!id && list.includes(id as ThemeId);
    const onTheme = pathname.startsWith("/creer/theme");
    const want = onTheme && fits(look) ? look : fits(theme) ? theme : fits(look) ? look : list[0];
    if (want !== look) updateCreation({ look: want });
  }, [draft, list, look, theme, pathname]);

  // Un thème retiré depuis que le brouillon l'a choisi : on le redemande au lieu
  // d'en montrer un qui ne sera pas enregistré.
  const chosenFamily = draft?.family;
  const gone =
    !!chosenFamily && !!theme && list.length > 0 && !list.includes(theme as ThemeId) && allowed;
  useEffect(() => {
    if (!gone || pathname === SAVING || pathname === "/creer/evenement") return;
    updateCreation({
      theme: "",
      look: list[0],
      preset: { ...readCreation()?.preset, theme: false },
    });
    toast.info("Le thème choisi n'est plus proposé. Choisissez-en un autre.");
  }, [gone, list, pathname]);

  const ready = allowed && draft !== undefined;
  return (
    <CreationCatalogCtx.Provider value={catalog}>
      <CreationFrame draft={draft}>
        {ready ? (
          <Outlet />
        ) : (
          <div className="grid flex-1 place-items-center" aria-busy="true">
            <Loader2 className="size-6 animate-spin text-v3-muted" aria-label="Chargement" />
          </div>
        )}
      </CreationFrame>
    </CreationCatalogCtx.Provider>
  );
}
