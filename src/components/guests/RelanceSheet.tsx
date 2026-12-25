import { eventName } from "@/lib/event-family";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import type { Guest } from "@/lib/event.functions";
import type { OpenEvent } from "@/lib/event-editor-context";
import { buildGuestInviteUrl, createWhatsAppInviteUrl } from "@/lib/whatsapp-invite";
import { effectiveInviteTemplate, renderInviteMessage } from "@/lib/invite-message";
import { WhatsAppIcon } from "@/components/guests/GuestDetailSheet";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onClose: () => void;
  event: OpenEvent;
  /** Invités qui n'ont pas encore répondu. */
  pending: Guest[];
  onEditMessage: () => void;
}

/**
 * WhatsApp n'accepte qu'un destinataire par lien : la relance se fait invité
 * par invité. La feuille garde la trace de ceux déjà ouverts pendant la séance.
 */
export function RelanceSheet({ open, onClose, event, pending, onEditMessage }: Props) {
  const [done, setDone] = useState<Set<string>>(new Set());
  const live = event.isPublished && !!event.slug;
  const template = effectiveInviteTemplate(event.whatsappInviteTemplate, event.kind);
  const names = eventName(event.kind, event.partner1Name, event.partner2Name);

  const mark = (id: string) => setDone((s) => new Set(s).add(id));

  const copyLink = async (g: Guest) => {
    try {
      await navigator.clipboard.writeText(buildGuestInviteUrl(event.slug!, g.inviteToken));
      mark(g.id);
      toast.success(`Lien de ${g.name.split(/\s+/)[0]} copié`);
    } catch {
      toast.error("Copie impossible.");
    }
  };

  return (
    <BottomSheet
      open={open}
      onOpenChange={(o) => !o && onClose()}
      title={`Relancer ${pending.length} invité${pending.length > 1 ? "s" : ""}`}
      actionLabel="Fermer"
    >
      {!live ? (
        <p className="rounded-[18px] border border-v3-border bg-v3-bg px-4 py-3 text-[13.5px] leading-snug font-semibold text-v3-muted">
          Publiez votre page pour envoyer à chacun son lien personnel.
        </p>
      ) : (
        <div className="space-y-4 pb-2">
          <p className="text-[13.5px] leading-snug font-medium text-v3-muted">
            WhatsApp s'ouvre avec le message prêt pour chaque invité : envoyez, puis revenez ici.{" "}
            <button
              type="button"
              onClick={onEditMessage}
              className="font-bold text-v3-ink underline underline-offset-2"
            >
              Modifier le message
            </button>
          </p>
          {done.size > 0 && (
            <p className="text-[13px] font-bold">
              {done.size} sur {pending.length} relancé{done.size > 1 ? "s" : ""}
            </p>
          )}
          <ul className="overflow-hidden rounded-[20px] border border-v3-border bg-white">
            {pending.map((g, i) => {
              const url = createWhatsAppInviteUrl(
                g.phone ?? undefined,
                renderInviteMessage({
                  template,
                  guestName: g.name,
                  names,
                  eventDate: event.eventDate,
                  slug: event.slug,
                  inviteToken: g.inviteToken,
                }),
              );
              const isDone = done.has(g.id);
              return (
                <li
                  key={g.id}
                  className={cn(
                    "flex items-center gap-3 px-4 py-2.5",
                    i > 0 && "border-t border-v3-border",
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <b className="block truncate text-[14.5px]">{g.name}</b>
                    <span className="block truncate text-[12.5px] font-semibold text-v3-muted">
                      {g.phone || "Pas de numéro"}
                    </span>
                  </span>
                  {url ? (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => mark(g.id)}
                      className={cn(
                        "inline-flex h-11 shrink-0 items-center gap-1.5 rounded-pilule px-4 text-[13.5px] font-bold transition active:scale-[0.97]",
                        isDone ? "bg-v3-bg text-v3-muted" : "bg-v3-ink text-white",
                      )}
                    >
                      {isDone ? <Check size={16} /> : <WhatsAppIcon size={16} />}
                      {isDone ? "Relancé" : "Relancer"}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void copyLink(g)}
                      className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-pilule border-[1.5px] border-v3-border-soft bg-white px-4 text-[13.5px] font-bold transition active:scale-[0.97]"
                    >
                      {isDone ? <Check size={16} /> : <Copy size={16} />}
                      {isDone ? "Copié" : "Copier le lien"}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </BottomSheet>
  );
}
