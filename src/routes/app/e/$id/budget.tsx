import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AlertCircle, ChevronRight, HandCoins, Plus } from "lucide-react";
import { useEditorEvent } from "@/lib/event-editor-context";
import { useOrganisation } from "@/lib/use-organisation";
import {
  BUDGET_COLORS,
  daysBetween,
  formatFcfa,
  formatShortDate,
  newId,
  summarizeBudget,
  todayIso,
} from "@/lib/organisation";
import type { BudgetData, BudgetExpense } from "@/lib/organisation";
import { organisationCopy } from "@/lib/organisation-copy";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import {
  ChoiceChips,
  Dock,
  DockButton,
  ErrorState,
  Field,
  LoadingState,
  SaveErrorBanner,
  SubPageHeader,
  inputClass,
} from "@/components/organisation/ui";
import { organisationQuery } from "@/lib/event-queries";
import { PremiumGate } from "@/components/app/premium-gate";
import { AsideCard, Columns, HeaderButton, pageClass } from "@/components/app/desktop-columns";
import { useIsDesktop } from "@/hooks/use-desktop";

export const Route = createFileRoute("/app/e/$id/budget")({
  loader: ({ context, params }) => {
    void context.queryClient.prefetchQuery(organisationQuery(params.id));
  },
  head: () => ({ meta: [{ title: "Budget — MonInvit" }] }),
  component: GatedBudgetPage,
});

type Sheet =
  | { kind: "expense"; expenseId?: string; categoryId?: string }
  | { kind: "category"; categoryId?: string };

function GatedBudgetPage() {
  return (
    <PremiumGate feature="budget" back="organisation">
      <BudgetPage />
    </PremiumGate>
  );
}

