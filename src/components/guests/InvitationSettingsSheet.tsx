import { eventName } from "@/lib/event-family";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Toggle } from "@/components/editor/v3/ui";
import {
  Segmented,
  V3Field,
  v3Input,
  v3Primary,
  v3Secondary,
  v3Textarea,
} from "@/components/app/v3-form";
import type { OpenEvent } from "@/lib/event-editor-context";
import { updateInvitationSettings } from "@/lib/event.functions";
import {
  INVITE_VARIABLES,
  defaultInviteTemplate,
  effectiveInviteTemplate,
  renderInviteMessage,
} from "@/lib/invite-message";
import { cn } from "@/lib/utils";

export type InvitationSettings = Pick<
  OpenEvent,
  "rsvpEnabled" | "rsvpQuota" | "rsvpQuotaBehavior" | "rsvpDeadline" | "whatsappInviteTemplate"
>;

interface Props {
  open: boolean;
  onClose: () => void;
  event: OpenEvent;
  /** Places déjà confirmées (invités + accompagnants), si on les connaît. */
  confirmedSeats?: number;
  /** Prénom utilisé dans l'aperçu du message. */
  sampleGuestName?: string;
  onSaved: (saved: InvitationSettings) => void | Promise<void>;
}

export function InvitationSettingsSheet(props: Props) {
  if (!props.open) return null;
  return <Inner {...props} />;
}

