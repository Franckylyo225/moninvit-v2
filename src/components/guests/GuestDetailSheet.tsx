import { X, Phone, Users, MessageCircle, Send } from "lucide-react";
import type { Guest, RsvpRow, EditorCeremony } from "@/lib/event.functions";

interface GuestDetailSheetProps {
  guest: Guest;
  rsvps: RsvpRow[];
  ceremonies: EditorCeremony[];
  eventSlug: string | null;
  eventTitle: string;
  eventDate: string;
  onClose: () => void;
  onEdit: () => void;
}

const GUEST_TYPES: Record<string, string> = {
  parent_mariee: "Famille de la mariée",
  parent_marie: "Famille du marié",
  ami_mariee: "Amis d'elle",
  ami_marie: "Amis de lui",
  collegue_mariee: "Collègues d'elle",
  collegue_marie: "Collègues de lui",
  vip: "VIP",
  intervenant: "Intervenant",
  partenaire: "Partenaire",
  autre: "Autre",
};

export function GuestDetailSheet({
  guest,
  rsvps,
  ceremonies,
  eventSlug,
  eventTitle,
  eventDate,
  onClose,
  onEdit,
}: GuestDetailSheetProps) {
  const guestRsvps = rsvps.filter((r) => r.guestId === guest.id);
  const hasResponded = guestRsvps.length > 0;
  const isAttending = guestRsvps.some((r) => r.attending);
  const companions = guestRsvps.reduce((a, r) => a + (r.attending ? r.companions : 0), 0);
  const personCount = isAttending ? 1 + companions : 0;

  const statusLabel = !hasResponded ? "En attente de réponse" : isAttending ? "Vient" : "Ne vient pas";
  const statusColor = !hasResponded
    ? "bg-amber-100 text-amber-700"
    : isAttending
      ? "bg-green-100 text-green-700"
      : "bg-red-100 text-red-700";

  const phone = guest.phone || "";
  const maskedPhone = phone
    ? phone.slice(0, 10) + " •• •• " + phone.slice(-2)
    : "—";

  const group = GUEST_TYPES[guest.guestType] || guest.groupName || "—";

  const history: Array<{ label: string; date: string }> = [];
  const invitedDate = new Date(guest.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  history.push({ label: "Invitation envoyée sur WhatsApp", date: invitedDate });
  if (!hasResponded) {
    history.push({ label: "Pas de réponse à ce jour", date: new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) });
    history.push({ label: "Relance prête à envoyer", date: "aujourd'hui" });
  } else {
    const rsvpDate = new Date(guestRsvps[0].createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
    history.push({ label: isAttending ? "Présence confirmée" : "A décliné l'invitation", date: rsvpDate });
  }

  const firstName = guest.name.split(" ")[0];
  const publicUrl = eventSlug ? `moninvit.com/e/${eventSlug}` : "";
  const whatsappMessage = !hasResponded
    ? `Bonsoir ${firstName}, ${eventTitle} seraient heureux de vous compter parmi eux le ${eventDate}. Merci de répondre avant le — : ${publicUrl}`
    : "";
  const whatsappLink = phone
    ? `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(whatsappMessage)}`
    : "";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={onClose}>
      <div
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-feuille bg-greige"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-5 pb-2 pt-5">
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <div className="grid size-12 shrink-0 place-items-center rounded-full bg-encre-100 text-[14px] font-bold text-encre-600">
                {guest.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h2 className="font-titre text-[22px] font-semibold">{guest.name}</h2>
                <span className={`mt-0.5 inline-block rounded-pilule px-2 py-0.5 text-[11px] font-bold ${statusColor}`}>
                  {statusLabel}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onEdit} className="text-[14px] font-bold text-framboise-500">
              Modifier
            </button>
            <button type="button" onClick={onClose} className="grid size-8 place-items-center rounded-full hover:bg-encre-100">
              <X className="size-4" />
            </button>
          </div>
        </div>

        {/* Info rows */}
        <div className="mx-5 mt-3 overflow-hidden rounded-carte bg-white ring-1 ring-encre-100">
          <div className="flex items-center justify-between border-b border-encre-100 px-4 py-3">
            <span className="text-[13px] text-encre-500">Téléphone</span>
            <span className="text-[14px] font-bold">{maskedPhone}</span>
          </div>
          <div className="flex items-center justify-between border-b border-encre-100 px-4 py-3">
            <span className="text-[13px] text-encre-500">Groupe</span>
            <span className="text-[14px] font-bold">{group}</span>
          </div>
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-[13px] text-encre-500">Invitation pour</span>
            <span className="text-[14px] font-bold">{personCount > 0 ? `${personCount} personne${personCount > 1 ? "s" : ""}` : `${1 + guest.allowedPlusOnes} personne${guest.allowedPlusOnes > 0 ? "s" : ""}`}</span>
          </div>
        </div>

        {/* History */}
        <div className="mx-5 mt-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-encre-500">Historique</p>
          <div className="mt-2 flex flex-col gap-2">
            {history.map((h, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`size-2 rounded-full ${i === history.length - 1 && !hasResponded ? "bg-encre-300" : "bg-encre-900"}`} />
                  <span className="text-[14px]">{h.label}</span>
                </div>
                <span className="text-[12px] text-encre-500">{h.date}</span>
              </div>
            ))}
          </div>
        </div>

        {/* WhatsApp message */}
        {!hasResponded && whatsappMessage && (
          <div className="mx-5 mt-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-encre-500">Message de relance</p>
              <button type="button" className="text-[13px] font-bold text-framboise-500">
                Modifier le modèle
              </button>
            </div>
            <div className="mt-2 rounded-carte bg-[#DCF8C6] px-4 py-3 text-[13px] leading-relaxed text-encre-900">
              {whatsappMessage}
            </div>
            <p className="mt-1 text-[11px] text-encre-500">Le prénom est inséré automatiquement.</p>
          </div>
        )}

        {/* CTA */}
        <div className="p-5">
          {!hasResponded && whatsappLink ? (
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-[52px] w-full items-center justify-center gap-2 rounded-bouton bg-[#25D366] text-[16px] font-extrabold text-white transition hover:bg-[#20BD5A]"
            >
              <MessageCircle className="size-5" />
              Envoyer sur WhatsApp
            </a>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="flex h-[48px] w-full items-center justify-center rounded-bouton border border-encre-200 bg-white text-[14px] font-bold transition hover:bg-encre-50"
            >
              Fermer
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
