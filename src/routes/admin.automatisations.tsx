import { createFileRoute } from "@tanstack/react-router";
import { ComingPage } from "@/components/admin3/ComingPage";

export const Route = createFileRoute("/admin/automatisations")({
  head: () => ({ meta: [{ title: "Automatisations — Admin MonInvit" }] }),
  component: Automatisations,
});

function Automatisations() {
  return (
    <ComingPage
      eyebrow="Marketing"
      title="Automatisations"
      planned={[
        "Scénarios déclenchés par un événement : brouillon inactif, limite gratuite atteinte, paiement abandonné",
        "Relances avant l'événement et rappel de fin de mise en ligne",
        "Délais, conditions de sortie et plafond d'e-mails par cliente",
        "Suivi par étape : envoyés, ouverts, cliqués, convertis",
      ]}
    >
      Les relances automatiques de la V1 sont en pause depuis la V2. Elles reviendront, revues, dans cette page. Pour
      l'instant, seuls les e-mails système sont envoyés.
    </ComingPage>
  );
}
