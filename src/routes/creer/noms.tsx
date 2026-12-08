import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowUpDown } from "lucide-react";
import { CreerShell, formatXOF } from "@/components/creer/creer-layout";
import type { EventFamily } from "@/server/types";

export const Route = createFileRoute("/creer/noms")({
  head: () => ({ meta: [{ title: "Les noms — MonInvit" }] }),
  validateSearch: (search: Record<string, unknown>) => ({
    family: (search.family as EventFamily) ?? "mariage",
  }),
  component: CreerNoms,
});

const inputClass =
  "h-[50px] w-full rounded-champ border-[1.5px] border-encre-200 bg-white px-3.5 font-ui text-[16px] text-encre-900 outline-none transition placeholder:text-encre-400 focus:border-encre-900 focus:ring-[3px] focus:ring-framboise-500/15";

const FAMILY_LABELS: Partial<Record<EventFamily, string>> = {
  mariage: "Mariage",
  entreprise: "Événement d'entreprise",
  anniversaire: "Anniversaire",
  bapteme: "Baptême",
  inauguration: "Inauguration",
  hommage: "Hommage",
  autres: "Autres célébrations",
};

function CreerNoms() {
  const { family } = Route.useSearch();
  const navigate = useNavigate();

  if (family === "entreprise") {
    return <EntrepriseVariant family={family} navigate={navigate} />;
  }
  return <MariageVariant family={family} navigate={navigate} />;
}

function MariageVariant({ family, navigate }: { family: EventFamily; navigate: ReturnType<typeof useNavigate> }) {
  const [name1, setName1] = useState("");
  const [name2, setName2] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [swapped, setSwapped] = useState(false);

  const display1 = swapped ? name2 : name1;
  const display2 = swapped ? name1 : name2;
  const preview = [display1 || "...", display2 || "..."].join(" & ");

  const canContinue = name1.trim().length > 0 && name2.trim().length > 0;

  const next = () => {
    navigate({
      to: "/creer/date",
      search: { family, name1: display1, name2: display2, familyName: familyName.trim(), brandColor: "" },
    });
  };

  return (
    <CreerShell
      step="/creer/noms"
      back={`/creer?family=${family}`}
      footer={
        <div className="flex flex-col gap-2.5">
          <PriceBar family={family} />
          <button
            type="button"
            onClick={next}
            disabled={!canContinue}
            className="flex h-[52px] items-center justify-center rounded-bouton bg-framboise-500 text-[16px] font-extrabold text-white transition hover:bg-framboise-600 disabled:opacity-40"
          >
            Continuer
          </button>
        </div>
      }
    >
      <div className="mt-4 flex flex-col gap-2">
        <p className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-encre-500">
          {FAMILY_LABELS[family] ?? "Événement"}
        </p>
        <h1 className="font-titre text-[28px] font-semibold leading-[1.2]">Qui se marie ?</h1>
        <p className="text-[14px] leading-relaxed text-encre-500">
          Les prénoms tels qu'ils apparaitront sur l'invitation.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-bold text-encre-700">Premier prénom</label>
          <input
            type="text"
            value={name1}
            onChange={(e) => setName1(e.target.value)}
            placeholder="Aya"
            className={inputClass}
            maxLength={80}
          />
        </div>

        <button
          type="button"
          onClick={() => setSwapped((v) => !v)}
          className="flex items-center justify-center gap-2 self-center rounded-pilule border border-encre-200 bg-white px-4 py-2 text-[13px] font-bold text-encre-700 transition hover:bg-encre-100/50"
        >
          <ArrowUpDown className="size-4" /> Inverser l'ordre
        </button>

        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-bold text-encre-700">Second prénom</label>
          <input
            type="text"
            value={name2}
            onChange={(e) => setName2(e.target.value)}
            placeholder="Konan"
            className={inputClass}
            maxLength={80}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-bold text-encre-700">
            Nom de famille <span className="font-normal text-encre-500">· facultatif</span>
          </label>
          <input
            type="text"
            value={familyName}
            onChange={(e) => setFamilyName(e.target.value)}
            placeholder="Affiché sous les prénoms"
            className={inputClass}
            maxLength={80}
          />
        </div>

        {/* Preview */}
        <div className="mt-2 overflow-hidden rounded-carte bg-champagne-500/10 px-6 py-6 text-center">
          <p className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-encre-500">
            Aperçu
          </p>
          <p className="mt-3 font-titre text-[28px] font-semibold leading-[1.15] text-framboise-600">
            {preview}
          </p>
          {familyName.trim() && (
            <p className="mt-1 text-[14px] text-encre-500">{familyName.trim()}</p>
          )}
        </div>
      </div>
    </CreerShell>
  );
}

