import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getAdminEmailStats } from "@/lib/admin-v3.functions";
import { Card, Empty, Kpi, PageHead, PeriodSeg, Pill, Soon, fmtDate, fmtN, fmtPct, type PeriodDays } from "@/components/admin3/ui";

export const Route = createFileRoute("/admin/emails")({
  head: () => ({ meta: [{ title: "E-mails — Admin MonInvit" }] }),
  component: AdminEmails,
});

/** Les e-mails système : envoyés seuls, à la suite d'une action de la cliente. */
const SYSTEM: Record<string, { label: string; when: string }> = {
  signup: { label: "Confirmation d'inscription", when: "À l'inscription" },
  welcome: { label: "Bienvenue", when: "Après confirmation de l'adresse" },
  recovery: { label: "Réinitialisation du mot de passe", when: "Sur demande" },
  "rsvp-milestone": { label: "Palier de réponses atteint", when: "À 10, 20, 50, 100… confirmations" },
  "guestbook-milestone": { label: "Palier du livre d'or atteint", when: "À 10, 20, 50, 100… mots" },
  "admin-new-user": { label: "Alerte équipe : nouvelle inscription", when: "À chaque inscription, envoyé à l'équipe" },
  system: { label: "Message système", when: "Ponctuel" },
};

/** Les relances marketing de la V1 : en pause, elles reviendront avec les automatisations. */
const PAUSED: Record<string, string> = {
  urgency_30d: "Relance J-30 avant l'événement",
  urgency_7d: "Relance J-7 avant l'événement",
  publish_reminder_j3: "Rappel de publication (J+3)",
  paywall_reached: "Limite gratuite atteinte",
  account_inactive_48h: "Compte inactif 48 h",
  wizard_abandoned_24h: "Création abandonnée (24 h)",
  wizard_abandoned_72h: "Création abandonnée (72 h)",
  payment_abandoned: "Paiement abandonné",
  upsell_guestbook_j2: "Proposition livre d'or (J+2)",
};

