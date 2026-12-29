import { useRef, useState } from "react";
import { FileUp, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Chip } from "@/components/editor/v3/ui";
import {
  CheckCard,
  Stepper,
  V3Field,
  v3Input,
  v3Primary,
  v3Secondary,
} from "@/components/app/v3-form";
import { createGuest, updateGuest } from "@/lib/event.functions";
import type { Guest, EditorCeremony } from "@/lib/event.functions";
import type { EventFamily } from "@/server/types";
import { cn } from "@/lib/utils";

const GROUPS_MARIAGE = [
  { value: "parent_mariee", label: "Famille de la mariée" },
  { value: "parent_marie", label: "Famille du marié" },
  { value: "ami_mariee", label: "Amis de la mariée" },
  { value: "ami_marie", label: "Amis du marié" },
  { value: "collegue_mariee", label: "Collègues de la mariée" },
  { value: "collegue_marie", label: "Collègues du marié" },
  { value: "autre", label: "Autre" },
];

const GROUPS_PRO = [
  { value: "vip", label: "VIP" },
  { value: "intervenant", label: "Intervenant" },
  { value: "partenaire", label: "Partenaire" },
  { value: "collegue", label: "Collègue" },
  { value: "autre", label: "Autre" },
];

const GROUPS_FETE = [
  { value: "famille", label: "Famille" },
  { value: "ami", label: "Amis" },
  { value: "collegue", label: "Collègues" },
  { value: "vip", label: "VIP" },
  { value: "autre", label: "Autre" },
];

const GROUPS_BAPTEME = [
  { value: "famille", label: "Famille" },
  { value: "parrain_marraine", label: "Parrain et marraine" },
  { value: "ami", label: "Amis" },
  { value: "collegue", label: "Collègues" },
  { value: "autre", label: "Autre" },
];

const GROUPS_SOIREE = [
  { value: "vip", label: "VIP" },
  { value: "partenaire", label: "Partenaires" },
  { value: "ami", label: "Amis" },
  { value: "famille", label: "Famille" },
  { value: "collegue", label: "Collègues" },
  { value: "autre", label: "Autre" },
];

const GROUPS_HOMMAGE = [
  { value: "famille", label: "Famille" },
  { value: "ami", label: "Amis" },
  { value: "collegue", label: "Collègues" },
  { value: "voisin", label: "Voisins" },
  { value: "autre", label: "Autre" },
];

export function guestGroupsFor(family: EventFamily) {
  if (family === "mariage") return GROUPS_MARIAGE;
  if (family === "entreprise" || family === "inauguration") return GROUPS_PRO;
  if (family === "bapteme") return GROUPS_BAPTEME;
  if (family === "hommage") return GROUPS_HOMMAGE;
  if (family === "autres") return GROUPS_SOIREE;
  return GROUPS_FETE;
}

/** Libellé d'un groupe, toutes familles confondues. */
export function guestGroupLabel(value: string): string | undefined {
  return [
    ...GROUPS_MARIAGE,
    ...GROUPS_PRO,
    ...GROUPS_FETE,
    ...GROUPS_BAPTEME,
    ...GROUPS_HOMMAGE,
  ].find((g) => g.value === value)?.label;
}

/** Le groupe d'un invité : le nom saisi à la main, sinon celui choisi dans sa fiche. */
export function guestGroupOf(guest: {
  groupName?: string | null;
  guestType?: string | null;
}): string | undefined {
  if (guest.groupName) return guest.groupName;
  if (!guest.guestType || guest.guestType === "autre") return undefined;
  return guestGroupLabel(guest.guestType);
}

interface Props {
  guest: Guest | null;
  eventId: string;
  ceremonies: EditorCeremony[];
  family: EventFamily;
  onClose: () => void;
  onSaved: () => void;
  onDelete?: () => void | Promise<void>;
  /** Ouvre l'import d'une liste (ajout seulement). */
  onImport?: () => void;
}

