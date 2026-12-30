import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { listPayments } from "@/lib/admin.functions";
import { familyLabel } from "@/components/admin3/families";
import {
  Bars,
  BarRow,
  Card,
  Empty,
  Kpi,
  PageHead,
  Pager,
  PeriodSeg,
  Pill,
  downloadCsv,
  fmtF,
  fmtN,
  fmtPct,
  type PeriodDays,
} from "@/components/admin3/ui";

export const Route = createFileRoute("/admin/payments")({
  component: AdminPayments,
});

type Row = Awaited<ReturnType<typeof listPayments>>[number];
type Tab = "all" | "success" | "pending" | "failed";

const DAY = 86_400_000;
const PAGE = 15;

const METHOD_LABEL: Record<string, string> = {
  mobile_money: "Mobile Money",
  card: "Carte",
  bank: "Virement",
  bank_transfer: "Virement",
  wave: "Wave",
  orange_money: "Orange Money",
  mtn_momo: "MTN MoMo",
  moov_money: "Moov Money",
  ussd: "USSD",
  cash: "Espèces",
  manual: "Manuel",
};
const methodLabel = (m: string | null) => (m ? (METHOD_LABEL[m] ?? m) : "Non précisé");

const KIND_LABEL: Record<string, string> = {
  publication: "Publication",
  upgrade: "Passage en Premium",
  addon_guestbook: "Livre d'or",
};

function StatusPill({ s }: { s: string }) {
  if (s === "success") return <Pill tone="gr" dot>Payé</Pill>;
  if (s === "pending") return <Pill tone="am" dot>En attente</Pill>;
  if (s === "failed") return <Pill tone="rd" dot>Échoué</Pill>;
  if (s === "abandoned") return <Pill tone="gy" dot>Abandonné</Pill>;
  if (s === "refunded") return <Pill tone="gy" dot>Remboursé</Pill>;
  return <Pill tone="gy">{s}</Pill>;
}

const REFUND_REASON: Record<string, string> = {
  already_owned: "offre déjà active",
  offer_changed: "offre changée entre-temps",
  family_changed: "type d'événement changé",
  event_deleted: "événement supprimé",
};
const refundReason = (r: string | null) => REFUND_REASON[r ?? ""] ?? "montant non conforme";

const maskRef = (r: string | null) => (r ? `••••${r.slice(-5).toUpperCase()}` : "—");
const when = (d: string | null) =>
  d
    ? new Date(d).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).replace(":", " h ")
    : "—";

