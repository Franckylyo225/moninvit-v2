// Textes d'exemple écrits en dur dans le haut de page des maquettes, et ce qui
// les remplace (expression évaluée dans le balisage ; v.d.h vient de
// buildData() dans v2/runtime.tsx).
// Une valeur peut être une liste : chaque occurrence du texte prend l'élément
// suivant (utile quand le même nombre apparaît deux fois, jour et mois).
// Un texte absent de cette table reste tel quel : réservez-la aux données.
export default {
  "fil-des-annees": {
    "15:30": "v.d.h.time",
    "SAMEDI 19 JUIN 2027": "v.d.h.dateUpper",
    "Paroisse Saint-Jacques, Deux-Plateaux, Abidjan": "v.d.h.venueCity",
    "Réception à l'Espace Les Rôniers, Cocody Riviera": "v.d.h.second",
    "19:00 RÉCEPTION": "v.d.h.secondTimeLabel",
  },
  hublot: {
    "AM2027 · 23.01": "v.d.h.flight",
    "Dakar, Sénégal": "v.d.h.city",
    "Villa des Almadies": "v.d.h.venue",
    "✈ DÉPARTS · ABIDJAN": "`✈ DÉPARTS · ${v.d.h.cityUpper}`",
    "16:30": "v.d.h.time",
  },
  "rose-cinema": {
    "CE SAMEDI · SÉANCE UNIQUE": "`CE ${v.d.h.weekdayUpper} · SÉANCE UNIQUE`",
    "15:30": "v.d.h.time",
  },
  "wax-korhogo": { "LES FAMILLES COULIBALY ET SORO": "v.d.h.families" },
  "wax-royal": {
    "LES FAMILLES VOUS INVITENT": "v.d.h.families",
    "Dot, mairie et grande fête": "v.d.h.labels",
    "SAMEDI 10 JUILLET 2027 · ABIDJAN": "[v.d.h.dateUpper, v.d.h.cityUpper].filter(Boolean).join(' · ')",
  },
  "wax-soleils": { "SOUS LE SOLEIL DE BASSAM": "v.d.h.city ? `SOUS LE SOLEIL DE ${v.d.h.cityUpper}` : 'SOUS LE SOLEIL'" },

  // ---------- Entreprise ----------
  // Titre, date et lieu sont des variables dans les maquettes (d.accroche,
  // d.dateLong, d.lieu) : il ne reste que l'organisation et des chiffres d'exemple.
  "citron-vert": {
    nexa: "v.d.h.org",
    "Inauguration · Invitation": "'Invitation'",
    "@nexa.studio": "''",
  },
  lumiere: {
    Atlantis: "v.d.h.org",
    Partners: "''",
    "+240": "''",
    "Soirée annuelle · Invitation": "'Invitation'",
  },
  "orange-vif": {
    K: "v.d.h.ini",
    "Kora Assurances": "v.d.h.org",
    "SÉMINAIRE ANNUEL · INVITATION": "'INVITATION'",
    "2 jours": "v.d.h.duration",
  },
  organique: {
    "Terra Coop": "v.d.h.org",
    "Lancement · Invitation": "'Invitation'",
    "Terra Coop lance sa gamme Cacao Bio, née de trois ans de travail avec 400 planteurs de Soubré.": "''",
    "+86": "''",
    "120 places": "''",
  },
  "prune-velours": {
    "20": "v.d.h.yyyy.slice(0, 2)",
    "26": "v.d.h.yyyy.slice(2)",
    K: "v.d.h.ini",
    "Maison Kéla · Abidjan": "[v.d.h.org, v.d.h.city].filter(Boolean).join(' · ')",
    "nous avons le plaisir de vous convier à notre vente privée de fin d'année": "`nous avons le plaisir de vous convier à ${v.d.h.event}`",
  },
  "summit-bleu": {
    "Sankofa Tech": "v.d.h.org",
    "600 places · 30 intervenants": "''",
  },

  // ---------- Anniversaire, baptême ----------
  // Pas de point d'exclamation dans l'interface ; adjectifs d'exemple retirés.
  "anniv-sceau-dore": { "ÉLÉGANT · AMBITIEUX · FIDÈLE EN AMITIÉ": "''" },
  "anniv-polaroid-menthe": { "Je viens !": "'Je viens'" },
  "anniv-etoile-doree": { "anniv' !": "\"anniv'\"" },
  "bapteme-menthe-douce": { "Je viens !": "'Je viens'" },

  // ---------- Entreprise, suite ----------
  // « DEPUIS 1998 LA MAISON… », « INVITATION Nº 0127 » : année et numéro d'exemple, retirés.
  "cuvee-sable": { DEPUIS: "''", LA: "''", "INVITATION Nº": "'INVITATION'" },
};
