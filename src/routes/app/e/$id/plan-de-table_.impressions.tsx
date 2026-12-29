import { eventLabel, posterKicker } from "@/lib/event-family";
import { organisationCopy } from "@/lib/organisation-copy";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { seatingPrintQuery } from "@/lib/event-queries";
import { PageSkeleton } from "@/components/app/skeletons";
import { ChevronLeft, Download, List, LayoutGrid, CreditCard, QrCode } from "lucide-react";
import { useEditorEvent } from "@/lib/event-editor-context";
import { BackLink } from "@/components/app/back-link";
import { PremiumGate, parentIsPremium } from "@/components/app/premium-gate";

export const Route = createFileRoute("/app/e/$id/plan-de-table_/impressions")({
  head: () => ({ meta: [{ title: "Impressions — MonInvit" }] }),
  loader: async ({ context, params, parentMatchPromise }) => {
    if (!(await parentIsPremium(parentMatchPromise))) return;
    void context.queryClient.prefetchQuery(seatingPrintQuery(params.id));
  },
  component: GatedImpressionsPage,
});

type PrintType = "alphabetical" | "floor" | "cards" | "poster";

interface PrintData {
  title: string;
  eventDate: string | null;
  city: string | null;
  family: string;
  slug: string | null;
  alphabetical: Array<{ name: string; personCount: number; tableNumber: number; tableName: string }>;
  tables: Array<{
    number: number;
    name: string;
    capacity: number;
    shape: string;
    guests: Array<{ name: string; personCount: number }>;
  }>;
}

function GatedImpressionsPage() {
  return (
    <PremiumGate feature="plan-de-table" back="organisation">
      <ImpressionsPage />
    </PremiumGate>
  );
}

