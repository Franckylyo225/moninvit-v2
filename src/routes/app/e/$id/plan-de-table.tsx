import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { seatingOpenAtQuery, seatingQuery, useInvalidateEvent } from "@/lib/event-queries";
import { SeatingSkeleton } from "@/components/app/skeletons";
import {
  Plus,
  Search,
  ChevronRight,
  ChevronLeft,
  Lock,
  Sparkles,
  LayoutGrid,
  Printer,
  UserCheck,
  Clock,
} from "lucide-react";
import { useEditorEvent } from "@/lib/event-editor-context";
import { createSeatingTable, assignGuestToTable, updateSeatingOpenAt } from "@/lib/event.functions";
import type { SeatingTableWithGuests, Guest } from "@/lib/event.functions";
import { organisationCopy } from "@/lib/organisation-copy";
import { guestGroupOf } from "@/lib/guest-groups";
import { TableSheet } from "@/components/seating/TableSheet";
import { AutoDistributeSheet } from "@/components/seating/AutoDistributeSheet";
import { BackLink } from "@/components/app/back-link";
import { AsideCard, Columns, pageClass } from "@/components/app/desktop-columns";
import { useIsDesktop } from "@/hooks/use-desktop";
import { PremiumGate, parentIsPremium } from "@/components/app/premium-gate";

const EMPTY_TABLES: SeatingTableWithGuests[] = [];
const EMPTY_GUESTS: Guest[] = [];

export const Route = createFileRoute("/app/e/$id/plan-de-table")({
  head: () => ({ meta: [{ title: "Plan de table — MonInvit" }] }),
  loader: async ({ context, params, parentMatchPromise }) => {
    if (!(await parentIsPremium(parentMatchPromise))) return;
    void context.queryClient.prefetchQuery(seatingQuery(params.id));
    void context.queryClient.prefetchQuery(seatingOpenAtQuery(params.id));
  },
  component: GatedPlanDeTable,
});

function GatedPlanDeTable() {
  return (
    <PremiumGate feature="plan-de-table" back="organisation">
      <PlanDeTable />
    </PremiumGate>
  );
}

