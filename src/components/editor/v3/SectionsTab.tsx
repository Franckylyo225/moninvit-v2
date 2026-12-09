import type { ReactNode } from "react";
import { Check, ChevronRight, Pencil } from "lucide-react";
import type { Couple } from "@/lib/wedding-store";
import { formatPrice } from "@/lib/offer.functions";
import { GoldDot } from "@/components/organisation/ui";
import { cn } from "@/lib/utils";
import { GroupLabel, Toggle } from "./ui";
import type { EditorApi, SheetKey } from "./types";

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
    edit: "livre-or",
    fallback: false,
  },
  {
    flag: "galleryEnabled",
    title: "Galerie",
    description: "Vos photos en mosaïque",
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
    fallback: false,
  },
  {
    flag: "themeBlockEnabled",
    title: "Thème du mariage",
    description: "Un verset ou une phrase forte",
    anchor: "themeblock",
    edit: "themeblock",
    fallback: false,
  },
];

const isOn = (c: Couple, s: PremiumSection) => (c[s.flag] as boolean | undefined) ?? s.fallback;

export function SectionsTab({ api, onSeePremium }: { api: EditorApi; onSeePremium: () => void }) {
  const { couple, persist, openSheet, reveal, goTo, isPremium, prices } = api;
  const trialCount = PREMIUM_SECTIONS.filter((s) => isOn(couple, s)).length;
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
        <BaseRow title="Réponses des invités" status="Toujours visible" />
      </section>

      {/* Sections Premium */}
      <section>
        <GroupLabel>
          {isPremium ? "Sections Premium" : "Sections Premium · Essayez-les librement"}
        </GroupLabel>
        <div className="mx-4 overflow-hidden rounded-[20px] border border-v3-border bg-white [&>*+*]:border-t [&>*+*]:border-v3-border">
          {PREMIUM_SECTIONS.map((s) => {
            const on = isOn(couple, s);
            return (
              <div key={s.flag} className="flex min-h-[68px] items-center gap-3 py-2.5 pr-3 pl-4">
                <button
                  type="button"
                  onClick={() => (on ? edit(s) : toggle(s, true))}
                  className="min-w-0 flex-1 text-left"
                >
                  <b className="flex items-center gap-1.5 text-[15px] leading-tight">
                    {s.title}
                    {!isPremium && <GoldDot size={16} />}
                  </b>
                  <span
                    className={cn(
                      "mt-0.5 block text-[13px] leading-snug font-semibold",
                      on ? "text-[#1F8A55]" : "text-v3-muted",
                    )}
                  >
                    {on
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
                <Toggle checked={on} onChange={(v) => toggle(s, v)} label={`Afficher ${s.title}`} />
              </div>
            );
          })}
        </div>
      </section>

      {!isPremium && trialCount > 0 && (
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
