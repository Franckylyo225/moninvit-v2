import type { ReactNode } from "react";
import { Check, ChevronRight, Lock, Pencil } from "lucide-react";
import type { Couple } from "@/lib/wedding-store";
import { formatPrice } from "@/lib/offer.functions";
import { GoldDot } from "@/components/organisation/ui";
import { cn } from "@/lib/utils";
import { GroupLabel, Toggle } from "./ui";
import type { EditorApi, SheetKey } from "./types";
import { familyCopy } from "@/lib/family-copy";
import { premiumSectionHasContent } from "@/lib/offers";
import { themeCapabilities, type ThemeCapabilities } from "@/lib/theme-capabilities";

type FlagKey =
  | "storyEnabled"
  | "hasGuestbook"
  | "galleryEnabled"
  | "dressCodeEnabled"
  | "registryEnabled"
  | "themeBlockEnabled";

interface PremiumSection {
  flag: FlagKey;
  title: string;
  description: string;
  /** Section de l'aperçu (`data-editable`) vers laquelle défiler. */
  anchor?: string;
  edit: SheetKey | "livre-or";
  /** Section que certains thèmes n'affichent pas. */
  needs?: keyof ThemeCapabilities;
  /** Valeur quand le champ n'a jamais été réglé. */
  fallback: boolean;
}

const PREMIUM_SECTIONS: PremiumSection[] = [
  {
    flag: "storyEnabled",
    title: "Notre histoire",
    description: "La rencontre, la demande",
    anchor: "story",
    edit: "story",
    fallback: true,
  },
  {
    flag: "hasGuestbook",
    title: "Livre d'or",
    description: "Les mots de vos invités, pour vous seuls",
    anchor: "guestbook",
    edit: "livre-or",
    needs: "guestbook",
    fallback: false,
  },
  {
    flag: "galleryEnabled",
    title: "Galerie",
    description: "Vos photos en grand, en mosaïque ou en défilement",
    anchor: "gallery",
    edit: "gallery",
    fallback: false,
  },
  {
    flag: "dressCodeEnabled",
    title: "Dress code",
    description: "Couleurs et tenue souhaitées",
    anchor: "dress",
    edit: "dress",
    fallback: false,
  },
  {
    flag: "registryEnabled",
    title: "Liste de mariage",
    description: "Boutiques et liens de vos cadeaux",
    anchor: "registry",
    edit: "registry",
    needs: "registry",
    fallback: false,
  },
  {
    flag: "themeBlockEnabled",
    title: "Thème du mariage",
    description: "Un verset ou une phrase forte",
    anchor: "themeblock",
    edit: "themeblock",
    needs: "themeBlock",
    fallback: false,
  },
];

const isOn = (c: Couple, s: PremiumSection) => (c[s.flag] as boolean | undefined) ?? s.fallback;

/** Le livre d'or se remplit avec les invités : activé, il compte. */
const isFilled = (c: Couple, s: PremiumSection) =>
  s.flag === "hasGuestbook" ||
  premiumSectionHasContent(s.flag, c as unknown as Record<string, unknown>);

const ENTREPRISE_SECTIONS = [
  {
    key: "speakers",
    title: "Intervenants",
    unit: ["intervenant", "intervenants"],
    description: "Qui prend la parole, et quand",
  },
  {
    key: "perks",
    title: "Avantages invités",
    unit: ["avantage", "avantages"],
    description: "Ce que vos invités obtiennent",
  },
  {
    key: "partners",
    title: "Partenaires",
    unit: ["partenaire", "partenaires"],
    description: "Les marques qui vous accompagnent",
  },
] as const;

/**
 * Événements d'entreprise : une page simple pour tous. Intervenants, avantages
 * et partenaires se renseignent avec Premium ; sans Premium, la ligne mène à
 * l'offre au lieu de s'ouvrir.
 */
