import { ChevronRight, Lock } from "lucide-react";
import { useWedding, type Couple } from "@/lib/wedding-store";
import { mainDate, practicalVisibilityPatch } from "@/lib/page-model";
import { formatPrice } from "@/lib/offer.functions";
import { GoldDot } from "@/components/organisation/ui";
import { cn } from "@/lib/utils";
import { Card, GroupLabel, Note, Toggle } from "./ui";
import type { EditorApi, SheetKey } from "./types";
import { familyCopy, type FamilyCopy } from "@/lib/family-copy";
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
  /** Le nom et la description dépendent du type d'événement (voir `family-copy`). */
  title: (w: FamilyCopy) => string;
  description: (w: FamilyCopy) => string;
  /** Section de l'aperçu (`data-editable`) vers laquelle défiler. */
  anchor: string;
  edit: SheetKey;
  /** Section que certains thèmes n'affichent pas. */
  needs?: keyof ThemeCapabilities;
  /** Valeur quand le champ n'a jamais été réglé. */
  fallback: boolean;
}

const PREMIUM_SECTIONS: PremiumSection[] = [
  {
    flag: "storyEnabled",
    title: (w) => w.storyTitle,
    description: (w) => w.storyDescription,
    anchor: "story",
    edit: "story",
    fallback: true,
  },
  {
    flag: "hasGuestbook",
    title: (w) => w.guestbookTitle,
    description: (w) => w.guestbookDescription,
    anchor: "guestbook",
    edit: "guestbook",
    needs: "guestbook",
    fallback: false,
  },
  {
    flag: "galleryEnabled",
    title: () => "Galerie",
    description: (w) => w.galleryDescription,
    anchor: "gallery",
    edit: "gallery",
    fallback: false,
  },
  {
    flag: "dressCodeEnabled",
    title: (w) => w.dressTitle,
    description: () => "Couleurs et tenue souhaitées",
    anchor: "dress",
    edit: "dress",
    fallback: false,
  },
  {
    flag: "registryEnabled",
    title: (w) => w.registryTitle,
    description: (w) => w.registryDescription,
    anchor: "registry",
    edit: "registry",
    needs: "registry",
    fallback: false,
  },
  {
    flag: "themeBlockEnabled",
    title: (w) => w.themeBlockTitle,
    description: () => "Un verset ou une phrase forte",
    anchor: "themeblock",
    edit: "themeblock",
    needs: "themeBlock",
    fallback: false,
  },
];

const isOn = (c: Couple, s: PremiumSection) => (c[s.flag] as boolean | undefined) ?? s.fallback;

/** Le livre d'or se remplit avec les invités : activé, il compte. */
const isFilled = (c: Couple, s: PremiumSection, family: string) =>
  s.flag === "hasGuestbook" || premiumSectionHasContent(s.flag, { ...c, family });

/**
 * Où en est une section : `todo`, rien n'est rempli ; `visible`, vos invités la
 * voient ; `hidden`, remplie mais masquée.
 */
type SectionState = "todo" | "visible" | "hidden";
const stateOf = (filled: boolean, on: boolean): SectionState =>
  !filled ? "todo" : on ? "visible" : "hidden";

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
 * Une section : toucher la ligne ouvre toujours son réglage. L'interrupteur
 * n'apparaît qu'une fois la section remplie, quand la masquer a un sens.
 */
function SectionRow({
  title,
  detail,
  state,
  trial = false,
  premium = false,
  locked = false,
  onOpen,
  onToggle,
}: {
  title: string;
  detail?: string;
  state: SectionState;
  /** Visible dans l'aperçu seulement, tant que Premium n'est pas pris. */
  trial?: boolean;
  premium?: boolean;
  locked?: boolean;
  onOpen: () => void;
  /** Absent : la section ne se masque pas d'ici. */
  onToggle?: (next: boolean) => void;
}) {
  const label = locked
    ? "Réservé à Premium"
    : state === "todo"
      ? "À compléter"
      : state === "hidden"
        ? "Masquée"
        : trial
          ? "En essai"
          : "Visible";
  const switchable = !locked && state !== "todo" && !!onToggle;
  return (
    <div className="flex min-h-[60px] items-center" data-state={locked ? "locked" : state}>
      <button
        type="button"
        onClick={onOpen}
        className={cn(
          "flex min-h-[60px] min-w-0 flex-1 items-center gap-3 py-2 pl-4 text-left transition active:bg-v3-bg",
          switchable ? "pr-1" : "pr-4",
        )}
      >
        <span className="min-w-0 flex-1">
          <b className="flex items-center gap-1.5 text-[15px] leading-tight">
            {title}
            {premium && <GoldDot size={16} />}
          </b>
          <span className="mt-0.5 block truncate text-[13px] leading-snug font-semibold text-v3-muted">
            <span
              className={cn(
                !locked && state === "todo" && "text-[#9A5B00]",
                state === "visible" && !locked && "text-[#1F8A55]",
              )}
            >
              {label}
            </span>
            {detail && ` · ${detail}`}
          </span>
        </span>
        {locked ? (
          <Lock size={16} strokeWidth={2} className="shrink-0 text-v3-muted" />
        ) : (
          !switchable && <ChevronRight size={18} className="shrink-0 text-v3-muted-light" />
        )}
      </button>
      {switchable && (
        <span className="shrink-0 pr-3">
          <Toggle checked={state === "visible"} onChange={onToggle} label={`Afficher ${title}`} />
        </span>
      )}
    </div>
  );
}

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
        modèle Entreprise dans l'onglet Style pour les ajouter.
      </p>
    );
  }
  return (
    <section>
      <GroupLabel>Sections de votre événement</GroupLabel>
      <Card>
        {ENTREPRISE_SECTIONS.map((s) => {
          const n = (couple[s.key] ?? []).length;
          return (
            <SectionRow
              key={s.key}
              title={s.title}
              premium={!isPremium}
              locked={!isPremium}
              state={n > 0 ? "visible" : "todo"}
              detail={
                !isPremium
                  ? undefined
                  : n > 0
                    ? `${n} ${n > 1 ? s.unit[1] : s.unit[0]}`
                    : s.description
              }
              onOpen={() => (isPremium ? openSheet(s.key) : onSeePremium())}
            />
          );
        })}
      </Card>
      {!isPremium && (
        <Note className="mt-3">
          Votre page reste simple : accueil, programme, accès et réponses. Premium ajoute les
          intervenants, les avantages et les partenaires{premiumPrice ? ` · ${premiumPrice}` : ""}.
        </Note>
      )}
    </section>
  );
}