function EntrepriseVariant({ family, navigate }: { family: EventFamily; navigate: ReturnType<typeof useNavigate> }) {
  const [orgName, setOrgName] = useState("");
  const [eventName, setEventName] = useState("");
  const [brandColor, setBrandColor] = useState("#1554A3");

  const canContinue = orgName.trim().length > 0;

  const next = () => {
    navigate({
      to: "/creer/date",
      search: { family, name1: orgName.trim(), name2: eventName.trim(), familyName: "", brandColor },
    });
  };

  return (
    <CreerShell
      step="/creer/noms"
      back={`/creer?family=${family}`}
      footer={
        <div className="flex flex-col gap-2.5">
          <PriceBar family={family} />
          <button
            type="button"
            onClick={next}
            disabled={!canContinue}
            className="flex h-[52px] items-center justify-center rounded-bouton bg-framboise-500 text-[16px] font-extrabold text-white transition hover:bg-framboise-600 disabled:opacity-40"
          >
            Continuer
          </button>
        </div>
      }
    >
      <div className="mt-4 flex flex-col gap-2">
        <p className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-encre-500">
          Événement d'entreprise
        </p>
        <h1 className="font-titre text-[28px] font-semibold leading-[1.2]">Qui organise ?</h1>
        <p className="text-[14px] leading-relaxed text-encre-500">
          Votre logo et votre couleur habillent le thème, même en Standard.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-bold text-encre-700">Nom de l'organisation</label>
          <input
            type="text"
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            placeholder="Atlantis Partners"
            className={inputClass}
            maxLength={120}
          />
        </div>

        {/* Logo upload placeholder */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-bold text-encre-700">Logo</label>
          <div className="flex items-center gap-3 rounded-champ border-[1.5px] border-encre-200 bg-white px-3.5 py-3">
            <div
              className="grid size-10 shrink-0 place-items-center rounded-champ text-[14px] font-bold text-white"
              style={{ background: brandColor }}
            >
              {orgName.trim().slice(0, 2).toUpperCase() || "AB"}
            </div>
            <div className="flex-1">
              <p className="text-[14px] font-bold text-encre-900">Importez votre logo</p>
              <p className="text-[12px] text-encre-500">PNG ou SVG, fond transparent de préférence</p>
            </div>
            <button type="button" className="rounded-pilule border border-encre-200 px-3 py-1.5 text-[13px] font-bold text-encre-700">
              Choisir
            </button>
          </div>
        </div>

        {/* Brand color */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-bold text-encre-700">Couleur de marque</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={brandColor}
              onChange={(e) => setBrandColor(e.target.value)}
              className="size-10 cursor-pointer rounded-full border-0 bg-transparent p-0"
            />
            <div className="flex-1">
              <p className="text-[14px] font-bold text-encre-900">{brandColor.toUpperCase()}</p>
              <p className="text-[12px] text-encre-500">Lue dans votre logo · texte blanc lisible</p>
            </div>
            <button type="button" className="rounded-pilule border border-encre-200 px-3 py-1.5 text-[13px] font-bold text-encre-700">
              Modifier
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-bold text-encre-700">Nom de l'événement</label>
          <input
            type="text"
            value={eventName}
            onChange={(e) => setEventName(e.target.value)}
            placeholder="Séminaire annuel 2026"
            className={inputClass}
            maxLength={120}
          />
        </div>
      </div>
    </CreerShell>
  );
}

function PriceBar({ family }: { family: EventFamily }) {
  const isGridA = family === "mariage" || family === "entreprise";
  const std = isGridA ? 9900 : 3900;
  const prem = isGridA ? 14900 : 6900;
  return (
    <div className="flex items-center justify-between text-[13px]">
      <span className="text-encre-500">{FAMILY_LABELS[family]} · payé à la publication</span>
      <span className="font-bold">
        {formatXOF(std)}{" "}
        <span className="font-normal text-encre-500">ou</span>{" "}
        <span className="text-champagne-700">{formatXOF(prem)} Premium</span>
      </span>
    </div>
  );
}
