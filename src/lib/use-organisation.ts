import { useCallback, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { saveBudget, savePlanning } from "@/lib/organisation.functions";
import type { OrganisationData } from "@/lib/organisation.functions";
import { defaultBudget } from "@/lib/organisation";
import type { BudgetData, PlanningData } from "@/lib/organisation";
import { organisationQuery } from "@/lib/event-queries";

type Status = "loading" | "ready" | "error";

/**
 * Données d'organisation d'un événement, avec écriture optimiste.
 *
 * La lecture passe par le cache partagé : Organisation, Budget et Planning
 * lisent la même entrée, et revenir sur l'une de ces pages est instantané.
 * Les sauvegardes partent l'une après l'autre (file d'attente) pour que la
 * dernière modification soit toujours celle qui reste en base. En cas
 * d'échec, les données sont relues depuis le serveur.
 */
export function useOrganisation(eventId: string, family: string) {
  const queryClient = useQueryClient();
  const options = organisationQuery(eventId);
  const query = useQuery(options);
  const [saveError, setSaveError] = useState(false);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const status: Status = query.isPending ? "loading" : query.isError ? "error" : "ready";
  const data = query.data ?? null;

  const budget: BudgetData = data?.budget ?? defaultBudget(family);
  const planning: PlanningData = data?.planning ?? { tasks: [] };

  const persist = useCallback(
    (next: Partial<Pick<OrganisationData, "budget" | "planning">>) => {
      setSaveError(false);
      // Une relecture en cours ne doit pas écraser la modification affichée.
      void queryClient.cancelQueries({ queryKey: options.queryKey });
      queryClient.setQueryData(options.queryKey, (d) => (d ? { ...d, ...next } : d));
      queue.current = queue.current.then(async () => {
        try {
          if (next.budget) await saveBudget({ data: { eventId, budget: next.budget } });
          if (next.planning) await savePlanning({ data: { eventId, planning: next.planning } });
        } catch (e) {
          console.error(e);
          setSaveError(true);
          await queryClient.invalidateQueries({ queryKey: options.queryKey });
        }
      });
    },
    // `options.queryKey` ne dépend que de eventId.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [eventId, queryClient],
  );

  return {
    status,
    reload: () => void query.refetch(),
    saveError,
    stats: data?.stats ?? null,
    budget,
    planning,
    setBudget: (b: BudgetData) => persist({ budget: b }),
    setPlanning: (p: PlanningData) => persist({ planning: p }),
  };
}
