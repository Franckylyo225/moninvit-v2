import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Download } from "lucide-react";
import { getAdminCohorts } from "@/lib/admin-v3.functions";
import { familyLabel } from "@/components/admin3/families";
import {
  BarRow,
  Card,
  Donut,
  Empty,
  Kpi,
  LineChart,
  PageHead,
  Seg,
  downloadCsv,
  fmtF,
  fmtN,
  fmtPct,
} from "@/components/admin3/ui";

export const Route = createFileRoute("/admin/cohortes")({
  head: () => ({ meta: [{ title: "Cohortes et fidélité — Admin MonInvit" }] }),
  component: Cohortes,
});

type Data = Awaited<ReturnType<typeof getAdminCohorts>>;
type Span = "6" | "12" | "all";
type View = "active" | "published" | "paid";

const VIEWS: Record<View, { label: string; sub: string }> = {
  active: {
    label: "Activité",
    sub: "part des comptes encore actifs ce mois-là, ou plus tard",
  },
  published: {
    label: "Publication",
    sub: "part des comptes qui ont publié une page, en cumulé",
  },
  paid: { label: "Achat", sub: "part des comptes qui ont payé, en cumulé" },
};
/** Sous ce nombre de comptes, un seul de plus ou de moins change le pourcentage. */
const SMALL = 30;

const share = (a: number, b: number) => (b > 0 ? (a / b) * 100 : null);
const plural = (n: number, word: string) => `${fmtN(n)} ${word}${n > 1 ? "s" : ""}`;
const monthName = (key: string, month: "short" | "long" = "short") =>
  new Date(`${key}-01T00:00:00Z`).toLocaleDateString("fr-FR", {
    month,
    year: "numeric",
    timeZone: "UTC",
  });
const inTime = (days: number | null) =>
  days == null
    ? "—"
    : days < 60
      ? plural(Math.round(days), "jour")
      : `${(days / 30.44).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} mois`;

function Cohortes() {
  const load = useServerFn(getAdminCohorts);
  const [span, setSpan] = useState<Span>("12");
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["admin", "cohortes", span],
    queryFn: () => load({ data: { months: span === "6" ? 6 : span === "12" ? 12 : null } }),
  });

  const exportCsv = () => {
    if (!data) return;
    const width = Math.max(1, ...data.cohorts.map((c) => c.active.length));
    const months = Array.from({ length: width }, (_, i) => `M${i}`);
    downloadCsv("cohortes.csv", [
      ["Mesure", "Mois d'inscription", "Comptes", ...months],
      ...(["active", "published", "paid", "revenue"] as const).flatMap((k) =>
        data.cohorts.map((c) => [
          k === "revenue" ? "Encaissé cumulé (F)" : `${VIEWS[k].label} (comptes)`,
          c.month,
          c.accounts,
          ...months.map((_, i) => c[k][i] ?? ""),
        ]),
      ),
    ]);
  };

  return (
    <>
      <PageHead eyebrow="Analyse · par mois d'inscription" title="Cohortes et fidélité">
        <Seg<Span>
          label="Comptes créés depuis"
          options={[
            { value: "6", label: "6 mois" },
            { value: "12", label: "12 mois" },
            { value: "all", label: "Tout" },
          ]}
          value={span}
          onChange={setSpan}
        />
        <button type="button" className="bt" onClick={exportCsv} disabled={!data?.accounts}>
          <Download size={16} aria-hidden="true" /> Exporter
        </button>
      </PageHead>
      {isError ? (
        <Card>
          <Empty>
            Les chiffres n'ont pas pu être chargés.{" "}
            <button type="button" className="bt sm" onClick={() => void refetch()}>
              Réessayer
            </button>
          </Empty>
        </Card>
      ) : isPending ? (
        <div className="g c4" aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="card" style={{ height: 120, opacity: 0.6 }} />
          ))}
        </div>
      ) : (
        <Body d={data} />
      )}
    </>
  );
}

