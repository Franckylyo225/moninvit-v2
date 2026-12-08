import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Info } from "lucide-react";
import { CreerShell, formatXOF } from "@/components/creer/creer-layout";
import type { EventFamily } from "@/server/types";

export const Route = createFileRoute("/creer/date")({
  head: () => ({ meta: [{ title: "Date et lieu — MonInvit" }] }),
  validateSearch: (search: Record<string, unknown>) => ({
    family: (search.family as EventFamily) ?? "mariage",
    name1: (search.name1 as string) ?? "",
    name2: (search.name2 as string) ?? "",
    familyName: (search.familyName as string) ?? undefined,
    brandColor: (search.brandColor as string) ?? undefined,
  }),
  component: CreerDate,
});

const inputClass =
  "h-[50px] w-full rounded-champ border-[1.5px] border-encre-200 bg-white px-3.5 font-ui text-[16px] text-encre-900 outline-none transition placeholder:text-encre-400 focus:border-encre-900 focus:ring-[3px] focus:ring-framboise-500/15";

const FAMILY_LABELS: Partial<Record<EventFamily, string>> = {
  mariage: "Mariage",
  entreprise: "Entreprise",
  anniversaire: "Anniversaire",
  bapteme: "Baptême",
  inauguration: "Inauguration",
  hommage: "Hommage",
  autres: "Autres",
};

function CreerDate() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { family, name1, name2 } = search;

  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00");
  const [city, setCity] = useState("Abidjan");
  const [venue, setVenue] = useState("");
  const [rsvpDate, setRsvpDate] = useState("");

  const title = name1 && name2 ? `${name1} & ${name2}` : name1 || "Votre événement";
  const isMariage = family === "mariage";

  const onlineUntil = date
    ? (() => {
        const d = new Date(date);
        d.setDate(d.getDate() + 21);
        return d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
      })()
    : null;

  const canContinue = date.length > 0;

  const next = () => {
    navigate({
      to: "/creer/theme",
      search: { ...search, date, time, city, venue, rsvpDate },
    });
  };

  return (
    <CreerShell
      step="/creer/date"
      back={`/creer/noms?family=${family}`}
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
          {FAMILY_LABELS[family]} · {title}
        </p>
        <h1 className="font-titre text-[28px] font-semibold leading-[1.2]">Quand et où ?</h1>
        <p className="text-[14px] leading-relaxed text-encre-500">
          {isMariage
            ? "La première cérémonie. Les autres s'ajoutent ensuite dans le programme."
            : "La date et le lieu principaux de votre événement."}
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-bold text-encre-700">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-bold text-encre-700">Heure</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-bold text-encre-700">Ville</label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Abidjan"
            className={inputClass}
            maxLength={100}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-bold text-encre-700">Lieu</label>
          <input
            type="text"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            placeholder={isMariage ? "Mairie de Cocody" : "Salle, hôtel, adresse"}
            className={inputClass}
            maxLength={200}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-bold text-encre-700">Réponses attendues avant le</label>
          <input
            type="date"
            value={rsvpDate}
            onChange={(e) => setRsvpDate(e.target.value)}
            className={inputClass}
          />
          <span className="text-[12.5px] text-encre-500">
            Trois semaines avant, c'est le délai le plus courant.
          </span>
        </div>

        {/* Online duration info */}
        {onlineUntil && (
          <div className="flex items-start gap-3 rounded-carte bg-encre-100 px-4 py-3.5">
            <Info className="mt-0.5 size-5 shrink-0 text-encre-500" />
            <p className="text-[13px] leading-relaxed text-encre-700">
              Votre page restera en ligne jusqu'au{" "}
              <strong>{onlineUntil}</strong> en Standard, 3 semaines après l'événement. En Premium, 12 mois.
            </p>
          </div>
        )}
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
      <span className="text-encre-500">Payé à la publication</span>
      <span className="font-bold">
        {formatXOF(std)}{" "}
        <span className="font-normal text-encre-500">ou</span>{" "}
        <span className="text-champagne-700">{formatXOF(prem)} Premium</span>
      </span>
    </div>
  );
}
