/**
 * « Votre préparation » : les grandes étapes d'un événement, calculées à partir
 * de ce que l'organisateur a déjà fait sur MonInvit.
 *
 * Une seule source pour le tableau de bord, la page Organisation et les tâches
 * « MonInvit » du planning : partout le même nombre d'étapes et le même
 * avancement. Les tâches que l'organisateur ajoute lui-même à son planning ne
 * comptent pas ici (elles ont leur propre compteur, « Vos tâches ») : importer
 * la liste conseillée ne doit pas faire reculer la préparation.
 *
 * Les étapes Premium (budget, planning, plan de table) ne figurent que pour un
 * événement Premium. Ailleurs, elles ne bloquent pas l'avancement.
 *
 * Module pur : utilisable côté client comme côté serveur.
 */
import { addDays, daysBetween, formatFcfa } from "@/lib/organisation";

export type MilestoneTarget =
  "programme" | "invites" | "offre" | "budget" | "planning" | "plan-de-table";

export interface PrepFacts {
  eventDate: string | null;
  family: string;
  tier: "standard" | "premium" | null;
  isPublished: boolean;
  ceremonyCount: number;
  guestCount: number;
  /** Invités sans réponse. */
  pendingCount: number;
  confirmedCount: number;
  /** Somme des montants prévus du budget. */
  budgetPlanned: number;
  /** Tâches saisies dans le planning. */
  planningTaskCount: number;
  tableCount: number;
  /** Invités qui ont confirmé et n'ont pas encore de table. */
  confirmedUnplaced: number;
}

export interface Milestone {
  id: string;
  /** Ce qu'il reste à faire, avec un verbe. */
  title: string;
  /** Ce qui est fait, une fois l'étape cochée. */
  doneLabel: string;
  done: boolean;
  /** Pas encore faisable : il faut d'abord une autre étape. */
  blocked: boolean;
  /** Ce qu'on attend, quand l'étape n'est pas encore faisable. */
  blockedLabel: string | null;
  dueDate: string | null;
  target: MilestoneTarget;
  premium: boolean;
  /** Ordre logique, quand il n'y a pas de date. */
  order: number;
}

const plural = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;

export function milestones(f: PrepFacts): Milestone[] {
  const due = (days: number) => (f.eventDate ? addDays(f.eventDate, -days) : null);
  const premium = f.tier === "premium";
  // Le plan de table n'a pas de sens pour un hommage.
  const seating = premium && f.family !== "hommage";

  const list: Milestone[] = [
    {
      id: "programme",
      title: "Compléter le programme",
      doneLabel: `Programme : ${plural(f.ceremonyCount, "étape", "étapes")}`,
      done: f.ceremonyCount > 0,
      blocked: false,
      blockedLabel: null,
      dueDate: due(90),
      target: "programme",
      premium: false,
      order: 1,
    },
    {
      id: "invites",
      title: "Ajouter vos invités",
      doneLabel: plural(f.guestCount, "invité ajouté", "invités ajoutés"),
      done: f.guestCount > 0,
      blocked: false,
      blockedLabel: null,
      dueDate: due(75),
      target: "invites",
      premium: false,
      order: 2,
    },
    {
      id: "publier",
      title: "Publier votre page",
      doneLabel: "Page en ligne",
      done: f.isPublished,
      blocked: false,
      blockedLabel: null,
      dueDate: due(60),
      target: "offre",
      premium: false,
      order: 3,
    },
  ];

  if (premium) {
    list.push(
      {
        id: "budget",
        title: "Fixer votre budget",
        doneLabel: `Budget prévu : ${formatFcfa(f.budgetPlanned)}`,
        done: f.budgetPlanned > 0,
        blocked: false,
        blockedLabel: null,
        dueDate: due(180),
        target: "budget",
        premium: true,
        order: 4,
      },
      {
        id: "planning",
        title: "Préparer votre planning",
        doneLabel: plural(f.planningTaskCount, "tâche au planning", "tâches au planning"),
        done: f.planningTaskCount > 0,
        blocked: false,
        blockedLabel: null,
        dueDate: due(150),
        target: "planning",
        premium: true,
        order: 5,
      },
    );
  }

  // Suivre les réponses : faisable seulement une fois la page en ligne. On
  // mesure ce qu'on peut vérifier (plus personne sans réponse), pas l'envoi
  // de relances.
  if (f.guestCount > 0) {
    list.push({
      id: "reponses",
      title:
        f.isPublished && f.pendingCount > 0
          ? `Relancer ${plural(f.pendingCount, "invité sans réponse", "invités sans réponse")}`
          : "Suivre les réponses",
      doneLabel: "Tous vos invités ont répondu",
      done: f.isPublished && f.pendingCount === 0,
      blocked: !f.isPublished,
      blockedLabel: f.isPublished ? null : "Après la publication",
      dueDate: due(30),
      target: "invites",
      premium: false,
      order: 6,
    });
  }

  if (seating) {
    list.push(
      {
        id: "tables",
        title: "Créer vos tables",
        doneLabel: plural(f.tableCount, "table créée", "tables créées"),
        done: f.tableCount > 0,
        blocked: false,
        blockedLabel: null,
        dueDate: due(21),
        target: "plan-de-table",
        premium: true,
        order: 7,
      },
      {
        // Seuls les invités qui ont confirmé comptent : un invité qui a décliné
        // n'a pas besoin de place.
        id: "placer",
        title:
          f.confirmedUnplaced > 0
            ? `Placer ${plural(f.confirmedUnplaced, "invité confirmé", "invités confirmés")}`
            : "Placer les invités confirmés",
        doneLabel: "Tous les invités confirmés ont leur table",
        done: f.tableCount > 0 && f.confirmedCount > 0 && f.confirmedUnplaced === 0,
        blocked: f.tableCount === 0 || f.confirmedCount === 0,
        blockedLabel:
          f.tableCount === 0
            ? "Après la création des tables"
            : f.confirmedCount === 0
              ? "Quand des invités auront confirmé"
              : null,
        dueDate: due(7),
        target: "plan-de-table",
        premium: true,
        order: 8,
      },
    );
  }
  return list;
}

