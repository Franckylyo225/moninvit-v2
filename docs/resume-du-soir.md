# Résumé du soir (événements Premium)

Un e-mail par événement Premium en ligne, vers 20 h (heure d'Abidjan), seulement s'il y a eu de
nouvelles réponses ou de nouveaux messages depuis le résumé précédent.

## Qui le reçoit

- L'événement est Premium, publié, et sa page est encore en ligne.
- Le réglage « Résumé du soir » du compte est actif (`profiles.daily_summary`, actif par défaut,
  sauf pour qui avait déjà coupé les e-mails d'alerte).
- L'adresse n'est pas dans `suppressed_emails` et le compte n'est pas en cours de suppression.
- Les messages du livre d'or suivent aussi le réglage e-mail du livre d'or de l'événement.

## Ce qu'il contient

- Les réponses de la période, une fois par personne, et les totaux (mêmes règles que le tableau de
  bord : `src/lib/replies.ts`).
- Les messages du livre d'or. Un message privé est annoncé sans son texte.
- Au plus 10 réponses et 5 messages ; le reste se lit dans l'application.

## Fonctionnement

- `vercel.json` appelle `/api/public/hooks/daily-summary` à 20 h et 21 h UTC. Le second passage
  rattrape un envoi manqué ou une réponse arrivée entre-temps.
- L'adresse exige la variable `CRON_SECRET` (16 caractères au moins). Tant qu'elle n'existe pas
  dans Vercel, elle répond 401 et rien ne part.
- `daily_summaries` (événement, jour) garantit un seul e-mail par jour. Un envoi manqué est repris
  au passage suivant, ou le lendemain (période maximale : 48 heures).

## Mise en service

1. Appliquer `drizzle/migrations/0013_resume_du_soir.sql` avant de déployer le code.
2. Déployer.
3. Ajouter `CRON_SECRET` dans Vercel (production), puis redéployer.

Les liens des e-mails pointent vers `SITE_URL`, à défaut `https://www.moninvit.com`. Avant la
bascule du domaine, `SITE_URL` doit donc valoir l'adresse de la V2.
