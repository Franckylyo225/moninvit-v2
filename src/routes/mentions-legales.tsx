import { createFileRoute } from "@tanstack/react-router";
import { Accent, LegalBody, Meta, Row, Rows, Section, SitePage } from "@/components/site3/SitePage";
import { LEGAL_ENTITY, LEGAL_ENTITY_PHONE_HREF } from "@/lib/legal-entity";

export const Route = createFileRoute("/mentions-legales")({
  head: () => ({
    meta: [
      { title: "Mentions légales — MonInvit.com" },
      {
        name: "description",
        content:
          "Mentions légales de MonInvit.com : éditeur du site, coordonnées, immatriculation et conditions d'utilisation du contenu.",
      },
      { property: "og:title", content: "Mentions légales — MonInvit.com" },
      {
        property: "og:description",
        content: `MonInvit.com est édité par ${LEGAL_ENTITY.name}, ${LEGAL_ENTITY.legalForm} basée à Abidjan.`,
      },
    ],
    links: [{ rel: "canonical", href: "/mentions-legales" }],
  }),
  component: LegalNoticePage,
});

function LegalNoticePage() {
  return (
    <SitePage
      eyebrow="Légal"
      title={
        <>
          Mentions <Accent>légales</Accent>
        </>
      }
      intro="Qui édite MonInvit.com, comment nous joindre et ce que vous pouvez faire du contenu du site."
    >
      <LegalBody>
        <Meta>Dernière mise à jour&nbsp;: 30 septembre 2026</Meta>

        <Section title="1. Éditeur du site">
          <p>Le site {LEGAL_ENTITY.serviceName} est édité par&nbsp;:</p>
          <Rows>
            <Row label="Dénomination sociale" value={LEGAL_ENTITY.name} />
            <Row label="Forme juridique" value={LEGAL_ENTITY.legalForm} />
            <Row label="Capital social" value={LEGAL_ENTITY.capital} />
            <Row label="Siège social" value={LEGAL_ENTITY.address} />
            <Row label="RCCM" value={LEGAL_ENTITY.rccm} />
            <Row label="Compte contribuable" value={LEGAL_ENTITY.taxId} />
            <Row
              label="Téléphone"
              value={<a href={LEGAL_ENTITY_PHONE_HREF}>{LEGAL_ENTITY.phone}</a>}
            />
            <Row
              label="Adresse électronique"
              value={<a href={`mailto:${LEGAL_ENTITY.email}`}>{LEGAL_ENTITY.email}</a>}
            />
          </Rows>
        </Section>

        <Section title="2. Nous contacter">
          <p>
            Pour toute question sur votre compte, une commande ou une invitation en cours, écrivez à{" "}
            <a href="mailto:contact@moninvit.com">contact@moninvit.com</a>. Les demandes qui
            concernent la société éditrice peuvent être adressées à{" "}
            <a href={`mailto:${LEGAL_ENTITY.email}`}>{LEGAL_ENTITY.email}</a>.
          </p>
        </Section>

        <Section title="3. Propriété intellectuelle">
          <p>
            La structure du site, son identité visuelle, ses textes et ses modèles d'invitation sont
            la propriété de {LEGAL_ENTITY.name}. Toute reproduction ou réutilisation, totale ou
            partielle, sans autorisation écrite préalable est interdite.
          </p>
          <p>
            Les photos, textes et contenus que vous ajoutez à votre invitation restent votre
            propriété. Vous nous autorisez uniquement à les héberger et à les afficher pour faire
            fonctionner le service.
          </p>
        </Section>

        <Section title="4. Données personnelles">
          <p>
            {LEGAL_ENTITY.name} est responsable du traitement des données collectées sur{" "}
            {LEGAL_ENTITY.serviceName}. Les finalités, les durées de conservation et vos droits sont
            détaillés dans notre{" "}
            <a href="/politique-de-confidentialite">politique de confidentialité</a>.
          </p>
        </Section>

        <Section title="5. Conditions d'utilisation">
          <p>
            L'utilisation du service est encadrée par nos{" "}
            <a href="/termes-et-conditions">termes &amp; conditions</a> et, pour les achats, par nos{" "}
            <a href="/conditions-generales-de-vente">conditions générales de vente</a>.
          </p>
        </Section>

        <Section title="6. Droit applicable">
          <p>
            Les présentes mentions légales sont régies par le droit ivoirien. En cas de litige, et à
            défaut d'accord amiable, les tribunaux compétents d'Abidjan seront saisis.
          </p>
        </Section>
      </LegalBody>
    </SitePage>
  );
}
