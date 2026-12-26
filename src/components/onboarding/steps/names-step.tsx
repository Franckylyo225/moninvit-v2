import { cleanLine } from "@/lib/creation-fields";
import { useState, type ReactNode } from "react";
import {
  InkButton,
  WizardDock,
  WizardTitle,
  WizardTop,
  type WizardFamily,
  type WizardPlace,
} from "@/components/onboarding/wizard-ui";
import { cn } from "@/lib/utils";
import { NAME_MAX } from "@/lib/creation-fields";

interface NamesCopy {
  title: string;
  kicker: string;
  first: string;
  firstHint: string;
  second: string;
  secondHint: string;
  /** Mariage : deux prénoms obligatoires, liés par « & ». */
  pair: boolean;
}

export const NAMES_COPY: Record<WizardFamily, NamesCopy> = {
  mariage: {
    title: "Qui se marie ?",
    kicker: "Se marient",
    first: "Prénom de la mariée",
    firstHint: "Aya",
    second: "Prénom du marié",
    secondHint: "Konan",
    pair: true,
  },
  anniversaire: {
    title: "Qui fête son anniversaire ?",
    kicker: "Fête son anniversaire",
    first: "Prénom",
    firstHint: "Mariam",
    second: "Ce que l'on fête (facultatif)",
    secondHint: "Ses 40 ans",
    pair: false,
  },
  bapteme: {
    title: "Qui est à l'honneur ?",
    kicker: "Son baptême",
    first: "Prénom de l'enfant",
    firstHint: "Yanis",
    second: "Âge (facultatif)",
    secondHint: "8 mois",
    pair: false,
  },
  entreprise: {
    title: "Qui organise ?",
    kicker: "Vous invite",
    first: "Nom de l'entreprise",
    firstHint: "Atlantis Partners",
    second: "Nom de l'événement (facultatif)",
    secondHint: "La Nuit des Partenaires",
    pair: false,
  },
  autres: {
    title: "Quel est l'événement ?",
    kicker: "Vous invite",
    first: "Nom de la soirée ou de l'organisateur",
    firstHint: "Soirée Ivoire",
    second: "Sous-titre (facultatif)",
    secondHint: "Gala de fin d'année",
    pair: false,
  },
  hommage: {
    title: "À qui rendez-vous hommage ?",
    kicker: "En souvenir de",
    first: "Prénom et nom",
    firstHint: "Kouassi Yao",
    second: "Dates (facultatif)",
    secondHint: "1948 – 2026",
    pair: false,
  },
};

/** Les noms qui apparaîtront sur la page, avec un aperçu en direct (V3.03). */
export function NamesStep({
  place,
  family,
  initial,
  busy,
  note,
  besidePhone,
  onChange,
  onSubmit,
}: {
  place: WizardPlace;
  family: WizardFamily;
  initial: { first: string; second: string };
  busy?: boolean;
  /** Rappel de ce qui a déjà été choisi, au-dessus de l'aperçu. */
  note?: ReactNode;
  /** Un téléphone en direct est affiché à côté sur grand écran. */
  besidePhone?: boolean;
  /** À chaque frappe : l'aperçu et le brouillon suivent. */
  onChange?: (first: string, second: string) => void;
  onSubmit: (first: string, second: string) => void;
}) {
  const copy = NAMES_COPY[family];

  // Vides par défaut : des prénoms d'exemple pré-remplis finissaient publiés.
  const [first, setFirst] = useState(initial.first);
  const [second, setSecond] = useState(initial.second);
  const change =
    (set: (v: string) => void, pair: (v: string) => [string, string]) => (v: string) => {
      set(v);
      onChange?.(...pair(v));
    };

  const a = cleanLine(first);
  const b = cleanLine(second);
  const valid = copy.pair ? Boolean(a && b) : Boolean(a);
  const shownA = a || copy.firstHint;
  const shownB = b || copy.secondHint;
  const len = (shownA + (copy.pair ? shownB : "")).length;
  const size = copy.pair ? (len > 14 ? 24 : len > 10 ? 28 : 32) : len > 18 ? 26 : 32;

  return (
    <form
      className="flex flex-1 flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid && !busy) onSubmit(a, b);
      }}
    >
      <WizardTop {...place} />
      {note}

      <div
        // Sur ordinateur, le téléphone d'à côté montre déjà la vraie page.
        className={cn(
          besidePhone && "lg:hidden",
          "relative mt-4 flex h-[196px] flex-col items-center justify-center gap-0.5 overflow-hidden rounded-[26px] bg-[#FBE4EA] px-4 text-center",
        )}
        aria-live="polite"
      >
        <span className="text-[10.5px] font-bold tracking-[0.08em] text-[#A3163A] uppercase">
          Aperçu de votre page
        </span>
        {copy.pair ? (
          <span
            className="font-titre leading-[1.1] font-bold break-words"
            style={{ fontSize: size }}
          >
            <span className={a ? "" : "opacity-35"}>{shownA}</span>{" "}
            <span className="font-normal text-[#C6A15B]">&amp;</span>{" "}
            <span className={b ? "" : "opacity-35"}>{shownB}</span>
          </span>
        ) : (
          <>
            {family === "hommage" ? (
              <span className="mt-1 text-[12px] font-semibold tracking-[0.06em] text-v3-muted uppercase">
                {copy.kicker}
              </span>
            ) : null}
            <span
              className={`font-titre leading-[1.1] font-bold break-words ${a ? "" : "opacity-35"}`}
              style={{ fontSize: size }}
            >
              {shownA}
            </span>
            <span className={`text-[15px] font-semibold ${b ? "" : "opacity-35"}`}>{shownB}</span>
          </>
        )}
        {family !== "hommage" ? (
          <span className="mt-1.5 text-[12px] font-semibold tracking-[0.06em] text-v3-muted uppercase">
            {copy.kicker}
          </span>
        ) : null}
        <span className="absolute right-3 bottom-3 inline-flex h-[26px] items-center gap-1.5 rounded-pilule bg-white px-2.5 text-[12px] font-bold">
          <i className="size-1.5 rounded-full bg-framboise-500" aria-hidden="true" />
          En direct
        </span>
      </div>

      <WizardTitle title={copy.title} lead="Tels qu'ils apparaîtront sur l'invitation." />

      <div className="mt-[18px] flex flex-col gap-3.5 pb-4 [&_input]:scroll-mb-28">
        <NameField
          id="n1"
          label={copy.first}
          value={first}
          onChange={change(setFirst, (v) => [v, second])}
          hint={copy.firstHint}
          autoFocus
        />
        <NameField
          id="n2"
          label={copy.second}
          value={second}
          onChange={change(setSecond, (v) => [first, v])}
          hint={copy.secondHint}
        />
      </div>

      <WizardDock>
        <InkButton type="submit" busy={busy} disabled={!valid}>
          Continuer
        </InkButton>
      </WizardDock>
    </form>
  );
}

function NameField({
  id,
  label,
  value,
  onChange,
  hint,
  autoFocus,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint: string;
  autoFocus?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[13px] font-bold text-[#4A423E]">
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={NAME_MAX}
        autoFocus={autoFocus}
        autoComplete="off"
        placeholder={hint}
        className="h-[58px] w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-[18px] text-[17px] font-semibold outline-none placeholder:font-medium placeholder:text-v3-muted-light focus:border-v3-ink"
      />
    </div>
  );
}
