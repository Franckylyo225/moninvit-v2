# Espace utilisateur et éditeur sur ordinateur

Phase A : audit, inventaire et plan. Rédigé le 26 décembre 2026 sur le commit `8e5e227`.
Aucun code n'a été modifié à ce stade. Les phases B à H attendent un accord.

## 1. Ce que montre l'audit

Méthode : lecture du code, puis captures à 390, 1024 et 1440 px dans quatre états
(brouillon sans offre, brouillon Premium, en ligne, événement passé), sur une copie locale
avec une base de test. Les pannes ont été simulées en coupant une requête à la fois.

### Structure

- L'espace est une colonne de téléphone (`max-w-xl`, 576 px) centrée. À 1440 px, environ
  60 % de la largeur reste vide.
- L'en-tête et le menu du bas n'existent que sur Accueil et Organisation. Ailleurs, il ne
  reste qu'un bouton retour : passer d'Invités à Budget demande de revenir à un carrefour.
- Le menu latéral est un tiroir fermé. Il ne contient ni Programme, ni Réponses, ni Budget,
  ni Planning.
- Sur ordinateur, le bouton « + » d'Invités est collé au bord de la fenêtre, loin de la liste.

### Tableau de bord

- La prochaine action est claire avant publication. Mais un brouillon Premium voit le même
  message qu'un brouillon sans offre : rien ne dit que sa page reste privée.
- Événement passé : le compteur affiche « 0 jours ».
- Page en ligne sans réponse : la tuile indique encore « après publication ».
- Le raccourci « Livre d'or » garde ce nom pour un hommage, alors que le menu l'adapte.

### Éditeur

- Le dock et les réglages arrivent du bas et recouvrent l'aperçu, même sur grand écran.
- Il faut fermer chaque réglage avant d'en ouvrir un autre.
- Les 66 fichiers des modèles V2 ne dépendent pas de la largeur de la fenêtre : l'aperçu y
  est fidèle quelle que soit la place. 25 fichiers des anciens modèles en dépendent : dans
  une colonne étroite sur ordinateur, ils appliquent leurs réglages de grand écran.
  « Rose Élégance », le plus utilisé (90 événements sur 193), en fait partie.

### Pannes de chargement (reproduites)

| Écran | Requête coupée | Ce que voit l'utilisateur |
| --- | --- | --- |
| Mes événements | liste des événements | un écran de chargement sans fin |
| Ma page | événement | « Chargement » sans fin |
| Tableau de bord | chiffres | les tuiles et la préparation disparaissent sans explication |
| Invités | liste des invités | « 0 invité », « Aucun invité » : on croit sa liste perdue |

Aucun de ces écrans ne propose « Réessayer ».

### Performance

- Ouvrir le tableau de bord lance 7 appels au serveur ; les chiffres sont demandés deux fois.
  Ouvrir l'éditeur en lance 7, dont les prix et l'événement deux fois. Mesuré en mode
  développement : à confirmer sur une version compilée avant correction.
- 13 composants ne sont plus utilisés nulle part (liste en section 6).

### Sécurité

