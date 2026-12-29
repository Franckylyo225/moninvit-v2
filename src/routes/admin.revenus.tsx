import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { listPayments } from "@/lib/admin.functions";
import { FAMILY_COLOR, FAMILY_ORDER, familyLabel } from "@/components/admin3/families";
import {
  BarRow,
  Card,
  Empty,
  Kpi,
  PageHead,
  PeriodSeg,
  downloadCsv,
  fmtCompact,
  fmtF,
  fmtN,
  fmtPct,
  type PeriodDays,
} from "@/components/admin3/ui";

export const Route = createFileRoute("/admin/revenus")({
  component: AdminRevenue,
});

type Row = Awaited<ReturnType<typeof listPayments>>[number];
const DAY = 86_400_000;

const isUpgrade = (p: Row) => p.kind === "upgrade";
const at = (p: Row) => new Date(p.confirmed_at ?? p.created_at ?? 0).getTime();

const SERIES = [
  { key: "standard", label: "Standard", color: "#16110F" },
  { key: "premium", label: "Premium", color: "#E82050" },
  { key: "upgrade", label: "Passages en Premium", color: "#F3A9BB" },
] as const;
type SeriesKey = (typeof SERIES)[number]["key"];
const seriesOf = (p: Row): SeriesKey => (isUpgrade(p) ? "upgrade" : p.tier === "premium" ? "premium" : "standard");

