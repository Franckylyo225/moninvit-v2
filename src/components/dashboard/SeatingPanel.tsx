import { useState, useMemo, useCallback, useEffect } from "react";
import {
  Plus,
  Search,
  ChevronRight,
  Lock,
  Sparkles,
  LayoutList,
  LayoutGrid,
} from "lucide-react";
import {
  getSeatingTables,
  createSeatingTable,
  assignGuestToTable,
} from "@/lib/event.functions";
import type { SeatingTableWithGuests, Guest } from "@/lib/event.functions";
import { TableSheet } from "@/components/seating/TableSheet";
import { guestGroupOf } from "@/lib/guest-groups";
import { AutoDistributeSheet } from "@/components/seating/AutoDistributeSheet";

interface Props {
  eventId: string;
}

export function SeatingPanel({ eventId }: Props) {
  const [tables, setTables] = useState<SeatingTableWithGuests[]>([]);
  const [unplaced, setUnplaced] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "plan">("list");
  const [editTable, setEditTable] = useState<SeatingTableWithGuests | null>(null);
  const [showAuto, setShowAuto] = useState(false);
  const [creating, setCreating] = useState(false);

  const reload = useCallback(async () => {
    const data = await getSeatingTables({ data: { eventId } });
    if (data) {
      setTables(data.tables);
      setUnplaced(data.unplacedGuests);
    }
    setLoading(false);
  }, [eventId]);

  useEffect(() => {
    reload();
  }, [reload]);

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
    if (!search.trim()) return unplaced;
    const q = search.toLowerCase();
    return unplaced.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        (g.groupName || "").toLowerCase().includes(q),
    );
  }, [unplaced, search]);

  const handleCreateTable = async () => {
    setCreating(true);
    await createSeatingTable({ data: { eventId, name: "" } });
    await reload();
    setCreating(false);
  };

  const handleQuickAssign = async (guestId: string, tableId: string) => {
    await assignGuestToTable({ data: { guestId, tableId } });
    await reload();
  };

  if (loading) {
    return (
      <div className="flex min-h-[40dvh] items-center justify-center">
        <div className="size-6 animate-spin rounded-full border-2 border-framboise-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Stats badges */}
      <div className="flex gap-2">
        <StatBadge label="Attendus" value={totalExpected} />
        <StatBadge label="Placés" value={totalPlaced} />
        <StatBadge label="À placer" value={unplaced.length} variant={unplaced.length > 0 ? "alert" : "default"} />
      </div>

      {/* Auto distribution CTA */}
      {unplaced.length > 0 && (
        <button
          type="button"
          onClick={() => setShowAuto(true)}
          className="flex w-full items-center gap-3 rounded-carte bg-framboise-500 px-4 py-3.5 text-left text-white transition hover:bg-framboise-600"
        >
          <Sparkles className="size-5 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-bold">
              Placer les {unplaced.length} personne{unplaced.length > 1 ? "s" : ""}
            </p>
            <p className="text-[12px] text-white/80">Répartition automatique par groupe</p>
          </div>
          <ChevronRight className="size-5 shrink-0 text-white/60" />
        </button>
      )}

      {/* Table count + view toggle */}
      <div className="flex items-center justify-between">
        <p className="text-[14px] font-bold text-encre-600">
          {tables.length} table{tables.length > 1 ? "s" : ""} · {totalPlaces} place{totalPlaces > 1 ? "s" : ""}
        </p>
        <div className="flex gap-1 rounded-champ bg-encre-50 p-0.5">
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`flex items-center gap-1 rounded-[8px] px-2.5 py-1 text-[12px] font-bold transition ${
              viewMode === "list" ? "bg-white text-encre-900 shadow-sm" : "text-encre-500"
            }`}
          >
            <LayoutList className="size-3.5" /> Liste
          </button>
          <button
            type="button"
            onClick={() => setViewMode("plan")}
            className={`flex items-center gap-1 rounded-[8px] px-2.5 py-1 text-[12px] font-bold transition ${
              viewMode === "plan" ? "bg-white text-encre-900 shadow-sm" : "text-encre-500"
            }`}
          >
            <LayoutGrid className="size-3.5" /> Plan
          </button>
        </div>
      </div>

      {/* Table cards (list view) */}
      {viewMode === "list" ? (
        <div className="flex flex-col gap-2">
          {tables.map((t) => {
            const occ = t.guests.length;
            const pct = t.capacity > 0 ? Math.min((occ / t.capacity) * 100, 100) : 0;
            const isComplete = occ === t.capacity;
            const isOver = occ > t.capacity;
            const remaining = t.capacity - occ;

            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setEditTable(t)}
                className="flex items-center gap-3 rounded-carte border border-encre-100 bg-white px-4 py-3 text-left transition hover:border-encre-200 hover:shadow-sm active:scale-[0.99]"
              >
                <div
                  className={`grid size-10 shrink-0 place-items-center rounded-full text-[14px] font-bold ${
                    t.number === 0
                      ? "bg-champagne-500/15 text-champagne-700"
                      : "bg-encre-100 text-encre-700"
                  }`}
                >
                  {t.number === 0 ? "H" : t.number}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[15px] font-bold">{t.name || `Table ${t.number}`}</span>
                    {t.isLocked && <Lock className="size-3 text-encre-400" />}
                  </div>
                  <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-encre-100">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isOver ? "bg-red-500" : isComplete ? "bg-green-500" : "bg-framboise-500"
                      }`}
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>
                  <p className="mt-1 truncate text-[12px] text-encre-500">
                    {t.guests
                      .slice(0, 3)
                      .map((g) => g.name.split(" ")[0])
                      .join(", ")}
                    {t.guests.length > 3 ? "..." : ""}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <span className="text-[14px] font-bold tabular-nums">
                    {occ}/{t.capacity}
                  </span>
                  <p
                    className={`text-[11px] font-bold ${
                      isOver
                        ? "text-red-500"
                        : isComplete
                          ? "text-green-600"
                          : "text-encre-400"
                    }`}
                  >
                    {isOver
                      ? `${occ - t.capacity} de trop`
                      : isComplete
                        ? "Complète"
                        : `${remaining} place${remaining > 1 ? "s" : ""}`}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <FloorPlanView tables={tables} onSelectTable={setEditTable} />
      )}

      {/* Unplaced guests section */}
      {unplaced.length > 0 && (
        <div>
          <div className="flex items-center justify-between">
            <p className="text-[14px] font-bold text-encre-700">
              À placer <span className="text-framboise-500">{unplaced.length}</span>
            </p>
          </div>
          <div className="relative mt-2">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-encre-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher"
              className="h-[40px] w-full rounded-champ border border-encre-200 bg-white pl-9 pr-3 text-[13px] outline-none transition placeholder:text-encre-400 focus:border-encre-900 focus:ring-2 focus:ring-framboise-500/15"
            />
          </div>
          <div className="mt-2 flex flex-col gap-1">
            {filteredUnplaced.map((g) => (
              <UnplacedGuestRow
                key={g.id}
                guest={g}
                tables={tables}
                onAssign={(tableId) => handleQuickAssign(g.id, tableId)}
              />
            ))}
          </div>
        </div>
      )}

      {/* FAB create table */}
      <button
        type="button"
        onClick={handleCreateTable}
        disabled={creating}
        className="fixed bottom-20 right-4 z-20 flex items-center gap-2 rounded-pilule bg-framboise-500 px-5 py-3 text-[14px] font-extrabold text-white shadow-lg transition hover:bg-framboise-600 active:scale-95 disabled:opacity-50"
      >
        <Plus className="size-5" />
        Table
      </button>

      {/* Sheets */}
      {editTable && (
        <TableSheet
          table={editTable}
          allTables={tables}
          onClose={() => setEditTable(null)}
          onSaved={() => {
            setEditTable(null);
            reload();
          }}
        />
      )}
      {showAuto && (
        <AutoDistributeSheet
          eventId={eventId}
          unplacedCount={unplaced.length}
          groups={groups}
          lockedCount={lockedCount}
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

function StatBadge({
  label,
  value,
  variant = "default",
}: {
  label: string;
  value: number;
  variant?: "default" | "alert";
}) {
  return (
    <div
      className={`flex-1 rounded-champ border px-3 py-2 ${
        variant === "alert" && value > 0
          ? "border-red-200 bg-red-50"
          : "border-encre-100 bg-white"
      }`}
    >
      <p className="text-[11px] text-encre-500">{label}</p>
      <p
        className={`text-[20px] font-bold tabular-nums ${
          variant === "alert" && value > 0 ? "text-red-600" : "text-encre-900"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function FloorPlanView({
  tables,
  onSelectTable,
}: {
  tables: SeatingTableWithGuests[];
  onSelectTable: (t: SeatingTableWithGuests) => void;
}) {
  const honneur = tables.find((t) => t.number === 0);
  const numbered = tables.filter((t) => t.number !== 0).sort((a, b) => a.number - b.number);
  const cols = Math.min(4, Math.ceil(Math.sqrt(numbered.length)));

  function tableColor(t: SeatingTableWithGuests) {
    const occ = t.guests.length;
    if (occ > t.capacity) return "bg-red-400";
    if (occ === t.capacity) return "bg-green-500";
    if (occ > 0) return "bg-framboise-500";
    return "bg-encre-200";
  }

  function seatDots(t: SeatingTableWithGuests) {
    const dots = [];
    const total = Math.max(t.capacity, t.guests.length);
    for (let i = 0; i < total; i++) {
      const filled = i < t.guests.length;
      const over = i >= t.capacity;
      const angle = (i / total) * 2 * Math.PI - Math.PI / 2;
      const r = 28;
      const cx = 32 + r * Math.cos(angle);
      const cy = 32 + r * Math.sin(angle);
      dots.push(
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={4}
          className={over ? "fill-red-400" : filled ? "fill-framboise-500" : "fill-encre-200"}
        />,
      );
    }
    return dots;
  }

  return (
    <div className="rounded-carte border border-encre-100 bg-encre-50/50 p-4">
      <div className="mb-3 flex items-center gap-4 text-[11px] text-encre-500">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-framboise-500" /> Place prise
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-green-500" /> Complète
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-encre-200" /> Libre
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-red-400" /> Déborde
        </span>
      </div>

      {honneur && (
        <button
          type="button"
          onClick={() => onSelectTable(honneur)}
          className="mx-auto mb-4 flex items-center justify-center gap-2 rounded-champ border-2 border-encre-300 bg-white px-6 py-3 transition hover:shadow-sm"
        >
          <span className="text-[14px] font-bold">Table d'honneur</span>
          <span className="text-[12px] tabular-nums text-encre-500">
            {honneur.guests.length}/{honneur.capacity}
          </span>
        </button>
      )}

      <div className="mx-auto mb-4 w-fit rounded-champ bg-encre-100 px-4 py-1 text-[10px] font-bold uppercase tracking-widest text-encre-400">
        Piste de danse
      </div>

      <div
        className="mx-auto grid gap-4"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, maxWidth: `${cols * 100}px` }}
      >
        {numbered.map((t) => {
          const occ = t.guests.length;
          const isComplete = occ === t.capacity;
          const isOver = occ > t.capacity;

          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTable(t)}
              className="group flex flex-col items-center gap-1 transition"
            >
              <svg viewBox="0 0 64 64" className="size-16">
                <circle
                  cx="32"
                  cy="32"
                  r="20"
                  className={`${tableColor(t)} transition group-hover:opacity-80`}
                  opacity="0.15"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="20"
                  fill="none"
                  strokeWidth="2"
                  className={`${isOver ? "stroke-red-400" : isComplete ? "stroke-green-500" : occ > 0 ? "stroke-framboise-400" : "stroke-encre-200"}`}
                />
                {seatDots(t)}
                <text
                  x="32"
                  y="30"
                  textAnchor="middle"
                  className="fill-encre-900 text-[13px] font-bold"
                  style={{ fontFamily: "system-ui" }}
                >
                  {t.number}
                </text>
                <text
                  x="32"
                  y="42"
                  textAnchor="middle"
                  className="fill-encre-500 text-[9px]"
                  style={{ fontFamily: "system-ui" }}
                >
                  {occ}/{t.capacity}
                </text>
              </svg>
              <span className="max-w-full truncate text-[10px] font-bold text-encre-600">
                {t.name || `Table ${t.number}`}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-end gap-1 text-[10px] text-encre-400">
        <span className="size-1.5 rounded-full bg-encre-400" />
        Entrée
      </div>
    </div>
  );
}

function UnplacedGuestRow({
  guest,
  tables,
  onAssign,
}: {
  guest: Guest;
  tables: SeatingTableWithGuests[];
  onAssign: (tableId: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const availableTables = tables.filter((t) => t.guests.length < t.capacity);

  return (
    <div className="rounded-champ border border-encre-100 bg-white px-3 py-2">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-bold">{guest.name}</p>
          <p className="text-[11px] text-encre-500">{guest.groupName || "Sans groupe"}</p>
        </div>
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="rounded-bouton border border-encre-200 px-2.5 py-1.5 text-[12px] font-bold text-encre-600 transition hover:bg-encre-50"
        >
          Placer
        </button>
      </div>
      {expanded && (
        <div className="mt-2 flex flex-wrap gap-1 border-t border-encre-50 pt-2">
          {availableTables.length === 0 ? (
            <p className="text-[12px] text-encre-400">Aucune table avec des places libres</p>
          ) : (
            availableTables.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onAssign(t.id)}
                className="rounded-pilule bg-encre-50 px-2.5 py-1 text-[12px] font-bold text-encre-700 transition hover:bg-framboise-500/10 hover:text-framboise-600"
              >
                {t.number} — {t.name || `Table ${t.number}`} ({t.guests.length}/{t.capacity})
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
