import { useCallback, useEffect, useRef, useState } from "react";
import { getOrganisationData, saveBudget, savePlanning } from "@/lib/organisation.functions";
import type { OrganisationData } from "@/lib/organisation.functions";
import { defaultBudget } from "@/lib/organisation";
import type { BudgetData, PlanningData } from "@/lib/organisation";

type Status = "loading" | "ready" | "error";

/**
 * Données d'organisation d'un événement, avec écriture optimiste.
 *
 * Les sauvegardes partent l'une après l'autre (file d'attente) pour que la
 * dernière modification soit toujours celle qui reste en base. En cas
 * d'échec, l'état revient à la dernière version enregistrée.
 */
export function useOrganisation(eventId: string, family: string) {
  const [status, setStatus] = useState<Status>("loading");
  const [data, setData] = useState<OrganisationData | null>(null);
  const [saveError, setSaveError] = useState(false);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const saved = useRef<OrganisationData | null>(null);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const res = await getOrganisationData({ data: { eventId } });
      saved.current = res;
      setData(res);
      setStatus("ready");
    } catch (e) {
      console.error(e);
      setStatus("error");
    }
  }, [eventId]);

  useEffect(() => {
    load();
  }, [load]);

  const budget: BudgetData = data?.budget ?? defaultBudget(family);
  const planning: PlanningData = data?.planning ?? { tasks: [] };

  const persist = useCallback(
    (next: Partial<Pick<OrganisationData, "budget" | "planning">>) => {
      setSaveError(false);
      setData((d) => (d ? { ...d, ...next } : d));
      queue.current = queue.current.then(async () => {
        try {
          if (next.budget) await saveBudget({ data: { eventId, budget: next.budget } });
          if (next.planning) await savePlanning({ data: { eventId, planning: next.planning } });
          if (saved.current) saved.current = { ...saved.current, ...next };
        } catch (e) {
          console.error(e);
          setSaveError(true);
          setData(saved.current);
        }
      });
    },
    [eventId],
  );

  return {
    status,
    reload: load,
    saveError,
    stats: data?.stats ?? null,
    budget,
    planning,
    setBudget: (b: BudgetData) => persist({ budget: b }),
    setPlanning: (p: PlanningData) => persist({ planning: p }),
  };
}