function EntrepriseSections({ api, onSeePremium }: { api: EditorApi; onSeePremium: () => void }) {
  const { couple, openSheet, isPremium, prices } = api;
  const premiumPrice = formatPrice(prices.premium);
  // Un modèle d'une autre famille n'a pas de place pour ces sections.
  if (!themeCapabilities(couple.theme).business) {
    return (
      <p className="mx-4 rounded-[20px] bg-v3-bg px-4 py-3.5 text-[13.5px] leading-snug font-semibold text-v3-muted">
        Le modèle choisi n'affiche ni intervenants, ni avantages, ni partenaires. Choisissez un
        modèle Entreprise dans l'onglet Thème pour les ajouter.
      </p>
    );
  }
  return (
    <section>
      <GroupLabel>Sections de votre événement</GroupLabel>
      <div className="mx-4 overflow-hidden rounded-[20px] border border-v3-border bg-white [&>*+*]:border-t [&>*+*]:border-v3-border">
        {ENTREPRISE_SECTIONS.map((s) => {
          const n = (couple[s.key] ?? []).length;
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => (isPremium ? openSheet(s.key) : onSeePremium())}
              className="flex min-h-[68px] w-full items-center gap-3 py-2.5 pr-4 pl-4 text-left"
            >
              <span className="min-w-0 flex-1">
                <b className="flex items-center gap-1.5 text-[15px] leading-tight">
                  {s.title}
                  {!isPremium && <GoldDot size={16} />}
                </b>
                <span
                  className={cn(
                    "mt-0.5 block text-[13px] leading-snug font-semibold",
                    isPremium && n > 0 ? "text-[#1F8A55]" : "text-v3-muted",
                  )}
                >
                  {!isPremium
                    ? "Réservé à Premium"
                    : n > 0
                      ? `${n} ${n > 1 ? s.unit[1] : s.unit[0]}`
                      : s.description}
                </span>
              </span>
              {isPremium ? (
                <Pencil size={16} strokeWidth={2} className="shrink-0 text-v3-muted" />
              ) : (
                <Lock size={16} strokeWidth={2} className="shrink-0 text-v3-muted" />
              )}
            </button>
          );
        })}
      </div>
      {!isPremium && (
        <p className="mx-4 mt-3 text-[13px] leading-snug font-semibold text-v3-muted">
          Votre page reste simple : accueil, programme, accès et réponses. Premium ajoute les
          intervenants, les avantages et les partenaires{premiumPrice ? ` · ${premiumPrice}` : ""}.
        </p>
      )}
    </section>
  );
}

