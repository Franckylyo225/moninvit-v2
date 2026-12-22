import { createFileRoute } from "@tanstack/react-router";
import { ComingPage } from "@/components/admin3/ComingPage";

export const Route = createFileRoute("/admin/engagement")({
  head: () => ({ meta: [{ title: "Engagement des invités — Admin MonInvit" }] }),
  component: Engagement,
});

function Engagement() {
  return (
    <ComingPage eyebrow="PRODUIT · CE QUE VIVENT LES INVITÉS" title="Engagement des invités">
      Réponses reçues, taux de réponse par famille et fonctions utilisées sur les pages en ligne.
    </ComingPage>
  );
}
