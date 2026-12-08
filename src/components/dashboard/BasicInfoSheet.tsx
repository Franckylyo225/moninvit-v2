import { useEffect, useMemo, useState } from "react";
import { Drawer } from "vaul";
import { Lock } from "lucide-react";
import { useWedding, type EventType } from "@/lib/wedding-store";
import { cn } from "@/lib/utils";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useVisualViewport } from "@/hooks/use-visual-viewport";

const EVENT_OPTIONS: { value: EventType; label: string; icon: string }[] = [
  { value: "mariage", label: "Mariage", icon: "◈" },
  { value: "coutumier", label: "Mariage coutumier", icon: "✿" },
  { value: "anniversaire", label: "Anniversaire", icon: "✦" },
  { value: "autre", label: "Autre", icon: "⋯" },
];

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}

export function BasicInfoSheet({ open, onOpenChange }: Props) {
  const { couple, updateCouple } = useWedding();
  const isLocked = couple.isLocked;
  const vv = useVisualViewport();

  const initial = useMemo(
    () => ({
      partner1Name: couple.partner1Name ?? "",
      partner2Name: couple.partner2Name ?? "",
      eventType: (couple.eventType ?? "mariage") as EventType,
      eventDate: couple.eventDate ?? "",
      rsvpDeadline: couple.rsvpDeadline ?? "",
      city: couple.city ?? "",
    }),
    [couple, open], // reset when reopened
  );

  const [partner1Name, setBrideName] = useState(initial.partner1Name);
  const [partner2Name, setGroomName] = useState(initial.partner2Name);
  const [eventType, setEventType] = useState<EventType>(initial.eventType);
  const [eventDate, setWeddingDate] = useState(initial.eventDate);
  const [rsvpDeadline, setRsvpDeadline] = useState(initial.rsvpDeadline);
  const [city, setCity] = useState(initial.city);
  const [saving, setSaving] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setBrideName(initial.partner1Name);
      setGroomName(initial.partner2Name);
      setEventType(initial.eventType);
      setWeddingDate(initial.eventDate);
      setRsvpDeadline(initial.rsvpDeadline);
      setCity(initial.city);
      setFlash(null);
    }
  }, [open, initial]);

  const dirty =
    partner1Name !== initial.partner1Name ||
    partner2Name !== initial.partner2Name ||
    eventType !== initial.eventType ||
    eventDate !== initial.eventDate ||
    rsvpDeadline !== initial.rsvpDeadline ||
    city !== initial.city;

  const rsvpError =
    rsvpDeadline && eventDate && rsvpDeadline > eventDate
      ? "La date limite RSVP doit être avant la date du mariage."
      : null;

  const canSave = dirty && !rsvpError && !saving;

  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const handleClose = (next: boolean) => {
    if (!next && dirty) {
      setConfirmDiscard(true);
      return;
    }
    onOpenChange(next);
  };

  const handleSave = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      await updateCouple({
        partner1Name: isLocked ? initial.partner1Name : partner1Name.trim(),
        partner2Name: isLocked ? initial.partner2Name : partner2Name.trim(),
        eventType,
        eventDate,
        rsvpDeadline: rsvpDeadline || undefined,
        city: city.trim(),
      });
      setFlash("Modifications enregistrées");
      setTimeout(() => {
        onOpenChange(false);
      }, 400);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
    <ConfirmDialog
      open={confirmDiscard}
      onOpenChange={setConfirmDiscard}
      title="Abandonner les modifications ?"
      description="Les changements non enregistrés seront perdus."
      confirmLabel="Abandonner"
      cancelLabel="Continuer l'édition"
      destructive
      onConfirm={() => onOpenChange(false)}
    />
    <Drawer.Root open={open} onOpenChange={handleClose} repositionInputs={false}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/40" />
        <Drawer.Content
          style={
            vv
              ? { bottom: vv.keyboardHeight, maxHeight: Math.max(vv.visibleHeight - 12, 240) }
              : undefined
          }
          className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[85vh] w-full max-w-xl flex-col rounded-t-3xl border border-b-0 border-encre-100 bg-greige outline-none"
        >
          <Drawer.Title className="sr-only">Informations de base</Drawer.Title>

          <div className="flex items-center justify-center pt-3">
            <div className="h-1 w-10 rounded-full bg-encre-300" />
          </div>

          <header className="flex items-center justify-between gap-3 px-5 pb-3 pt-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] opacity-50">
                Modifier
              </p>
              <h2 className="font-serif text-xl">Informations de base</h2>
            </div>
            <button
              type="button"
              onClick={handleSave}
              disabled={!canSave}
              className={cn(
                "rounded-full px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] transition",
                canSave
                  ? "bg-encre-900 text-white hover:opacity-90"
                  : "bg-encre-100 text-encre-500",
              )}
            >
              {saving ? "…" : "Enregistrer"}
            </button>
          </header>

          <div className="flex-1 overflow-y-auto px-5 pb-8 pt-2">
            {flash ? (
              <div className="mb-4 rounded-champ border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12px] text-emerald-800">
                {flash}
              </div>
            ) : null}

            {/* Identité */}
            <Section title="Identité">
              <Field label="Prénom marié(e) A">
                <LockableInput
                  value={partner1Name}
                  onChange={setBrideName}
                  locked={isLocked}
                  placeholder="Prénom"
                />
              </Field>
              <Field label="Prénom marié(e) B">
                <LockableInput
                  value={partner2Name}
                  onChange={setGroomName}
                  locked={isLocked}
                  placeholder="Prénom"
                />
              </Field>
            </Section>

            {/* Type */}
            <Section title="Type d'événement">
              <div className="grid grid-cols-2 gap-2.5">
                {EVENT_OPTIONS.map((o) => {
                  const active = eventType === o.value;
                  return (
                    <button
                      key={o.value}
                      type="button"
                      onClick={() => setEventType(o.value)}
                      className={cn(
                        "flex flex-col items-start gap-1.5 rounded-bouton border p-3 text-left transition",
                        active
                          ? "border-[1.5px] border-encre-900 bg-encre-50"
                          : "border-encre-100 bg-white",
                      )}
                    >
                      <span className="font-serif text-lg italic">{o.icon}</span>
                      <p className="text-[12px] font-medium">{o.label}</p>
                    </button>
                  );
                })}
              </div>
            </Section>

            {/* Dates */}
            <Section title="Dates">
              <Field label="Date">
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setWeddingDate(e.target.value)}
                  className="w-full rounded-champ border border-encre-200 bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-framboise-500"
                />
              </Field>
              <Field label="Date limite RSVP">
                <input
                  type="date"
                  value={rsvpDeadline}
                  onChange={(e) => setRsvpDeadline(e.target.value)}
                  className="w-full rounded-champ border border-encre-200 bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-framboise-500"
                />
                <p className="mt-1 text-[10px] text-encre-500">
                  Doit être avant la date du mariage
                </p>
                {rsvpError ? (
                  <p className="mt-1 text-[11px] text-red-600">{rsvpError}</p>
                ) : null}
              </Field>
            </Section>

            {/* Lieu */}
            <Section title="Lieu">
              <Field label="Ville">
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Ex : Abidjan"
                  className="w-full rounded-champ border border-encre-200 bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-framboise-500"
                />
              </Field>
            </Section>

            <button
              type="button"
              onClick={() => handleClose(false)}
              className="mt-2 w-full rounded-champ border border-encre-100 bg-white py-2.5 text-[12px] text-encre-500 transition active:bg-encre-50"
            >
              Annuler
            </button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-5">
      <p className="mb-2 font-mono text-[9px] uppercase tracking-[0.25em] text-encre-500">
        {title}
      </p>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-[11px] text-encre-500">{label}</label>
      {children}
    </div>
  );
}

function LockableInput({
  value,
  onChange,
  locked,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  locked: boolean;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        readOnly={locked}
        placeholder={placeholder}
        title={locked ? "Les prénoms ne peuvent plus être modifiés après publication." : undefined}
        className={cn(
          "w-full rounded-champ border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-framboise-500",
          locked
            ? "border-encre-100 bg-[#F3F4F6] text-encre-500 pr-9"
            : "border-encre-200 bg-white",
        )}
      />
      {locked ? (
        <Lock
          size={14}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-encre-500"
        />
      ) : null}
    </div>
  );
}
