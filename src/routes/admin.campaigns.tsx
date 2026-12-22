import { createFileRoute } from "@tanstack/react-router";
import { ComingPage } from "@/components/admin3/ComingPage";

export const Route = createFileRoute("/admin/campaigns")({
  head: () => ({ meta: [{ title: "Campagnes — Admin MonInvit" }] }),
  component: Campaigns,
});

function Campaigns() {
  return (
    <ComingPage
      eyebrow="Marketing"
      title="Campagnes"
      planned={[
        "Créer une campagne en quatre étapes : audience, message, offre, envoi",
        "Cibler par famille d'événement, offre, date de l'événement ou activité",
        "Programmer l'envoi et prévisualiser l'e-mail sur mobile",
        "Rapport de campagne : ouvertures, clics, publications et passages en Premium attribués",
      ]}
    >
      Les campagnes e-mail ne sont pas encore ouvertes. Pour l'instant, MonInvit n'envoie que les e-mails système
      (inscription, mot de passe, alertes). Cette page accueillera la création et le suivi des campagnes.
    </ComingPage>
  );
}
