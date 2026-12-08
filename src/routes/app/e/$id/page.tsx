import { createFileRoute, Link } from "@tanstack/react-router";
import { Pencil, Eye, Send, Sparkles } from "lucide-react";
import { useEditorEvent } from "../$id";

export const Route = createFileRoute("/app/e/$id/page")({
  head: () => ({ meta: [{ title: "Ma page — MonInvit" }] }),
  component: MaPage,
});

function MaPage() {
  const { event, ceremonies } = useEditorEvent();
  const { id } = Route.useParams();

  const title = event.partner1Name && event.partner2Name
    ? `${event.partner1Name} & ${event.partner2Name}`
    : event.partner1Name || "Mon événement";

  const isMariage = event.family === "mariage";
  const isPremium = event.tier === "premium";

  const eventDate = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const daysUntil = event.eventDate
    ? Math.max(0, Math.ceil((new Date(event.eventDate).getTime() - Date.now()) / 86_400_000))
    : null;

  const premiumSections = [
    event.storyEnabled && "Notre histoire",
    event.galleryEnabled && "Galerie",
    event.dressCodeEnabled && "Dress code",
    event.hasGuestbook && "Livre d'or",
    event.hasOpeningEffect && "Page d'ouverture",
    event.musicEnabled && "Musique",
  ].filter(Boolean);

  return (
    <div className="pb-24">
      {/* Invitation preview */}
      <div className="mx-4 mt-4 overflow-hidden rounded-feuille bg-rose-poudre shadow-sm">
        {/* Theme band placeholder */}
        <div className="h-2 bg-champagne-500/40" />

        <div className="flex flex-col items-center px-6 py-8 text-center">
          <p className="font-marque text-[10px] font-bold uppercase tracking-[0.08em] text-encre-500">
            {isMariage ? "Le mariage de" : event.family === "entreprise" ? "Événement" : "Invitation"}
          </p>
          <h2 className="mt-2 font-titre text-[32px] font-semibold leading-[1.1]">{title}</h2>

          {/* Divider ornament */}
          <div className="mt-3 flex items-center gap-2">
            <span className="h-px w-6 bg-encre-300" />
            <span className="size-1.5 rotate-45 bg-champagne-500" />
            <span className="h-px w-6 bg-encre-300" />
          </div>

          {eventDate && <p className="mt-3 text-[15px] font-bold">{eventDate}</p>}
          {event.city && (
            <p className="text-[12px] uppercase tracking-wider text-encre-500">
              {event.city}
            </p>
          )}

          {/* Hero photo placeholder */}
          <div className="mt-5 flex h-[140px] w-full max-w-[280px] items-center justify-center rounded-carte bg-champagne-500/15">
            {event.heroImageUrl ? (
              <img
                src={event.heroImageUrl}
                alt=""
                className="size-full rounded-carte object-cover"
              />
            ) : (
              <span className="font-marque text-[10px] font-bold uppercase tracking-[0.08em] text-encre-400">
                Votre photo de couple
              </span>
            )}
          </div>

          {/* Countdown */}
          {daysUntil !== null && event.countdownEnabled && (
            <div className="mt-5 flex gap-3">
              {[
                { n: daysUntil, l: "jours" },
                { n: Math.floor((Date.now() / 3_600_000) % 24), l: "heures" },
                { n: Math.floor((Date.now() / 60_000) % 60), l: "min" },
              ].map((u) => (
                <div
                  key={u.l}
                  className="flex flex-col items-center rounded-champ border border-encre-200 bg-white px-3 py-2"
                >
                  <span className="text-[20px] font-bold tabular-nums">{u.n}</span>
                  <span className="text-[10px] uppercase text-encre-500">{u.l}</span>
                </div>
              ))}
            </div>
          )}

          {/* Story section preview */}
          {event.storyEnabled && (
            <p className="mt-5 font-titre text-[20px] font-semibold">
              {event.storyTitle || "Notre histoire"}
            </p>
          )}

          {/* Programme preview */}
          {ceremonies.length > 0 && (
            <div className="mt-5 w-full text-left">
              <p className="text-center font-titre text-[18px] font-semibold">Programme</p>
              <div className="mt-3 flex flex-col gap-2">
                {ceremonies.slice(0, 3).map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between border-b border-encre-100 pb-2"
                  >
                    <span className="text-[14px]">
                      {c.name} · <span className="text-encre-500">{c.venue || "Lieu"}</span>
                    </span>
                    <span className="text-[14px] font-bold">{c.timeStart || ""}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Premium trial badge */}
      {!isPremium && premiumSections.length > 0 && (
        <div className="mx-4 mt-3 flex items-start gap-3 rounded-carte bg-champagne-500/10 px-4 py-3">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-champagne-500" />
          <div className="text-[13px] leading-relaxed text-encre-700">
            <strong>{premiumSections.length} section{premiumSections.length > 1 ? "s" : ""} Premium en essai</strong>
            <span className="text-encre-500"> · visible{premiumSections.length > 1 ? "s" : ""} dans l'aperçu</span>
          </div>
        </div>
      )}

      {/* Action dock */}
      <div className="fixed inset-x-0 bottom-16 z-20 px-4" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="mx-auto flex max-w-xl items-center gap-2.5 rounded-feuille bg-white px-3 py-2.5 shadow-lg ring-1 ring-encre-100">
          <Link
            to="/app/e/$id/edition"
            params={{ id }}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-bouton bg-framboise-500 text-[14px] font-extrabold text-white transition hover:bg-framboise-600"
          >
            <Pencil className="size-4" /> Modifier
          </Link>
          <button
            type="button"
            className="flex h-11 items-center justify-center gap-2 rounded-bouton border-[1.5px] border-encre-200 bg-white px-4 text-[14px] font-bold text-encre-900 transition hover:bg-encre-50"
          >
            <Eye className="size-4" /> Faire relire
          </button>
          <button
            type="button"
            className="flex h-11 items-center justify-center gap-2 rounded-bouton border-[1.5px] border-encre-200 bg-white px-4 text-[14px] font-bold text-encre-900 transition hover:bg-encre-50"
          >
            Publier
          </button>
        </div>
      </div>
    </div>
  );
}
