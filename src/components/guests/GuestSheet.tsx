import { useState } from "react";
import { X, Trash2 } from "lucide-react";
import { createGuest, updateGuest } from "@/lib/event.functions";
import type { Guest, EditorCeremony } from "@/lib/event.functions";
import type { EventFamily } from "@/server/types";

const GUEST_TYPES_MARIAGE = [
  { value: "parent_mariee", label: "Parent de la mariée" },
  { value: "parent_marie", label: "Parent du marié" },
  { value: "ami_mariee", label: "Ami de la mariée" },
  { value: "ami_marie", label: "Ami du marié" },
  { value: "collegue_mariee", label: "Collègue de la mariée" },
  { value: "collegue_marie", label: "Collègue du marié" },
  { value: "autre", label: "Autre" },
];

const GUEST_TYPES_OTHER = [
  { value: "vip", label: "VIP" },
  { value: "intervenant", label: "Intervenant" },
  { value: "partenaire", label: "Partenaire" },
  { value: "collegue", label: "Collègue" },
  { value: "autre", label: "Autre" },
];

interface Props {
  guest: Guest | null;
  eventId: string;
  ceremonies: EditorCeremony[];
  family: EventFamily;
  onClose: () => void;
  onSaved: () => void;
  onDelete?: () => void;
}

export function GuestSheet({ guest, eventId, ceremonies, family, onClose, onSaved, onDelete }: Props) {
  const isEdit = !!guest;

  const [name, setName] = useState(guest?.name ?? "");
  const [phone, setPhone] = useState(guest?.phone ?? "");
  const [email, setEmail] = useState(guest?.email ?? "");
  const [groupName, setGroupName] = useState(guest?.groupName ?? "");
  const [guestType, setGuestType] = useState(guest?.guestType ?? "autre");
  const [plusOnes, setPlusOnes] = useState(guest?.allowedPlusOnes ?? 0);
  const [selectedCeremonies, setSelectedCeremonies] = useState<string[]>(guest?.ceremonyIds ?? []);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const guestTypes = family === "mariage" ? GUEST_TYPES_MARIAGE : GUEST_TYPES_OTHER;

  const toggleCeremony = (id: string) => {
    setSelectedCeremonies((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  };

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);

    if (isEdit) {
      await updateGuest({
        data: {
          guestId: guest.id,
          updates: {
            name: name.trim(),
            phone: phone.trim() || null,
            email: email.trim() || null,
            groupName: groupName.trim(),
            guestType,
            allowedPlusOnes: plusOnes,
            ceremonyIds: selectedCeremonies,
          },
        },
      });
    } else {
      await createGuest({
        data: {
          eventId,
          name: name.trim(),
          phone: phone.trim() || undefined,
          email: email.trim() || undefined,
          groupName: groupName.trim() || undefined,
          guestType,
          allowedPlusOnes: plusOnes,
          ceremonyIds: selectedCeremonies,
        },
      });
    }

    setSaving(false);
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={onClose}>
      <div
        className="w-full max-w-xl animate-[slideUp_0.25s_ease-out] rounded-t-feuille bg-white pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-encre-100 px-4 py-3">
          <h2 className="font-titre text-[18px] font-semibold">
            {isEdit ? "Modifier l'invité" : "Nouvel invité"}
          </h2>
          <button type="button" onClick={onClose} className="grid size-9 place-items-center rounded-full text-encre-500 hover:bg-encre-50">
            <X className="size-5" />
          </button>
        </div>

        <div className="max-h-[70dvh] overflow-y-auto px-4 py-4">
          <div className="flex flex-col gap-4">
            {/* Name */}
            <Field label="Nom complet *">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Jean Kouamé"
                className={inputClass}
                autoFocus
              />
            </Field>

            {/* Phone + Email */}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Téléphone">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+225 07..."
                  className={inputClass}
                />
              </Field>
              <Field label="Email">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@exemple.com"
                  className={inputClass}
                />
              </Field>
            </div>

            {/* Group */}
            <Field label="Groupe / table">
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Ex: Table 3, Famille proche..."
                className={inputClass}
              />
            </Field>

            {/* Type */}
            <Field label="Catégorie">
              <select
                value={guestType}
                onChange={(e) => setGuestType(e.target.value)}
                className={inputClass}
              >
                {guestTypes.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </Field>

            {/* Plus ones */}
            <Field label="Accompagnants autorisés">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPlusOnes(Math.max(0, plusOnes - 1))}
                  className="grid size-9 place-items-center rounded-champ border border-encre-200 text-[16px] font-bold"
                >
                  −
                </button>
                <span className="w-8 text-center text-[16px] font-bold tabular-nums">{plusOnes}</span>
                <button
                  type="button"
                  onClick={() => setPlusOnes(plusOnes + 1)}
                  className="grid size-9 place-items-center rounded-champ border border-encre-200 text-[16px] font-bold"
                >
                  +
                </button>
              </div>
            </Field>

            {/* Ceremonies */}
            {ceremonies.length > 0 && (
              <Field label="Cérémonies invitées">
                <div className="flex flex-col gap-2">
                  {ceremonies.map((c) => {
                    const checked = selectedCeremonies.includes(c.id);
                    return (
                      <label
                        key={c.id}
                        className={`flex cursor-pointer items-center gap-3 rounded-champ border px-3 py-2.5 transition ${
                          checked ? "border-framboise-500 bg-framboise-500/5" : "border-encre-200"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCeremony(c.id)}
                          className="accent-framboise-500"
                        />
                        <div>
                          <p className="text-[14px] font-bold">{c.name}</p>
                          {c.date && (
                            <p className="text-[12px] text-encre-500">
                              {new Date(c.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                              {c.timeStart && ` · ${c.timeStart.replace(":", "h")}`}
                            </p>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
              </Field>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center gap-2 border-t border-encre-100 px-4 py-3">
          {isEdit && onDelete && (
            <>
              {confirmDelete ? (
                <button
                  type="button"
                  onClick={onDelete}
                  className="flex items-center gap-1.5 rounded-bouton border border-red-300 bg-red-50 px-3 py-2 text-[13px] font-bold text-red-600"
                >
                  Confirmer la suppression
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="grid size-10 place-items-center rounded-bouton text-encre-400 hover:bg-red-50 hover:text-red-500"
                >
                  <Trash2 className="size-4" />
                </button>
              )}
            </>
          )}
          <div className="flex-1" />
          <button
            type="button"
            onClick={onClose}
            className="rounded-bouton border border-encre-200 px-4 py-2.5 text-[14px] font-bold text-encre-700"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!name.trim() || saving}
            className="rounded-bouton bg-framboise-500 px-5 py-2.5 text-[14px] font-extrabold text-white transition hover:bg-framboise-600 disabled:opacity-50"
          >
            {saving ? "..." : isEdit ? "Enregistrer" : "Ajouter"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[13px] font-bold text-encre-700">{label}</label>
      {children}
    </div>
  );
}

const inputClass =
  "h-[44px] w-full rounded-champ border border-encre-200 bg-white px-3 font-ui text-[14px] text-encre-900 outline-none transition placeholder:text-encre-400 focus:border-encre-900 focus:ring-2 focus:ring-framboise-500/15";
