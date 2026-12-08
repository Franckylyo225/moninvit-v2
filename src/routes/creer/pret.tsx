import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { X, Users, Pencil } from "lucide-react";
import type { EventFamily } from "@/server/types";

export const Route = createFileRoute("/creer/pret")({
  head: () => ({ meta: [{ title: "Votre page est prête — MonInvit" }] }),
  validateSearch: (search: Record<string, unknown>) => ({
    family: (search.family as EventFamily) ?? "mariage",
    name1: (search.name1 as string) ?? "",
    name2: (search.name2 as string) ?? "",
    date: (search.date as string) ?? "",
    city: (search.city as string) ?? "",
    themeId: (search.themeId as string) ?? "",
    venue: (search.venue as string) ?? undefined,
    time: (search.time as string) ?? undefined,
  }),
  component: CreerPret,
});

function CreerPret() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { family, name1, name2, date, city, themeId, venue, time } = search;

  const title = name1 && name2 ? `${name1} & ${name2}` : name1 || "Votre événement";
  const isMariage = family === "mariage";

  const eventDate = date
    ? new Date(date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    : "";

  const eventTime = time
    ? time.replace(":", " h ")
    : "";

  return (
    <div className="flex min-h-dvh flex-col bg-greige font-ui text-encre-900" style={{ maxWidth: 480, margin: "0 auto" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-3">
        <p className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-encre-500">
          Votre page est prête
        </p>
        <Link to="/dashboard" className="flex size-10 items-center justify-center rounded-full text-encre-700">
          <X className="size-5" />
        </Link>
      </div>

      {/* Title */}
      <div className="px-4 pt-4">
        <h1 className="font-titre text-[28px] font-semibold leading-[1.2]">Voici votre invitation.</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-encre-500">
          Telle que vos invités la verront. Rien n'est en ligne tant que vous ne publiez pas.
        </p>
      </div>

      {/* Preview card */}
      <div className="mx-4 mt-6 overflow-hidden rounded-feuille bg-rose-poudre shadow-lg">
        <div className="flex flex-col items-center px-6 py-10 text-center">
          <p className="font-marque text-[10px] font-bold uppercase tracking-[0.08em] text-framboise-700">
            {isMariage ? "Le mariage de" : family === "entreprise" ? "Événement" : "Invitation"}
          </p>
          <h2 className="mt-3 font-titre text-[32px] font-semibold leading-[1.1]">{title}</h2>
          <div className="mt-2 flex items-center gap-1.5 text-[13px] text-encre-500">
            <span className="size-1 rounded-full bg-champagne-500" />
          </div>
          {eventDate && (
            <p className="mt-3 text-[15px] font-bold">{eventDate}</p>
          )}
          {city && (
            <p className="text-[13px] uppercase tracking-wider text-encre-500">{city}{venue ? ` · ${venue}` : ""}</p>
          )}

          {/* Photo placeholder */}
          <div className="mt-6 flex h-[120px] w-full max-w-[200px] items-center justify-center rounded-carte bg-champagne-500/15">
            <span className="font-marque text-[10px] font-bold uppercase tracking-[0.08em] text-encre-400">
              Votre photo
            </span>
          </div>

          {/* Programme preview */}
          <div className="mt-6 w-full text-left">
            <p className="text-center text-[16px] font-bold">Programme</p>
            <div className="mt-3 flex flex-col gap-2">
              {isMariage ? (
                <>
                  <ProgramLine label="Mariage civil" venue={venue || "Lieu"} time={eventTime || "10 h"} />
                  <ProgramLine label="Réception" venue="Lieu" time="19 h" />
                </>
              ) : (
                <ProgramLine label={name1 || "Événement"} venue={venue || "Lieu"} time={eventTime || "10 h"} />
              )}
            </div>
          </div>

          {/* RSVP button preview */}
          <button
            type="button"
            disabled
            className="mt-6 flex h-11 items-center justify-center rounded-pilule bg-encre-900 px-6 text-[14px] font-bold text-white"
          >
            Je confirme ma présence
          </button>
        </div>
      </div>

      {/* Action buttons */}
      <div className="mt-auto px-4 pb-5 pt-6">
        <Link
          to="/dashboard"
          className="flex h-[52px] items-center justify-center rounded-bouton bg-framboise-500 text-[16px] font-extrabold text-white transition hover:bg-framboise-600"
        >
          Personnaliser
        </Link>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Link
            to="/dashboard"
            className="flex h-11 items-center justify-center gap-2 rounded-bouton border-[1.5px] border-encre-200 bg-white text-[14px] font-bold text-encre-900"
          >
            <Users className="size-4" /> Ajouter des invités
          </Link>
          <Link
            to="/dashboard"
            className="flex h-11 items-center justify-center gap-2 rounded-bouton border-[1.5px] border-encre-200 bg-white text-[14px] font-bold text-encre-900"
          >
            <Pencil className="size-4" /> Publier
          </Link>
        </div>
      </div>
    </div>
  );
}

function ProgramLine({ label, venue, time }: { label: string; venue: string; time: string }) {
  return (
    <div className="flex items-center justify-between border-b border-encre-100 pb-2">
      <span className="text-[14px]">
        {label} · <span className="text-encre-500">{venue}</span>
      </span>
      <span className="text-[14px] font-bold">{time}</span>
    </div>
  );
}
