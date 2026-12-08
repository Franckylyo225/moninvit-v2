import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Clock, MapPin, GripVertical, Plus } from "lucide-react";
import { useEditorEvent } from "../$id";
import type { EditorCeremony } from "@/lib/event.functions";

export const Route = createFileRoute("/app/e/$id/programme")({
  head: () => ({ meta: [{ title: "Programme — MonInvit" }] }),
  component: ProgrammePage,
});

const CEREMONY_TYPES: Record<string, { label: string; color: string }> = {
  civil: { label: "Civil", color: "bg-blue-100 text-blue-700" },
  religieux: { label: "Religieux", color: "bg-purple-100 text-purple-700" },
  reception: { label: "Réception", color: "bg-rose-100 text-rose-700" },
  dot: { label: "Dot", color: "bg-amber-100 text-amber-700" },
  conference: { label: "Conférence", color: "bg-cyan-100 text-cyan-700" },
  cocktail: { label: "Cocktail", color: "bg-pink-100 text-pink-700" },
  autre: { label: "Autre", color: "bg-encre-100 text-encre-600" },
};

function ProgrammePage() {
  const { event, ceremonies } = useEditorEvent();
  const { id } = Route.useParams();

  const isMariage = event.family === "mariage";
  const isEntreprise = event.family === "entreprise";

  const title = event.partner1Name && event.partner2Name
    ? `${event.partner1Name} & ${event.partner2Name}`
    : event.partner1Name || "Mon événement";

  const eventDate = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString("fr-FR", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="px-4 pt-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-titre text-[24px] font-semibold">Programme</h1>
            <p className="text-[13px] text-encre-500">
              {ceremonies.length} {isMariage ? "cérémonie" : "étape"}{ceremonies.length > 1 ? "s" : ""}.
              Glissez pour changer l'ordre : c'est celui de la page.
            </p>
          </div>
          <Link
            to="/app/e/$id/page"
            params={{ id }}
            className="text-[14px] font-bold text-framboise-500"
          >
            Voir sur ma page
          </Link>
        </div>
      </div>

      {/* Ceremony cards */}
      <div className="mt-5 flex flex-col gap-3 px-4">
        {ceremonies.map((c) => (
          <CeremonyCard key={c.id} ceremony={c} isMariage={isMariage} />
        ))}

        {ceremonies.length === 0 && (
          <div className="rounded-carte bg-white px-4 py-10 text-center ring-1 ring-encre-100">
            <p className="text-[14px] text-encre-500">
              {isMariage
                ? "Ajoutez votre première cérémonie : civil, religieux, réception..."
                : isEntreprise
                  ? "Organisez votre agenda : accueil, conférences, déjeuner..."
                  : "Ajoutez les étapes de votre événement."}
            </p>
          </div>
        )}
      </div>

      {/* Add ceremony button */}
      <div className="fixed inset-x-0 bottom-16 z-20 px-4" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="mx-auto max-w-xl">
          <button
            type="button"
            className="flex h-[52px] w-full items-center justify-center gap-2 rounded-bouton bg-framboise-500 text-[16px] font-extrabold text-white transition hover:bg-framboise-600"
          >
            <Plus className="size-5" />
            Ajouter une{" "}
            <span className="underline decoration-framboise-300 underline-offset-2">
              {isMariage ? "cérémonie" : isEntreprise ? "session" : "étape"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

function CeremonyCard({ ceremony, isMariage }: { ceremony: EditorCeremony; isMariage: boolean }) {
  const typeInfo = CEREMONY_TYPES[ceremony.type] || CEREMONY_TYPES.autre;
  const dateStr = ceremony.date
    ? new Date(ceremony.date).toLocaleDateString("fr-FR", {
        weekday: "short",
        day: "numeric",
        month: "short",
      })
    : "";

  return (
    <div className="rounded-carte bg-white px-4 py-4 ring-1 ring-encre-100 transition hover:ring-encre-200">
      <div className="flex items-start gap-3">
        {/* Drag handle */}
        <div className="mt-1 cursor-grab text-encre-300">
          <GripVertical className="size-5" />
        </div>

        <div className="flex-1">
          {/* Type chip */}
          <span className={`inline-block rounded-pilule px-2 py-0.5 text-[11px] font-bold ${typeInfo.color}`}>
            {ceremony.label || typeInfo.label}
          </span>

          {/* Name */}
          <h3 className="mt-1.5 text-[16px] font-bold">{ceremony.name}</h3>

          {/* Date and time */}
          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[13px] text-encre-500">
            {(dateStr || ceremony.timeStart) && (
              <span className="flex items-center gap-1">
                <Clock className="size-3.5" />
                {dateStr}
                {ceremony.timeStart && ` · ${ceremony.timeStart.replace(":", " h ")}`}
              </span>
            )}
            {ceremony.venue && (
              <span className="flex items-center gap-1">
                <MapPin className="size-3.5" />
                {ceremony.venue}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
