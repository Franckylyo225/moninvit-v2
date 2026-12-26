import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

const TARGETS = {
  accueil: { to: "/app/e/$id/accueil", label: "Retour à l'accueil" },
  organisation: { to: "/app/e/$id/organisation", label: "Retour à l'organisation" },
  "plan-de-table": { to: "/app/e/$id/plan-de-table", label: "Retour au plan de table" },
} as const;

export type BackTarget = keyof typeof TARGETS;

/**
 * Bouton retour des pages plein écran de l'espace événement : il remonte
 * toujours vers la page parente, quel que soit le chemin d'arrivée. Sur
 * ordinateur, le menu de gauche le remplace (`side-hides`, styles.css).
 */
export function BackLink({
  id,
  to,
  dark = false,
}: {
  id: string;
  to: BackTarget;
  /** Sur fond sombre (présentation Premium). */
  dark?: boolean;
}) {
  const target = TARGETS[to];
  return (
    <Link
      to={target.to}
      params={{ id }}
      aria-label={target.label}
      className={`${to === "plan-de-table" ? "" : "side-hides"} grid size-11 shrink-0 place-items-center rounded-pilule border transition active:scale-95 ${
        dark ? "border-white/15 bg-white/10 text-white" : "border-v3-border bg-white"
      }`}
    >
      <ChevronLeft size={20} strokeWidth={1.8} />
    </Link>
  );
}
