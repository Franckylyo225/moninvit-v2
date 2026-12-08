import { createFileRoute } from "@tanstack/react-router";
import { useState, useCallback } from "react";
import { Copy, Check, QrCode, ExternalLink } from "lucide-react";
import { useEditorEvent } from "../$id";
import { getSharingData } from "@/lib/event.functions";

export const Route = createFileRoute("/app/e/$id/partage")({
  head: () => ({ meta: [{ title: "Partage — MonInvit" }] }),
  component: PartagePage,
});

type TemplateTab = "invitation" | "relance" | "rappel";

function PartagePage() {
  const { event } = useEditorEvent();
  const { id } = Route.useParams();

  const [sharing, setSharing] = useState<{
    slug: string | null;
    title: string;
    eventDate: string;
    city: string | null;
    family: string;
    tier: string | null;
    isPublished: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [tpl, setTpl] = useState<TemplateTab>("invitation");

  const load = useCallback(async () => {
    const res = await getSharingData({ data: { eventId: id } });
    setSharing(res);
    setLoading(false);
  }, [id]);

  useState(() => { load(); });

  const isMariage = event.family === "mariage";
  const title = event.partner1Name && event.partner2Name
    ? `${event.partner1Name} & ${event.partner2Name}`
    : event.partner1Name || "Événement";

  const slug = sharing?.slug || "votre-evenement";
  const publicUrl = `moninvit.com/e/${slug}`;
  const fullUrl = `https://${publicUrl}`;

  const eventDate = sharing?.eventDate || "";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* noop */ }
  };

  const whatsappLink = `https://wa.me/?text=${encodeURIComponent(`${title} vous invite. Répondez ici : ${fullUrl}`)}`;

  const templates: Record<TemplateTab, string> = {
    invitation: isMariage
      ? `Bonjour {prénom}, nous avons la joie de vous inviter à notre mariage le ${eventDate}. Toutes les informations, et votre réponse, ici : ${fullUrl}`
      : `Bonjour {prénom}, vous êtes invité(e) à ${title} le ${eventDate}. Répondez ici : ${fullUrl}`,
    relance: `Bonsoir {prénom}, ${title} ${isMariage ? "seraient heureux de vous compter parmi eux" : "compte sur votre présence"} le ${eventDate}. Merci de répondre avant le — : ${fullUrl}`,
    rappel: `Bonjour {prénom}, plus que quelques jours avant ${isMariage ? "le mariage" : "l'événement"}. On se retrouve le ${eventDate}. Votre page : ${fullUrl}`,
  };

  if (loading) {
    return (
      <div className="flex min-h-[60dvh] items-center justify-center">
        <div className="size-6 animate-spin rounded-full border-2 border-framboise-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="pb-24">
      <div className="px-4 pt-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-encre-500">
          {title.toUpperCase()} · {sharing?.isPublished ? `En ligne jusqu'au —` : "Brouillon"}
        </p>
        <h1 className="font-titre text-[24px] font-semibold">Partage</h1>
      </div>

      {/* Public link */}
      <div className="mx-4 mt-4 rounded-carte bg-white px-4 py-4 ring-1 ring-encre-100">
        <p className="text-[11px] font-bold uppercase tracking-wider text-encre-500">Lien public</p>
        <p className="mt-1.5 text-[16px] font-bold">{publicUrl}</p>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-bouton bg-framboise-500 text-[14px] font-extrabold text-white transition hover:bg-framboise-600"
          >
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? "Copié" : "Copier le lien"}
          </button>
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-bouton bg-[#25D366] text-[14px] font-extrabold text-white transition hover:bg-[#20BD5A]"
          >
            WhatsApp
          </a>
        </div>
      </div>

      {/* QR Code */}
      <div className="mx-4 mt-3 flex items-center gap-4 rounded-carte bg-white px-4 py-4 ring-1 ring-encre-100">
        <div className="grid size-16 shrink-0 place-items-center rounded-champ border border-encre-200">
          <QrCode className="size-10 text-encre-400" />
        </div>
        <div className="flex-1">
          <p className="text-[14px] font-bold">QR de l'invitation</p>
          <p className="text-[12px] text-encre-500">À imprimer sur les cartes papier, pour les invités qui préfèrent.</p>
          <button type="button" className="mt-1 text-[13px] font-bold text-framboise-500">
            Télécharger en PDF
          </button>
        </div>
      </div>

      {/* WhatsApp preview */}
      <div className="mx-4 mt-4">
        <div className="flex items-center justify-between">
          <h2 className="font-titre text-[18px] font-semibold">Aperçu dans WhatsApp</h2>
          <button type="button" className="text-[13px] font-bold text-framboise-500">Changer</button>
        </div>
        <div className="mt-3 overflow-hidden rounded-carte bg-[#ECE5DD] shadow-sm">
          <div className="mx-auto max-w-[280px] px-3 py-4">
            <div className="overflow-hidden rounded-lg bg-white shadow-sm">
              <div className="h-[120px] bg-champagne-500/20">
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-encre-500">
                    {isMariage ? "Le mariage de" : "Invitation"}
                  </p>
                  <p className="mt-1 font-titre text-[18px] font-semibold">{title}</p>
                  <p className="mt-0.5 text-[11px] font-bold">
                    {event.eventDate ? new Date(event.eventDate).toLocaleDateString("fr-FR", { day: "numeric", month: "numeric", year: "numeric" }) : ""}
                  </p>
                </div>
              </div>
              <div className="px-3 py-2">
                <p className="text-[12px] font-bold">{isMariage ? `Mariage d'${title}` : title} · MonInvit</p>
                <p className="text-[11px] text-encre-500">
                  Invitation {isMariage ? `au mariage du` : `du`} {eventDate}.
                </p>
                <p className="text-[10px] text-[#06C]">moninvit.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Message templates */}
      <div className="mx-4 mt-4">
        <h2 className="font-titre text-[18px] font-semibold">Modèles de message</h2>
        <div className="mt-2 flex gap-2">
          {(["invitation", "relance", "rappel"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTpl(t)}
              className={`rounded-pilule px-3 py-1.5 text-[12px] font-bold transition ${
                tpl === t
                  ? "bg-encre-900 text-white"
                  : "bg-encre-50 text-encre-500 hover:bg-encre-100"
              }`}
            >
              {t === "invitation" ? "Invitation" : t === "relance" ? "Relance" : "Rappel J-3"}
            </button>
          ))}
        </div>
        <div className="mt-3 rounded-carte bg-[#DCF8C6] px-4 py-3 text-[13px] leading-relaxed text-encre-900">
          {templates[tpl]}
        </div>
        <p className="mt-1.5 text-[12px] text-encre-500">
          Le prénom est inséré automatiquement.
        </p>
      </div>

      {/* Proof-reading link */}
      <div className="mx-4 mt-4 rounded-carte bg-white px-4 py-3 ring-1 ring-encre-100">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[14px] font-bold">Lien de relecture</p>
            <p className="text-[12px] text-encre-500">Pour montrer une modification avant qu'elle soit en ligne</p>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="text-[13px] font-bold text-framboise-500"
          >
            Copier
          </button>
        </div>
      </div>
    </div>
  );
}
