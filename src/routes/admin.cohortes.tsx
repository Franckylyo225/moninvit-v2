import { createFileRoute } from "@tanstack/react-router";
import { ComingPage } from "@/components/admin3/ComingPage";

export const Route = createFileRoute("/admin/cohortes")({
  head: () => ({ meta: [{ title: "Cohortes et fidélité — Admin MonInvit" }] }),
  component: Cohortes,
});

function Cohortes() {
  return (
    <ComingPage eyebrow="PILOTAGE" title="Cohortes et fidélité">
      Rétention par mois d'inscription, revenu cumulé par cliente et deuxième événement.
    </ComingPage>
  );
}
