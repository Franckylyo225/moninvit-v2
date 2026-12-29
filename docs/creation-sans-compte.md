# Création d'une invitation sans compte

Dossier de livraison, décembre 2026. Le visiteur crée et voit son invitation, puis s'inscrit
pour la garder. L'ancien parcours (`/bienvenue`, `/onboarding/*`) reste en place et reprend
la main dès que l'interrupteur est coupé.

## Le parcours

1. `/creer/evenement` : type d'événement
2. `/creer/prenoms` : noms
3. `/creer/dates` : date, heure, lieu
4. `/creer/theme` : thème, montré avec les vraies données
5. `/creer/apercu` : l'invitation complète
6. `/creer/compte` : inscription (e-mail ou Google) ou connexion
7. `/creer/enregistrement` : le brouillon devient un événement, l'éditeur s'ouvre

`/creer/reprendre#<clé>` rouvre un brouillon dans un autre navigateur, par exemple depuis
Instagram, où Google refuse la connexion.

## Le brouillon

- **Dans le navigateur** (`localStorage`, clé `mi-creation`) : 30 jours. Il porte un
  identifiant et un jeton secret créés sur l'appareil.
- **Copie serveur** (`creation_drafts`) : créée à l'inscription ou au passage à un autre
  navigateur, 7 jours. Le jeton n'y est jamais écrit, seulement son empreinte.
- **Rattachement** (`claimDraft`, `src/lib/creation.server.ts`) : utilisateur connecté et jeton
  exigés. La demande peut être répétée sans créer de doublon. Le contenu de la copie est alors
  effacé ; la trace du rattachement reste 90 jours.
- **Appareil partagé** : seul l'onglet qui a demandé l'enregistrement rattache le brouillon, et
  seulement à la personne qui s'y est connectée. Ailleurs, il est proposé. Si le compte change
  entre-temps, le serveur refuse.
- **Retouches pendant ou après un envoi** : elles deviennent une nouvelle invitation. Une
  empreinte de ce qui a été enregistré (`claimed_hash`) permet de les reconnaître.
- **Déconnexion** : le brouillon reste sur l'appareil, puisqu'il n'est encore à aucun compte.
- Un événement vide, créé d'office et jamais modifié, est rempli au lieu d'être doublé. Tout
  autre événement reste intact.

## Base de données et droits

Migration `drizzle/migrations/0012_creation_sans_compte.sql` : deux tables nouvelles,
`app_flags` et `creation_drafts`. Aucune table existante n'est modifiée. RLS activée sans
aucune politique, et droits retirés à `anon` et `authenticated` : seul le serveur y accède.
Les politiques existantes ne changent pas.

Faille corrigée au passage : la création d'office du premier événement acceptait du navigateur
l'offre, la publication et le propriétaire. Ces champs sont maintenant ignorés.

## Mesure (GA4)

Tout passe par `src/lib/analytics.ts`, après accord du visiteur. Les 18 événements :
`invitation_creation_started`, `event_type_selected`, `event_details_completed`,
`theme_selected`, `invitation_generated`, `invitation_preview_viewed`, `signup_prompt_viewed`,
`registration_started`, `login_started`, `sign_up`, `login`, `email_verified`,
`draft_recovered`, `draft_recovery_failed`, `invitation_editor_opened`,
`premium_activation_started`, `begin_checkout`, `purchase`.

- `flow_version` vaut `invitation_first` (nouveau) ou `account_first` (ancien).
- Ni prénom, ni e-mail, ni téléphone. Les adresses de page sont nettoyées avant l'envoi.
- `purchase` part une seule fois par transaction, et seulement si le visiteur revient sur la
  page de retour de paiement.
- Dans GA4, les pages vues automatiques « d'après l'historique du navigateur » doivent être
  désactivées, sinon elles s'ajoutent aux nôtres.

## Mise en service

1. Appliquer la migration 0012 sur la base V2. L'interrupteur y est créé sur « Arrêté ».
2. Déployer. Les visiteurs suivent encore l'ancien parcours.
3. Admin > Réglages > Général > Création sans compte : choisir « En test », copier le lien de
   test et l'ouvrir sur les appareils d'essai.
4. Vérifier avec de vrais appareils : inscription par e-mail, Google, ouverture depuis
   Instagram, puis un paiement.
5. Passer sur « Actif », et suivre le nombre d'invitations enregistrées et les chiffres GA4.

## Retour arrière

- **Sans redéployer** : remettre l'interrupteur sur « Arrêté ». Les nouveaux visiteurs suivent
  aussitôt l'ancien parcours, et ceux qui avaient déjà la page ouverte en une minute environ. Une
  invitation déjà commencée peut être finie et enregistrée.
- **Si l'admin est inaccessible** : variable `CREATION_SANS_COMPTE=off` dans Vercel, puis
  redéploiement. Elle passe avant le réglage de l'admin.
- **Retour au code précédent** : redéployer la version antérieure dans Vercel. Les deux tables
  peuvent rester, rien d'autre ne les lit. Les événements créés sont des événements ordinaires.

La page `/creer` ne doit jamais être prégénérée au build (`vite.config.ts`) : l'état de
l'interrupteur y serait figé.

## Limites connues

- Les visiteurs qui abandonnent avant l'inscription ne peuvent pas être relancés : leur adresse
  est inconnue.
- Si le navigateur refuse tout stockage, le brouillon disparaît à la fermeture de la page.
- Une copie serveur non rattachée expire après 7 jours.
- Un invité ajouté à un événement vide à l'instant précis où une invitation s'y enregistre (quelques
  millisecondes) se retrouverait dans celle-ci.
- Un thème retiré du catalogue entre l'aperçu et l'inscription est remplacé par le premier thème
  disponible du même type ; l'éditeur le signale.

## Risques à surveiller

- La connexion et le retour de Google : `src/lib/auth-redirect.ts` sert aux deux parcours.
- Le consentement et la mesure : le code a été regroupé, y compris pour le pixel Meta.
- Les boutons « Créer mon invitation » du site mènent tous à `/creer`, qui renvoie vers
  `/bienvenue` quand l'interrupteur est coupé.