function Inner({ onClose, event, confirmedSeats, sampleGuestName, onSaved }: Props) {
  const family = event.kind;
  const [enabled, setEnabled] = useState(event.rsvpEnabled);
  const [limited, setLimited] = useState(event.rsvpQuota != null && event.rsvpQuota > 0);
  const [quota, setQuota] = useState(event.rsvpQuota ? String(event.rsvpQuota) : "");
  const [behavior, setBehavior] = useState<"message" | "hide">(
    event.rsvpQuotaBehavior === "hide" ? "hide" : "message",
  );
  const [deadline, setDeadline] = useState(event.rsvpDeadline ?? "");
  const [template, setTemplate] = useState(
    effectiveInviteTemplate(event.whatsappInviteTemplate, family),
  );
  const [saving, setSaving] = useState(false);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  const quotaNum = Math.floor(Number(quota));
  const quotaOk = !enabled || !limited || (Number.isFinite(quotaNum) && quotaNum >= 1);
  const templateOk = template.trim().length > 0 && template.length <= 1000;
  const canSave = quotaOk && templateOk && !saving;

  const insertVariable = (key: string) => {
    const token = `{${key}}`;
    const el = areaRef.current;
    if (!el) {
      setTemplate((t) => t + token);
      return;
    }
    const start = el.selectionStart ?? template.length;
    const end = el.selectionEnd ?? template.length;
    const next = template.slice(0, start) + token + template.slice(end);
    setTemplate(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    });
  };

  const save = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      const settings = {
        rsvpEnabled: enabled,
        rsvpQuota: enabled && limited ? quotaNum : null,
        rsvpQuotaBehavior: behavior,
        rsvpDeadline: deadline || null,
        whatsappInviteTemplate: template.trim(),
      };
      await updateInvitationSettings({ data: { eventId: event.id, ...settings } });
      await onSaved(settings);
      toast.success("Réglages enregistrés");
      onClose();
    } catch (e) {
      console.error("[invitation] save", e);
      toast.error("L'enregistrement n'a pas abouti. Vérifiez votre connexion puis réessayez.");
      setSaving(false);
    }
  };

  const preview = renderInviteMessage({
    template: template.trim() || defaultInviteTemplate(family),
    guestName: sampleGuestName || "Awa Koné",
    names: eventName(event.kind, event.partner1Name, event.partner2Name),
    eventDate: event.eventDate,
    slug: event.slug,
    inviteToken: "a1b2c3",
  });

  return (
    <BottomSheet
      open
      onOpenChange={(o) => !o && onClose()}
      title="Réglages de l'invitation"
      hideAction
      footer={
        <>
          <button type="button" onClick={onClose} className={cn(v3Secondary, "flex-1")}>
            Annuler
          </button>
          <button
            type="button"
            onClick={() => void save()}
            disabled={!canSave}
            className={cn(v3Primary, "flex-[1.4]")}
          >
            {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
        </>
      }
    >
      <div className="space-y-6 pb-2">
        {/* Réponses en ligne */}
        <section className="rounded-[20px] border border-v3-border bg-white">
          <div className="flex items-center gap-3 px-4 py-3.5">
            <span className="min-w-0 flex-1">
              <b className="block text-[15px] leading-tight">Réponses en ligne</b>
              <span className="mt-0.5 block text-[12.5px] leading-snug font-medium text-v3-muted">
                Vos invités confirment leur présence depuis la page.
              </span>
            </span>
            <Toggle checked={enabled} onChange={setEnabled} label="Réponses en ligne" />
          </div>

          {enabled && (
            <div className="space-y-4 border-t border-v3-border px-4 pt-3.5 pb-4">
              <V3Field label="Nombre de places">
                <Segmented
                  label="Nombre de places"
                  value={limited ? "quota" : "free"}
                  onChange={(v) => setLimited(v === "quota")}
                  options={[
                    { value: "free", label: "Sans limite" },
                    { value: "quota", label: "Avec limite" },
                  ]}
                />
              </V3Field>

              {limited && (
                <>
                  <V3Field
                    label="Places disponibles"
                    htmlFor="inv-quota"
                    hint={
                      confirmedSeats === undefined
                        ? "Accompagnants compris."
                        : `${confirmedSeats} place${confirmedSeats > 1 ? "s" : ""} déjà réservée${confirmedSeats > 1 ? "s" : ""}, accompagnants compris.`
                    }
                  >
                    <input
                      id="inv-quota"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      value={quota}
                      onChange={(e) => setQuota(e.target.value)}
                      placeholder="Ex. 250"
                      className={cn(v3Input, !quotaOk && "border-[#B3261E]")}
                    />
                  </V3Field>
                  <V3Field label="Une fois complet">
                    <Segmented
                      label="Une fois complet"
                      value={behavior}
                      onChange={setBehavior}
                      options={[
                        { value: "message", label: "Afficher « complet »" },
                        { value: "hide", label: "Masquer le formulaire" },
                      ]}
                    />
                  </V3Field>
                </>
              )}

              <V3Field
                label="Date limite de réponse"
                htmlFor="inv-deadline"
                aside={
                  deadline ? (
                    <button
                      type="button"
                      onClick={() => setDeadline("")}
                      className="text-[12.5px] font-bold text-v3-muted underline underline-offset-2"
                    >
                      Retirer
                    </button>
                  ) : (
                    <span className="text-[12px] font-semibold text-v3-muted">facultatif</span>
                  )
                }
                hint="Affichée sur la page, au-dessus du formulaire."
              >
                <input
                  id="inv-deadline"
                  type="date"
                  value={deadline}
                  max={event.eventDate ?? undefined}
                  onChange={(e) => setDeadline(e.target.value)}
                  className={v3Input}
                />
              </V3Field>
            </div>
          )}
        </section>

        {/* Message WhatsApp */}
        <section>
          <V3Field
            label="Message WhatsApp"
            htmlFor="inv-template"
            aside={
              <span
                className={cn(
                  "text-[12px] font-semibold tabular-nums",
                  template.length > 1000 ? "text-[#B3261E]" : "text-v3-muted",
                )}
              >
                {template.length}/1000
              </span>
            }
          >
            <textarea
              id="inv-template"
              ref={areaRef}
              rows={4}
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
              className={v3Textarea}
            />
          </V3Field>
          <p className="mt-2.5 mb-2 text-[12.5px] font-semibold text-v3-muted">
            Insérer à l'endroit du curseur :
          </p>
          <div className="flex flex-wrap gap-1.5">
            {INVITE_VARIABLES.map((v) => (
              <button
                key={v.key}
                type="button"
                onClick={() => insertVariable(v.key)}
                className="inline-flex h-11 items-center rounded-pilule border-[1.5px] border-dashed border-v3-hover bg-white px-3.5 text-[13px] font-bold transition active:scale-[0.97]"
              >
                + {v.label}
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-[20px] bg-[#EFEAE2] p-3.5">
            <p className="mb-2 text-[11.5px] font-extrabold tracking-[0.08em] text-v3-muted uppercase">
              Aperçu
            </p>
            <p className="rounded-[14px] rounded-tl-[4px] bg-[#DCF8C6] px-3.5 py-2.5 text-[14px] leading-snug break-words whitespace-pre-wrap text-v3-ink shadow-[0_1px_1px_rgba(0,0,0,.08)]">
              {preview}
            </p>
            <p className="mt-2 text-[12px] font-medium text-v3-muted">
              Le prénom et le lien sont propres à chaque invité.
            </p>
          </div>

          {template.trim() !== defaultInviteTemplate(family) && (
            <button
              type="button"
              onClick={() => setTemplate(defaultInviteTemplate(family))}
              className="mt-3 h-11 text-[13.5px] font-bold text-v3-muted underline underline-offset-2"
            >
              Revenir au message proposé
            </button>
          )}
        </section>
      </div>
    </BottomSheet>
  );
}
