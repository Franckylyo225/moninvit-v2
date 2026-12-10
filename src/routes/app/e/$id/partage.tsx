import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Copy, Check, QrCode, Eye } from "lucide-react";
import { useEditorEvent } from "@/lib/event-editor-context";
import { sharingQuery } from "@/lib/event-queries";
import { SharingSkeleton } from "@/components/app/skeletons";
import { BackLink } from "@/components/app/back-link";

export const Route = createFileRoute("/app/e/$id/partage")({
  head: () => ({ meta: [{ title: "Partage — MonInvit" }] }),
  loader: ({ context, params }) => {
    void context.queryClient.prefetchQuery(sharingQuery(params.id));
  },
  component: PartagePage,
});

function PartagePage() {
  const { event } = useEditorEvent();
  const { id } = Route.useParams();

  const { data: sharing, isPending: loading } = useQuery(sharingQuery(id));
  const [copied, setCopied] = useState(false);

  const isMariage = event.family === "mariage";
  const title = event.partner1Name && event.partner2Name
    ? `${event.partner1Name} & ${event.partner2Name}`
    : event.partner1Name || "Événement";

  const slug = sharing?.slug || "votre-evenement";
  const publicUrl = `moninvit.com/e/${slug}`;
  const fullUrl = `https://${publicUrl}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* noop */ }
  };

  const whatsappLink = `https://wa.me/?text=${encodeURIComponent(`${title} vous invite. Répondez ici : ${fullUrl}`)}`;

  if (loading) {
    return <SharingSkeleton />;
  }

  return (
    <div className="px-5 pt-2 pb-12">
      {/* Header */}
      <div className="flex h-16 items-center gap-3">
        <BackLink id={id} to="organisation" />
        <h1 className="flex-1 text-[26px] font-bold tracking-tight">Partager</h1>
        <span className={`inline-flex h-[26px] items-center gap-1.5 rounded-pilule px-2.5 text-[12px] font-bold ${
          sharing?.isPublished
            ? "bg-[#E6F6EC] text-[#1F8A55]"
            : "bg-v3-border text-v3-muted"
        }`}>
          {sharing?.isPublished && (
            <i className="inline-block size-[7px] rounded-pilule bg-[#1F8A55]" />
          )}
          {sharing?.isPublished ? "En ligne" : "Brouillon"}
        </span>
      </div>

      {/* Pas encore en ligne : le lien ne mène nulle part tant que la page n'est pas publiée. */}
      {sharing && !sharing.isPublished && (
        <div className="mt-1.5 mb-3 rounded-feuille border border-v3-border bg-white p-[18px]">
          <b className="block text-[17px] tracking-tight">Votre page n'est pas encore en ligne</b>
          <p className="mt-1 text-[13.5px] leading-relaxed text-v3-muted">
            Publiez-la pour que vos invités puissent l'ouvrir et répondre.
          </p>
          <Link
            to="/app/e/$id/offre"
            params={{ id }}
            search={{ intent: "publish", from: `/app/e/${id}/partage` }}
            className="mt-3.5 flex h-[52px] w-full items-center justify-center rounded-pilule bg-framboise-500 text-[15px] font-bold text-white transition active:scale-[0.98]"
          >
            Publier ma page
          </Link>
        </div>
      )}

      {/* Link card */}
      <div className="mt-1.5 rounded-feuille border border-v3-border bg-white p-[18px]">
        <span className="text-[12.5px] font-semibold text-v3-muted">Votre lien</span>
        <div className="mt-1.5 flex items-center gap-2.5">
          <b className="min-w-0 flex-1 truncate text-[18px] tracking-tight">{publicUrl}</b>
          <button
            type="button"
            onClick={handleCopy}
            className="grid size-11 shrink-0 place-items-center rounded-pilule border border-v3-border bg-white"
            aria-label="Copier le lien"
          >
            {copied ? <Check size={19} strokeWidth={1.8} /> : <Copy size={19} strokeWidth={1.8} />}
          </button>
        </div>

        {/* WhatsApp button */}
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex h-14 w-full items-center justify-center gap-2.5 rounded-pilule text-[16px] font-bold text-white"
          style={{ background: "#1FAF5A" }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6z" />
            <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.6-2-1-1 1c-1-.4-2-1.4-2.4-2.4l1-1-1-2z" fill="currentColor" stroke="none" />
          </svg>
          Envoyer sur WhatsApp
        </a>

        {/* Share grid */}
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {["Facebook", "SMS", "Plus"].map((label) => (
            <button
              key={label}
              type="button"
              className="flex h-11 items-center justify-center rounded-pilule border border-v3-border-soft bg-white text-[14px] font-semibold"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* WhatsApp preview */}
      <h2 className="mt-5 text-[18px] font-bold tracking-tight">
        Ce que vos invités verront
      </h2>
      <div className="mt-2.5 overflow-hidden rounded-[22px] p-3.5" style={{ background: "#E9E2D7" }}>
        <div className="ml-auto max-w-[88%] overflow-hidden rounded-[16px_4px_16px_16px] bg-white shadow-sm">
          <div className="h-[130px] bg-v3-border" />
          <div className="px-3 py-2.5" style={{ background: "#F1F8EE" }}>
            <b className="block text-[13.5px]">
              {isMariage ? `${title} se marient` : title}
            </b>
            <span className="text-[12px]" style={{ color: "#5A6B57" }}>
              {event.eventDate
                ? new Date(event.eventDate).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })
                : ""}
              {" · Confirmez votre présence"}
            </span>
            <span className="mt-0.5 block text-[11.5px]" style={{ color: "#7A8A77" }}>moninvit.com</span>
          </div>
          <div className="px-3 py-2 text-[13.5px]">
            Notre invitation est en ligne, on compte sur vous
            <span className="mt-0.5 block text-right text-[10.5px]" style={{ color: "#7A8A77" }}>19:42 ✓✓</span>
          </div>
        </div>
      </div>

      {/* QR code card */}
      <div className="mt-3.5 flex items-center gap-4 rounded-feuille border border-v3-border bg-white p-4">
        <div className="grid size-[126px] shrink-0 place-items-center rounded-[14px] border border-v3-border p-2">
          <QrCode className="size-20 text-v3-ink" />
        </div>
        <div className="min-w-0 flex-1">
          <b className="text-[16px]">QR code</b>
          <p className="mt-1 text-[13px] text-v3-muted">
            Pour les faire-part papier ou l'accueil le jour J.
          </p>
          <button
            type="button"
            className="mt-3 inline-flex h-10 items-center rounded-pilule border border-v3-border-soft bg-white px-4 text-[14px] font-semibold"
          >
            Télécharger
          </button>
        </div>
      </div>
    </div>
  );
}
