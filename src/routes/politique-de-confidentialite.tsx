import { createFileRoute } from "@tanstack/react-router";
import { Accent, LegalBody, Meta, Section, SitePage } from "@/components/site3/SitePage";
import { openConsentPreferences } from "@/lib/consent";
import { LEGAL_ENTITY } from "@/lib/legal-entity";

export const Route = createFileRoute("/politique-de-confidentialite")({
  head: () => ({
    meta: [
      { title: "Politique de confidentialité — MonInvit.com" },
      {
        name: "description",
        content:
          "Comment MonInvit.com collecte, utilise et protège vos données personnelles ainsi que celles de vos invités.",
      },
      { property: "og:title", content: "Politique de confidentialité — MonInvit.com" },
      {
        property: "og:description",
        content: "Transparence sur la collecte et la protection de vos données sur MonInvit.com.",
      },
    ],
    links: [{ rel: "canonical", href: "/politique-de-confidentialite" }],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <SitePage
      eyebrow="Légal"
      title={
        <>
          Politique de <Accent>confidentialité</Accent>
        </>
      }
      intro="Vos données et celles de vos invités sont précieuses. Voici comment nous les protégeons, en toute transparence."
    >
      <LegalBody>
        <Meta>Dernière mise à jour&nbsp;: 29 décembre 2026</Meta>

        <Section title="1. Qui sommes-nous ?">
          <p>
            MonInvit.com est édité depuis Abidjan, Côte d'Ivoire. Nous sommes responsables du
            traitement de vos données personnelles au sens de la loi n°2013-450 relative à la
            protection des données à caractère personnel.
          </p>
        </Section>

        <Section title="2. Données que nous collectons">
          <ul>
            <li>
              <strong>Compte :</strong> adresse e-mail, nom et mot de passe chiffré. Si vous vous
              connectez avec Google, Google nous transmet votre nom et votre adresse e-mail.
            </li>
            <li>
              <strong>Événement :</strong> noms, dates, lieux, textes, photos et programme que vous
              ajoutez.
            </li>
            <li>
              <strong>Invités :</strong> noms, numéros de téléphone et adresses e-mail ajoutés par
              l'organisateur, ou indiqués par l'invité dans sa réponse. La réponse peut aussi
              contenir un message et des précisions alimentaires.
            </li>
            <li>
              <strong>Livre d'or :</strong> nom et message laissés par les invités.
            </li>
            <li>
              <strong>Assistance :</strong> les messages que vous nous envoyez.
            </li>
            <li>
              <strong>Paiement :</strong> montant, date et référence. Le paiement est traité par
              notre prestataire ; nous ne conservons jamais vos coordonnées bancaires.
            </li>
            <li>
              <strong>Données techniques :</strong> adresse IP, utilisée pour protéger le site
              contre les abus.
            </li>
            <li>
              <strong>Statistiques :</strong> nombre de visites des invitations et étapes franchies
              lors d'une création, sans identité. Les étapes ne sont pas comptées si vous refusez la
              mesure d'audience.
            </li>
          </ul>
        </Section>

        <Section title="3. Comment nous utilisons vos données">
          <ul>
            <li>Créer, enregistrer et publier votre invitation.</li>
            <li>Préparer les messages WhatsApp ou SMS que vous envoyez vous-même à vos invités.</li>
            <li>Enregistrer les réponses et en informer l'organisateur.</li>
            <li>Envoyer les e-mails liés à votre compte et à votre événement.</li>
            <li>Répondre à vos demandes et traiter vos paiements.</li>
            <li>Protéger et améliorer le service.</li>
            <li>
              Avec votre accord, mesurer l'audience du site et l'efficacité de nos publicités.
            </li>
          </ul>
        </Section>

        <Section title="4. Partage des données">
          <p>
            Nous ne vendons jamais vos données. Une invitation publiée est visible par toute
            personne qui en possède le lien.
          </p>
          <p>Nous faisons appel à ces prestataires, chacun pour son rôle&nbsp;:</p>
          <ul>
            <li>
              <strong>Vercel et Supabase :</strong> hébergement du site et des données, en Irlande.
            </li>
            <li>
              <strong>Resend :</strong> envoi des e-mails.
            </li>
            <li>
              <strong>Google :</strong> connexion avec Google, polices d'écriture et cartes. Pour
              afficher ces polices et ces cartes, votre navigateur communique votre adresse IP à
              Google. Avec votre accord, Google mesure aussi l'audience.
            </li>
            <li>
              <strong>Meta (Facebook) :</strong> mesure de nos publicités, uniquement avec votre
              accord.
            </li>
            <li>
              <strong>Notre prestataire de paiement :</strong> traitement de votre achat.
            </li>
          </ul>
          <p>
            Certains de ces prestataires traitent des données hors de Côte d'Ivoire. Nous pouvons
            aussi communiquer des données aux autorités lorsque la loi l'exige.
          </p>
        </Section>

        <Section title="5. Conservation">
          <ul>
            <li>
              <strong>Compte et événements :</strong> tant que votre compte existe. Si vous demandez
              sa suppression, vos données sont effacées sous 30 jours.
            </li>
            <li>
              <strong>Invitation commencée sans compte :</strong> 30 jours sur votre appareil. Si
              vous demandez à l'enregistrer, une copie est gardée 7 jours sur nos serveurs, le temps
              de votre inscription.
            </li>
            <li>
              <strong>Factures et paiements :</strong> pendant la durée imposée par la loi.
            </li>
          </ul>
        </Section>

        <Section title="6. Vos droits">
          <p>Vous pouvez à tout moment :</p>
          <ul>
            <li>Accéder à vos données et en demander une copie.</li>
            <li>Les corriger ou les mettre à jour.</li>
            <li>Demander leur suppression.</li>
            <li>Retirer votre consentement.</li>
          </ul>
          <p>
            Les organisateurs peuvent également supprimer à tout moment, depuis leur tableau de
            bord, les données de leurs invités&nbsp;: une confirmation en particulier ou l'ensemble
            des confirmations reçues. La suppression est immédiate et définitive.
          </p>
          <p>
            Pour exercer ces droits, écrivez-nous à{" "}
            <a href="mailto:contact@moninvit.com">contact@moninvit.com</a>. Vous pouvez aussi saisir
            l'Autorité de régulation des télécommunications/TIC de Côte d'Ivoire (ARTCI), chargée de
            la protection des données personnelles.
          </p>
        </Section>

        <Section title="7. Sécurité">
          <p>
            Les mots de passe sont chiffrés, les échanges se font en HTTPS et l'accès à vos données
            est restreint. Malgré nos efforts, aucun système n'est infaillible : en cas d'incident,
            nous vous notifierons rapidement.
          </p>
        </Section>

        <Section title="8. Cookies et mémoire du navigateur">
          <p>
            <strong>Nécessaires, toujours actifs.</strong> Ils gardent votre connexion, vos choix et
            votre invitation en cours.
          </p>
          <p>
            <strong>Mesure d'audience, avec votre accord.</strong> Google Analytics nous aide à
            comprendre l'usage du site. Ses cookies (_ga) durent deux ans au plus. Les prénoms
            contenus dans l'adresse d'une invitation sont masqués.
          </p>
          <p>
            <strong>Publicité, avec votre accord.</strong> Le pixel Facebook mesure l'efficacité de
            nos publicités&nbsp;: pages vues, inscriptions, prises de contact et achats. Il est à
            l'arrêt sur les pages d'invitation. Son cookie (_fbp) dure trois mois.
          </p>
          <p>
            Si vous refusez, aucun de ces deux outils n'est chargé. Vous pouvez{" "}
            <button
              type="button"
              onClick={openConsentPreferences}
              style={{ font: "inherit", color: "inherit", textDecoration: "underline" }}
            >
              changer d'avis à tout moment
            </button>
            , ici ou avec le lien «&nbsp;Cookies&nbsp;» en bas de page.
          </p>
        </Section>

        <Section title="9. Enfants">
          <p>
            Les comptes sont réservés aux personnes de 16 ans et plus. Un baptême ou un anniversaire
            peut présenter le prénom et la photo d'un enfant&nbsp;: l'organisateur doit avoir
            l'accord de ses parents ou de son représentant légal. Ceux-ci peuvent nous demander le
            retrait de ces informations à tout moment.
          </p>
        </Section>

        <Section title="10. Contact">
          <p>
            Une question sur vos données ? Écrivez-nous à{" "}
            <a href="mailto:contact@moninvit.com">contact@moninvit.com</a>. Nous répondons sous 5
            jours ouvrés.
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
