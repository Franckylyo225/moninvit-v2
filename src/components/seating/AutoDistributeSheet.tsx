import { useState } from "react";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { toast } from "sonner";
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

export function AutoDistributeSheet({
  eventId,
  unplacedCount,
  groups,
  lockedCount,
  groupHint = "Les amis avec les amis, la famille avec la famille",
  onClose,
  onDone,
}: Props) {
  const [keepTogether, setKeepTogether] = useState(true);
  const [groupByGroup, setGroupByGroup] = useState(true);
  const [respectLocked, setRespectLocked] = useState(true);
  const [createIfNeeded, setCreateIfNeeded] = useState(false);
  const [groupPriority, setGroupPriority] = useState(groups);
  const [distributing, setDistributing] = useState(false);
  const [result, setResult] = useState<{ placed: number; created: number } | null>(null);

  const handleDistribute = async () => {
    setDistributing(true);
    try {
      const res = await autoDistributeGuests({
        data: {
          eventId,
          keepResponsesTogether: keepTogether,
          groupByGuestGroup: groupByGroup,
          respectLocked,
          createIfNeeded,
          groupPriority: groupPriority.slice(0, 100),
        },
      });
      setResult(res);
      // Rien de placé : le message reste, pour ajuster les options et relancer.
      if (res.placed > 0) setTimeout(onDone, 1600);
    } catch {
      toast.error("La répartition n'a pas abouti. Réessayez dans un instant.");
    } finally {
      setDistributing(false);
    }
  };

  const move = (from: number, to: number) =>
    setGroupPriority((list) => {
      const next = [...list];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-v3-ink/45"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl animate-[slideUp_0.25s_ease-out] rounded-t-[30px] bg-white pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-v3-border px-4 py-3">
          <h2 className="text-[20px] font-bold tracking-tight">Répartition automatique</h2>
          <button
            type="button"
            onClick={onClose}
            className="grid size-9 place-items-center rounded-full text-v3-muted hover:bg-v3-bg"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="max-h-[70dvh] overflow-y-auto px-4 py-4">
          <h3 className="text-[22px] font-bold tracking-tight">
            Placer {unplacedCount} personne{unplacedCount > 1 ? "s" : ""}
          </h3>
          <p className="mt-1 text-[14px] text-v3-muted">
            MonInvit remplit les places libres en respectant vos groupes. Vous pourrez tout ajuster
            ensuite.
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
              desc={
                lockedCount === 0
                  ? "Aucune table verrouillée pour l'instant"
                  : lockedCount === 1
                    ? "1 table verrouillée ne sera pas modifiée"
                    : `${lockedCount} tables verrouillées ne seront pas modifiées`
              }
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
                  <div
                    key={g}
                    className="flex items-center gap-3 rounded-[18px] border border-v3-border py-0.5 pr-1 pl-4"
                  >
                    <span className="text-[14px] font-bold text-v3-muted">{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate text-[14px] font-bold">{g}</span>
                    <span className="flex">
                      <button
                        type="button"
                        onClick={() => move(i, i - 1)}
                        disabled={i === 0}
                        aria-label={`Monter ${g}`}
                        className="grid size-11 place-items-center rounded-pilule disabled:opacity-25"
                      >
                        <ChevronUp className="size-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => move(i, i + 1)}
                        disabled={i === groupPriority.length - 1}
                        aria-label={`Descendre ${g}`}
                        className="grid size-11 place-items-center rounded-pilule disabled:opacity-25"
                      >
                        <ChevronDown className="size-5" />
                      </button>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result !== null && (
            <div
              role="status"
              className={`mt-4 rounded-feuille px-4 py-3 text-center text-[14px] font-bold ${
                result.placed > 0 ? "bg-[#E6F6EC] text-[#1F8A55]" : "bg-v3-bg text-v3-ink"
              }`}
            >
              {result.placed === 0
                ? "Aucune place libre. Ajoutez une table ou activez leur création."
                : `${result.placed} invité${result.placed > 1 ? "s" : ""} placé${result.placed > 1 ? "s" : ""}${
                    result.created > 0
                      ? `, ${result.created} table${result.created > 1 ? "s" : ""} ajoutée${result.created > 1 ? "s" : ""}`
                      : ""
                  }`}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2 border-t border-v3-border px-4 py-3">
          <button
            type="button"
            onClick={handleDistribute}
            disabled={distributing || !!result?.placed}
            className="h-[48px] w-full rounded-pilule bg-framboise-500 text-[15px] font-extrabold text-white transition disabled:opacity-50"
          >
            {distributing ? "Répartition en cours..." : `Répartir les ${unplacedCount} personnes`}
          </button>
          <button type="button" onClick={onClose} className="text-[14px] font-bold text-v3-muted">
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
