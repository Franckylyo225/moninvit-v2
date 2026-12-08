import { useState } from "react";
import { X, GripVertical } from "lucide-react";
import { autoDistributeGuests } from "@/lib/event.functions";

interface Props {
  eventId: string;
  unplacedCount: number;
  groups: string[];
  lockedCount: number;
  onClose: () => void;
  onDone: () => void;
}

export function AutoDistributeSheet({ eventId, unplacedCount, groups, lockedCount, onClose, onDone }: Props) {
  const [keepTogether, setKeepTogether] = useState(true);
  const [groupByGroup, setGroupByGroup] = useState(true);
  const [respectLocked, setRespectLocked] = useState(true);
  const [createIfNeeded, setCreateIfNeeded] = useState(false);
  const [groupPriority, setGroupPriority] = useState(groups);
  const [distributing, setDistributing] = useState(false);
  const [result, setResult] = useState<number | null>(null);

  const handleDistribute = async () => {
    setDistributing(true);
    const res = await autoDistributeGuests({
      data: {
        eventId,
        keepResponsesTogether: keepTogether,
        groupByGuestGroup: groupByGroup,
        respectLocked,
        createIfNeeded,
        groupPriority,
      },
    });
    setResult(res.placed);
    setDistributing(false);
    setTimeout(onDone, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={onClose}>
      <div
        className="w-full max-w-xl animate-[slideUp_0.25s_ease-out] rounded-t-feuille bg-white pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-encre-100 px-4 py-3">
          <h2 className="font-titre text-[18px] font-semibold">Répartition automatique</h2>
          <button type="button" onClick={onClose} className="grid size-9 place-items-center rounded-full text-encre-500 hover:bg-encre-50">
            <X className="size-5" />
          </button>
        </div>

        <div className="max-h-[70dvh] overflow-y-auto px-4 py-4">
          <h3 className="font-titre text-[22px] font-semibold">
            Placer {unplacedCount} personne{unplacedCount > 1 ? "s" : ""}
          </h3>
          <p className="mt-1 text-[14px] text-encre-500">
            MonInvit remplit les places libres en respectant vos groupes. Vous pourrez tout ajuster ensuite.
          </p>

          <div className="mt-5 flex flex-col gap-3">
            <ToggleRow
              label="Garder chaque réponse ensemble"
              desc="L'invité et ses accompagnants restent à la même table"
              value={keepTogether}
              onChange={setKeepTogether}
            />
            <ToggleRow
              label="Regrouper par groupe d'invités"
              desc="Les amis avec les amis, la famille avec la famille"
              value={groupByGroup}
              onChange={setGroupByGroup}
            />
            <ToggleRow
              label="Respecter les tables verrouillées"
              desc={`${lockedCount} table${lockedCount > 1 ? "s" : ""} verrouillée${lockedCount > 1 ? "s" : ""} ne seront pas modifiée${lockedCount > 1 ? "s" : ""}`}
              value={respectLocked}
              onChange={setRespectLocked}
            />
            <ToggleRow
              label="Créer des tables si nécessaire"
              desc="Ajoute des tables de 10 places quand tout est plein"
              value={createIfNeeded}
              onChange={setCreateIfNeeded}
            />
          </div>

          {groupByGroup && groupPriority.length > 0 && (
            <div className="mt-5">
              <p className="text-[12px] font-bold uppercase tracking-wider text-encre-500">
                Ordre de priorité des groupes
              </p>
              <div className="mt-2 flex flex-col gap-1">
                {groupPriority.map((g, i) => (
                  <div key={g} className="flex items-center gap-3 rounded-champ border border-encre-100 px-3 py-2.5">
                    <GripVertical className="size-4 text-encre-300" />
                    <span className="text-[14px] font-bold text-encre-600">{i + 1}</span>
                    <span className="text-[14px] font-bold">{g}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result !== null && (
            <div className="mt-4 rounded-carte bg-green-50 px-4 py-3 text-center text-[14px] font-bold text-green-700">
              {result} personne{result > 1 ? "s" : ""} placée{result > 1 ? "s" : ""}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2 border-t border-encre-100 px-4 py-3">
          <button
            type="button"
            onClick={handleDistribute}
            disabled={distributing || result !== null}
            className="h-[48px] w-full rounded-bouton bg-framboise-500 text-[15px] font-extrabold text-white transition hover:bg-framboise-600 disabled:opacity-50"
          >
            {distributing ? "Répartition en cours..." : `Répartir les ${unplacedCount} personnes`}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="text-[14px] font-bold text-encre-500"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
}

function ToggleRow({
  label,
  desc,
  value,
  onChange,
}: {
  label: string;
  desc: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div
      className="flex cursor-pointer items-center justify-between gap-3 rounded-champ border border-encre-100 px-4 py-3"
      onClick={() => onChange(!value)}
    >
      <div className="min-w-0">
        <p className="text-[14px] font-bold">{label}</p>
        <p className="text-[12px] text-encre-500">{desc}</p>
      </div>
      <div
        className={`relative h-6 w-11 shrink-0 rounded-pilule transition ${
          value ? "bg-framboise-500" : "bg-encre-200"
        }`}
      >
        <div
          className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-transform ${
            value ? "translate-x-[22px]" : "translate-x-0.5"
          }`}
        />
      </div>
    </div>
  );
}