function PlanDeTable() {
  const desktop = useIsDesktop();
  const { event, ceremonies } = useEditorEvent();
  const { id } = Route.useParams();

  const seating = useQuery(seatingQuery(id));
  const openAtQuery = useQuery(seatingOpenAtQuery(id));
  const tables: SeatingTableWithGuests[] = seating.data?.tables ?? EMPTY_TABLES;
  const unplaced: Guest[] = seating.data?.unplacedGuests ?? EMPTY_GUESTS;
  const declined: Guest[] = seating.data?.declinedGuests ?? EMPTY_GUESTS;
  const loading = seating.isPending;
  const invalidate = useInvalidateEvent(id);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "plan">("plan");
  const [editTable, setEditTable] = useState<SeatingTableWithGuests | null>(null);
  const [showAuto, setShowAuto] = useState(false);
  const [creating, setCreating] = useState(false);
  const [seatingOpenAt, setSeatingOpenAt] = useState<string>("");
  const [savingOpen, setSavingOpen] = useState(false);

  // Après une modification : plan, accueil du jour J, impressions et tableau
  // de bord sont relus ensemble.
  const reload = useCallback(() => invalidate(), [invalidate]);

  // L'heure d'ouverture est éditée localement : on l'amorce depuis le serveur.
  const serverOpenAt = openAtQuery.data?.seatingOpenAt;
  useEffect(() => {
    if (serverOpenAt) setSeatingOpenAt(serverOpenAt);
  }, [serverOpenAt]);

  const totalPlaces = useMemo(() => tables.reduce((s, t) => s + t.capacity, 0), [tables]);
  const totalPlaced = useMemo(() => tables.reduce((s, t) => s + t.guests.length, 0), [tables]);
  const totalExpected = totalPlaced + unplaced.length;

  const groups = useMemo(() => {
    const all = [...unplaced, ...tables.flatMap((t) => t.guests)];
    const set = new Set<string>();
    for (const g of all) {
      const group = guestGroupOf(g);
      if (group) set.add(group);
    }
    return Array.from(set).sort();
  }, [unplaced, tables]);

  const lockedCount = useMemo(() => tables.filter((t) => t.isLocked).length, [tables]);

  const filteredUnplaced = useMemo(() => {
    // Ceux qui ont décliné ferment la liste : on peut encore les placer à la main.
    const all = [...unplaced, ...declined];
    if (!search.trim()) return all;
    const q = search.toLowerCase();
    return all.filter(
      (g) => g.name.toLowerCase().includes(q) || (guestGroupOf(g) ?? "").toLowerCase().includes(q),
    );
  }, [unplaced, declined, search]);

  const handleCreateTable = async () => {
    setCreating(true);
    await createSeatingTable({ data: { eventId: id, name: "" } });
    await reload();
    setCreating(false);
  };

  const handleQuickAssign = async (guestId: string, tableId: string) => {
    await assignGuestToTable({ data: { guestId, tableId } });
    await reload();
  };

  if (loading) {
    return <SeatingSkeleton />;
  }

  const isPremium = event.tier === "premium";

  // À droite sur ordinateur, à la suite du plan sur mobile.
  const unplacedBlock = unplaced.length + declined.length > 0 && (
    <div className="mt-6 lg:mt-0 lg:rounded-[26px] lg:border lg:border-v3-border lg:bg-white lg:p-5">
      <h2 className="text-[18px] font-bold lg:text-[17px] tracking-tight">
        À placer <span className="text-v3-muted">· {unplaced.length}</span>
      </h2>
      <div className="relative mt-2.5">
        <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-v3-muted" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un invité"
          className="h-[50px] w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white pl-10 pr-4 text-[16px] font-semibold outline-none placeholder:text-v3-hover focus:border-v3-ink"
        />
      </div>
      <div className="mt-2 rounded-feuille border border-v3-border bg-white px-4 lg:-mr-2 lg:max-h-[440px] lg:overflow-y-auto lg:rounded-none lg:border-0 lg:px-0 lg:pr-2">
        {filteredUnplaced.map((g) => (
          <UnplacedGuestRow
            key={g.id}
            guest={g}
            declined={declined.includes(g)}
            tables={tables}
            onAssign={(tableId) => handleQuickAssign(g.id, tableId)}
          />
        ))}
        {filteredUnplaced.length === 0 && (
          <p className="py-4 text-center text-[13px] text-v3-muted">Aucun invité ne correspond.</p>
        )}
      </div>
    </div>
  );
  const dayBlock = tables.length > 0 && (
    <div className="mt-6 lg:mt-0">
      <h2 className="text-[18px] font-bold lg:text-[17px] tracking-tight">
        {organisationCopy(event.kind).dayTitle}
      </h2>
      <div className="mt-2.5 overflow-hidden rounded-feuille border border-v3-border bg-white">
        <Link
          to={"/app/e/$id/plan-de-table/impressions" as const}
          params={{ id }}
          className="flex min-h-[64px] items-center gap-3 px-4 py-3"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-pilule bg-v3-bg">
            <Printer size={18} strokeWidth={1.8} />
          </span>
          <span className="min-w-0 flex-1">
            <b className="block text-[15px]">Impressions</b>
            <span className="text-[12.5px] text-v3-muted">
              Liste alphabétique, cartons de table, affiche QR
            </span>
          </span>
          <ChevronRight size={18} className="text-v3-hover" />
        </Link>
        <Link
          to={"/app/e/$id/plan-de-table/accueil" as const}
          params={{ id }}
          className="flex min-h-[64px] items-center gap-3 border-t border-[#F1ECE8] px-4 py-3"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-pilule bg-v3-bg">
            <UserCheck size={18} strokeWidth={1.8} />
          </span>
          <span className="min-w-0 flex-1">
            <b className="block text-[15px]">Mode accueil</b>
            <span className="text-[12.5px] text-v3-muted">Pointage des arrivées en temps réel</span>
          </span>
          <ChevronRight size={18} className="text-v3-hover" />
        </Link>
      </div>

      {event.slug && (
        <div className="mt-2.5 rounded-feuille border border-v3-border bg-white p-4">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-pilule bg-v3-bg">
              <LayoutGrid size={18} strokeWidth={1.8} />
            </span>
            <span className="min-w-0 flex-1">
              <b className="block text-[15px]">Trouver ma table</b>
              <span className="block text-[12.5px] text-v3-muted">
                Vos invités scannent l'affiche et tapent leur nom.
              </span>
              <span className="mt-0.5 block truncate text-[13px] font-bold">
                moninvit.com/table/{event.slug}
              </span>
            </span>
          </div>
          <label
            htmlFor="seating-open"
            className="mt-4 flex items-center gap-1.5 text-[13px] font-bold text-[#4A423E]"
          >
            <Clock size={15} strokeWidth={1.8} />
            Ouverture programmée
          </label>
          <div className="mt-2 flex items-center gap-2 lg:flex-col lg:items-stretch">
            <input
              id="seating-open"
              type="datetime-local"
              value={
                seatingOpenAt
                  ? new Date(
                      new Date(seatingOpenAt).getTime() -
                        new Date(seatingOpenAt).getTimezoneOffset() * 60000,
                    )
                      .toISOString()
                      .slice(0, 16)
                  : ""
              }
              onChange={(e) => {
                const val = e.target.value;
                setSeatingOpenAt(val ? new Date(val).toISOString() : "");
              }}
              className="h-[50px] min-w-0 flex-1 rounded-[18px] lg:flex-none border-[1.5px] border-v3-border-soft bg-white px-3.5 text-[15px] font-semibold outline-none focus:border-v3-ink"
            />
            <button
              type="button"
              disabled={savingOpen}
              onClick={async () => {
                setSavingOpen(true);
                await updateSeatingOpenAt({
                  data: { eventId: id, seatingOpenAt: seatingOpenAt || null },
                });
                void invalidate();
                setSavingOpen(false);
              }}
              className="flex h-[50px] shrink-0 items-center rounded-pilule lg:h-11 lg:justify-center bg-v3-ink px-4 text-[14px] font-bold text-white disabled:opacity-50"
            >
              {savingOpen ? "..." : "Enregistrer"}
            </button>
          </div>
          <p className="mt-2 text-[12px] text-v3-muted">
            {seatingOpenAt
              ? `La page sera accessible à partir du ${new Date(seatingOpenAt).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })} à ${new Date(seatingOpenAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}.`
              : "Sans date, la page est accessible dès que l'événement est publié."}
          </p>
        </div>
      )}
    </div>
  );

  return (
    <div className={`${pageClass} pb-12`}>
      {/* Header */}
      <div className="flex h-16 items-center gap-3">
        <BackLink id={id} to="organisation" />
        <h1 className="flex-1 text-[24px] font-bold tracking-tight lg:text-[30px]">
          Plan de table
        </h1>
        {!isPremium && (
          <span className="inline-flex h-[26px] items-center gap-1 rounded-pilule bg-v3-ink px-2.5 text-[12px] font-bold text-v3-gold">
            <Sparkles size={12} strokeWidth={2.2} />
            Premium
          </span>
        )}
      </div>

      {/* Stats */}
      <div className="mt-1 grid grid-cols-3 gap-2 lg:mt-2 lg:gap-3">
        <StatTile value={totalPlaced} label={`placés sur ${totalExpected}`} />
        <StatTile
          value={tables.length}
          label={`table${tables.length > 1 ? "s" : ""} · ${totalPlaces} places`}
        />
        <StatTile value={unplaced.length} label="à placer" />
      </div>

      <Columns
        desktop={desktop}
        label="Invités à placer et accueil"
        className="mt-4"
        aside={
          <>
            {unplacedBlock || (
              <AsideCard title="À placer">
                <p className="text-[13.5px] leading-snug text-v3-muted">
                  Personne à placer pour l'instant.
                </p>
              </AsideCard>
            )}
            {dayBlock}
          </>
        }
      >
        {/* View toggle */}
        <div className="mt-3.5 flex gap-1 rounded-pilule bg-[#ECE6E1] p-1 lg:mt-0" role="tablist">
          {[
            { key: "plan" as const, label: "Plan de salle" },
            { key: "list" as const, label: "Liste" },
          ].map((v) => (
            <button
              key={v.key}
              type="button"
              role="tab"
              aria-selected={viewMode === v.key}
              onClick={() => setViewMode(v.key)}
              className={`flex h-10 flex-1 items-center justify-center rounded-pilule text-[14px] font-semibold transition ${
                viewMode === v.key ? "bg-v3-ink text-white" : "text-v3-ink"
              }`}
            >
              {v.label}
            </button>
          ))}
          <Link
            to="/app/e/$id/plan-de-table/accueil"
            params={{ id }}
            role="tab"
            aria-selected="false"
            className="flex h-10 flex-1 items-center justify-center rounded-pilule text-[14px] font-semibold text-v3-ink transition"
          >
            Accueil
          </Link>
        </div>

        {tables.length === 0 ? (
          <div className="mt-3 rounded-feuille border border-v3-border bg-white px-4 py-10 text-center">
            <p className="text-[15px] font-bold">Aucune table</p>
            <p className="mt-1 text-[13px] text-v3-muted">
              Commencez par « Ajouter une table » ci-dessous.
            </p>
          </div>
        ) : viewMode === "list" ? (
          <div className="mt-3 flex flex-col gap-2">
            {tables.map((t) => {
              const occ = t.guests.length;
              const isComplete = occ === t.capacity;
              const isOver = occ > t.capacity;
              const remaining = t.capacity - occ;
              const pct = t.capacity > 0 ? Math.min((occ / t.capacity) * 100, 100) : 0;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setEditTable(t)}
                  className="flex items-center gap-3 rounded-feuille border border-v3-border bg-white px-4 py-3 text-left transition active:scale-[0.99]"
                >
                  <span
                    className={`grid size-11 shrink-0 place-items-center rounded-pilule text-[14px] font-extrabold ${
                      isComplete || isOver
                        ? "bg-v3-ink text-white"
                        : "border-[1.5px] border-v3-ink bg-white"
                    }`}
                  >
                    {t.number === 0 ? "H" : `T${t.number}`}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <b className="truncate text-[15px]">
                        {t.name || (t.number === 0 ? "Table d'honneur" : `Table ${t.number}`)}
                      </b>
                      {t.isLocked && <Lock className="size-3 text-v3-muted" />}
                    </span>
                    <span className="mt-1.5 block h-1.5 w-full overflow-hidden rounded-pilule bg-v3-border">
                      <span
                        className={`block h-full rounded-pilule ${isOver ? "bg-framboise-700" : "bg-v3-ink"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </span>
                    <span className="mt-1 block truncate text-[12.5px] text-v3-muted">
                      {occ === 0
                        ? "Personne pour l'instant"
                        : t.guests
                            .slice(0, 3)
                            .map((g) => g.name.split(" ")[0])
                            .join(", ") + (occ > 3 ? "..." : "")}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <b className="block text-[14px] tabular-nums">
                      {occ}/{t.capacity}
                    </b>
                    <span
                      className={`text-[11.5px] font-bold ${isOver ? "text-framboise-700" : isComplete ? "text-[#1F8A55]" : "text-v3-muted"}`}
                    >
                      {isOver
                        ? `${occ - t.capacity} de trop`
                        : isComplete
                          ? "Complète"
                          : `${remaining} libre${remaining > 1 ? "s" : ""}`}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <FloorPlanView tables={tables} wide={desktop} onSelectTable={setEditTable} />
        )}

        {/* Actions */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleCreateTable}
            disabled={creating}
            className="flex h-[50px] items-center justify-center gap-2 rounded-pilule border-[1.5px] border-v3-border-soft bg-white text-[14.5px] font-bold disabled:opacity-50"
          >
            <Plus size={16} strokeWidth={2.2} />
            {creating ? "Ajout..." : "Ajouter une table"}
          </button>
          <button
            type="button"
            onClick={() => setShowAuto(true)}
            disabled={unplaced.length === 0}
            className="flex h-[50px] items-center justify-center rounded-pilule bg-v3-ink text-[14.5px] font-bold text-white disabled:opacity-40"
          >
            Répartition auto
          </button>
        </div>

        {!desktop && unplacedBlock}
        {!desktop && dayBlock}
      </Columns>

      {editTable && (
        <TableSheet
          table={editTable}
          allTables={tables}
          namePlaceholder={organisationCopy(event.kind).tablePlaceholder}
          onClose={() => setEditTable(null)}
          onSaved={() => {
            setEditTable(null);
            reload();
          }}
        />
      )}

      {showAuto && (
        <AutoDistributeSheet
          eventId={id}
          unplacedCount={unplaced.length}
          groups={groups}
          lockedCount={lockedCount}
          groupHint={organisationCopy(event.kind).groupHint}
          onClose={() => setShowAuto(false)}
          onDone={() => {
            setShowAuto(false);
            reload();
          }}
        />
      )}
    </div>
  );
}

function StatTile({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-feuille border border-v3-border bg-white px-3 pt-3 pb-2.5">
      <b className="block text-[22px] leading-[1.1] tracking-tight tabular-nums">{value}</b>
      <span className="block text-[11.5px] font-semibold leading-tight text-v3-muted">{label}</span>
    </div>
  );
}

const INK = "#16110F";
const SEAT_OFF = "#CFC6C0";

function FloorPlanView({
  tables,
  wide,
  onSelectTable,
}: {
  tables: SeatingTableWithGuests[];
  /** Sur ordinateur : plus de tables par rangée, à une taille lisible. */
  wide: boolean;
  onSelectTable: (t: SeatingTableWithGuests) => void;
}) {
  const ordered = [...tables].sort((a, b) => a.number - b.number);
  const COLS = wide ? 4 : 3;
  const CELL_W = 105;
  const CELL_H = 110;
  const rows = Math.ceil(ordered.length / COLS);
  const width = COLS * CELL_W;
  const height = rows * CELL_H;

  return (
    <div className="mt-3 rounded-feuille border border-v3-border bg-white px-3 pt-2.5 pb-2">
      <div className="flex gap-3 text-[11px] font-semibold text-v3-muted">
        <span className="flex items-center gap-1">
          <i className="inline-block size-2 rounded-pilule bg-v3-ink" />
          Complète
        </span>
        <span className="flex items-center gap-1">
          <i className="inline-block size-2 rounded-pilule border-[1.5px] border-v3-ink" />
          Places libres
        </span>
        <span className="flex items-center gap-1">
          <i className="inline-block size-2 rounded-pilule bg-framboise-700" />
          Déborde
        </span>
      </div>
      <svg
        role="img"
        aria-label={`Plan de salle : ${tables.length} tables`}
        viewBox={`0 0 ${width} ${height}`}
        className="mt-2 w-full"
      >
        {ordered.map((t, i) => {
          const cx = (i % COLS) * CELL_W + CELL_W / 2;
          const cy = Math.floor(i / COLS) * CELL_H + CELL_H / 2;
          const occ = t.guests.length;
          const isOver = occ > t.capacity;
          const isFull = occ >= t.capacity && t.capacity > 0;
          const seats = Math.max(t.capacity, occ);
          const honneur = t.number === 0;
          const r = honneur ? 34 : 30;
          const fill = isOver ? "#A3163A" : isFull ? INK : "#FFFFFF";
          const text = isOver || isFull ? "#FFFFFF" : INK;
          return (
            <g
              key={t.id}
              role="button"
              tabIndex={0}
              aria-label={`${t.name || `Table ${t.number}`}, ${occ} sur ${t.capacity}`}
              onClick={() => onSelectTable(t)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") onSelectTable(t);
              }}
              className="cursor-pointer outline-none"
            >
              <circle cx={cx} cy={cy} r={r + 14} fill="transparent" />
              {Array.from({ length: seats }).map((_, k) => {
                const a = (k / seats) * 2 * Math.PI - Math.PI / 2;
                const filled = k < occ;
                return (
                  <circle
                    key={k}
                    cx={cx + (r + 9) * Math.cos(a)}
                    cy={cy + (r + 9) * Math.sin(a)}
                    r={5}
                    fill={filled ? (k >= t.capacity ? "#A3163A" : INK) : "#FFFFFF"}
                    stroke={filled ? (k >= t.capacity ? "#A3163A" : INK) : SEAT_OFF}
                    strokeWidth={1.5}
                  />
                );
              })}
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill={fill}
                stroke={isOver ? "#A3163A" : INK}
                strokeWidth={1.5}
              />
              <text
                x={cx}
                y={cy - 1}
                textAnchor="middle"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontWeight={700}
                fontSize={honneur ? 12 : 13}
                fill={text}
              >
                {honneur ? "Honneur" : `T${t.number}`}
              </text>
              <text
                x={cx}
                y={cy + 13}
                textAnchor="middle"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontWeight={600}
                fontSize={9.5}
                fill={text}
                opacity={0.8}
              >
                {occ}/{t.capacity}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="mt-1 text-center text-[11.5px] text-v3-muted">
        Touchez une table pour la modifier
      </p>
    </div>
  );
}

function UnplacedGuestRow({
  guest,
  tables,
  declined,
  onAssign,
}: {
  guest: Guest;
  declined: boolean;
  tables: SeatingTableWithGuests[];
  onAssign: (tableId: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const availableTables = tables.filter((t) => t.guests.length < t.capacity);

  return (
    <div className="border-b border-[#F1ECE8] py-2.5 last:border-b-0">
      <div className="flex items-center gap-3">
        <span className="min-w-0 flex-1">
          <b className="block truncate text-[14.5px]">{guest.name}</b>
          <span className="text-[12px] text-v3-muted">
            {declined ? "A décliné" : (guestGroupOf(guest) ?? "Sans groupe")}
          </span>
        </span>
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          className="flex h-10 shrink-0 items-center rounded-pilule border border-v3-border-soft bg-white px-4 text-[13.5px] font-semibold"
        >
          Placer
        </button>
      </div>
      {expanded && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {availableTables.length === 0 ? (
            <p className="text-[12.5px] text-v3-muted">Aucune table avec des places libres.</p>
          ) : (
            availableTables.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onAssign(t.id)}
                className="flex h-9 items-center rounded-pilule bg-v3-bg px-3 text-[12.5px] font-semibold"
              >
                {t.number === 0 ? "Honneur" : `T${t.number}`} · {t.name || `Table ${t.number}`} (
                {t.guests.length}/{t.capacity})
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
