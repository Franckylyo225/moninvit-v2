import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Clock, MapPin, Plus, Eye } from "lucide-react";
import { useEditorEvent } from "@/lib/event-editor-context";
import type { EditorCeremony } from "@/lib/event.functions";
import { BackLink } from "@/components/app/back-link";

export const Route = createFileRoute("/app/e/$id/programme")({
  head: () => ({ meta: [{ title: "Programme — MonInvit" }] }),
  component: ProgrammePage,
});

const CEREMONY_TYPES: Record<string, { label: string; bg: string; text: string }> = {
  civil: { label: "Civil", bg: "bg-[#E6F6EC]", text: "text-[#1F8A55]" },
  religieux: { label: "Religieux", bg: "bg-[#EEF1FB]", text: "text-[#3E66B0]" },
  reception: { label: "Réception", bg: "bg-[#FDF0F3]", text: "text-[#A3163A]" },
  dot: { label: "Dot", bg: "bg-[#FFF4E0]", text: "text-[#9A6512]" },
  conference: { label: "Conférence", bg: "bg-[#E8F6F8]", text: "text-[#1A7A8A]" },
  cocktail: { label: "Cocktail", bg: "bg-[#FDF0F3]", text: "text-[#A3163A]" },
  autre: { label: "Autre", bg: "bg-v3-border", text: "text-v3-muted" },
};

function ProgrammePage() {
  const { event, ceremonies } = useEditorEvent();
  const { id } = Route.useParams();

  const isMariage = event.family === "mariage";
  const isEntreprise = event.family === "entreprise";

  return (
    <div className="px-5 pt-2 pb-12">
      {/* Header */}
      <div className="flex h-16 items-center gap-3">
        <BackLink id={id} to="organisation" />
        <h1 className="flex-1 text-[26px] font-bold tracking-tight">Programme</h1>
        <button
          type="button"
          className="inline-flex h-10 items-center gap-1.5 rounded-pilule border border-v3-border-soft bg-white px-4 text-[14px] font-semibold"
        >
          <Eye size={16} strokeWidth={1.8} />
          Aperçu
        </button>
      </div>
      <p className="mb-4 text-[14px] font-medium text-v3-muted">
        {ceremonies.length} {isMariage ? "cérémonie" : "étape"}
        {ceremonies.length > 1 ? "s" : ""}, dans l'ordre de votre page.
        Maintenez pour réorganiser.
      </p>

      {/* Timeline */}
      <div className="relative flex flex-col gap-3">
        {ceremonies.length > 1 && (
          <span
            aria-hidden="true"
            className="absolute left-[21px] top-[30px] w-0.5 bg-v3-border-soft"
            style={{ bottom: 60 }}
          />
        )}

        {ceremonies.map((c) => (
          <CeremonyCard key={c.id} ceremony={c} isMariage={isMariage} />
        ))}

        {ceremonies.length === 0 && (
          <div className="ml-14 rounded-feuille border border-v3-border bg-white px-4 py-10 text-center">
            <p className="text-[14px] text-v3-muted">
              {isMariage
                ? "Ajoutez votre première cérémonie : civil, religieux, réception..."
                : isEntreprise
                  ? "Organisez votre agenda : accueil, conférences, déjeuner..."
                  : "Ajoutez les étapes de votre événement."}
            </p>
          </div>
        )}

        {/* Add ceremony — dashed */}
        <button
          type="button"
          className="ml-14 flex h-14 items-center justify-center gap-2 rounded-[20px] border-[1.5px] border-dashed border-v3-hover bg-transparent text-[15px] font-bold"
        >
          <Plus size={18} strokeWidth={2.2} />
          Ajouter une {isMariage ? "cérémonie" : isEntreprise ? "session" : "étape"}
        </button>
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
    <div className="relative flex items-start gap-3">
      {/* Timeline dot */}
      <span className="flex w-11 shrink-0 flex-col items-center pt-3.5">
        <span
          className="size-3.5 rounded-pilule bg-v3-ink"
          style={{ border: "3px solid #F6F3EF", boxShadow: "0 0 0 2px #16110F" }}
        />
      </span>

      {/* Card */}
      <div className="min-w-0 flex-1 overflow-hidden rounded-feuille border border-v3-border bg-white">
        {/* Photo header placeholder */}
        <div className="relative h-24 bg-v3-border">
          <span className={`absolute left-3 top-3 inline-flex h-[26px] items-center rounded-pilule px-2.5 text-[12px] font-bold ${typeInfo.bg} ${typeInfo.text}`}>
            {ceremony.label || typeInfo.label}
          </span>
          {/* Drag handle */}
          <span className="absolute right-2.5 top-2.5 text-white/80" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" />
            </svg>
          </span>
        </div>

        <div className="px-3.5 py-3 pb-3.5">
          <b className="text-[16px]">{ceremony.name}</b>
          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[12.5px] font-semibold text-v3-muted">
            {(dateStr || ceremony.timeStart) && (
              <span className="flex items-center gap-1.5">
                <Clock size={14} strokeWidth={1.8} />
                {dateStr}
                {ceremony.timeStart && ` · ${ceremony.timeStart.replace(":", " h ")}`}
              </span>
            )}
          </div>
          {ceremony.venue && (
            <div className="mt-1 flex items-center gap-1.5 text-[12.5px] text-v3-muted">
              <MapPin size={14} strokeWidth={1.8} />
              {ceremony.venue}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