function BudgetPage() {
  const { id } = Route.useParams();
  const { event } = useEditorEvent();
  const org = useOrganisation(id, event.kind);
  const desktop = useIsDesktop();
  const [sheet, setSheetState] = useState<Sheet | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [nonce, setNonce] = useState(0);
  const setSheet = (next: Sheet | null) => {
    if (!next) return setSheetOpen(false);
    setSheetState(next);
    setSheetOpen(true);
    setNonce((n) => n + 1);
  };

  if (org.status === "loading") return <LoadingState />;

  const isPremium = event.tier === "premium";
  const budget = org.budget;
  const s = summarizeBudget(budget);
  const guestCount = org.stats?.guestCount ?? 0;
  const today = todayIso();
  const copy = organisationCopy(event.kind);
  const fundCard = copy.fund && (
<div className="mt-3 flex items-center lg:mt-0 lg:rounded-[26px] gap-3 rounded-feuille border border-v3-border bg-white px-4 py-3.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-[#E6F6EC] text-[#1F8A55]">
              <HandCoins size={20} strokeWidth={1.8} />
            </span>
            <span className="min-w-0 flex-1">
              <b className="block text-[14.5px]">{copy.fund.title}</b>
              <span className="text-[12.5px] text-v3-muted">{copy.fund.text}</span>
            </span>
            <span className="inline-flex h-[22px] shrink-0 items-center rounded-pilule bg-[#F1ECE8] px-2 text-[11px] font-bold text-v3-muted">
              Bientôt
            </span>
          </div>
  );

  return (
    <div className={`${pageClass} pb-24 lg:pb-12`}>
      <SubPageHeader
        id={id}
        title="Budget"
        premium={!isPremium}
        action={
          org.status !== "error" && (
            <HeaderButton onClick={() => setSheet({ kind: "expense" })}>
              <Plus size={18} strokeWidth={2.2} aria-hidden="true" />
              Ajouter une dépense
            </HeaderButton>
          )
        }
      />

      {org.status === "error" ? (
        <ErrorState onRetry={org.reload} />
      ) : (
        <>
          <SaveErrorBanner show={org.saveError} />

          <Columns
            desktop={desktop}
            label="Répartition et paiements"
            className="mt-1.5"
            aside={
              <>
                <BudgetSplit byCategory={s.byCategory} planned={s.planned} pct={s.pct} />
                <UpcomingPayments
                  budget={budget}
                  today={today}
                  onOpen={(expenseId) => setSheet({ kind: "expense", expenseId })}
                />
                {fundCard}
              </>
            }
          >
          {/* Synthèse */}
          <section className="mt-1.5 rounded-[28px] bg-v3-ink p-5 text-white lg:mt-0 lg:p-6">
            <span className="text-[12.5px] font-semibold opacity-70">
              {s.planned > 0 ? `Dépensé sur ${formatFcfa(s.planned)}` : "Aucun budget prévu pour l'instant"}
            </span>
            <div className="mt-1 flex items-baseline gap-2.5">
              <b className="text-[36px] leading-none tracking-[-0.03em]">{formatFcfa(s.spent)}</b>
              {s.planned > 0 && (
                <span className={`text-[13px] font-bold ${s.pct > 100 ? "text-[#FF9DB4]" : "text-[#7EE0A6]"}`}>
                  {s.pct} %
                </span>
              )}
            </div>
            <div className="mt-4 flex h-2.5 gap-0.5 overflow-hidden rounded-[10px] bg-white/14" aria-hidden="true">
              {s.planned > 0 &&
                s.byCategory
                  .filter((c) => c.spent > 0)
                  .map((c) => (
                    <span
                      key={c.id}
                      style={{
                        width: `${Math.min(100, (c.spent / s.planned) * 100)}%`,
                        background: c.color === "#16110F" ? "#FFFFFF" : c.color,
                      }}
                    />
                  ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-[16px] bg-white/8 p-3">
                <span className="text-[11.5px] opacity-70">Reste à payer</span>
                <b className="mt-0.5 block text-[17px]">{formatFcfa(s.remaining)}</b>
              </div>
              <div className="rounded-[16px] bg-white/8 p-3">
                <span className="text-[11.5px] opacity-70">Par invité</span>
                <b className="mt-0.5 block text-[17px]">
                  {s.planned > 0 && guestCount > 0 ? formatFcfa(s.planned / guestCount) : "—"}
                </b>
              </div>
            </div>
          </section>

          {/* Prochaine échéance */}
          {!desktop && s.nextDue && (
            <button
              type="button"
              onClick={() => setSheet({ kind: "expense", expenseId: s.nextDue!.id })}
              className="mt-3 flex w-full items-center gap-3 rounded-feuille border border-[#F8D3DD] bg-[#FFF6F8] px-4 py-3.5 text-left"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-framboise-500 text-white">
                <AlertCircle size={20} strokeWidth={1.8} />
              </span>
              <span className="min-w-0 flex-1">
                <b className="block truncate text-[14.5px]">
                  {s.nextDue.label} · {formatFcfa(s.nextDue.amount)}
                </b>
                <span className="text-[12.5px] text-v3-muted">{dueLabel(s.nextDue, today)}</span>
              </span>
              <ChevronRight size={18} strokeWidth={1.8} className="shrink-0 text-v3-hover" />
            </button>
          )}

          {/* Par poste */}
          <div className="mt-5.5 mb-1 flex items-center justify-between">
            <h2 className="text-[18px] font-bold tracking-tight">Par poste</h2>
            <span className="text-[13px] font-semibold text-v3-muted">
              {budget.categories.length} poste{budget.categories.length > 1 ? "s" : ""}
            </span>
          </div>
          {s.planned === 0 && (
            <p className="mb-2 text-[13px] text-v3-muted">Touchez un poste pour fixer son montant prévu.</p>
          )}
          <div className="rounded-feuille border border-v3-border bg-white px-4 pt-0.5 pb-1">
            {s.byCategory.map((c, i) => {
              const over = c.planned > 0 && c.spent > c.planned;
              const width = c.planned > 0 ? Math.min(100, (c.spent / c.planned) * 100) : 0;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSheet({ kind: "category", categoryId: c.id })}
                  className={`block w-full py-3 text-left ${i > 0 ? "border-t border-[#F1ECE8]" : ""}`}
                >
                  <span className="flex items-center gap-2.5">
                    <i className="size-2.5 shrink-0 rounded-[4px]" style={{ background: c.color }} />
                    <b className="min-w-0 flex-1 truncate text-[14.5px]">{c.label}</b>
                    <span className={`text-[13px] font-bold ${over ? "text-framboise-700" : ""}`}>{formatFcfa(c.spent)}</span>
                    <span className="text-[12px] text-v3-muted">
                      / {c.planned > 0 ? formatFcfa(c.planned) : "à fixer"}
                    </span>
                  </span>
                  <span className="mt-2 ml-5 block h-1.5 overflow-hidden rounded-[6px] bg-[#F1ECE8]">
                    <span
                      className="block h-full"
                      style={{ width: `${width}%`, background: over ? "#A3163A" : c.color }}
                    />
                  </span>
                  {c.due > 0 && (
                    <span className="mt-1.5 ml-5 block text-[12px] font-semibold text-v3-muted">
                      {formatFcfa(c.due)} à régler
                    </span>
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setSheet({ kind: "category" })}
              className="flex h-12 w-full items-center gap-2.5 border-t border-[#F1ECE8] text-[14.5px] font-bold"
            >
              <Plus size={18} strokeWidth={2} />
              Ajouter un poste
            </button>
          </div>

          {!desktop && fundCard}

          </Columns>

          <Dock>
            <DockButton onClick={() => setSheet({ kind: "expense" })}>
              <Plus size={20} strokeWidth={2} />
              Ajouter une dépense
            </DockButton>
          </Dock>

          <ExpenseSheet
            key={`e-${sheet?.kind === "expense" ? nonce : "idle"}`}
            open={sheetOpen && sheet?.kind === "expense"}
            onClose={() => setSheet(null)}
            budget={budget}
            expense={sheet?.kind === "expense" && sheet.expenseId ? budget.expenses.find((e) => e.id === sheet.expenseId) : undefined}
            defaultCategoryId={sheet?.kind === "expense" ? sheet.categoryId : undefined}
            placeholder={copy.expensePlaceholder}
            onSave={org.setBudget}
          />
          <CategorySheet
            key={`c-${sheet?.kind === "category" ? nonce : "idle"}`}
            open={sheetOpen && sheet?.kind === "category"}
            onClose={() => setSheet(null)}
            budget={budget}
            categoryId={sheet?.kind === "category" ? sheet.categoryId : undefined}
            placeholder={copy.budgetItemPlaceholder}
            onSave={org.setBudget}
            onOpenExpense={(expenseId, categoryId) => setSheet({ kind: "expense", expenseId, categoryId })}
          />
        </>
      )}
    </div>
  );
}

/** Colonne de droite : la part de chaque poste dans le budget prévu. */
function BudgetSplit({
  byCategory,
  planned,
  pct,
}: {
  byCategory: Array<{ id: string; label: string; color: string; planned: number }>;
  planned: number;
  pct: number;
}) {
  const parts = byCategory.filter((c) => c.planned > 0).sort((a, b) => b.planned - a.planned);
  const R = 44;
  const C = 2 * Math.PI * R;
  let from = 0;
  return (
    <AsideCard title="Répartition">
      {parts.length === 0 ? (
        <p className="text-[13.5px] leading-snug text-v3-muted">
          Fixez le montant prévu de vos postes pour voir leur part ici.
        </p>
      ) : (
        <>
          <div className="relative mx-auto size-[148px]">
            <svg viewBox="0 0 108 108" className="size-full -rotate-90" aria-hidden="true">
              {parts.map((c) => {
                const len = (c.planned / planned) * C;
                const at = from;
                from += len;
                return (
                  <circle
                    key={c.id}
                    cx="54"
                    cy="54"
                    r={R}
                    fill="none"
                    stroke={c.color}
                    strokeWidth="15"
                    strokeDasharray={`${Math.max(0.5, len - 1)} ${C}`}
                    strokeDashoffset={-at}
                  />
                );
              })}
            </svg>
            <span className="absolute inset-0 flex flex-col items-center justify-center">
              <b className="text-[24px] leading-none tracking-tight">{pct} %</b>
              <span className="mt-1 text-[12px] text-v3-muted">dépensé</span>
            </span>
          </div>
          <dl className="mt-4 grid gap-2 text-[13.5px]">
            {parts.map((c) => (
              <div key={c.id} className="flex items-center gap-2.5">
                <i
                  className="size-2.5 shrink-0 rounded-[3px]"
                  style={{ background: c.color }}
                  aria-hidden="true"
                />
                <dt className="min-w-0 flex-1 truncate">{c.label}</dt>
                <dd className="font-bold tabular-nums">
                  {c.planned / planned < 0.01 ? "< 1" : Math.round((c.planned / planned) * 100)} %
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </AsideCard>
  );
}

/** Colonne de droite : ce qui reste à régler, la plus proche échéance d'abord. */
function UpcomingPayments({
  budget,
  today,
  onOpen,
}: {
  budget: BudgetData;
  today: string;
  onOpen: (expenseId: string) => void;
}) {
  const due = budget.expenses
    .filter((e) => !e.paid)
    .sort((a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"));
  const shown = due.slice(0, 5);
  return (
    <AsideCard title="À payer bientôt">
      {due.length === 0 ? (
        <p className="text-[13.5px] leading-snug text-v3-muted">
          Aucun paiement en attente. Une dépense notée « À régler » apparaît ici.
        </p>
      ) : (
        <ul className="-mx-2">
          {shown.map((e) => {
            const late = !!e.dueDate && e.dueDate < today;
            return (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => onOpen(e.id)}
                  className="flex min-h-[52px] w-full items-center gap-3 rounded-[12px] px-2 py-1.5 text-left transition hover:bg-v3-bg"
                >
                  <span className="min-w-0 flex-1">
                    <b className="block truncate text-[14px]">{e.label}</b>
                    <span
                      className={`text-[12.5px] font-semibold ${late ? "text-framboise-700" : "text-v3-muted"}`}
                    >
                      {!e.dueDate
                        ? "Sans échéance"
                        : late
                          ? `En retard · ${formatShortDate(e.dueDate)}`
                          : `Avant le ${formatShortDate(e.dueDate)}`}
                    </span>
                  </span>
                  <b className="shrink-0 text-[13.5px] tabular-nums">{formatFcfa(e.amount)}</b>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {due.length > shown.length && (
        <p className="mt-2 text-[12.5px] text-v3-muted">
          Et {due.length - shown.length} autre{due.length - shown.length > 1 ? "s" : ""}, dans vos
          postes.
        </p>
      )}
    </AsideCard>
  );
}

function dueLabel(e: BudgetExpense, today: string): string {
  if (!e.dueDate) return "À régler · sans échéance";
  const d = daysBetween(today, e.dueDate);
  const date = formatShortDate(e.dueDate);
  if (d < 0) return `À régler depuis le ${date} · en retard de ${-d} jour${d < -1 ? "s" : ""}`;
  if (d === 0) return "À régler aujourd'hui";
  return `À régler avant le ${date} · dans ${d} jour${d > 1 ? "s" : ""}`;
}

// ---------------------------------------------------------------------------
// Saisie des montants
// ---------------------------------------------------------------------------

function parseAmount(text: string): number {
  const digits = text.replace(/\D/g, "");
  return digits ? Math.min(Number(digits), 10_000_000_000) : 0;
}

function AmountInput({ value, onChange, placeholder }: { value: number; onChange: (n: number) => void; placeholder?: string }) {
  return (
    <div className="relative">
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        className={`${inputClass} pr-10`}
        placeholder={placeholder ?? "0"}
        value={value > 0 ? value.toLocaleString("fr-FR").replace(/ | /g, " ") : ""}
        onChange={(e) => onChange(parseAmount(e.target.value))}
      />
      <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[15px] font-bold text-v3-muted">F</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Dépense
// ---------------------------------------------------------------------------

function ExpenseSheet({
  open,
  onClose,
  budget,
  expense,
  defaultCategoryId,
  placeholder,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  budget: BudgetData;
  expense?: BudgetExpense;
  defaultCategoryId?: string;
  placeholder: string;
  onSave: (b: BudgetData) => void;
}) {
  const [label, setLabel] = useState(expense?.label ?? "");
  const [amount, setAmount] = useState(expense?.amount ?? 0);
  const [categoryId, setCategoryId] = useState(
    expense?.categoryId ?? defaultCategoryId ?? budget.categories[0]?.id ?? "",
  );
  const [paid, setPaid] = useState(expense?.paid ?? true);
  const [dueDate, setDueDate] = useState(expense?.dueDate ?? "");

  const valid = label.trim().length > 0 && amount > 0 && budget.categories.some((c) => c.id === categoryId);

  const save = () => {
    if (!valid) return;
    const next: BudgetExpense = {
      id: expense?.id ?? newId("e"),
      categoryId,
      label: label.trim(),
      amount,
      paid,
      dueDate: paid ? null : dueDate || null,
    };
    onSave({
      ...budget,
      expenses: expense
        ? budget.expenses.map((e) => (e.id === expense.id ? next : e))
        : [...budget.expenses, next],
    });
  };

  const remove = () => {
    if (!expense) return;
    onSave({ ...budget, expenses: budget.expenses.filter((e) => e.id !== expense.id) });
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onOpenChange={(o) => !o && onClose()}
      title={expense ? "Modifier la dépense" : "Nouvelle dépense"}
      actionLabel="Enregistrer"
      actionDisabled={!valid}
      onAction={save}
    >
      <Field label="Libellé">
        <input
          className={inputClass}
          value={label}
          maxLength={80}
          placeholder={placeholder}
          onChange={(e) => setLabel(e.target.value)}
        />
      </Field>
      <Field label="Montant">
        <AmountInput value={amount} onChange={setAmount} />
      </Field>
      <ChoiceChips
        label="Poste"
        value={categoryId}
        onChange={setCategoryId}
        options={budget.categories.map((c) => ({ value: c.id, label: c.label }))}
      />
      <ChoiceChips
        label="Statut"
        value={paid ? "paye" : "a-regler"}
        onChange={(v) => setPaid(v === "paye")}
        options={[
          { value: "paye", label: "Payé" },
          { value: "a-regler", label: "À régler" },
        ]}
      />
      {!paid && (
        <Field label="À régler avant le">
          <input type="date" className={inputClass} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </Field>
      )}
      {!paid && expense && (
        <button
          type="button"
          onClick={() => {
            onSave({
              ...budget,
              expenses: budget.expenses.map((e) => (e.id === expense.id ? { ...e, paid: true, dueDate: null } : e)),
            });
            onClose();
          }}
          className="mt-5 flex h-12 w-full items-center justify-center rounded-pilule border-[1.5px] border-v3-ink text-[15px] font-bold"
        >
          Marquer comme payé
        </button>
      )}
      {expense && (
        <button
          type="button"
          onClick={remove}
          className="mt-3 flex h-12 w-full items-center justify-center text-[14.5px] font-bold text-framboise-700"
        >
          Supprimer cette dépense
        </button>
      )}
    </BottomSheet>
  );
}

// ---------------------------------------------------------------------------
// Poste
// ---------------------------------------------------------------------------

function CategorySheet({
  open,
  onClose,
  budget,
  categoryId,
  placeholder,
  onSave,
  onOpenExpense,
}: {
  open: boolean;
  onClose: () => void;
  budget: BudgetData;
  categoryId?: string;
  placeholder: string;
  onSave: (b: BudgetData) => void;
  onOpenExpense: (expenseId: string | undefined, categoryId: string) => void;
}) {
  const category = categoryId ? budget.categories.find((c) => c.id === categoryId) : undefined;
  const [label, setLabel] = useState(category?.label ?? "");
  const [planned, setPlanned] = useState(category?.planned ?? 0);
  const expenses = category ? budget.expenses.filter((e) => e.categoryId === category.id) : [];
  const valid = label.trim().length > 0;

  const withDraft = (): BudgetData => {
    if (!valid) return budget;
    if (category) {
      return {
        ...budget,
        categories: budget.categories.map((c) => (c.id === category.id ? { ...c, label: label.trim(), planned } : c)),
      };
    }
    const used = new Set(budget.categories.map((c) => c.color));
    const color = BUDGET_COLORS.find((c) => !used.has(c)) ?? BUDGET_COLORS[budget.categories.length % BUDGET_COLORS.length];
    return {
      ...budget,
      categories: [...budget.categories, { id: newId("c"), label: label.trim(), planned, color }],
    };
  };

  const remove = () => {
    if (!category) return;
    if (
      expenses.length > 0 &&
      !window.confirm(`Supprimer « ${category.label} » et ses ${expenses.length} dépense${expenses.length > 1 ? "s" : ""} ?`)
    )
      return;
    onSave({
      categories: budget.categories.filter((c) => c.id !== category.id),
      expenses: budget.expenses.filter((e) => e.categoryId !== category.id),
    });
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onOpenChange={(o) => !o && onClose()}
      title={category ? category.label : "Nouveau poste"}
      actionLabel="Enregistrer"
      actionDisabled={!valid}
      onAction={() => onSave(withDraft())}
    >
      <Field label="Nom du poste">
        <input
          className={inputClass}
          value={label}
          maxLength={60}
          placeholder={placeholder}
          onChange={(e) => setLabel(e.target.value)}
        />
      </Field>
      <Field label="Montant prévu">
        <AmountInput value={planned} onChange={setPlanned} />
      </Field>

      {category && (
        <>
          <h3 className="mt-6 mb-1 text-[15px] font-bold">Dépenses de ce poste</h3>
          {expenses.length === 0 ? (
            <p className="text-[13.5px] text-v3-muted">Aucune dépense pour l'instant.</p>
          ) : (
            <div className="rounded-[18px] border border-v3-border px-3.5">
              {expenses.map((e, i) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => {
                    if (valid) onSave(withDraft());
                    onOpenExpense(e.id, category.id);
                  }}
                  className={`flex min-h-[52px] w-full items-center gap-3 text-left ${i > 0 ? "border-t border-[#F1ECE8]" : ""}`}
                >
                  <span className="min-w-0 flex-1 truncate text-[14.5px] font-semibold">{e.label}</span>
                  <span
                    className={`inline-flex h-[22px] items-center rounded-pilule px-2 text-[11px] font-bold ${
                      e.paid ? "bg-[#E6F6EC] text-[#1F8A55]" : "bg-[#FFF4E0] text-[#9A6512]"
                    }`}
                  >
                    {e.paid ? "Payé" : "À régler"}
                  </span>
                  <b className="text-[14px]">{formatFcfa(e.amount)}</b>
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              if (valid) onSave(withDraft());
              onOpenExpense(undefined, category.id);
            }}
            className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-pilule border-[1.5px] border-v3-border-soft text-[14.5px] font-bold"
          >
            <Plus size={18} strokeWidth={2} />
            Ajouter une dépense à ce poste
          </button>
          <button
            type="button"
            onClick={remove}
            className="mt-2 flex h-12 w-full items-center justify-center text-[14.5px] font-bold text-framboise-700"
          >
            Supprimer ce poste
          </button>
        </>
      )}
    </BottomSheet>
  );
}
