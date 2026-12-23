import { createFileRoute } from "@tanstack/react-router";
import { Accent, LegalBody, Meta, Section, SitePage } from "@/components/site3/SitePage";
import { LEGAL_ENTITY } from "@/lib/legal-entity";

export const Route = createFileRoute("/termes-et-conditions")({
  head: () => ({
    meta: [
      { title: "Termes & conditions — MonInvit.com" },
      {
        name: "description",
        content:
          "Conditions générales d'utilisation de MonInvit.com : création d'invitations, paiement, publication et responsabilités.",
      },
      { property: "og:title", content: "Termes & conditions — MonInvit.com" },
      {
        property: "og:description",
        content: "Les règles d'utilisation de MonInvit.com pour les mariés et leurs invités.",
      },
    ],
    links: [{ rel: "canonical", href: "/termes-et-conditions" }],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <SitePage
      eyebrow="Légal"
      title={
        <>
          Termes <Accent>& conditions</Accent>
        </>
      }
      intro="Les règles qui encadrent l'utilisation de MonInvit.com — écrites simplement, pour que tout soit clair avant votre grand jour."
    >
      <LegalBody>
        <Meta>Dernière mise à jour&nbsp;: 11 juillet 2026</Meta>

        <Section title="1. Acceptation des conditions">
          <p>
            En créant un compte ou en utilisant MonInvit.com (« le Service »), vous acceptez les
            présentes conditions. Si vous n'êtes pas d'accord avec l'une d'elles, merci de ne pas
            utiliser le Service.
          </p>
        </Section>

        <Section title="2. Description du service">
          <p>
            MonInvit.com permet de créer, personnaliser et partager des invitations de mariage
            digitales, de gérer une liste d'invités et de recevoir les confirmations de présence
            (RSVP).
          </p>
        </Section>

        <Section title="3. Compte utilisateur">
          <p>
            Vous êtes responsable de la confidentialité de vos identifiants et de toute activité
            effectuée depuis votre compte. Vous devez fournir des informations exactes lors de
            l'inscription.
          </p>
        </Section>

        <Section title="4. Paiement et publication">
          <p>
            La création et la personnalisation d'une invitation sont gratuites. La publication
            (rendre l'invitation accessible via un lien public) est payante. Le tarif est indiqué au
            moment du paiement.
          </p>
          <p>
            Les paiements sont non-remboursables une fois l'invitation publiée, sauf dans les cas
            prévus par la loi ivoirienne.
          </p>
        </Section>

        <Section title="5. Contenu utilisateur">
          <p>
            Vous conservez la propriété des contenus (textes, photos, noms) que vous ajoutez à votre
            invitation. Vous nous accordez une licence limitée pour les héberger et les afficher aux
            personnes disposant du lien.
          </p>
          <p>
            Vous vous engagez à ne pas publier de contenu illégal, offensant ou portant atteinte aux
            droits de tiers.
          </p>
        </Section>

        <Section title="6. Disponibilité du service">
          <p>
            Nous faisons de notre mieux pour maintenir le Service disponible 24h/24. MonInvit.com ne
            peut être tenu responsable d'une interruption temporaire liée à la maintenance ou à un
            cas de force majeure.
          </p>
        </Section>

        <Section title="7. Limitation de responsabilité">
          <p>
            MonInvit.com ne saurait être tenu responsable des dommages indirects liés à
            l'utilisation du Service (perte de données, non-réception d'un RSVP par un invité,
            etc.). Notre responsabilité est limitée au montant payé pour la publication.
          </p>
        </Section>

        <Section title="8. Modification des conditions">
          <p>
            Nous pouvons faire évoluer ces conditions. En cas de changement significatif, vous serez
            notifié par e-mail ou depuis votre tableau de bord.
          </p>
        </Section>

        <Section title="9. Droit applicable">
          <p>
            Les présentes conditions sont régies par le droit ivoirien. Tout litige sera soumis aux
            tribunaux compétents d'Abidjan.
          </p>
        </Section>

        <Section title="10. Contact">
          <p>
            Une question ? Écrivez-nous à{" "}
            <a href="mailto:contact@moninvit.com">contact@moninvit.com</a>.
          </p>
          <p className="mt-3">
            {LEGAL_ENTITY.serviceName} est édité par {LEGAL_ENTITY.name}, {LEGAL_ENTITY.legalForm}{" "}
            au capital de {LEGAL_ENTITY.capital}, dont le siège est à {LEGAL_ENTITY.address} (RCCM{" "}
            {LEGAL_ENTITY.rccm}). Voir les <a href="/mentions-legales">mentions légales</a>.
          </p>
        </Section>
      </LegalBody>
    </SitePage>
  );
}