function AdminPayments() {
  const fetchPayments = useServerFn(listPayments);
  const { data, isLoading } = useQuery({ queryKey: ["admin", "payments"], queryFn: () => fetchPayments() });
  const [days, setDays] = useState<PeriodDays>(30);
  const [tab, setTab] = useState<Tab>("all");
  const [page, setPage] = useState(0);

  const all = data ?? [];
  const since = Date.now() - days * DAY;
  const prevSince = since - days * DAY;
  const inPeriod = useMemo(() => all.filter((p) => p.created_at && new Date(p.created_at).getTime() >= since), [all, since]);
  const inPrev = useMemo(
    () =>
      all.filter((p) => {
        const t = p.created_at ? new Date(p.created_at).getTime() : 0;
        return t >= prevSince && t < since;
      }),
    [all, prevSince, since],
  );

  const stats = (rows: Row[]) => {
    const ok = rows.filter((p) => p.status === "success");
    const closed = rows.filter((p) => p.status !== "pending");
    return {
      ok: ok.length,
      cash: ok.reduce((a, p) => a + p.amount_xof, 0),
      pending: rows.filter((p) => p.status === "pending"),
      failed: rows.filter((p) => p.status === "failed" || p.status === "abandoned").length,
      rate: closed.length ? (ok.length / closed.length) * 100 : null,
      tries: rows.length,
    };
  };
  const cur = stats(inPeriod);
  const prev = stats(inPrev);
  const delta = (a: number, b: number) => (b > 0 ? ((a - b) / b) * 100 : null);
  const toRefund = inPeriod.filter((p) => p.to_refund);
  const pendingOld = all.filter((p) => p.status === "pending" && p.created_at && Date.now() - new Date(p.created_at).getTime() > 2 * DAY);

  // Encaissé par jour sur la période (12 mois : par mois).
  const series = useMemo(() => {
    if (days >= 365) {
      const now = new Date();
      const months = Array.from({ length: 12 }, (_, i) => new Date(now.getFullYear(), now.getMonth() - 11 + i, 1));
      return {
        labels: months.map((m) => m.toLocaleDateString("fr-FR", { month: "short" })),
        values: months.map((m) =>
          all
            .filter((p) => {
              if (p.status !== "success") return false;
              const d = new Date(p.confirmed_at ?? p.created_at ?? 0);
              return d.getFullYear() === m.getFullYear() && d.getMonth() === m.getMonth();
            })
            .reduce((a, p) => a + p.amount_xof, 0),
        ),
      };
    }
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const daysArr = Array.from({ length: days }, (_, i) => new Date(start.getTime() - (days - 1 - i) * DAY));
    return {
      labels: daysArr.map((d) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })),
      values: daysArr.map((d) =>
        all
          .filter((p) => {
            if (p.status !== "success") return false;
            const t = new Date(p.confirmed_at ?? p.created_at ?? 0);
            t.setHours(0, 0, 0, 0);
            return t.getTime() === d.getTime();
          })
          .reduce((a, p) => a + p.amount_xof, 0),
      ),
    };
  }, [all, days]);

  const byMethod = useMemo(() => {
    const m = new Map<string, { ok: number; total: number; cash: number }>();
    for (const p of inPeriod) {
      const k = methodLabel(p.method);
      const v = m.get(k) ?? { ok: 0, total: 0, cash: 0 };
      v.total++;
      if (p.status === "success") {
        v.ok++;
        v.cash += p.amount_xof;
      }
      m.set(k, v);
    }
    return [...m.entries()].sort((a, b) => b[1].total - a[1].total);
  }, [inPeriod]);

  const byKind = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of inPeriod) if (p.status === "success") m.set(p.kind ?? "publication", (m.get(p.kind ?? "publication") ?? 0) + p.amount_xof);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [inPeriod]);

  const list = useMemo(
    () =>
      inPeriod.filter((p) =>
        tab === "all"
          ? true
          : tab === "failed"
            ? p.status === "failed" || p.status === "abandoned"
            : p.status === tab,
      ),
    [inPeriod, tab],
  );
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const pg = Math.min(page, pages - 1);
  const slice = list.slice(pg * PAGE, pg * PAGE + PAGE);

  const exportCsv = () =>
    downloadCsv("paiements.csv", [
      ["Date", "Événement", "Famille", "Type", "Offre", "Montant (F)", "Moyen", "Statut", "À rembourser", "Référence", "Reçu", "E-mail"],
      ...list.map((p) => [
        p.created_at ? new Date(p.created_at).toLocaleString("fr-FR") : "",
        p.couple,
        familyLabel(p.family),
        KIND_LABEL[p.kind ?? ""] ?? p.kind ?? "",
        p.tier ?? "",
        p.amount_xof,
        methodLabel(p.method),
        p.status,
        p.to_refund ? refundReason(p.refund_reason) : "",
        p.reference ?? "",
        p.receipt_number ?? "",
        p.owner_email ?? "",
      ]),
    ]);

  return (
    <>
      <PageHead eyebrow="Montants figés au paiement" title="Paiements">
        <PeriodSeg
          value={days}
          onChange={(v) => {
            setDays(v);
            setPage(0);
          }}
        />
        <button type="button" className="bt" onClick={exportCsv} disabled={!list.length}>
          <Download size={16} aria-hidden="true" /> Exporter
        </button>
      </PageHead>

      <div className="g c5">
        <Kpi
          label="Encaissé"
          value={isLoading ? "…" : fmtF(cur.cash)}
          delta={delta(cur.cash, prev.cash)}
          foot={`vs ${fmtF(prev.cash)}`}
        />
        <Kpi label="Paiements réussis" value={fmtN(cur.ok)} delta={delta(cur.ok, prev.ok)} foot={`${fmtN(cur.tries)} tentatives`} />
        <Kpi
          label="Taux de réussite"
          value={fmtPct(cur.rate, 1)}
          delta={cur.rate != null && prev.rate != null ? cur.rate - prev.rate : null}
          deltaUnit="pts"
          foot="hors paiements en cours"
        />
        <Kpi
          label="En attente"
          value={fmtN(cur.pending.length)}
          foot={`${fmtF(cur.pending.reduce((a, p) => a + p.amount_xof, 0))} non confirmés`}
        />
        <Kpi label="Panier moyen" value={cur.ok ? fmtF(cur.cash / cur.ok) : "—"} foot="par paiement réussi" />
      </div>

      {toRefund.length > 0 ? (
        <div className="card tint ins" style={{ marginBottom: 16 }} role="status">
          <span className="ic" aria-hidden="true">
            !
          </span>
          <div>
            <b>
              {fmtN(toRefund.length)} paiement{toRefund.length > 1 ? "s" : ""} à rembourser
            </b>
            <div style={{ fontWeight: 500 }}>
              Paystack a encaissé, mais aucune offre n'a été accordée. Remboursez depuis le tableau de bord Paystack :{" "}
              {toRefund.map((p) => `${p.reference ?? "sans référence"} (${fmtF(p.amount_xof)})`).join(", ")}.
            </div>
          </div>
        </div>
      ) : null}

      {pendingOld.length > 0 ? (
        <div className="card tint ins" style={{ marginBottom: 16 }}>
          <span className="ic" aria-hidden="true">
            !
          </span>
          <div>
            <b>
              {fmtN(pendingOld.length)} paiement{pendingOld.length > 1 ? "s" : ""} en attente depuis plus de 48 h
            </b>
            <div style={{ fontWeight: 500 }}>
              Ces tentatives n'ont jamais été confirmées par Paystack. La plupart sont des paiements abandonnés en cours de
              route : vérifiez dans le tableau de bord Paystack avant de relancer la cliente.
            </div>
          </div>
        </div>
      ) : null}

      <div className="g c3">
        <Card title="Encaissé" sub={days >= 365 ? "par mois" : "par jour"} className="s2">
          {series.values.some((v) => v > 0) ? (
            <Bars values={series.values} labels={series.labels} />
          ) : (
            <Empty>Aucun paiement encaissé sur la période.</Empty>
          )}
        </Card>
        <Card title="Par moyen de paiement" sub="réussis sur tentatives">
          {byMethod.length === 0 ? (
            <Empty>Aucune tentative sur la période.</Empty>
          ) : (
            byMethod.map(([k, v]) => (
              <BarRow
                key={k}
                label={k}
                sub={`${fmtN(v.ok)} sur ${fmtN(v.total)} · ${fmtF(v.cash)}`}
                value={v.ok}
                max={v.total}
                color="#16110F"
                right={fmtPct((v.ok / v.total) * 100, 0)}
              />
            ))
          )}
          {byKind.length > 0 ? (
            <>
              <div className="eb" style={{ margin: "16px 0 6px" }}>
                Par type
              </div>
              {byKind.map(([k, v]) => (
                <BarRow key={k} label={KIND_LABEL[k] ?? k} value={v} max={byKind[0][1]} color="#E82050" right={fmtF(v)} />
              ))}
            </>
          ) : null}
        </Card>
      </div>

      <Card
        title="Transactions"
        right={
          <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
            {(
              [
                ["all", "Toutes", inPeriod.length],
                ["success", "Payées", cur.ok],
                ["pending", "En attente", cur.pending.length],
                ["failed", "Échouées", cur.failed],
              ] as const
            ).map(([k, label, n]) => (
              <button
                key={k}
                type="button"
                className={`chip ${tab === k ? "on" : ""}`}
                aria-pressed={tab === k}
                onClick={() => {
                  setTab(k);
                  setPage(0);
                }}
              >
                {label} · {fmtN(n)}
              </button>
            ))}
          </div>
        }
      >
        {isLoading ? (
          <Empty>Chargement des paiements…</Empty>
        ) : !slice.length ? (
          <Empty>Aucune transaction sur la période.</Empty>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="tb">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Événement</th>
                  <th className="r">Montant</th>
                  <th>Moyen</th>
                  <th>Statut</th>
                  <th>Réf. Paystack</th>
                </tr>
              </thead>
              <tbody>
                {slice.map((p) => (
                  <tr key={p.id}>
                    <td style={{ whiteSpace: "nowrap" }}>{when(p.created_at)}</td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{p.couple}</div>
                      <div className="mut" style={{ fontSize: 12 }}>
                        {KIND_LABEL[p.kind ?? ""] ?? p.kind ?? "Publication"}
                        {p.tier ? ` · ${p.tier === "premium" ? "Premium" : "Standard"}` : ""}
                        {p.family ? ` · ${familyLabel(p.family)}` : ""}
                      </div>
                    </td>
                    <td className="r" style={{ fontWeight: 800 }}>
                      {fmtF(p.amount_xof)}
                    </td>
                    <td>{methodLabel(p.method)}</td>
                    <td>
                      <StatusPill s={p.status} />
                      {p.to_refund ? (
                        <div style={{ marginTop: 4 }}>
                          <Pill tone="rd">À rembourser</Pill>
                          <div className="mut" style={{ fontSize: 12 }}>
                            {refundReason(p.refund_reason)}
                          </div>
                        </div>
                      ) : null}
                    </td>
                    <td className="mut" style={{ fontVariantNumeric: "tabular-nums" }} title={p.reference ?? undefined}>
                      {maskRef(p.reference)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pager page={pg} pages={pages} total={list.length} from={pg * PAGE + 1} to={Math.min(list.length, pg * PAGE + PAGE)} onPage={setPage} />
      </Card>
    </>
  );
}