function ImpressionsPage() {
  const { event } = useEditorEvent();
  const { id } = Route.useParams();

  const printQuery = useQuery(seatingPrintQuery(id));
  const data = (printQuery.data ?? null) as PrintData | null;
  const loading = printQuery.isPending;
  const [printType, setPrintType] = useState<PrintType>("alphabetical");
  const [showPersonCount, setShowPersonCount] = useState(true);
  const printRef = useRef<HTMLDivElement>(null);


  const handlePrint = () => {
    if (!printRef.current) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>Plan de table — ${data?.title || "MonInvit"}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;800&family=Fraunces:wght@400;600&display=swap');
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; color: #201A1C; padding: 24px; }
          h1 { font-family: 'Fraunces', serif; }
          table { width: 100%; border-collapse: collapse; }
          th, td { text-align: left; padding: 6px 12px; border-bottom: 1px solid #eee; font-size: 13px; }
          th { font-weight: 800; text-transform: uppercase; font-size: 11px; letter-spacing: 0.05em; color: #666; }
          .header { text-align: center; margin-bottom: 24px; }
          .header .kicker { font-size: 10px; text-transform: uppercase; letter-spacing: 0.1em; color: #888; }
          .header h1 { font-size: 22px; margin-top: 4px; }
          .header .date { font-size: 12px; color: #666; margin-top: 2px; }
          .table-card { break-inside: avoid; border: 2px solid #201A1C; border-radius: 12px; padding: 16px; margin-bottom: 12px; text-align: center; }
          .table-card .number { font-size: 32px; font-weight: 800; }
          .table-card .name { font-family: 'Fraunces', serif; font-size: 18px; margin-top: 4px; }
          .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
          .footer { text-align: center; margin-top: 24px; font-size: 10px; color: #aaa; }
          .page-num { text-align: right; font-size: 10px; color: #aaa; margin-top: 12px; }
          @media print { body { padding: 12mm; } }
        </style>
      </head>
      <body>${printRef.current.innerHTML}
        <div class="footer">moninvit.com</div>
      </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  if (loading) {
    return <PageSkeleton rows={5} avatar={false} />;
  }

  if (!data) {
    return (
      <div className="px-4 pt-4 text-center">
        <p className="text-[14px] text-v3-muted">Aucune donnée de plan de table disponible.</p>
      </div>
    );
  }

  const eventDate = data.eventDate
    ? new Date(data.eventDate).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const printTypes: Array<{ key: PrintType; label: string; desc: string; icon: typeof List }> = [
    { key: "alphabetical", label: "Liste alphabétique", desc: `Nom, personnes, table · ${Math.ceil(data.alphabetical.length / 30)} pages`, icon: List },
    { key: "floor", label: "Liste par table", desc: `Une page par table · ${data.tables.length} pages`, icon: LayoutGrid },
    { key: "cards", label: "Cartons de table", desc: `Numéro et nom, à plier · ${data.tables.length} cartons`, icon: CreditCard },
    { key: "poster", label: "Affiche « Trouver ma table »", desc: "A4 ou A3, avec QR code", icon: QrCode },
  ];

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-v3-border px-4 py-3">
        <BackLink id={id} to="plan-de-table" />
        <div className="flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-v3-muted">
            {organisationCopy(data.family).dayTitle}
          </p>
          <h1 className="text-[20px] font-bold tracking-tight">Impressions pour l'accueil</h1>
        </div>
        <button
          type="button"
          onClick={handlePrint}
          className="flex items-center gap-2 rounded-pilule bg-framboise-500 px-4 py-2.5 text-[13px] font-extrabold text-white transition"
        >
          <Download className="size-4" />
          Télécharger le PDF
        </button>
      </div>

      <div className="px-4 pt-4">
        <p className="text-[14px] text-v3-muted">
          Générées depuis votre plan de table, aux couleurs de votre thème.
        </p>

        {/* Print type selector */}
        <div className="mt-4 flex flex-col gap-2">
          {printTypes.map((pt) => (
            <button
              key={pt.key}
              type="button"
              onClick={() => setPrintType(pt.key)}
              className={`flex items-center gap-3 rounded-feuille border-2 px-4 py-3 text-left transition ${
                printType === pt.key
                  ? "border-framboise-500 bg-framboise-500/5"
                  : "border-v3-border bg-white hover:border-v3-border-soft"
              }`}
            >
              <pt.icon className={`size-5 ${printType === pt.key ? "text-framboise-500" : "text-v3-muted-light"}`} />
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-bold">{pt.label}</p>
                <p className="text-[12px] text-v3-muted">{pt.desc}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Options */}
        <div className="mt-4 rounded-feuille border border-v3-border bg-white px-4 py-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-v3-muted">Options</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[14px] font-bold">Afficher le nombre de personnes</span>
            <div
              className={`relative h-6 w-11 cursor-pointer rounded-pilule transition ${
                showPersonCount ? "bg-framboise-500" : "bg-v3-border-soft"
              }`}
              onClick={() => setShowPersonCount(!showPersonCount)}
            >
              <div
                className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-transform ${
                  showPersonCount ? "translate-x-[22px]" : "translate-x-0.5"
                }`}
              />
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="mt-4 overflow-hidden rounded-feuille border border-v3-border-soft bg-white shadow-sm">
          <div className="max-h-[50dvh] overflow-y-auto p-4" ref={printRef}>
            {printType === "alphabetical" && (
              <AlphabeticalPreview data={data} eventDate={eventDate} showPersonCount={showPersonCount} />
            )}
            {printType === "floor" && (
              <FloorListPreview data={data} eventDate={eventDate} showPersonCount={showPersonCount} />
            )}
            {printType === "cards" && (
              <CardsPreview data={data} />
            )}
            {printType === "poster" && (
              <PosterPreview data={data} eventDate={eventDate} />
            )}
          </div>
        </div>

        <p className="mt-3 rounded-[16px] bg-v3-bg px-4 py-2.5 text-[12px] text-v3-muted">
          Le PDF se met à jour tant que le plan change. Imprimez la veille de l'événement.
        </p>
      </div>
    </div>
  );
}

function AlphabeticalPreview({
  data,
  eventDate,
  showPersonCount,
}: {
  data: PrintData;
  eventDate: string;
  showPersonCount: boolean;
}) {
  return (
    <div>
      <div className="header">
        <p className="kicker">
          {eventLabel(data.family, data.title)} · {eventDate}
        </p>
        <h1>Trouvez votre table</h1>
      </div>
      <table>
        <thead>
          <tr>
            <th>Nom</th>
            {showPersonCount && <th style={{ textAlign: "center" }}>Pers.</th>}
            <th style={{ textAlign: "right" }}>Table</th>
          </tr>
        </thead>
        <tbody>
          {data.alphabetical.map((g, i) => (
            <tr key={i}>
              <td style={{ fontSize: "13px", fontWeight: 600 }}>{g.name}</td>
              {showPersonCount && <td style={{ textAlign: "center", fontSize: "13px" }}>{g.personCount}</td>}
              <td style={{ textAlign: "right", fontSize: "13px", fontWeight: 700 }}>
                {g.tableNumber === 0 ? "Honneur" : g.tableNumber}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FloorListPreview({
  data,
  eventDate,
  showPersonCount,
}: {
  data: PrintData;
  eventDate: string;
  showPersonCount: boolean;
}) {
  return (
    <div>
      <div className="header">
        <p className="kicker">{eventLabel(data.family, data.title)} · {eventDate}</p>
        <h1>Plan par table</h1>
      </div>
      {data.tables.map((t) => (
        <div key={t.number} style={{ marginBottom: "16px", breakInside: "avoid" }}>
          <p style={{ fontSize: "14px", fontWeight: 800, borderBottom: "2px solid #201A1C", paddingBottom: "4px" }}>
            Table {t.number} — {t.name} ({t.guests.length}/{t.capacity})
          </p>
          <ul style={{ listStyle: "none", padding: "4px 0" }}>
            {t.guests.map((g, i) => (
              <li key={i} style={{ fontSize: "13px", padding: "2px 0", display: "flex", justifyContent: "space-between" }}>
                <span>{g.name}</span>
                {showPersonCount && <span style={{ color: "#888" }}>{g.personCount} pers.</span>}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function CardsPreview({ data }: { data: PrintData }) {
  return (
    <div className="grid" style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "12px" }}>
      {data.tables.map((t) => (
        <div key={t.number} className="table-card" style={{ border: "2px solid #201A1C", borderRadius: "12px", padding: "16px", textAlign: "center", breakInside: "avoid" }}>
          <p style={{ fontSize: "32px", fontWeight: 800 }}>{t.number}</p>
          <p style={{ fontFamily: "'Fraunces', serif", fontSize: "16px", marginTop: "4px" }}>{t.name}</p>
        </div>
      ))}
    </div>
  );
}

function PosterPreview({
  data,
  eventDate,
}: {
  data: PrintData;
  eventDate: string;
}) {
  const tableUrl = data.slug ? `moninvit.com/table/${data.slug}` : "";

  return (
    <div style={{ textAlign: "center", padding: "20px" }}>
      <p style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.15em", color: "#888" }}>
        {posterKicker(data.family)}
      </p>
      <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: "28px", marginTop: "8px" }}>{data.title}</h1>
      <p style={{ fontSize: "13px", fontWeight: 700, marginTop: "4px" }}>
        {eventDate}{data.city ? ` · ${data.city}` : ""}
      </p>
      <div style={{ width: "60px", height: "1px", background: "#ccc", margin: "16px auto" }} />
      <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "24px" }}>Trouvez votre table</h2>
      <p style={{ fontSize: "13px", color: "#666", marginTop: "4px" }}>
        Scannez le code avec l'appareil photo de votre téléphone
      </p>

      {/* QR placeholder */}
      <div style={{
        width: "180px",
        height: "180px",
        margin: "20px auto",
        border: "2px solid #201A1C",
        borderRadius: "12px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "11px",
        color: "#888",
      }}>
        QR Code
      </div>

      <div style={{ display: "flex", justifyContent: "center", gap: "24px", marginTop: "16px" }}>
        {[
          { n: "1", l: "Ouvrez l'appareil photo" },
          { n: "2", l: "Visez le code" },
          { n: "3", l: "Tapez votre nom" },
        ].map((s) => (
          <div key={s.n} style={{ textAlign: "center" }}>
            <p style={{ fontFamily: "'Fraunces', serif", fontSize: "20px", color: "#8B4513" }}>{s.n}</p>
            <p style={{ fontSize: "11px", maxWidth: "80px" }}>{s.l}</p>
          </div>
        ))}
      </div>

      {tableUrl && (
        <p style={{ fontSize: "12px", marginTop: "16px" }}>
          Ou rendez-vous sur <strong>{tableUrl}</strong>
        </p>
      )}
    </div>
  );
}
