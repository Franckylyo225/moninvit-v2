import { tallyReplies } from "@/lib/replies";
import { eventName } from "@/lib/event-family";
import { useState } from "react";
import { Check, Copy, Pencil } from "lucide-react";
import { toast } from "sonner";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { v3Primary, v3Secondary } from "@/components/app/v3-form";
import type { Guest, RsvpRow, EditorCeremony } from "@/lib/event.functions";
import type { OpenEvent } from "@/lib/event-editor-context";
import { buildGuestInviteUrl, createWhatsAppInviteUrl } from "@/lib/whatsapp-invite";
import { effectiveInviteTemplate, renderInviteMessage } from "@/lib/invite-message";
import { guestGroupLabel } from "@/components/guests/GuestSheet";
import { cn } from "@/lib/utils";

interface Props {
  guest: Guest;
  rsvps: RsvpRow[];
  ceremonies: EditorCeremony[];
  event: OpenEvent;
  avatarColor: string;
  onClose: () => void;
  onEdit: () => void;
  onEditMessage: () => void;
}

const fmtDay = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });

export function WhatsAppIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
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
  );
}

export function GuestDetailSheet({
  guest,
  rsvps,
  ceremonies,
  event,
  avatarColor,
  onClose,
  onEdit,
  onEditMessage,
}: Props) {
  const [copied, setCopied] = useState(false);
  const own = rsvps.filter((r) => r.guestId === guest.id);
  const reply = tallyReplies([guest], own).byGuest.get(guest.id)!;
  const responded = reply.status !== "pending";
  const attending = reply.status === "confirmed";
  const companions = Math.max(0, reply.heads - 1);
  const answeredAt = own.map((r) => r.createdAt).sort()[0];
  const guestMessage = own.find((r) => r.message?.trim())?.message?.trim() || guest.message?.trim();

  const status = !responded
    ? { label: "En attente", cls: "bg-[#FFF4E0] text-[#9A6512]" }
    : attending
      ? { label: "Vient", cls: "bg-[#E6F6EC] text-[#1F8A55]" }
      : { label: "Ne vient pas", cls: "bg-[#F3EEEA] text-v3-muted" };

  const initials = guest.name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Un brouillon a déjà un slug, mais sa page n'est pas visible : pas de lien à envoyer.
  const live = event.isPublished && !!event.slug;
  const link = live ? buildGuestInviteUrl(event.slug!, guest.inviteToken) : "";
  const message = renderInviteMessage({
    template: effectiveInviteTemplate(event.whatsappInviteTemplate, event.kind),
    guestName: guest.name,
    names: eventName(event.kind, event.partner1Name, event.partner2Name),
    eventDate: event.eventDate,
    slug: live ? event.slug : null,
    inviteToken: guest.inviteToken,
  });
  const waUrl = createWhatsAppInviteUrl(guest.phone ?? undefined, message);
  const waChat = createWhatsAppInviteUrl(guest.phone ?? undefined, "");

  const invitedTo =
    ceremonies.length > 1
      ? ceremonies.filter((c) => guest.ceremonyIds.includes(c.id)).map((c) => c.name)
      : [];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Copie impossible. Sélectionnez le lien à la main.");
    }
  };

  const rows: Array<[string, string]> = [
    ["Téléphone", guest.phone || "Non renseigné"],
    ...(guest.email ? ([["E-mail", guest.email]] as Array<[string, string]>) : []),
    [
      "Groupe",
      [guestGroupLabel(guest.guestType), guest.groupName].filter(Boolean).join(" · ") || "Aucun",
    ],
    [
      "Invitation pour",
      `${1 + guest.allowedPlusOnes} personne${guest.allowedPlusOnes > 0 ? "s" : ""}`,
    ],
    ...(invitedTo.length
      ? ([["Invité·e à", invitedTo.join(", ")]] as Array<[string, string]>)
      : []),
  ];

  return (
    <BottomSheet
      open
      onOpenChange={(o) => !o && onClose()}
      title={guest.name}
      hideAction
      footer={
        !live ? (
          <button type="button" onClick={onClose} className={cn(v3Secondary, "flex-1")}>
            Fermer
          </button>
        ) : !responded && waUrl ? (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(v3Primary, "flex-1")}
          >
            <WhatsAppIcon />
            Envoyer sur WhatsApp
          </a>
        ) : waChat ? (
          <a
            href={waChat}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(v3Secondary, "flex-1")}
          >
            <WhatsAppIcon />
            Écrire sur WhatsApp
          </a>
        ) : (
          <button type="button" onClick={() => void copy()} className={cn(v3Primary, "flex-1")}>
            {copied ? <Check size={18} /> : <Copy size={18} />}
            {copied ? "Lien copié" : "Copier son lien personnel"}
          </button>
        )
      }
    >
      <div className="space-y-5 pb-2">
        <div className="-mt-1 flex items-center gap-3">
          <span
            className="grid size-12 shrink-0 place-items-center rounded-pilule text-[15px] font-bold text-white"
            style={{ backgroundColor: avatarColor }}
          >
            {initials}
          </span>
          <span className="min-w-0 flex-1">
            <span
              className={cn(
                "inline-flex h-[26px] items-center rounded-pilule px-2.5 text-[12px] font-bold",
                status.cls,
              )}
            >
              {status.label}
            </span>
            <span className="mt-1 block text-[12.5px] font-semibold text-v3-muted">
              {responded && answeredAt
                ? attending
                  ? `A répondu le ${fmtDay(answeredAt)} · ${1 + companions} personne${companions > 0 ? "s" : ""}`
                  : `A répondu le ${fmtDay(answeredAt)}`
                : `Ajouté·e le ${fmtDay(guest.createdAt)}`}
            </span>
          </span>
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-pilule border-[1.5px] border-v3-border-soft bg-white px-4 text-[14px] font-bold transition active:scale-[0.97]"
          >
            <Pencil size={15} strokeWidth={2} />
            Modifier
          </button>
        </div>

        <dl className="overflow-hidden rounded-[20px] border border-v3-border bg-white">
          {rows.map(([k, v], i) => (
            <div
              key={k}
              className={cn(
                "flex items-start justify-between gap-4 px-4 py-3",
                i > 0 && "border-t border-v3-border",
              )}
            >
              <dt className="shrink-0 text-[13.5px] font-semibold text-v3-muted">{k}</dt>
              <dd className="min-w-0 text-right text-[14px] font-bold break-words">{v}</dd>
            </div>
          ))}
        </dl>

        {guestMessage ? (
          <div>
            <p className="mb-2 text-[11.5px] font-extrabold tracking-[0.08em] text-v3-muted uppercase">
              Son mot
            </p>
            <p className="rounded-[18px] border border-v3-border bg-white px-4 py-3 text-[14px] leading-snug italic">
              « {guestMessage} »
            </p>
          </div>
        ) : null}

        {live ? (
          <>
            <div>
              <p className="mb-2 text-[11.5px] font-extrabold tracking-[0.08em] text-v3-muted uppercase">
                Lien personnel
              </p>
              <div className="flex items-center gap-2 rounded-[18px] border border-v3-border bg-white py-1.5 pr-1.5 pl-4">
                <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold">
                  {link.replace(/^https:\/\//, "")}
                </span>
                <button
                  type="button"
                  onClick={() => void copy()}
                  className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-pilule bg-v3-bg px-3.5 text-[13.5px] font-bold transition active:scale-[0.97]"
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  {copied ? "Copié" : "Copier"}
                </button>
              </div>
              <p className="mt-1.5 text-[12.5px] font-medium text-v3-muted">
                Ce lien reconnaît {guest.name.split(/\s+/)[0]} : sa réponse arrive directement dans
                votre liste.
              </p>
            </div>

            {!responded && (
              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className="text-[11.5px] font-extrabold tracking-[0.08em] text-v3-muted uppercase">
                    Message envoyé
                  </p>
                  <button
                    type="button"
                    onClick={onEditMessage}
                    className="h-9 text-[13px] font-bold text-v3-ink underline underline-offset-2"
                  >
                    Modifier le message
                  </button>
                </div>
                <div className="rounded-[20px] bg-[#EFEAE2] p-3">
                  <p className="rounded-[14px] rounded-tl-[4px] bg-[#DCF8C6] px-3.5 py-2.5 text-[14px] leading-snug break-words whitespace-pre-wrap shadow-[0_1px_1px_rgba(0,0,0,.08)]">
                    {message}
                  </p>
                </div>
                {!waUrl && (
                  <p className="mt-2 text-[12.5px] font-semibold text-[#9A6512]">
                    {guest.phone
                      ? "Ce numéro n'est pas reconnu par WhatsApp. Vérifiez-le, ou copiez le lien."
                      : "Ajoutez son numéro pour envoyer le message sur WhatsApp, ou copiez le lien."}
                  </p>
                )}
              </div>
            )}
          </>
        ) : (
          <p className="rounded-[18px] border border-v3-border bg-v3-bg px-4 py-3 text-[13.5px] leading-snug font-semibold text-v3-muted">
            Le lien personnel de chaque invité sera disponible dès que votre page sera publiée.
          </p>
        )}
      </div>
    </BottomSheet>
  );
}
