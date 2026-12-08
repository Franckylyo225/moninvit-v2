import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";
import { listAllWeddings } from "@/lib/admin.functions";
import { DataTable, type Column } from "@/components/admin/DataTable";

export const Route = createFileRoute("/admin/weddings")({
  component: AdminWeddings,
});

type Row = Awaited<ReturnType<typeof listAllWeddings>>[number];

const FAMILY_LABEL: Record<string, string> = {
  mariage: "Mariage",
  anniversaire: "Anniversaire",
  baptême: "Baptême",
  entreprise: "Entreprise",
  inauguration: "Inauguration",
  hommage: "Hommage",
  autres: "Autres",
};

function AdminWeddings() {
  const fetchWeddings = useServerFn(listAllWeddings);
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");
  const [familyFilter, setFamilyFilter] = useState<string>("all");

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "events"],
    queryFn: () => fetchWeddings(),
  });

  const filtered = useMemo(() => {
    if (!data) return [];
    let rows = data;
    if (filter === "published") rows = rows.filter((w) => w.is_published);
    if (filter === "draft") rows = rows.filter((w) => !w.is_published);
    if (familyFilter !== "all") rows = rows.filter((w) => w.event_type === familyFilter);
    return rows;
  }, [data, filter, familyFilter]);

  const families = useMemo(() => {
    if (!data) return [];
    const set = new Set(data.map((w) => w.event_type).filter(Boolean));
    return Array.from(set).sort();
  }, [data]);

  const columns: Column<Row>[] = [
    {
      key: "couple",
      label: "Événement",
      sortValue: (w) => `${w.partner1_name} ${w.partner2_name}`,
      csvValue: (w) => `${w.partner1_name} & ${w.partner2_name}`,
      render: (w) => (
        <div>
          <p className="font-bold text-encre-900">{w.partner1_name} & {w.partner2_name}</p>
          <p className="text-[11px] text-encre-400">{w.city ?? "—"}</p>
        </div>
      ),
    },
    {
      key: "family",
      label: "Famille",
      sortValue: (w) => w.event_type ?? "",
      csvValue: (w) => w.event_type ?? "",
      render: (w) => (
        <span className="text-[12px] capitalize">{FAMILY_LABEL[w.event_type ?? ""] ?? w.event_type ?? "—"}</span>
      ),
    },
    {
      key: "owner",
      label: "Organisateur",
      sortValue: (w) => w.owner_email ?? "",
      csvValue: (w) => w.owner_email ?? "",
      render: (w) => <span className="text-[12px] text-encre-500">{w.owner_email ?? "—"}</span>,
    },
    {
      key: "date",
      label: "Date",
      sortValue: (w) => w.event_date ?? "",
      render: (w) => (
        <span className="text-[12px] text-encre-500">
          {w.event_date ? new Date(w.event_date).toLocaleDateString("fr-FR") : "—"}
        </span>
      ),
    },
    {
      key: "rsvp",
      label: "Invités",
      sortValue: (w) => w.rsvp_count,
      align: "right",
      render: (w) => <span className="tabular-nums">{w.rsvp_count}</span>,
    },
    {
      key: "status",
      label: "Statut",
      sortValue: (w) => (w.is_published ? 1 : 0),
      csvValue: (w) => (w.is_published ? "publié" : "brouillon"),
      render: (w) => (
        <span
          className={`rounded-pilule px-2 py-0.5 text-[10px] font-bold ${
            w.is_published ? "bg-green-100 text-green-700" : "bg-encre-100 text-encre-500"
          }`}
        >
          {w.is_published ? "Publié" : "Brouillon"}
        </span>
      ),
    },
    {
      key: "link",
      label: "",
      align: "right",
      render: (w) =>
        w.slug ? (
          <a
            href={`/e/${w.slug}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-champ border border-encre-200 bg-white px-2 py-1 text-[11px] font-bold text-encre-600 transition hover:bg-encre-50"
          >
            <ExternalLink size={11} /> Voir
          </a>
        ) : null,
    },
  ];

  const filters = (
    <div className="flex flex-wrap gap-2">
      <div className="flex overflow-hidden rounded-bouton border border-encre-200 bg-white text-[12px] font-bold">
        {(["all", "published", "draft"] as const).map((k) => (
          <button
            key={k}
            onClick={() => setFilter(k)}
            className={
              "px-3 py-1.5 transition " +
              (filter === k ? "bg-encre-900 text-white" : "text-encre-500 hover:bg-encre-50")
            }
          >
            {k === "all" ? "Tous" : k === "published" ? "Publiés" : "Brouillons"}
          </button>
        ))}
      </div>
      {families.length > 1 && (
        <select
          value={familyFilter}
          onChange={(e) => setFamilyFilter(e.target.value)}
          className="rounded-bouton border border-encre-200 bg-white px-3 py-1.5 text-[12px] font-bold text-encre-600"
        >
          <option value="all">Toutes familles</option>
          {families.map((f) => (
            <option key={f} value={f!}>{FAMILY_LABEL[f ?? ""] ?? f}</option>
          ))}
        </select>
      )}
    </div>
  );

  return (
    <div className="space-y-4 text-encre-900">
      <div>
        <h1 className="font-titre text-[24px] font-semibold">Événements</h1>
        <p className="mt-1 text-[13px] text-encre-500">{data?.length ?? 0} au total</p>
      </div>
      <DataTable
        data={filtered}
        columns={columns}
        isLoading={isLoading}
        searchable={(w) => `${w.partner1_name} ${w.partner2_name} ${w.slug ?? ""} ${w.owner_email ?? ""} ${w.city ?? ""} ${w.event_type ?? ""}`}
        rowKey={(w) => w.id}
        filters={filters}
        filename="evenements.csv"
      />
    </div>
  );
}