const UNIT_SHORT = {
  days: "Jours",
  hours: "Heures",
  minutes: "Minutes",
  seconds: "Secondes",
} as const;

export function SectionsTab({ api, onSeePremium }: { api: EditorApi; onSeePremium: () => void }) {
  const { couple, persist, openSheet, reveal, isPremium, prices } = api;
  const { ceremonies } = useWedding();
  const caps = themeCapabilities(couple.theme);
  const words = familyCopy(api.family);
  // Le bloc « Thème du mariage » n'existe que pour les mariages.
  const sections = PREMIUM_SECTIONS.filter(
    (s) =>
      (s.flag !== "themeBlockEnabled" || api.family === "mariage") && (!s.needs || caps[s.needs]),
  );
  // Une section activée mais vide n'apparaît pas sur la page : elle ne compte pas.
  const trialCount = sections.filter(
    (s) => isOn(couple, s) && isFilled(couple, s, api.family),
  ).length;
  const premiumPrice = formatPrice(prices.premium);

  /** Affiche ou masque, et montre tout de suite le résultat dans l'aperçu. */
  const show = (patch: Partial<Couple>, next: boolean, anchor: string) => {
    persist(patch);
    if (next) reveal(anchor);
  };

  // Vide et masquée : on l'active en l'ouvrant, pour qu'elle apparaisse dès
  // qu'elle est remplie. Tant qu'elle est vide, la page ne la montre pas.
  const open = (s: PremiumSection) => {
    if (!isOn(couple, s) && !isFilled(couple, s, api.family)) {
      persist({ [s.flag]: true } as Partial<Couple>);
    }
    openSheet(s.edit);
  };

  const day = mainDate(couple, ceremonies);
  const past = !!day && Date.now() >= new Date(`${day}T00:00:00`).getTime();
  const countdownOn = couple.countdownEnabled !== false;
  const units = couple.countdownUnits?.length
    ? couple.countdownUnits
    : (["days", "hours", "minutes", "seconds"] as const);

  const text = (v: string | null | undefined) => !!v?.trim();
  const practicalCount =
    [
      couple.practicalParking,
      couple.practicalAccommodation,
      couple.practicalContactName || couple.practicalContactPhone,
    ].filter(text).length +
    (couple.practicalCustomFields ?? []).filter((f) => text(f.label) && text(f.value)).length;
  const practicalOn = !!couple.practicalInfoEnabled;

  return (
    <div className="space-y-5">
      <section>
        <GroupLabel>Incluses dans votre page</GroupLabel>
        <Card>
          {caps.countdown && (
            <SectionRow
              title="Compte à rebours"
              state={!day ? "todo" : countdownOn && !past ? "visible" : "hidden"}
              detail={
                !day
                  ? "choisissez d'abord la date"
                  : past
                    ? "la date est passée"
                    : countdownOn
                      ? units.map((u) => UNIT_SHORT[u]).join(", ")
                      : undefined
              }
              onOpen={() => openSheet(day ? "countdown" : "date")}
              onToggle={past ? undefined : (v) => show({ countdownEnabled: v }, v, "countdown")}
            />
          )}
          <SectionRow
            title="Infos pratiques"
            state={stateOf(practicalCount > 0, practicalOn)}
            detail={
              practicalCount > 0
                ? `${practicalCount} information${practicalCount > 1 ? "s" : ""}`
                : "Parking, hébergement, contact"
            }
            onOpen={() => {
              if (!practicalOn && practicalCount === 0) {
                persist(practicalVisibilityPatch(couple, true));
              }
              openSheet("practical");
            }}
            onToggle={(v) => show(practicalVisibilityPatch(couple, v), v, "practical")}
          />
        </Card>
      </section>

      {api.family === "entreprise" && <EntrepriseSections api={api} onSeePremium={onSeePremium} />}

      {api.family !== "entreprise" && (
        <section>
          <GroupLabel>
            {isPremium ? "Sections Premium" : "Sections Premium · Essayez-les librement"}
          </GroupLabel>
          <Card>
            {sections.map((s) => {
              const state = stateOf(isFilled(couple, s, api.family), isOn(couple, s));
              return (
                <SectionRow
                  key={s.flag}
                  title={s.title(words)}
                  premium={!isPremium}
                  trial={!isPremium}
                  state={state}
                  detail={
                    state === "todo"
                      ? s.description(words)
                      : state === "visible" && !isPremium
                        ? "visible dans l'aperçu"
                        : undefined
                  }
                  onOpen={() => open(s)}
                  onToggle={(v) => show({ [s.flag]: v } as Partial<Couple>, v, s.anchor)}
                />
              );
            })}
          </Card>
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