function Body({ d }: { d: Data }) {
  const [view, setView] = useState<View>("active");
  const paying = d.cohorts
    .filter((c) => c.revenue.length > 1 && c.revenue.some((v) => v > 0))
    .slice(-3);
  const width = Math.max(1, ...paying.map((c) => c.revenue.length));
  const colors = ["#C9BFB8", "#16110F", "#E82050"].slice(-Math.max(1, paying.length));
  const sizes = [
    { label: "Un événement", value: d.sizes.one, color: "#C9BFB8" },
    { label: "2 événements", value: d.sizes.two, color: "#F3A9BB" },
    { label: "3 et plus", value: d.sizes.more, color: "#E82050" },
    { label: "Aucun événement", value: d.sizes.none, color: "#EDE6E0" },
  ];

  return (
    <>
      <div className="g c4">
        <Kpi
          label="Reviennent créer"
          value={fmtPct(share(d.returned, d.withEvent))}
          foot={`${fmtN(d.returned)} sur ${plural(d.withEvent, "compte")} avec un événement`}
        />
        <Kpi
          label="Dépense par cliente qui paie"
          value={d.payers ? fmtF(d.revenue / d.payers) : "—"}
          foot={d.payers ? plural(d.payers, "cliente") : "aucun paiement"}
        />
        <Kpi
          label="Délai avant un nouvel événement"
          value={inTime(d.returnDelay)}
          foot={d.returned ? "médiane, depuis le premier" : "aucun retour pour l'instant"}
        />
        <Kpi
          label="Comptes entreprise"
          value={fmtN(d.companies)}
          foot={d.companies ? `${fmtN(d.companiesAgain)} avec plusieurs événements` : "aucun"}
        />
      </div>

      <div className="g">
        <Card
          title="Rétention par cohorte"
          sub={VIEWS[view].sub}
          right={
            <Seg<View>
              label="Mesure"
              options={(Object.keys(VIEWS) as View[]).map((v) => ({
                value: v,
                label: VIEWS[v].label,
              }))}
              value={view}
              onChange={setView}
            />
          }
        >
          {d.cohorts.length === 0 ? (
            <Empty>Aucun compte créé sur la période.</Empty>
          ) : (
            <Grid cohorts={d.cohorts} view={view} />
          )}
        </Card>
      </div>

      <div
        className="g"
        style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))" }}
      >
        <Card
          title="Encaissé par compte"
          sub="cumulé depuis l'inscription"
          right={
            paying.length ? (
              <div className="lg">
                {paying.map((c, i) => (
                  <span key={c.month}>
                    <i style={{ background: colors[i] }} />
                    {monthName(c.month)}
                  </span>
                ))}
              </div>
            ) : null
          }
        >
          {paying.length === 0 ? (
            <Empty>Pas encore de paiement sur plus d'un mois pour ces comptes.</Empty>
          ) : (
            <>
              <LineChart
                series={paying.map((c, i) => ({
                  name: `Inscrits en ${monthName(c.month, "long")}`,
                  values: c.revenue.map((v) => v / c.accounts),
                  color: colors[i],
                }))}
                labels={Array.from({ length: Math.max(2, width) }, (_, i) => `M${i}`)}
                yFormat={fmtF}
                area={false}
              />
              <Note>
                Moyenne sur tous les comptes du mois, y compris ceux qui n'ont pas payé. M0 est le
                mois d'inscription.
              </Note>
            </>
          )}
        </Card>

        <Card title="Événement suivant" sub="après le premier">
          {d.next.length === 0 ? (
            <Empty>Personne n'a encore créé de nouvel événement après un mois.</Empty>
          ) : (
            <>
              {d.next.map((p) => (
                <BarRow
                  key={`${p.from}-${p.to}`}
                  label={`${familyLabel(p.from)} → ${familyLabel(p.to)}`}
                  sub={`${fmtN(p.n)} sur ${plural(p.of, "compte")}`}
                  value={p.n}
                  max={p.of}
                  color="#E82050"
                  right={fmtPct(share(p.n, p.of))}
                />
              ))}
            </>
          )}
          <Note>
            Un événement créé au moins 30 jours après le premier. Avant, c'est le plus souvent un
            essai.
          </Note>
        </Card>
      </div>

      <div className="g c2">
        <Card title="Comptes par nombre d'événements" sub="brouillons compris">
          {d.accounts === 0 ? (
            <Empty>Aucun compte créé sur la période.</Empty>
          ) : (
            <div className="row" style={{ gap: 22, flexWrap: "wrap" }}>
              <Donut
                parts={sizes}
                center={fmtN(d.accounts)}
                sub={d.accounts > 1 ? "comptes" : "compte"}
              />
              <div className="lg" style={{ flexDirection: "column", gap: 10 }}>
                {sizes.map((s) => (
                  <span key={s.label}>
                    <i style={{ background: s.color }} />
                    {s.label} · {fmtN(s.value)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Card>
        <section className="card" style={{ background: "#16110F", color: "#fff" }}>
          <div className="eb" style={{ color: "rgba(255,255,255,.72)" }}>
            À relancer · tous les comptes
          </div>
          <h3
            style={{
              margin: "10px 0 8px",
              fontSize: 21,
              fontWeight: 800,
              lineHeight: 1.25,
              color: "#fff",
            }}
          >
            {d.idle === 0
              ? "Personne à relancer pour l'instant."
              : d.idle === 1
                ? "Une cliente a fêté son événement et n'a rien préparé depuis."
                : `${fmtN(d.idle)} clientes ont fêté leur événement et n'ont rien préparé depuis.`}
          </h3>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: "rgba(255,255,255,.8)" }}>
            Page publiée, date passée, aucun autre événement en cours ni créé depuis. Hommages non
            comptés.
          </p>
        </section>
      </div>
    </>
  );
}

/** Une ligne par mois d'inscription, une colonne par mois écoulé. */
function Grid({ cohorts, view }: { cohorts: Data["cohorts"]; view: View }) {
  const width = Math.max(...cohorts.map((c) => c.active.length));
  const parts = cohorts.map((c) => c[view].map((v) => (v / c.accounts) * 100));
  const top = view === "active" ? 100 : Math.max(1, ...parts.flat());
  return (
    <>
      <div style={{ overflowX: "auto" }}>
        <table
          className="num"
          style={{ width: "100%", borderCollapse: "separate", borderSpacing: 4, fontSize: 13 }}
        >
          <thead>
            <tr className="mut" style={{ fontSize: 11.5 }}>
              <th scope="col" style={{ textAlign: "left", padding: "4px 8px" }}>
                Inscription
              </th>
              <th scope="col" style={{ textAlign: "right", padding: "4px 8px" }}>
                Comptes
              </th>
              {Array.from({ length: width }, (_, i) => (
                <th key={i} scope="col" style={{ minWidth: 54 }}>
                  M{i}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cohorts.map((c, r) => (
              <tr key={c.month}>
                <th
                  scope="row"
                  style={{ textAlign: "left", padding: "0 8px", whiteSpace: "nowrap" }}
                >
                  {monthName(c.month)}
                </th>
                <td style={{ textAlign: "right", padding: "0 8px" }}>{fmtN(c.accounts)}</td>
                {Array.from({ length: width }, (_, i) => {
                  const v = parts[r][i];
                  if (v == null)
                    return <td key={i} style={{ background: "#F6F3EF", borderRadius: 10 }} />;
                  const strong = v / top;
                  return (
                    <td
                      key={i}
                      title={`${fmtN(c[view][i])} sur ${plural(c.accounts, "compte")}`}
                      style={{
                        height: 38,
                        textAlign: "center",
                        fontWeight: 700,
                        borderRadius: 10,
                        background: v
                          ? `color-mix(in srgb, #D91C48 ${Math.round(10 + strong * 90)}%, #fff)`
                          : "#F6F3EF",
                        color: strong > 0.88 ? "#fff" : "#16110F",
                      }}
                    >
                      {v > 0 && v < 1 ? "< 1 %" : fmtPct(v, 0)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Note>
        M0 est le mois d'inscription ; le mois en cours n'est pas terminé.
        {cohorts.some((c) => c.accounts < SMALL)
          ? ` Les mois de moins de ${SMALL} comptes varient beaucoup : lisez-les avec prudence.`
          : ""}
      </Note>
    </>
  );
}

const Note = ({ children }: { children: React.ReactNode }) => (
  <p className="mut" style={{ margin: "12px 0 0", fontSize: 12.5, lineHeight: 1.5 }}>
    {children}
  </p>
);
