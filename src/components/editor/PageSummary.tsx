import { useMemo } from "react";
import { Check, ChevronRight, Lock } from "lucide-react";
import { GoldDot } from "@/components/organisation/ui";
import { openingModelMeta } from "@/components/public/opening/types";
import { resolveOpening, type OpeningOffer } from "@/components/public/opening/config";
import { hasMusic } from "@/lib/event-family";
import { invitationChecklist } from "@/lib/invitation-checklist";
import { cn } from "@/lib/utils";
import type { Ceremony, Couple } from "@/lib/wedding-store";

/**
 * « Votre invitation », à droite de l'aperçu sur grand écran : où en est la
 * page, ce qu'il reste à compléter et les choix en place. Même liste que
 * l'onglet Infos (`invitationChecklist`) ; chaque ligne ouvre le même réglage.
 */
export function PageSummary({
  couple,
  ceremonies,
  family,
  themeName,
  openings,
  trial,
  editing,
  onOpen,
}: {
  couple: Couple;
  ceremonies: Ceremony[];
  family: string;
  themeName: string | null;
  openings: OpeningOffer;
  /** Éléments Premium utilisés sans l'offre : visibles dans l'aperçu seulement. */
  trial: string[];
  /** Dans l'éditeur, l'onglet Infos montre déjà ce qui est fait : on garde le reste. */
  editing: boolean;
  onOpen: (target: string) => void;
}) {
  const items = useMemo(
    () => invitationChecklist(couple, ceremonies, family),
    [couple, ceremonies, family],
  );
  const done = items.filter((i) => i.done).length;
  const left = items.length - done;
  const opening = resolveOpening(couple, family, openings);
  const listed = editing ? items.filter((i) => !i.done) : items;
  const photos = couple.galleryImages?.length ?? 0;

  const choices = [
    { label: "Modèle", value: themeName ?? "À choisir", target: "theme" },
    {
      label: "Page d'ouverture",
      value: opening.enabled ? openingModelMeta(opening.model).label : "Aucune",
      target: "effects",
    },
    ...(hasMusic(family)
      ? [
          {
            label: "Musique",
            value: couple.musicEnabled && couple.musicSlug ? "Activée" : "Aucune",
            target: "music",
          },
        ]
      : []),
    // Les pages d'entreprise n'ont pas de galerie.
    ...(family === "entreprise"
      ? []
      : [
          {
            label: "Galerie",
            value: photos === 0 ? "Vide" : `${photos} photo${photos > 1 ? "s" : ""}`,
            target: "gallery",
          },
        ]),
  ];

  return (
    <aside
      aria-label="Votre invitation"
      className="fixed top-16 right-0 bottom-0 z-20 hidden w-[288px] overflow-y-auto overscroll-contain border-l border-v3-border bg-white px-5 pt-5 pb-8 font-site text-v3-ink xl:block"
    >
      <div className="flex items-center gap-2">
        <h2 className="min-w-0 flex-1 text-[18px] font-bold tracking-tight">Votre invitation</h2>
        <span
          className={cn(
            "inline-flex h-[26px] items-center gap-1.5 rounded-pilule px-2.5 text-[12px] font-bold",
            couple.isPublished ? "bg-[#E6F6EC] text-[#1F8A55]" : "bg-[#F1ECE8] text-v3-muted",
          )}
        >
          {couple.isPublished ? (
            <i className="size-[7px] rounded-pilule bg-[#1F8A55]" />
          ) : (
            <Lock size={11} strokeWidth={2.4} aria-hidden="true" />
          )}
          {couple.isPublished ? "En ligne" : "Privée"}
        </span>
      </div>

      <div className="mt-4 rounded-[20px] border border-v3-border p-4">
        <p className="flex items-baseline justify-between">
          <b className="text-[15px]">Préparation</b>
          <b className="text-[15px] text-framboise-600 tabular-nums">
            {done}/{items.length}
          </b>
        </p>
        <div className="mt-2.5 h-2 overflow-hidden rounded-pilule bg-[#F1ECE8]">
          <div
            className="h-full rounded-pilule bg-framboise-500 transition-[width]"
            style={{ width: `${(done / items.length) * 100}%` }}
          />
        </div>
        <p className="mt-2.5 text-[13px] leading-snug text-v3-muted">
          {left === 0
            ? "L'essentiel est complet."
            : left === 1
              ? "Il reste un point à compléter."
              : `Il reste ${left} points à compléter.`}
        </p>
      </div>

      {listed.length > 0 && (
        <h3 className="mt-6 text-[15px] font-bold">{editing ? "À compléter" : "À vérifier"}</h3>
      )}
      <ul className="mt-1">
        {listed.map((i) => (
          <li key={i.key} className="border-b border-[#F1ECE8]">
            <button
              type="button"
              onClick={() => onOpen(i.target)}
              className="-mx-2 flex min-h-11 w-[calc(100%+16px)] items-center gap-3 rounded-[12px] px-2 text-left text-[14px] transition hover:bg-v3-bg"
            >
              <span
                className={cn(
                  "grid size-[22px] shrink-0 place-items-center rounded-pilule",
                  i.done ? "bg-[#E6F6EC] text-[#1F8A55]" : "border-2 border-[#C98A2B]",
                )}
              >
                {i.done && <Check size={13} strokeWidth={3} aria-hidden="true" />}
                <span className="sr-only">{i.done ? "Fait" : "À compléter"}</span>
              </span>
              <span className={cn("min-w-0 flex-1 truncate", !i.done && "font-bold")}>
                {i.title}
              </span>
              <ChevronRight size={16} className="shrink-0 text-v3-muted-light" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>

      <h3 className="mt-6 text-[15px] font-bold">Vos choix</h3>
      <ul className="mt-1">
        {choices.map((c) => (
          <li key={c.label} className="border-b border-[#F1ECE8]">
            <button
              type="button"
              onClick={() => onOpen(c.target)}
              className="-mx-2 flex min-h-11 w-[calc(100%+16px)] items-center gap-3 rounded-[12px] px-2 text-left text-[14px] transition hover:bg-v3-bg"
            >
              <span className="shrink-0 text-v3-muted">{c.label}</span>
              <b className="min-w-0 flex-1 truncate text-right">{c.value}</b>
              <ChevronRight size={16} className="shrink-0 text-v3-muted-light" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>

      {trial.length > 0 && (
        <div className="mt-6 rounded-[20px] border border-[#EFE3CB] bg-[#FDF8EE] p-4">
          <p className="flex items-center gap-2 text-[13.5px] font-bold text-[#8A5718]">
            <GoldDot size={18} />
            En essai dans votre aperçu
          </p>
          <p className="mt-1.5 text-[13px] leading-snug text-v3-muted">
            {trial.join(", ")}. Vos invités {trial.length > 1 ? "les" : "le"} verront avec Premium.
          </p>
          <button
            type="button"
            onClick={() => onOpen("premium")}
            className="mt-3 inline-flex h-11 items-center rounded-pilule bg-v3-ink px-4 text-[13.5px] font-bold text-white transition active:scale-[0.98]"
          >
            Voir Premium
          </button>
        </div>
      )}
    </aside>
  );
}
