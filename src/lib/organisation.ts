/**
 * Budget et planning d'un événement (V3-15, V3-16, V3-24).
 *
 * Les deux vivent dans `events.settings` (clés `budget` et `planning`) : pas
 * de table dédiée, donc pas de migration. Ce module ne contient que des types
 * et des calculs purs, utilisables côté client comme côté serveur.
 */

// ---------------------------------------------------------------------------
// Budget
// ---------------------------------------------------------------------------

export interface BudgetCategory {
  id: string;
  label: string;
  /** Montant prévu, en francs CFA. */
  planned: number;
  color: string;
}

export interface BudgetExpense {
  id: string;
  categoryId: string;
  label: string;
  amount: number;
  /** Payé : compte dans « Dépensé ». Sinon, c'est un montant à régler. */
  paid: boolean;
  /** Échéance (AAAA-MM-JJ) d'un montant à régler. */
  dueDate: string | null;
}

export interface BudgetData {
  categories: BudgetCategory[];
  expenses: BudgetExpense[];
}

export const BUDGET_COLORS = ["#16110F", "#E82050", "#C98A1B", "#1F8A55", "#3E66B0", "#8A4A6A", "#6B625E", "#B5552E"];

export function defaultBudget(family: string): BudgetData {
  const labels = [
    "Lieu et réception",
    "Traiteur",
    "Tenues et beauté",
    ...(family === "mariage" ? ["Dot et coutumier"] : []),
    "Photo et vidéo",
    "Décoration",
    "Musique et DJ",
  ];
  return {
    categories: labels.map((label, i) => ({
      id: `c${i + 1}`,
      label,
      planned: 0,
      color: BUDGET_COLORS[i % BUDGET_COLORS.length],
    })),
    expenses: [],
  };
}

export interface BudgetSummary {
  planned: number;
  spent: number;
  remaining: number;
  /** Part dépensée du budget prévu, 0–100 (peut dépasser 100). */
  pct: number;
  byCategory: Array<BudgetCategory & { spent: number; due: number }>;
  /** Prochain montant à régler, par échéance la plus proche. */
  nextDue: BudgetExpense | null;
}

export function summarizeBudget(budget: BudgetData): BudgetSummary {
  const byCategory = budget.categories.map((c) => {
    const own = budget.expenses.filter((e) => e.categoryId === c.id);
    return {
      ...c,
      spent: own.filter((e) => e.paid).reduce((s, e) => s + e.amount, 0),
      due: own.filter((e) => !e.paid).reduce((s, e) => s + e.amount, 0),
    };
  });
  const planned = byCategory.reduce((s, c) => s + c.planned, 0);
  const spent = byCategory.reduce((s, c) => s + c.spent, 0);
  const unpaid = budget.expenses
    .filter((e) => !e.paid)
    .sort((a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"));
  return {
    planned,
    spent,
    remaining: Math.max(0, planned - spent),
    pct: planned > 0 ? Math.round((spent / planned) * 100) : 0,
    byCategory,
    nextDue: unpaid[0] ?? null,
  };
}

// ---------------------------------------------------------------------------
// Planning
// ---------------------------------------------------------------------------

export type TaskAssignee = "moi" | "partenaire" | null;

export interface PlanningTask {
  id: string;
  title: string;
  dueDate: string | null;
  category: string;
  assignee: TaskAssignee;
  done: boolean;
}

export interface PlanningData {
  tasks: PlanningTask[];
}

export const TASK_CATEGORIES = [
  "Lieu",
  "Traiteur",
  "Tenues",
  "Dot",
  "Photo",
  "Musique",
  "Décoration",
  "Prestataires",
  "Budget",
  "Autre",
];

/** Faits sur l'événement qui cochent seules les tâches « MonInvit ». */
export interface AutoTaskFacts {
  isPublished: boolean;
  ceremonyCount: number;
  guestCount: number;
  pendingCount: number;
  tableCount: number;
  unplacedCount: number;
}

export type AutoTaskTarget = "programme" | "invites" | "partage" | "plan-de-table";

export interface AutoTask {
  id: string;
  title: string;
  dueDate: string | null;
  done: boolean;
  target: AutoTaskTarget;
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function todayIso(): string {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

export function autoTasks(eventDate: string | null, f: AutoTaskFacts): AutoTask[] {
  const due = (days: number) => (eventDate ? addDays(eventDate, -days) : null);
  return [
    { id: "auto-programme", title: "Compléter le programme", dueDate: due(90), done: f.ceremonyCount > 0, target: "programme" },
    { id: "auto-invites", title: "Ajouter vos invités", dueDate: due(75), done: f.guestCount > 0, target: "invites" },
    { id: "auto-publier", title: "Publier la page et envoyer les invitations", dueDate: due(60), done: f.isPublished, target: "partage" },
    {
      id: "auto-relance",
      title: "Relancer les invités sans réponse",
      dueDate: due(30),
      done: f.isPublished && f.guestCount > 0 && f.pendingCount === 0,
      target: "invites",
    },
    {
      id: "auto-plan",
      title: "Finaliser le plan de table",
      dueDate: due(7),
      done: f.tableCount > 0 && f.guestCount > 0 && f.unplacedCount === 0,
      target: "plan-de-table",
    },
  ];
}

/** Liste conseillée, en jours avant le jour J. */
export function suggestedTasks(family: string, eventDate: string | null): PlanningTask[] {
  const rows: Array<[string, string, number]> = [
    ["Fixer le budget global", "Budget", 180],
    ["Réserver le lieu de réception", "Lieu", 180],
    ["Choisir le traiteur", "Traiteur", 120],
    ["Réserver le photographe", "Photo", 120],
    ["Choisir les tenues", "Tenues", 90],
    ...(family === "mariage" ? ([["Préparer la dot et le coutumier", "Dot", 60]] as Array<[string, string, number]>) : []),
    ["Réserver le DJ et la sono", "Musique", 45],
    ["Confirmer le menu avec le traiteur", "Traiteur", 30],
    ["Essayage des tenues", "Tenues", 21],
    ["Préparer la décoration", "Décoration", 14],
    ["Confirmer l'horaire de chaque prestataire", "Prestataires", 7],
  ];
  return rows.map(([title, category, days], i) => ({
    id: `s${Date.now().toString(36)}${i}`,
    title,
    category,
    dueDate: eventDate ? addDays(eventDate, -days) : null,
    assignee: null,
    done: false,
  }));
}

export function planningProgress(tasks: PlanningTask[], auto: AutoTask[]) {
  const total = tasks.length + auto.length;
  const done = tasks.filter((t) => t.done).length + auto.filter((t) => t.done).length;
  return { total, done, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
}

// ---------------------------------------------------------------------------
// Formats
// ---------------------------------------------------------------------------

export function formatFcfa(n: number): string {
  return `${Math.round(n).toLocaleString("fr-FR").replace(/ | /g, " ")} F`;
}

export function formatShortDate(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((new Date(`${toIso}T12:00:00`).getTime() - new Date(`${fromIso}T12:00:00`).getTime()) / 86_400_000);
}

export function newId(prefix: string): string {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