Les limites Premium sont déjà vérifiées par le serveur (budget, planning, tables, accueil,
livre d'or). Rien à changer dans ces règles.

## 2. Inventaire : espace de l'événement

« P » : réservé à Premium. Sur ordinateur, « Menu » désigne la colonne de gauche permanente.
Sur mobile, les emplacements actuels ne changent pas.

| Fonction | Aujourd'hui | Offre | Code | Sur ordinateur |
| --- | --- | --- | --- | --- |
| Changer d'événement | nom en haut, tiroir | toutes | `EventSwitcher` | haut du menu |
| Tableau de bord | onglet | toutes | `accueil.tsx`, `dashboardQuery` | Menu, seul en tête |
| Voir et modifier la page | onglet, raccourci, œil sur la photo | toutes | `page.tsx`, `PreviewEditor` | Menu, « Créer » |
| Programme | Organisation | toutes | `programme.tsx`, `StepSheet` | Menu, « Créer » |
| Organisation, étapes | onglet | toutes | `organisation.tsx`, `preparation.ts` | Menu, « Préparer » |
| Budget | Organisation | P | `budget.tsx`, `PremiumGate` | Menu, « Préparer » |
| Planning | Organisation | P | `planning.tsx`, `PremiumGate` | Menu, « Préparer » |
| Invités : ajout, import, recherche, filtres, sélection, relance, réglages | onglet | toutes, 100 invités en Standard | `invites.tsx`, `components/guests` | Menu, « Inviter » |
| Réponses et statistiques | tuile du tableau de bord | toutes, détail et export P | `statistiques.tsx` | Menu, « Inviter » |
| Plan de table, accueil du jour J, impressions | raccourci, tiroir, Organisation | P | `plan-de-table*.tsx` | Menu, « Inviter » |
| Livre d'or, impression, diaporama | raccourci, tiroir, Organisation | P | `livre-or.tsx` | Menu, « Inviter » |
| Partage, lien, WhatsApp, QR code | raccourci, tiroir, Organisation | après publication | `partage.tsx`, `sharingQuery` | Menu, « Partager » |
| Offre et publication | bandeau, Ma page, étapes, écrans Premium | toutes | `offre.tsx`, `offers.server.ts` | bouton en haut du tableau de bord |
| Page en ligne (confirmation) | après publication | toutes | `en-ligne.tsx` | inchangé |
| Mes événements, profil, facturation, notifications, aide | tiroir | toutes | `app.*.tsx`, `account-ui` | Menu, « Mon compte » |
| Se déconnecter | tiroir | toutes | `$id.tsx` | bas du menu |

Le plan de table n'a pas sa place dans le menu d'un hommage (les étapes l'excluent déjà).
Il reste accessible depuis Organisation.

## 3. Inventaire : éditeur

Tous ces réglages sont conservés, avec les mêmes textes et les mêmes règles.

| Onglet | Réglages | Offre |
| --- | --- | --- |
| Infos | noms et phrase d'accroche, mot d'accueil, date et lieu, programme, réponses | toutes |
| Photos | photo principale et recadrage | toutes |
| Photos | galerie, photos de l'histoire et du dress code, photo d'ouverture | P, essai libre |
| Style, Modèle | modèles inclus et Premium, retour au modèle précédent | P pour les modèles à pastille dorée, essai libre |
| Style, Couleurs et polices | accent | toutes |
| Style, Couleurs et polices | couleurs avancées, polices | P, essai libre |
| Style, Effets | ouvertures Premium, particules | P, essai libre |
| Style, Effets | musique | toutes |
| Sections | compte à rebours, infos pratiques | toutes |
| Sections | histoire, livre d'or, galerie, dress code, liste de cadeaux, thème ou verset | P, essai libre |
| Sections, entreprise | intervenants, avantages, partenaires | P |

Actions autour : toucher l'aperçu pour modifier, Aperçu (Standard ou Premium), Modifier,
Terminer, Publier ou Partager, état d'enregistrement, Réessayer, fenêtre de sortie avec des
changements non enregistrés, lien direct vers un réglage (`?sheet=`).

## 4. Ce que je propose

### Principe

À partir de 1024 px, une mise en page d'ordinateur. En dessous, l'écran actuel ne change pas.
Mêmes pages, mêmes composants, mêmes données : seul l'habillage s'adapte. Aucune migration.

### Menu permanent

```
┌──────────────────────┐
│ [photo] Awa & Koffi ⇅│  type, date, Brouillon ou En ligne, offre
├──────────────────────┤
│ Tableau de bord      │
│ CRÉER      Ma page · Programme
│ PRÉPARER   Organisation · Budget P · Planning P
│ INVITER    Invités · Réponses · Plan de table P · Livre d'or P
│ PARTAGER   Lien et QR code
│ MON COMPTE …         │
├──────────────────────┤
│ [ Publier ]          │  devient « Partager » une fois en ligne
└──────────────────────┘
```

### Tableau de bord

Trois colonnes à partir de 1280 px : la préparation ; les réponses (ou les invités), les tâches
et la page ; l'offre ou le budget, le livre d'or et les raccourcis. Entre 1024 et 1279 px, la
troisième passe sous la préparation.

| État | Action principale | Message sur l'offre |
| --- | --- | --- |
| Brouillon sans offre | Publier | ce que Premium ajoute, avec le prix réel |
| Brouillon Standard | Publier | la différence pour passer à Premium |
| Brouillon Premium | Publier | « Premium est actif. Votre page reste privée jusqu'à la publication. » Aucun prix. |
| En ligne | Partager, puis suivre les réponses | offre et date de fin de mise en ligne |
| Passé | revoir les réponses et le livre d'or | « Terminé » à la place du compteur |

### Éditeur

```
┌────┬───────────────────┬──────────────────────────┐
│menu│ Infos Photos Style│                          │
│ré- │ Sections          │     aperçu, toujours     │
│duit│ ───────────────── │     visible, en direct   │
│    │ réglage ouvert ici│                          │
└────┴───────────────────┴──────────────────────────┘
```

Les réglages s'ouvrent dans le panneau de gauche au lieu de recouvrir la page. Toucher un
élément de l'aperçu ouvre son réglage dans ce panneau. Moteur d'aperçu, file
d'enregistrement et fenêtre de sortie ne changent pas.

### Colonne de droite des pages

À partir de 1024 px, chaque page a une colonne d'appui à droite (`desktop-columns.tsx`).
Chaque bloc n'est écrit qu'une fois : il est rendu dans la colonne sur ordinateur, à sa place
d'origine sur mobile.

| Page | Colonne |
| --- | --- |
| Invités | résumé et relance, ajout et import, groupes (filtres), réglages |
| Réponses | export, par groupe, visites |
| Programme | en bref, à préciser, sur votre page |
| Budget | répartition, à payer bientôt, cagnotte |
| Planning | avancement, échéances, qui s'en occupe |
| Plan de table | invités à placer, jour J |
| Livre d'or | chiffres, réglages, PDF et diaporama |
| Partage | QR code, jour J |
| Vue d'ensemble | les étapes |
| Ma page et éditeur (dès 1280 px) | ce qui reste à faire, vos choix, éléments Premium à l'essai |

Ces blocs n'utilisent que des données et des actions déjà présentes. En dessous de 1280 px,
l'éditeur garde deux colonnes : la place manque à côté de l'aperçu.

### Offre et pages du compte

- **Offre** : choix et comparatif à gauche, récapitulatif, code et paiement à droite. Mêmes prix,
  mêmes étapes : seul l'ordre des blocs change. Une offre Premium déjà active liste ce qu'elle inclut.
- **Compte** : menu de gauche propre au compte (`AccountSidebar.tsx`), avec un accès direct au
  dernier événement. Les pages passent par `account-page.tsx` : `SideTop`, contenu, `SideBottom`,
  dans l'ordre du mobile.

## 5. Phases

| Phase | Contenu | Fichiers principaux |
| --- | --- | --- |
| B | Menu permanent, zone de contenu large (fait en local ; les pages du compte passent en phase E) | `$id.tsx`, `event-sections.ts`, `EventSidebar.tsx` |
| C | Tableau de bord par état, corrections de la section 1 (fait en local) | `accueil.tsx`, `DesktopDashboard.tsx` |
| D | Panneau de l'éditeur (fait en local) | `page.tsx`, `PreviewEditor.tsx`, `EditorPanel.tsx`, `sheet-host.tsx`, `bottom-sheet.tsx` |
| E | Colonne de droite des pages de l'événement, Offre et pages du compte (fait) | pages de `src/routes/app/e/$id/` |
| F | Parcours vers Premium et publication, mesure d'audience | `offre.tsx`, `premium-gate.tsx`, `analytics.ts` |
| G | États d'erreur avec « Réessayer », appels en double, clavier et contrastes | `wedding-store.tsx`, `event-queries.ts`, pages concernées |
| H | Tests complets et bilan | aucun |

La phase D est la plus délicate : une vingtaine de réglages passent par des feuilles, et
certaines ont leur propre code. Chacun sera ouvert, modifié et enregistré dans les deux
mises en page.

### Mesure d'audience

| Événement | Décision |
| --- | --- |
| `invitation_editor_opened`, `premium_activation_started`, `begin_checkout`, `purchase` | existent, conservés |
| `invitation_preview_viewed` | existe pour la création ; réutilisé pour l'aperçu de l'éditeur, avec l'étape |
| `dashboard_viewed`, `invitation_customization_started`, `premium_feature_clicked`, `premium_offer_viewed`, `publish_clicked`, `invitation_published` | à ajouter |

Google Analytics distingue déjà mobile, tablette et ordinateur. Aucun nom, aucune adresse,
aucun texte saisi ne sera envoyé.

### Tests prévus

Quatre états d'événement et une offre Standard, à 390, 768, 1024, 1280 et 1600 px ; chaque
ligne des sections 2 et 3 retrouvée ; enregistrement, coupure réseau et sortie de l'éditeur ;
achat simulé ; publication ; droits refusés par le serveur ; Safari et Firefox.

### Retour en arrière

Un commit par phase, sans changement de base : annuler une phase revient à annuler son commit.
Rien n'est envoyé en ligne sans accord.

## 6. Limites et points ouverts

- La maquette fournie le 26/12/2026 sert de direction visuelle seulement. Les fonctions
  qu'elle montre et qui n'existent pas dans la V2 ne sont pas construites (liste plus bas).
- Comptage des réponses (corrigé en local) : une seule règle, `src/lib/replies.ts`, pour le
  tableau de bord, Réponses, Invités, Organisation et l'export. Une personne compte une fois,
  même pour plusieurs cérémonies ; ses accompagnants ne s'additionnent pas. Les personnes hors
  liste sont comptées et signalées. Un refus par le lien personnel est compté.
- Un refus par le lien personnel est enregistré sans date : la courbe des réponses ne peut pas
  le placer, une phrase le dit sous la courbe. Garder la date demanderait de modifier
  l'enregistrement de la réponse.
- Groupes (corrigé en local) : Réponses et Plan de table affichent le groupe choisi dans la fiche
  de l'invité quand aucun nom n'est saisi. La répartition automatique, elle, ne regroupe encore
  que par nom saisi.
- Alertes par e-mail : la fréquence et les réglages par type, jamais enregistrés, ont été retirés.
  Le réglage « Caps franchis » ne porte que sur les e-mails de cap (réponses, livre d'or).
- Résumé du soir (Premium) : voir `docs/resume-du-soir.md`.
- Le plan de table et l'accueil des invités rapprochent encore les réponses par le nom : ils ne
  travaillent que sur la liste d'invités.
- Panneau Premium ouvert dans l'éditeur : « Publier » et « Passer en Premium » sont visibles en
  même temps, tous deux en framboise. À trancher en phase F.
- Anciens modèles : l'aperçu sur ordinateur garde la largeur d'avant (576 px), donc une mise en
  page un peu différente du téléphone. Le corriger demanderait d'isoler l'aperçu dans une page
  séparée, ce qui toucherait au moteur. Les modèles V2 s'affichent à la largeur du téléphone.
- Composants inutilisés, à supprimer seulement avec un accord :
  `dashboard/PublishReminderBanner`, `dashboard/StatusPanel`, `editor/ColorsPanel`,
  `editor/EffectsPanel`, `editor/InvitationPreview`, `editor/PhotosPanel`,
  `editor/SectionsPanel`, `editor/ThemePanel`, `editor/ThemeSheet`, `mobile-shell/AppHeader`,
  `mobile-shell/BottomNav`, `mobile-shell/Fab`, `mobile-shell/SideDrawer`.

## 7. Montré par la maquette, absent de la V2

- Liste de cadeaux avec produits, prix et réservations.
- Co-organisateurs et rôles ; page protégée par un code ; choix « Visible sur Google ».
- Essai gratuit du budget ; paiement par un proche.
- Livre d'or : photos, réponses, messages épinglés, résumés sur WhatsApp.
- Réponses : invitation ouverte ou non, effet des relances, évolution sur la semaine, détail par
  cérémonie, enfants, régimes alimentaires, dernières réponses reçues.
- Partage : bouton e-mail, plusieurs modèles de message, provenance des visites, carton imprimé.
- Invités : import des contacts du téléphone, état « non envoyée », vue en tableau.
- Plan de table par glisser-déposer ; cartes dans le programme ; bascule ordinateur / téléphone
  dans l'aperçu de l'éditeur ; conseil du jour.