export function milestoneProgress(list: Milestone[]) {
  const total = list.length;
  const done = list.filter((m) => m.done).length;
  return { total, done, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
}

export function isPast(eventDate: string | null, today: string): boolean {
  return !!eventDate && eventDate < today;
}

/**
 * Les prochaines étapes à faire : faisables, non faites, par échéance (puis
 * dans l'ordre logique). Rien une fois l'événement passé.
 */
export function nextMilestones(list: Milestone[], eventDate: string | null, today: string, n = 3) {
  if (isPast(eventDate, today)) return [];
  return list
    .filter((m) => !m.done && !m.blocked)
    .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? "") || a.order - b.order)
    .slice(0, n);
}

/**
 * Échéance en mots. Une date dépassée se lit « à faire dès maintenant » : un
 * organisateur qui commence tard n'a pas à voir une liste de retards.
 */
export function dueLabel(dueDate: string | null, today: string): string | null {
  if (!dueDate) return null;
  const d = daysBetween(today, dueDate);
  if (d < 0) return "À faire dès maintenant";
  if (d === 0) return "Aujourd'hui";
  if (d === 1) return "Demain";
  if (d <= 7) return `D'ici ${d} jours`;
  const date = new Date(`${dueDate}T12:00:00`).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
  });
  return `Avant le ${date}`;
}

/** Lien d'une étape. La publication passe par l'offre, comme la bannière. */
export function milestoneLink(m: Pick<Milestone, "target">, eventId: string) {
  if (m.target === "offre") {
    return {
      to: "/app/e/$id/offre" as const,
      search: { intent: "publish" as const, from: `/app/e/${eventId}/accueil` },
    };
  }
  return { to: `/app/e/$id/${m.target}` as const, search: undefined };
}

// ---------------------------------------------------------------------------
// Premium : découverte (Standard) et premiers pas (Premium)
// ---------------------------------------------------------------------------

export type PremiumTool = "planning" | "budget" | "plan-de-table";

const TOOL_COPY: Record<PremiumTool, { title: string; text: string }> = {
  planning: {
    title: "Le planning, semaine après semaine",
    text: "Une liste de tâches datées jusqu'au jour J, à cocher au fur et à mesure.",
  },
  budget: {
    title: "Votre budget au même endroit",
    text: "Chaque dépense par catégorie, ce qui est payé et ce qui reste à payer.",
  },
  "plan-de-table": {
    title: "Le plan de table, sans papier",
    text: "Placez vos invités confirmés, et chacun retrouve sa table en tapant son nom.",
  },
};

/** Le texte d'un outil, avec les mots de l'événement. */
function toolCopy(tool: PremiumTool, family: string) {
  if (family === "hommage" && tool === "planning")
    return {
      title: "Le planning, jour après jour",
      text: "Une liste de tâches datées jusqu'à la cérémonie, à cocher au fur et à mesure.",
    };
  return TOOL_COPY[tool];
}

/** L'outil le plus utile à ce moment, selon le temps qu'il reste. */
function toolForMoment(f: PrepFacts, today: string): PremiumTool {
  const days = f.eventDate ? daysBetween(today, f.eventDate) : null;
  if (f.family !== "hommage" && days !== null && days <= 45) return "plan-de-table";
  return "planning";
}

/**
 * Événement Standard : au plus une suggestion Premium, discrète, que
 * l'organisateur peut fermer. Rien sans offre (la priorité est de publier),
 * rien en Premium, rien une fois l'événement passé.
 */
export function premiumSuggestion(f: PrepFacts, today: string) {
  if (f.tier !== "standard" || isPast(f.eventDate, today)) return null;
  const tool = toolForMoment(f, today);
  return { tool, ...toolCopy(tool, f.family) };
}

/**
 * Événement Premium qui n'a encore ouvert aucun outil : une première action,
 * choisie selon le moment. Disparaît dès qu'un outil a servi.
 */
export function premiumFirstStep(f: PrepFacts, today: string) {
  if (f.tier !== "premium" || !f.isPublished || isPast(f.eventDate, today)) return null;
  if (f.budgetPlanned > 0 || f.planningTaskCount > 0 || f.tableCount > 0) return null;
  const tool = toolForMoment(f, today);
  const cta: Record<PremiumTool, string> = {
    planning: "Créer mon planning",
    budget: "Fixer mon budget",
    "plan-de-table": "Créer mes tables",
  };
  const others = (["planning", "plan-de-table", "budget"] as PremiumTool[]).filter(
    (t) => t !== tool && !(t === "plan-de-table" && f.family === "hommage"),
  );
  return { tool, cta: cta[tool], ...toolCopy(tool, f.family), others };
}

export const TOOL_LABEL: Record<PremiumTool, string> = {
  planning: "Planning",
  budget: "Budget",
  "plan-de-table": "Plan de table",
};
