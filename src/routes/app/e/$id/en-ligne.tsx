import { eventName, shareMessage, shareTitle } from "@/lib/event-family";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { useEditorEvent } from "@/lib/event-editor-context";

/**
 * « Votre page est en ligne » (maquette E4) : l'écran qui suit la publication,
 * après un paiement ou l'activation d'un code.
 */
export const Route = createFileRoute("/app/e/$id/en-ligne")({
  head: () => ({ meta: [{ title: "Votre page est en ligne — MonInvit" }] }),
  validateSearch: (s: Record<string, unknown>) => ({
    /** Montant payé, en F CFA. 0 : activé avec un code. */
    montant: typeof s.montant === "number" ? s.montant : undefined,
    offre: s.offre === "premium" || s.offre === "standard" ? s.offre : undefined,
  }),
  component: PagePubliee,
});

const WHATSAPP = "#1FAF5A";

function PagePubliee() {
  const { event } = useEditorEvent();
  const { id } = Route.useParams();
  const { montant, offre } = Route.useSearch();
  const [copied, setCopied] = useState(false);

  const p1 = event.partner1Name || "";
  const p2 = event.partner2Name || "";
  const names = eventName(event.kind, p1, p2) || "Notre événement";
  const slug = event.slug ?? "";
  const shortUrl = `moninvit.com/e/${slug}`;
  const fullUrl = `https://www.${shortUrl}`;
  const day = event.eventDate ? new Date(`${event.eventDate.slice(0, 10)}T12:00:00`) : null;
  const dateLong = day
    ? day.toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";
  const dateShort = day
    ? `${String(day.getDate()).padStart(2, "0")} · ${String(day.getMonth() + 1).padStart(2, "0")} · ${day.getFullYear()}`
    : "";
  const tier = offre ?? event.tier ?? null;
  const tierName = tier === "premium" ? "Premium" : tier === "standard" ? "Standard" : "";
  const receipt =
    montant === 0
      ? `${tierName ? `${tierName} · ` : ""}activé avec un code`
      : montant
        ? `Paiement de ${montant.toLocaleString("fr-FR")} F${tierName ? ` · ${tierName}` : ""}`
        : "";

  const message = shareMessage(event.kind, p1, p2, fullUrl);
  const whatsappLink = `https://wa.me/?text=${encodeURIComponent(message)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* copie refusée par le navigateur */
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col bg-v3-bg px-5 pb-[max(24px,env(safe-area-inset-bottom))] font-site text-v3-ink">
      <div className="flex h-16 items-center justify-end">
        <Link
          to="/app/e/$id/accueil"
          params={{ id }}
          aria-label="Fermer"
          className="grid size-11 place-items-center rounded-pilule border border-v3-border bg-white"
        >
          <X size={20} strokeWidth={1.9} />
        </Link>
      </div>

      <div className="flex flex-col items-center pt-2 text-center">
        <span
          aria-hidden="true"
          className="grid size-[76px] place-items-center rounded-full bg-framboise-500 text-white"
          style={{ boxShadow: "0 14px 34px -12px rgba(232,32,80,.6)" }}
        >
          <Check size={34} strokeWidth={2.6} />
        </span>
        <h1 className="mt-5 text-[30px] leading-[1.08] font-extrabold tracking-tight">
          Votre page est en ligne
        </h1>
        <p className="mt-2 text-[15.5px] text-v3-muted">
          Vos invités peuvent l'ouvrir dès maintenant.
        </p>
      </div>

      <div className="mt-6 flex items-center gap-2.5 rounded-feuille border border-v3-border bg-white py-2 pr-2 pl-[18px]">
        <b className="min-w-0 flex-1 truncate text-[16px] tracking-tight">{shortUrl}</b>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Lien copié" : "Copier le lien"}
          className="grid size-11 shrink-0 place-items-center rounded-pilule border border-v3-border bg-white"
        >
          {copied ? <Check size={19} strokeWidth={2} /> : <Copy size={19} strokeWidth={1.8} />}
        </button>
      </div>
      <p aria-live="polite" className="mt-1.5 h-5 text-center text-[13px] text-v3-muted">
        {copied ? "Lien copié" : ""}
      </p>

      <p className="mt-3 text-[12px] font-bold tracking-[0.08em] text-v3-muted-light uppercase">
        Ce que vos invités verront dans WhatsApp
      </p>
      <div className="mt-2.5 rounded-[22px] p-3.5" style={{ background: "#E9E2D7" }}>
        <div className="ml-auto max-w-[88%] overflow-hidden rounded-[16px_4px_16px_16px] bg-white shadow-sm">
          {event.heroImageUrl ? (
            <img src={event.heroImageUrl} alt="" className="h-[150px] w-full object-cover" />
          ) : (
            <div className="flex h-[120px] flex-col items-center justify-center bg-v3-ink px-4 text-center text-white">
              <span className="text-[18px] font-bold">{names}</span>
              {dateShort && <span className="mt-1 text-[12px] opacity-80">{dateShort}</span>}
            </div>
          )}
          <div className="px-3 py-2.5" style={{ background: "#F1F8EE" }}>
            <b className="block text-[13.5px]">{shareTitle(event.kind, p1, p2)}</b>
            <span className="text-[12px]" style={{ color: "#5A6B57" }}>
              {[dateLong, event.city].filter(Boolean).join(", ")}
            </span>
            <span className="mt-0.5 block text-[11.5px]" style={{ color: "#7A8A77" }}>
              moninvit.com
            </span>
          </div>
        </div>
      </div>

      <div className="mt-auto flex flex-col gap-2.5 pt-7">
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-14 w-full items-center justify-center gap-2.5 rounded-pilule text-[16px] font-bold text-white"
          style={{ background: WHATSAPP }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6z" />
            <path
              d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.6-2-1-1 1c-1-.4-2-1.4-2.4-2.4l1-1-1-2z"
              fill="currentColor"
              stroke="none"
            />
          </svg>
          Partager sur WhatsApp
        </a>
        <a
          href={`/e/${slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-14 w-full items-center justify-center rounded-pilule border-[1.5px] border-v3-border-soft bg-white text-[16px] font-bold"
        >
          Voir ma page
        </a>
        <Link
          to="/app/e/$id/partage"
          params={{ id }}
          className="flex min-h-11 items-center justify-center text-[14.5px] font-bold underline underline-offset-[3px]"
        >
          Autres façons de partager
        </Link>
        {receipt && <p className="text-center text-[13px] text-v3-muted">{receipt}</p>}
      </div>
    </div>
  );
}