function formatDay(date: string | null, time: string | null) {
  const d = date
    ? new Date(`${date}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })
    : "";
  return [d, time ? time.replace(":", " h ") : ""].filter(Boolean).join(" · ");
}

export function GuestSheet({
  guest,
  eventId,
  ceremonies,
  family,
  onClose,
  onSaved,
  onDelete,
  onImport,
}: Props) {
  const isEdit = !!guest;
  const groups = guestGroupsFor(family);

  const baseline = useRef({
    name: guest?.name ?? "",
    phone: guest?.phone ?? "",
    email: guest?.email ?? "",
    groupName: guest?.groupName ?? "",
    guestType: guest?.guestType ?? "",
    plusOnes: guest?.allowedPlusOnes ?? 0,
    // Un nouvel invité est convié à toutes les étapes ; on décoche au besoin.
    ceremonyIds: guest?.ceremonyIds ?? ceremonies.map((c) => c.id),
  });
  const [f, setF] = useState(baseline.current);
  const [showEmail, setShowEmail] = useState(!!guest?.email);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const set = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p }));
  const dirty = JSON.stringify(f) !== JSON.stringify(baseline.current);
  const canSave = f.name.trim().length > 0 && !saving && (dirty || !isEdit);

  const close = () => {
    if (dirty && !saving) setConfirmDiscard(true);
    else onClose();
  };

  const toggleCeremony = (id: string) =>
    set({
      ceremonyIds: f.ceremonyIds.includes(id)
        ? f.ceremonyIds.filter((c) => c !== id)
        : [...f.ceremonyIds, id],
    });

  const save = async () => {
    if (!canSave) return;
    setSaving(true);
    const guestType = f.guestType || "autre";
    try {
      if (isEdit) {
        await updateGuest({
          data: {
            guestId: guest.id,
            updates: {
              name: f.name.trim(),
              phone: f.phone.trim() || null,
              email: f.email.trim() || null,
              groupName: f.groupName.trim(),
              guestType,
              allowedPlusOnes: f.plusOnes,
              ceremonyIds: f.ceremonyIds,
            },
          },
        });
      } else {
        await createGuest({
          data: {
            eventId,
            name: f.name.trim(),
            phone: f.phone.trim() || undefined,
            email: f.email.trim() || undefined,
            groupName: f.groupName.trim() || undefined,
            guestType,
            allowedPlusOnes: f.plusOnes,
            ceremonyIds: f.ceremonyIds,
          },
        });
      }
      toast.success(isEdit ? "Modifications enregistrées" : `${f.name.trim()} a été ajouté·e`);
      onSaved();
    } catch (e) {
      console.error("[guest] save", e);
      toast.error("L'enregistrement n'a pas abouti. Vérifiez votre connexion puis réessayez.");
      setSaving(false);
    }
  };

  const people = 1 + f.plusOnes;

  return (
    <>
      <ConfirmDialog
        open={confirmDiscard}
        onOpenChange={setConfirmDiscard}
        title="Abandonner la saisie ?"
        description="Ce que vous avez saisi ne sera pas enregistré."
        confirmLabel="Abandonner"
        cancelLabel="Continuer"
        destructive
        onConfirm={onClose}
      />
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Retirer ${guest?.name ?? "cet invité"} ?`}
        description="Son lien personnel ne fonctionnera plus et ses réponses seront supprimées. Cette action est définitive."
        confirmLabel="Retirer"
        destructive
        onConfirm={() => void onDelete?.()}
      />
      <BottomSheet
        open
        onOpenChange={(o) => !o && close()}
        title={isEdit ? "Modifier l'invité" : "Nouvel invité"}
        hideAction
        footer={
          <>
            {isEdit && onDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                aria-label="Retirer cet invité"
                className="grid size-12 shrink-0 place-items-center rounded-pilule border-[1.5px] border-v3-border-soft text-[#B3261E] transition active:scale-95"
              >
                <Trash2 size={19} strokeWidth={1.9} />
              </button>
            ) : null}
            <button type="button" onClick={close} className={cn(v3Secondary, "flex-1")}>
              Annuler
            </button>
            <button
              type="button"
              onClick={() => void save()}
              disabled={!canSave}
              className={cn(v3Primary, "flex-[1.4]")}
            >
              {saving ? "Enregistrement…" : isEdit ? "Enregistrer" : "Ajouter"}
            </button>
          </>
        }
      >
        <div className="space-y-5 pb-2">
          {!isEdit && onImport ? (
            <button
              type="button"
              onClick={onImport}
              className="flex min-h-[56px] w-full items-center gap-3 rounded-[18px] border border-v3-border bg-v3-bg/70 px-3.5 py-2.5 text-left transition active:scale-[0.99]"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-white">
                <FileUp size={19} strokeWidth={1.8} />
              </span>
              <span className="min-w-0 flex-1">
                <b className="block text-[14.5px]">Importer une liste</b>
                <span className="block text-[12.5px] font-semibold text-v3-muted">
                  Collez vos contacts ou choisissez un fichier CSV
                </span>
              </span>
            </button>
          ) : null}

          <V3Field label="Nom complet" htmlFor="guest-name">
            <input
              id="guest-name"
              value={f.name}
              maxLength={160}
              autoComplete="off"
              onChange={(e) => set({ name: e.target.value })}
              placeholder="Ex. Awa Koné"
              className={v3Input}
            />
          </V3Field>

          <V3Field
            label="Numéro WhatsApp"
            htmlFor="guest-phone"
            hint="Pour lui envoyer son lien personnel en un geste."
            aside={
              showEmail ? null : (
                <button
                  type="button"
                  onClick={() => setShowEmail(true)}
                  className="text-[12.5px] font-bold text-v3-muted underline underline-offset-2"
                >
                  Ajouter un e-mail
                </button>
              )
            }
          >
            <input
              id="guest-phone"
              type="tel"
              inputMode="tel"
              autoComplete="off"
              value={f.phone}
              maxLength={40}
              onChange={(e) => set({ phone: e.target.value })}
              placeholder="+225 07 00 00 00 00"
              className={v3Input}
            />
          </V3Field>

          {showEmail && (
            <V3Field label="E-mail" htmlFor="guest-email">
              <input
                id="guest-email"
                type="email"
                inputMode="email"
                autoComplete="off"
                value={f.email}
                maxLength={200}
                onChange={(e) => set({ email: e.target.value })}
                placeholder="awa@exemple.com"
                className={v3Input}
              />
            </V3Field>
          )}

          <div>
            <p className="mb-2 text-[13px] font-bold">Groupe</p>
            <div className="flex flex-wrap gap-2">
              {groups.map((g) => (
                <Chip
                  key={g.value}
                  active={f.guestType === g.value}
                  onClick={() => set({ guestType: f.guestType === g.value ? "" : g.value })}
                >
                  {g.label}
                </Chip>
              ))}
            </div>
          </div>

          <V3Field
            label="Table ou précision"
            htmlFor="guest-group"
            aside={<span className="text-[12px] font-semibold text-v3-muted">facultatif</span>}
          >
            <input
              id="guest-group"
              value={f.groupName}
              maxLength={80}
              onChange={(e) => set({ groupName: e.target.value })}
              placeholder="Ex. Table 3, cousins de Bouaké"
              className={v3Input}
            />
          </V3Field>

          <div className="flex items-center justify-between gap-3 rounded-[18px] border border-v3-border bg-white px-4 py-3">
            <span className="min-w-0">
              <b className="block text-[14.5px] leading-tight">Accompagnants</b>
              <span className="mt-0.5 block text-[12.5px] font-semibold text-v3-muted">
                Invitation pour {people} personne{people > 1 ? "s" : ""}
              </span>
            </span>
            <Stepper
              label="Accompagnants"
              value={f.plusOnes}
              onChange={(v) => set({ plusOnes: v })}
              max={20}
            />
          </div>

          {ceremonies.length > 1 && (
            <div>
              <p className="mb-2 text-[13px] font-bold">Invité·e à</p>
              <div className="space-y-2">
                {ceremonies.map((c) => (
                  <CheckCard
                    key={c.id}
                    checked={f.ceremonyIds.includes(c.id)}
                    onChange={() => toggleCeremony(c.id)}
                    title={c.name}
                    meta={formatDay(c.date, c.timeStart)}
                  />
                ))}
              </div>
              {f.ceremonyIds.length === 0 && (
                <p className="mt-2 text-[12.5px] font-semibold text-[#9A6512]">
                  Cochez au moins une étape pour qu'il puisse répondre.
                </p>
              )}
            </div>
          )}
        </div>
      </BottomSheet>
    </>
  );
}
