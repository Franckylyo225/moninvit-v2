import { useState } from "react";
import { guestGroupOf } from "@/components/guests/GuestSheet";
import { X, Trash2, Lock, ArrowRightLeft } from "lucide-react";
import { updateSeatingTable, deleteSeatingTable, assignGuestToTable } from "@/lib/event.functions";
import type { SeatingTableWithGuests, Guest } from "@/lib/event.functions";

interface Props {
  table: SeatingTableWithGuests;
  allTables: SeatingTableWithGuests[];
  namePlaceholder?: string;
  onClose: () => void;
  onSaved: () => void;
}

export function TableSheet({
  table,
  allTables,
  namePlaceholder = "Ex : Les Baobabs",
  onClose,
  onSaved,
}: Props) {
  const [name, setName] = useState(table.name);
  const [capacity, setCapacity] = useState(table.capacity);
  const [shape, setShape] = useState(table.shape);
  const [isLocked, setIsLocked] = useState(table.isLocked);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [moveGuestId, setMoveGuestId] = useState<string | null>(null);

  const occupancy = table.guests.length;
  const overflow = occupancy > capacity;

  const handleSave = async () => {
    setSaving(true);
    await updateSeatingTable({
      data: {
        tableId: table.id,
        updates: { name: name.trim(), capacity, shape, isLocked },
      },
    });
    setSaving(false);
    onSaved();
  };

  const handleDelete = async () => {
    await deleteSeatingTable({ data: { tableId: table.id } });
    onSaved();
  };

  const handleRemoveGuest = async (guestId: string) => {
    await assignGuestToTable({ data: { guestId, tableId: null } });
    onSaved();
  };

  const handleMoveGuest = async (guestId: string, targetTableId: string) => {
    await assignGuestToTable({ data: { guestId, tableId: targetTableId } });
    setMoveGuestId(null);
    onSaved();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-v3-ink/45"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl animate-[slideUp_0.25s_ease-out] rounded-t-[30px] bg-white pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-v3-border px-4 py-3">
          <h2 className="text-[20px] font-bold tracking-tight">Table {table.number}</h2>
          <button
            type="button"
            onClick={onClose}
            className="grid size-9 place-items-center rounded-full text-v3-muted hover:bg-v3-bg"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="max-h-[70dvh] overflow-y-auto px-4 py-4">
          <div className="flex flex-col gap-4">
            {/* Name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-bold text-[#4A423E]">Nom de la table</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={namePlaceholder}
                className="h-[44px] w-full rounded-[18px] border border-v3-border-soft bg-white px-3 font-site text-[14px] text-v3-ink outline-none transition placeholder:text-v3-muted-light focus:border-v3-ink"
              />
            </div>

            {/* Capacity + Shape */}
            <div className="flex items-start gap-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-bold text-[#4A423E]">Places</label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCapacity(Math.max(1, capacity - 1))}
                    className="grid size-10 place-items-center rounded-[16px] border border-v3-border-soft text-[16px] font-bold"
                  >
                    −
                  </button>
                  <span className="w-8 text-center text-[16px] font-bold tabular-nums">
                    {capacity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCapacity(capacity + 1)}
                    className="grid size-10 place-items-center rounded-[16px] border border-v3-border-soft text-[16px] font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-bold text-[#4A423E]">Forme</label>
                <div className="flex gap-2">
                  {(["ronde", "rectangle"] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setShape(s)}
                      className={`rounded-pilule border-2 px-4 py-2 text-[14px] font-bold capitalize transition ${
                        shape === s
                          ? "border-framboise-500 bg-framboise-500/5 text-framboise-600"
                          : "border-v3-border-soft text-v3-muted"
                      }`}
                    >
                      {s === "ronde" ? "Ronde" : "Rectangle"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Overflow warning */}
            {overflow && (
              <div className="rounded-[16px] bg-[#FDF0F3] px-4 py-3 text-[13px] font-bold text-framboise-700">
                {occupancy} personnes pour {capacity} places. Ajoutez une place ou déplacez une
                réponse vers une autre table.
              </div>
            )}

            {/* Guests at this table */}
            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider text-v3-muted">
                Invités à cette table · {occupancy} réponse{occupancy > 1 ? "s" : ""}
              </p>
              {table.guests.length === 0 ? (
                <p className="mt-2 text-[13px] text-v3-muted-light">Aucun invité à cette table</p>
              ) : (
                <div className="mt-2 flex flex-col gap-1">
                  {table.guests.map((g) => (
                    <div
                      key={g.id}
                      className="flex items-center gap-3 rounded-[18px] border border-v3-border px-3 py-2"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-bold">{g.name}</p>
                        <p className="truncate text-[11px] text-v3-muted">
                          {guestGroupOf(g) ?? "Sans groupe"}
                        </p>
                      </div>

                      {moveGuestId === g.id ? (
                        <div className="flex flex-wrap gap-1">
                          {allTables
                            .filter((t) => t.id !== table.id)
                            .slice(0, 6)
                            .map((t) => (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() => handleMoveGuest(g.id, t.id)}
                                className="rounded-pilule bg-v3-border px-2 py-1 text-[11px] font-bold text-[#4A423E] hover:bg-v3-border-soft"
                              >
                                {t.number}
                              </button>
                            ))}
                          <button
                            type="button"
                            onClick={() => setMoveGuestId(null)}
                            className="text-[11px] font-bold text-v3-muted-light"
                          >
                            Annuler
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => setMoveGuestId(g.id)}
                            className="rounded-pilule border border-v3-border-soft px-2.5 py-1 text-[12px] font-bold text-v3-muted"
                          >
                            Déplacer
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveGuest(g.id)}
                            className="grid size-7 place-items-center rounded-full text-v3-muted-light hover:text-framboise-700"
                          >
                            <X className="size-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Lock toggle */}
            <label className="flex cursor-pointer items-center justify-between rounded-[16px] border border-v3-border px-4 py-3">
              <div>
                <p className="text-[14px] font-bold">Verrouiller la table</p>
                <p className="text-[12px] text-v3-muted">
                  La répartition automatique n'y touchera pas
                </p>
              </div>
              <div
                className={`relative h-6 w-11 rounded-pilule transition ${
                  isLocked ? "bg-framboise-500" : "bg-v3-border-soft"
                }`}
                onClick={() => setIsLocked(!isLocked)}
              >
                <div
                  className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-transform ${
                    isLocked ? "translate-x-[22px]" : "translate-x-0.5"
                  }`}
                />
              </div>
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-2 border-t border-v3-border px-4 py-3">
          {confirmDelete ? (
            <button
              type="button"
              onClick={handleDelete}
              className="flex items-center gap-1.5 rounded-pilule border border-red-300 bg-[#FDF0F3] px-3 py-2 text-[13px] font-bold text-framboise-700"
            >
              Confirmer la suppression
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="flex items-center gap-1.5 text-[13px] font-bold text-framboise-700"
            >
              <Trash2 className="size-4" />
              Supprimer
            </button>
          )}
          <div className="flex-1" />
          <button
            type="button"
            onClick={onClose}
            className="rounded-pilule border border-v3-border-soft px-4 py-2.5 text-[14px] font-bold text-[#4A423E]"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="rounded-pilule bg-framboise-500 px-5 py-2.5 text-[14px] font-extrabold text-white transition disabled:opacity-50"
          >
            {saving ? "..." : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
}