export function SectionsTab({ api, onSeePremium }: { api: EditorApi; onSeePremium: () => void }) {
  const { couple, persist, openSheet, reveal, goTo, isPremium, prices } = api;
  const caps = themeCapabilities(couple.theme);
  // Le bloc « Thème du mariage » n'existe que pour les mariages.
  const sections = PREMIUM_SECTIONS.filter(
    (s) =>
      (s.flag !== "themeBlockEnabled" || api.family === "mariage") && (!s.needs || caps[s.needs]),
  );
  // Une section activée mais vide n'apparaît pas sur la page : elle ne compte pas.
  const trialCount = sections.filter((s) => isOn(couple, s) && isFilled(couple, s)).length;
  const premiumPrice = formatPrice(prices.premium);

  const toggle = (s: PremiumSection, next: boolean) => {
    persist({ [s.flag]: next } as Partial<Couple>);
    // On montre tout de suite le résultat dans l'aperçu.
    if (next && s.anchor) reveal(s.anchor);
  };

  const edit = (s: PremiumSection) => {
    if (s.edit === "livre-or") goTo("livre-or");
    else openSheet(s.edit);
  };

  return (
    <div className="space-y-5">
      {/* Sections de base */}
      <section className="mx-4 overflow-hidden rounded-[20px] bg-v3-bg pb-1.5">
        <div className="flex items-center gap-2 px-4 pt-3.5 pb-1.5">
          <Check size={16} strokeWidth={2.6} className="text-[#1F8A55]" />
          <b className="text-[15px]">4 sections de base</b>
        </div>
        <BaseRow title="Accueil et prénoms" onClick={() => openSheet("names")} />
        <BaseRow title="Programme" onClick={() => goTo("programme")} />
        <BaseRow
          title="Infos pratiques"
          status={couple.practicalInfoEnabled ? undefined : "Masquées"}
          onClick={() => {
            if (couple.practicalInfoEnabled) reveal("practical");
            openSheet("practical");
          }}
        />
        <BaseRow
          title="Réponses des invités"
          status={couple.rsvpEnabled ? undefined : "Désactivées"}
          onClick={() => goTo("reponses")}
        />
      </section>

      {api.family === "entreprise" && <EntrepriseSections api={api} onSeePremium={onSeePremium} />}

      {/* Sections Premium */}
      {api.family !== "entreprise" && (
        <section>
          <GroupLabel>
            {isPremium ? "Sections Premium" : "Sections Premium · Essayez-les librement"}
          </GroupLabel>
          <div className="mx-4 overflow-hidden rounded-[20px] border border-v3-border bg-white [&>*+*]:border-t [&>*+*]:border-v3-border">
            {sections.map((s) => {
              const on = isOn(couple, s);
              const empty = on && !isFilled(couple, s);
              return (
                <div key={s.flag} className="flex min-h-[68px] items-center gap-3 py-2.5 pr-3 pl-4">
                  <button
                    type="button"
                    onClick={() => (on ? edit(s) : toggle(s, true))}
                    className="min-w-0 flex-1 text-left"
                  >
                    <b className="flex items-center gap-1.5 text-[15px] leading-tight">
                      {s.flag === "registryEnabled"
                        ? familyCopy(api.family).registryTitle
                        : s.flag === "themeBlockEnabled"
                          ? familyCopy(api.family).themeBlockTitle
                          : s.title}
                      {!isPremium && <GoldDot size={16} />}
                    </b>
                    <span
                      className={cn(
                        "mt-0.5 block text-[13px] leading-snug font-semibold",
                        empty ? "text-[#9A5B00]" : on ? "text-[#1F8A55]" : "text-v3-muted",
                      )}
                    >
                      {empty
                        ? "À compléter · masquée tant qu'elle est vide"
                        : on
                          ? isPremium
                            ? "Visible sur votre page"
                            : "En essai · visible dans l'aperçu"
                          : s.description}
                    </span>
                  </button>
                  {on && (
                    <button
                      type="button"
                      onClick={() => edit(s)}
                      aria-label={`Modifier ${s.title}`}
                      className="grid size-11 shrink-0 place-items-center rounded-pilule bg-v3-bg text-v3-ink transition active:scale-95"
                    >
                      <Pencil size={16} strokeWidth={2} />
                    </button>
                  )}
                  <Toggle
                    checked={on}
                    onChange={(v) => toggle(s, v)}
                    label={`Afficher ${s.title}`}
                  />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {!isPremium && api.family !== "entreprise" && trialCount > 0 && (
        <div className="mx-4 flex items-center gap-3 rounded-[20px] bg-v3-ink p-4 text-white">
          <div className="min-w-0 flex-1">
            <b className="block text-[14.5px] leading-tight">
              {trialCount} section{trialCount > 1 ? "s" : ""} en essai
            </b>
            <span className="mt-0.5 block text-[12.5px] font-semibold text-white/70">
              Incluses dans Premium{premiumPrice ? ` · ${premiumPrice}` : ""}
            </span>
          </div>
          <button
            type="button"
            onClick={onSeePremium}
            className="inline-flex h-11 shrink-0 items-center rounded-pilule bg-white px-4 text-[14px] font-bold text-v3-ink transition active:scale-[0.97]"
          >
            Voir Premium
          </button>
        </div>
      )}
    </div>
  );
}

function BaseRow({
  title,
  status,
  onClick,
}: {
  title: string;
  status?: ReactNode;
  onClick?: () => void;
}) {
  const inner = (
    <>
      <span className="flex-1 text-[14.5px] font-semibold">{title}</span>
      {status && <span className="text-[12.5px] font-semibold text-v3-muted">{status}</span>}
      {onClick && <ChevronRight size={17} className="text-v3-muted-light" />}
    </>
  );
  if (!onClick) return <div className="flex min-h-11 items-center gap-2 px-4">{inner}</div>;
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-11 w-full items-center gap-2 px-4 text-left last:pb-1"
    >
      {inner}
    </button>
  );
}
