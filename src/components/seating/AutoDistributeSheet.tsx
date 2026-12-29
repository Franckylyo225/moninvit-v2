import { useState } from "react";
import { X, GripVertical } from "lucide-react";
import { autoDistributeGuests } from "@/lib/event.functions";

interface Props {
  eventId: string;
  unplacedCount: number;
  groups: string[];
  lockedCount: number;
  groupHint?: string;
  onClose: () => void;
  onDone: () => void;
}

export function AutoDistributeSheet({ eventId, unplacedCount, groups, lockedCount, groupHint = "Les amis avec les amis, la famille avec la famille", onClose, onDone }: Props) {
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
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-v3-ink/45" onClick={onClose}>
      <div
        className="w-full max-w-xl animate-[slideUp_0.25s_ease-out] rounded-t-[30px] bg-white pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-v3-border px-4 py-3">
          <h2 className="text-[20px] font-bold tracking-tight">Répartition automatique</h2>
          <button type="button" onClick={onClose} className="grid size-9 place-items-center rounded-full text-v3-muted hover:bg-v3-bg">
            <X className="size-5" />
          </button>
        </div>

        <div className="max-h-[70dvh] overflow-y-auto px-4 py-4">
          <h3 className="text-[22px] font-bold tracking-tight">
            Placer {unplacedCount} personne{unplacedCount > 1 ? "s" : ""}
          </h3>
          <p className="mt-1 text-[14px] text-v3-muted">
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
              desc={groupHint}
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
              <p className="text-[12px] font-bold uppercase tracking-wider text-v3-muted">
                Ordre de priorité des groupes
              </p>
              <div className="mt-2 flex flex-col gap-1">
                {groupPriority.map((g, i) => (
                  <div key={g} className="flex items-center gap-3 rounded-[18px] border border-v3-border px-3 py-2.5">
                    <GripVertical className="size-4 text-v3-hover" />
                    <span className="text-[14px] font-bold text-v3-muted">{i + 1}</span>
                    <span className="text-[14px] font-bold">{g}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result !== null && (
            <div className="mt-4 rounded-feuille bg-[#E6F6EC] px-4 py-3 text-center text-[14px] font-bold text-[#1F8A55]">
              {result} personne{result > 1 ? "s" : ""} placée{result > 1 ? "s" : ""}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2 border-t border-v3-border px-4 py-3">
          <button
            type="button"
            onClick={handleDistribute}
            disabled={distributing || result !== null}
            className="h-[48px] w-full rounded-pilule bg-framboise-500 text-[15px] font-extrabold text-white transition disabled:opacity-50"
          >
            {distributing ? "Répartition en cours..." : `Répartir les ${unplacedCount} personnes`}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="text-[14px] font-bold text-v3-muted"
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
      className="flex cursor-pointer items-center justify-between gap-3 rounded-[16px] border border-v3-border px-4 py-3"
      onClick={() => onChange(!value)}
    >
      <div className="min-w-0">
        <p className="text-[14px] font-bold">{label}</p>
        <p className="text-[12px] text-v3-muted">{desc}</p>
      </div>
      <div
        className={`relative h-6 w-11 shrink-0 rounded-pilule transition ${
          value ? "bg-framboise-500" : "bg-v3-border-soft"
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