function AdminRevenue() {
  const fetchPayments = useServerFn(listPayments);
  const { data, isLoading } = useQuery({ queryKey: ["admin", "payments"], queryFn: () => fetchPayments() });
  const [days, setDays] = useState<PeriodDays>(90);

  const paid = useMemo(() => (data ?? []).filter((p) => p.status === "success"), [data]);
  const now = Date.now();
  const cur = paid.filter((p) => at(p) >= now - days * DAY);
  const prev = paid.filter((p) => at(p) >= now - 2 * days * DAY && at(p) < now - days * DAY);
  const sum = (rows: Row[]) => rows.reduce((a, p) => a + p.amount_xof, 0);
  const delta = (a: number, b: number) => (b > 0 ? ((a - b) / b) * 100 : null);

  const cash = sum(cur);
  const upgrades = cur.filter(isUpgrade);
  const discounts = cur.reduce((a, p) => a + p.discount, 0);
  const promoUses = cur.filter((p) => p.promo_code).length;

  // Encaissé par semaine (ou par mois sur 12 mois), empilé par offre.
  const buckets = useMemo(() => {
    const monthly = days >= 365;
    const n = monthly ? 12 : Math.ceil(days / 7);
    const out: { label: string; v: Record<SeriesKey, number> }[] = [];
    const ref = new Date();
    for (let i = 0; i < n; i++) {
      let from: number, to: number, label: string;
      if (monthly) {
        const m = new Date(ref.getFullYear(), ref.getMonth() - (n - 1 - i), 1);
        from = m.getTime();
        to = new Date(m.getFullYear(), m.getMonth() + 1, 1).getTime();
        label = m.toLocaleDateString("fr-FR", { month: "short" });
      } else {
        to = now - (n - 1 - i) * 7 * DAY;
        from = to - 7 * DAY;
        label = new Date(from + DAY).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
      }
      const v = { standard: 0, premium: 0, upgrade: 0 };
      for (const p of paid) {
        const t = at(p);
        if (t >= from && t < to) v[seriesOf(p)] += p.amount_xof;
      }
      out.push({ label, v });
    }
    return out;
  }, [paid, days, now]);

  const byFamily = useMemo(() => {
    const rows = FAMILY_ORDER.map((f) => {
      const ps = cur.filter((p) => !isUpgrade(p) && (p.family ?? "autres") === f);
      const std = ps.filter((p) => p.tier !== "premium").length;
      const prem = ps.filter((p) => p.tier === "premium").length;
      const total = sum(ps);
      return { f, std, prem, total, avg: ps.length ? total / ps.length : null, share: ps.length ? (prem / ps.length) * 100 : null };
    });
    return rows;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur]);
  const totals = {
    std: byFamily.reduce((a, r) => a + r.std, 0),
    prem: byFamily.reduce((a, r) => a + r.prem, 0),
  };

  const byMethod = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of cur) {
      const k = p.method === "mobile_money" ? "Mobile Money" : p.method === "card" ? "Carte bancaire" : p.method ?? "Non précisé";
      m.set(k, (m.get(k) ?? 0) + p.amount_xof);
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [cur]);

  const exportCsv = () =>
    downloadCsv("revenus.csv", [
      ["Date", "Événement", "Famille", "Type", "Offre", "Montant (F)", "Remise (F)", "Code promo"],
      ...cur.map((p) => [
        new Date(at(p)).toLocaleDateString("fr-FR"),
        p.couple,
        familyLabel(p.family),
        isUpgrade(p) ? "Passage en Premium" : "Publication",
        p.tier ?? "",
        p.amount_xof,
        p.discount,
        p.promo_code ?? "",
      ]),
    ]);

  const max = Math.max(1, ...buckets.map((b) => b.v.standard + b.v.premium + b.v.upgrade));

  return (
    <>
      <PageHead eyebrow="Analyse · montants réellement encaissés, figés au paiement" title="Revenus">
        <PeriodSeg value={days} onChange={setDays} />
        <button type="button" className="bt" onClick={exportCsv} disabled={!cur.length}>
          <Download size={16} aria-hidden="true" /> Exporter
        </button>
      </PageHead>

      <div className="g c5">
        <Kpi label="Encaissé" value={isLoading ? "…" : fmtF(cash)} delta={delta(cash, sum(prev))} foot={`${fmtN(cur.length)} paiements`} />
        <Kpi label="Rythme annuel" value={fmtF((cash / days) * 365)} foot="au rythme de la période" />
        <Kpi
          label="Passages en Premium"
          value={fmtF(sum(upgrades))}
          delta={delta(sum(upgrades), sum(prev.filter(isUpgrade)))}
          foot={`${fmtN(upgrades.length)} pages`}
        />
        <Kpi label="Remises accordées" value={fmtF(discounts)} foot={`${fmtN(promoUses)} codes promo utilisés`} />
        <Kpi
          label="Part de Premium"
          value={fmtPct(totals.std + totals.prem ? (totals.prem / (totals.std + totals.prem)) * 100 : null, 0)}
          foot="des publications payées"
        />
      </div>

      <Card
        title={days >= 365 ? "Encaissé par mois" : "Encaissé par semaine"}
        sub="en F CFA"
        right={
          <div className="lg">
            {SERIES.map((s) => (
              <span key={s.key}>
                <i style={{ background: s.color }} />
                {s.label}
              </span>
            ))}
          </div>
        }
        className="mb"
      >
        {max <= 1 ? (
          <Empty>Aucun paiement encaissé sur la période.</Empty>
        ) : (
          <StackedBars buckets={buckets} max={max} />
        )}
      </Card>
      <div style={{ height: 16 }} />

      <Card title="Par famille et par niveau" sub="publications payées sur la période, hors passages en Premium">
        <div style={{ overflowX: "auto" }}>
          <table className="tb">
            <thead>
              <tr>
                <th>Famille</th>
                <th className="r">Standard</th>
                <th className="r">Premium</th>
                <th className="r">Encaissé</th>
                <th className="r">Panier moyen</th>
                <th>Part de Premium</th>
              </tr>
            </thead>
            <tbody>
              {byFamily.map((r) => (
                <tr key={r.f}>
                  <td>
                    <span className="row" style={{ gap: 8, fontWeight: 700 }}>
                      <i style={{ width: 10, height: 10, borderRadius: 3, background: FAMILY_COLOR[r.f] }} aria-hidden="true" />
                      {familyLabel(r.f)}
                    </span>
                  </td>
                  <td className="r">{r.std || "—"}</td>
                  <td className="r">{r.prem || "—"}</td>
                  <td className="r" style={{ fontWeight: 800 }}>
                    {r.total ? fmtF(r.total) : "—"}
                  </td>
                  <td className="r">{fmtF(r.avg)}</td>
                  <td>
                    {r.share == null ? (
                      <span className="mut">—</span>
                    ) : (
                      <div className="row" style={{ gap: 8 }}>
                        <div className="bar" style={{ width: 70 }}>
                          <i style={{ width: `${r.share}%`, background: "#E82050" }} />
                        </div>
                        <b style={{ fontSize: 13 }}>{fmtPct(r.share, 0)}</b>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              <tr>
                <td>
                  <span className="row" style={{ gap: 8, fontWeight: 700 }}>
                    <i style={{ width: 10, height: 10, borderRadius: 3, background: "#F3A9BB" }} aria-hidden="true" />
                    Passages en Premium
                  </span>
                </td>
                <td className="r">—</td>
                <td className="r">{upgrades.length || "—"}</td>
                <td className="r" style={{ fontWeight: 800 }}>
                  {upgrades.length ? fmtF(sum(upgrades)) : "—"}
                </td>
                <td className="r">{upgrades.length ? fmtF(sum(upgrades) / upgrades.length) : "—"}</td>
                <td />
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td>Total</td>
                <td className="r">{fmtN(totals.std)}</td>
                <td className="r">{fmtN(totals.prem + upgrades.length)}</td>
                <td className="r">{fmtF(cash)}</td>
                <td className="r">{cur.length ? fmtF(cash / cur.length) : "—"}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>
      <div style={{ height: 16 }} />

      <div className="g c2">
        <Card title="Moyens de paiement" sub="part de l'encaissé">
          {byMethod.length === 0 ? (
            <Empty>Aucun paiement sur la période.</Empty>
          ) : (
            byMethod.map(([k, v]) => (
              <BarRow key={k} label={k} value={v} max={cash} color="#16110F" right={fmtPct((v / cash) * 100, 0)} />
            ))
          )}
        </Card>
        <Card title="Codes promo" sub="sur la période">
          {promoUses === 0 ? (
            <Empty>Aucun code promo utilisé sur la période.</Empty>
          ) : (
            [...new Set(cur.filter((p) => p.promo_code).map((p) => p.promo_code as string))].map((code) => {
              const ps = cur.filter((p) => p.promo_code === code);
              return (
                <BarRow
                  key={code}
                  label={code}
                  sub={`${fmtN(ps.length)} utilisations`}
                  value={ps.reduce((a, p) => a + p.discount, 0)}
                  max={discounts}
                  color="#E82050"
                  right={fmtF(ps.reduce((a, p) => a + p.discount, 0))}
                />
              );
            })
          )}
        </Card>
      </div>
    </>
  );
}

function StackedBars({ buckets, max }: { buckets: { label: string; v: Record<SeriesKey, number> }[]; max: number }) {
  const W = 1000;
  const H = 260;
  const pad = { l: 48, r: 8, t: 10, b: 28 };
  const bw = (W - pad.l - pad.r) / buckets.length;
  const y = (v: number) => (v / max) * (H - pad.t - pad.b);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((k) => k * max);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Encaissé empilé par offre">
      {ticks.map((t) => {
        const yy = H - pad.b - y(t);
        return (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={yy} y2={yy} stroke="#EEE8E3" />
            <text x={pad.l - 8} y={yy + 4} textAnchor="end" fontSize="11" fill="#8A807B">
              {fmtCompact(t)}
            </text>
          </g>
        );
      })}
      {buckets.map((b, i) => {
        let acc = 0;
        const x = pad.l + i * bw + bw * 0.2;
        const total = b.v.standard + b.v.premium + b.v.upgrade;
        return (
          <g key={i}>
            <title>{`${b.label} : ${fmtF(total)}`}</title>
            {SERIES.map((s) => {
              const h = y(b.v[s.key]);
              const yy = H - pad.b - acc - h;
              acc += h;
              return h > 0 ? <rect key={s.key} x={x} y={yy} width={bw * 0.6} height={h} fill={s.color} rx={3} /> : null;
            })}
            <text x={x + bw * 0.3} y={H - 8} textAnchor="middle" fontSize="11" fill="#8A807B">
              {b.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