function AdminEmails() {
  const fetchStats = useServerFn(getAdminEmailStats);
  const [days, setDays] = useState<PeriodDays>(30);
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "email-stats", days],
    queryFn: () => fetchStats({ data: { days } }),
  });

  const t = data?.totals;
  const closed = t ? t.ok + t.ko : 0;
  const rows = data?.byTemplate ?? [];
  const system = rows.filter((r) => !PAUSED[r.template] && r.template !== "email-audit-smoke");
  const paused = rows.filter((r) => PAUSED[r.template]);
  const daily = data?.daily ?? [];
  const maxDay = Math.max(1, ...daily.map((d) => d.ok + d.ko + d.pending));

  return (
    <>
      <PageHead eyebrow="Marketing · e-mails système" title="E-mails">
        <PeriodSeg value={days} onChange={setDays} />
      </PageHead>

      <div className="g c4">
        <Kpi
          label={`Envoyés sur ${days >= 365 ? "12 mois" : `${days} j`}`}
          value={isLoading ? "…" : fmtN(t?.sent)}
          delta={t && t.sent_prev > 0 ? ((t.sent - t.sent_prev) / t.sent_prev) * 100 : null}
          foot={`vs ${fmtN(t?.sent_prev)}`}
        />
        <Kpi label="Acceptés par Resend" value={fmtPct(closed ? (t!.ok / closed) * 100 : null, 1)} foot={`${fmtN(t?.ok)} e-mails`} />
        <Kpi label="Échecs" value={fmtN(t?.ko)} foot="adresse rejetée ou erreur d'envoi" />
        <Kpi label="En attente" value={fmtN(t?.pending)} foot="pas encore confirmés par Resend" />
      </div>

      <Card title="E-mails système" sub="envoyés seuls, à la suite d'une action">
        {isLoading ? (
          <Empty>Chargement…</Empty>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="tb">
              <thead>
                <tr>
                  <th>E-mail</th>
                  <th className="r">Sur la période</th>
                  <th>Acceptés</th>
                  <th className="r">Depuis le début</th>
                  <th>Dernier envoi</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(SYSTEM).map(([key, meta]) => {
                  const r = system.find((x) => x.template === key);
                  const rate = r && r.ok_period + r.ko_period > 0 ? (r.ok_period / (r.ok_period + r.ko_period)) * 100 : null;
                  return (
                    <tr key={key}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{meta.label}</div>
                        <div className="mut" style={{ fontSize: 12 }}>
                          {meta.when}
                        </div>
                      </td>
                      <td className="r">{fmtN(r?.sent_period ?? 0)}</td>
                      <td>
                        {rate == null ? (
                          <span className="mut">—</span>
                        ) : (
                          <div className="row" style={{ gap: 8 }}>
                            <div className="bar" style={{ width: 80 }}>
                              <i style={{ width: `${rate}%`, background: rate >= 95 ? "#16110F" : "#E82050" }} />
                            </div>
                            <b style={{ fontSize: 13 }}>{fmtPct(rate, 0)}</b>
                          </div>
                        )}
                      </td>
                      <td className="r">{fmtN(r?.sent_all ?? 0)}</td>
                      <td style={{ whiteSpace: "nowrap" }}>{r?.last_at ? fmtDate(r.last_at) : <span className="mut">jamais</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="mut" style={{ fontSize: 12, margin: "12px 0 0" }}>
          Depuis la V2, la confirmation d'inscription et la réinitialisation du mot de passe partent directement de
          Supabase : elles n'apparaissent pas dans ce journal.
        </p>
      </Card>
      <div style={{ height: 16 }} />

      <div className="g c2">
        <Card
          title="Envois par jour"
          right={
            <div className="lg">
              <span>
                <i style={{ background: "#16110F" }} />
                Acceptés
              </span>
              <span>
                <i style={{ background: "#E82050" }} />
                Échecs
              </span>
              <span>
                <i style={{ background: "#E6DFDA" }} />
                En attente
              </span>
            </div>
          }
        >
          {daily.every((d) => d.ok + d.ko + d.pending === 0) ? (
            <Empty>Aucun envoi sur la période.</Empty>
          ) : (
            <svg viewBox="0 0 700 200" width="100%" role="img" aria-label="Envois par jour">
              {daily.map((d, i) => {
                const bw = 680 / daily.length;
                const x = 10 + i * bw + bw * 0.15;
                const h = (v: number) => (v / maxDay) * 170;
                let y = 180;
                const parts = [
                  { v: d.ok, c: "#16110F" },
                  { v: d.ko, c: "#E82050" },
                  { v: d.pending, c: "#E6DFDA" },
                ];
                return (
                  <g key={d.day}>
                    <title>{`${fmtDate(d.day, { day: "numeric", month: "short" })} : ${d.ok} acceptés, ${d.ko} échecs, ${d.pending} en attente`}</title>
                    {parts.map((p, j) => {
                      const hh = h(p.v);
                      y -= hh;
                      return hh > 0 ? <rect key={j} x={x} y={y} width={bw * 0.7} height={hh} fill={p.c} rx={2} /> : null;
                    })}
                  </g>
                );
              })}
              <line x1="10" x2="690" y1="180.5" y2="180.5" stroke="#EEE8E3" />
              <text x="10" y="196" fontSize="11" fill="#8A807B">
                {daily[0] ? fmtDate(daily[0].day, { day: "numeric", month: "short" }) : ""}
              </text>
              <text x="690" y="196" fontSize="11" fill="#8A807B" textAnchor="end">
                aujourd'hui
              </text>
            </svg>
          )}
        </Card>

        <Card title="Derniers envois" sub="40 plus récents">
          <div style={{ maxHeight: 260, overflowY: "auto" }}>
            {(data?.recent ?? []).map((r) => (
              <div key={r.id} className="row" style={{ padding: "8px 0", borderBottom: "1px solid #F3EEEA" }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{SYSTEM[r.template]?.label ?? PAUSED[r.template] ?? r.template}</div>
                  <div className="mut" style={{ fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={r.error ?? undefined}>
                    {r.email} · {new Date(r.created_at).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </div>
                </div>
                {r.status === "sent" ? (
                  <Pill tone="gr" dot>Accepté</Pill>
                ) : r.status === "pending" ? (
                  <Pill tone="gy" dot>En attente</Pill>
                ) : (
                  <Pill tone="rd" dot>{r.status === "bounced" ? "Rejeté" : "Échec"}</Pill>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card
        title="Relances automatiques"
        sub="héritées de la V1, en pause"
        right={<Soon>Avec les automatisations</Soon>}
      >
        <p className="mut" style={{ fontSize: 13, margin: "0 0 12px", maxWidth: 720 }}>
          Ces relances marketing ne partent plus depuis la V2. Elles reviendront, revues, avec la page Automatisations.
          Les campagnes ponctuelles arriveront dans Campagnes.
        </p>
        {paused.length === 0 ? null : (
          <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
            {paused.map((r) => (
              <span key={r.template} className="chip" style={{ cursor: "default" }}>
                {PAUSED[r.template]} · {fmtN(r.sent_all)} envois, dernier le {fmtDate(r.last_at, { day: "numeric", month: "short" })}
              </span>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
