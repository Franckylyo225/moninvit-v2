import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { getAdminAcquisition } from "@/lib/admin-v3.functions";
import type { CreationStep } from "@/lib/creation-steps";
import { FAMILY_COLOR, FAMILY_ORDER, familyLabel } from "@/components/admin3/families";
import {
  BarRow,
  Card,
  Empty,
  Kpi,
  LineChart,
  PageHead,
  PeriodSeg,
  fmtN,
  fmtPct,
  type PeriodDays,
} from "@/components/admin3/ui";

export const Route = createFileRoute("/admin/acquisition")({
  head: () => ({ meta: [{ title: "Acquisition et conversion — Admin MonInvit" }] }),
  component: Acquisition,
});

type Data = Awaited<ReturnType<typeof getAdminAcquisition>>;

const STEPS: { key: CreationStep; label: string }[] = [
  { key: "started", label: "Création commencée" },
  { key: "type", label: "Type choisi" },
  { key: "details", label: "Noms, date et lieu" },
  { key: "theme", label: "Modèle choisi" },
  { key: "preview", label: "Invitation vue" },
  { key: "account", label: "Enregistrement demandé" },
  { key: "saved", label: "Invitation dans un compte" },
];

const CHANNEL: Record<string, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  whatsapp: "WhatsApp",
  tiktok: "TikTok",
  youtube: "YouTube",
  recherche: "Google et moteurs",
  autre: "Autres sites",
  "": "Inconnue ou accès direct",
};

const share = (a: number, b: number) => (b > 0 ? (a / b) * 100 : null);
const growth = (a: number, b: number) => (b > 0 ? ((a - b) / b) * 100 : null);
const points = (a: number | null, b: number | null) => (a != null && b != null ? a - b : null);
const longDay = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
/** 0,4 jour → « moins d'un jour ». */
const inDays = (d: number | null) => {
  if (d == null) return "—";
  if (d < 1) return "Moins d'un jour";
  const n = Math.round(d);
  return `${fmtN(n)} jour${n > 1 ? "s" : ""}`;
};

function Acquisition() {
  const load = useServerFn(getAdminAcquisition);
  const [days, setDays] = useState<PeriodDays>(30);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["admin", "acquisition", days],
    queryFn: () => load({ data: { days } }),
  });
  return (
    <>
      <PageHead eyebrow="Analyse · de la visite à la publication" title="Acquisition et conversion">
        <PeriodSeg value={days} onChange={setDays} />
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
  const steps = d.steps;
  const total = (step: CreationStep, where: (r: { family: string; source: string }) => boolean) =>
    (steps?.list ?? []).filter((r) => r.step === step && where(r)).reduce((a, r) => a + r.n, 0);
  const all = STEPS.map((s) => ({ ...s, v: total(s.key, () => true) }));
  const started = all[0].v;
  const saved = all[all.length - 1].v;
  const counting = !!steps?.since;

  const c = d.cohort;
  const p = d.cohortPrev;
  const published = share(c.published, c.accounts);

  const labels = d.signups.map((_, i) =>
    new Date(Date.parse(`${d.from}T00:00:00Z`) + i * 86_400_000).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }),
  );

  // Par type : le type n'est connu qu'une fois choisi.
  const families = FAMILY_ORDER.map((f) => ({
    f,
    chosen: total("type", (r) => r.family === f),
    saved: total("saved", (r) => r.family === f),
  })).filter((r) => r.chosen || r.saved);

  const sources = Object.keys(CHANNEL)
    .map((s) => ({
      s,
      started: total("started", (r) => r.source === s),
      saved: total("saved", (r) => r.source === s),
    }))
    .filter((r) => r.started || r.saved)
    .sort((a, b) => b.started - a.started);
  const topSource = Math.max(1, ...sources.map((r) => r.started));

  const late = [
    { label: "Le jour même", v: d.delay.day1 },
    { label: "Dans la semaine", v: d.delay.week1 },
    { label: "Dans le mois", v: d.delay.month1 },
    { label: "Plus tard", v: d.delay.later },
  ];

  return (
    <>
      <div className="g c4">
        <Kpi
          label="Créations commencées sans compte"
          value={counting ? fmtN(started) : "—"}
          foot={counting ? `${fmtN(saved)} dans un compte` : "comptage à venir"}
        />
        <Kpi
          label="Comptes créés"
          value={fmtN(c.accounts)}
          delta={growth(c.accounts, p.accounts)}
          foot={`${fmtN(p.accounts)} sur la période d'avant`}
        />
        <Kpi
          label="Comptes qui ont publié"
          value={fmtPct(published, 0)}
          delta={points(published, share(p.published, p.accounts))}
          deltaUnit="pts"
          foot={`${fmtN(c.published)} sur ${fmtN(c.accounts)}`}
        />
        <Kpi
          label="Délai avant publication"
          value={inDays(d.delay.median)}
          foot={
            d.delay.n
              ? `médiane de ${fmtN(d.delay.n)} publication${d.delay.n > 1 ? "s" : ""}`
              : "aucune publication sur la période"
          }
        />
      </div>

      <div className="g c2">
        <Card title="Création sans compte" sub="une invitation compte une fois par étape">
          {!counting ? (
            <Empty>
              {steps
                ? "Aucune étape comptée pour l'instant. Les chiffres arrivent dès la prochaine création."
                : "Le comptage n'est pas encore en service."}
            </Empty>
          ) : (
            <>
              <Funnel steps={all} />
              <Note>
                {steps!.since! > d.from
                  ? `Comptage en service depuis le ${longDay(steps!.since!)}. `
                  : ""}
                Nombres anonymes, sans les visiteurs qui ont refusé la mesure d'audience.
              </Note>
            </>
          )}
        </Card>

        <Card title="Après l'inscription" sub="comptes créés sur la période, à ce jour">
          {c.accounts === 0 ? (
            <Empty>Aucun compte créé sur la période.</Empty>
          ) : (
            <>
              <Funnel
                steps={[
                  { key: "accounts", label: "Compte créé", v: c.accounts },
                  { key: "confirmed", label: "E-mail confirmé", v: c.confirmed },
                  { key: "ready", label: "Invitation prête", v: c.ready },
                  { key: "published", label: "Page publiée", v: c.published },
                  { key: "premium", label: "Dont Premium", v: c.premium },
                ]}
              />
              <Note>
                Tous les comptes, avec ou sans invitation créée avant. Les plus récents peuvent
                encore avancer.
              </Note>
            </>
          )}
        </Card>
      </div>

      <Card title="Comptes créés par jour" className="mb">
        {c.accounts === 0 ? (
          <Empty>Aucun compte créé sur la période.</Empty>
        ) : (
          <LineChart
            series={[{ name: "Comptes créés", values: d.signups, color: "#E82050" }]}
            labels={labels}
            yFormat={(n) => (Number.isInteger(n) ? fmtN(n) : "")}
          />
        )}
      </Card>
      <div style={{ height: 16 }} />

      <div className="g c3">
        <Card title="Provenance" sub="créations commencées">
          {sources.length === 0 ? (
            <Empty>Aucune création comptée sur la période.</Empty>
          ) : (
            <>
              {sources.map((r) => (
                <BarRow
                  key={r.s}
                  label={CHANNEL[r.s]}
                  sub={`${fmtN(r.saved)} dans un compte`}
                  value={r.started}
                  max={topSource}
                  color={r.s ? "#E82050" : "#C9BFB8"}
                />
              ))}
              <Note>
                La provenance n'est lue qu'avec l'accord du visiteur : sans lui, elle reste
                inconnue.
              </Note>
            </>
          )}
        </Card>

        <Card title="Par type d'événement" sub="création sans compte">
          {families.length === 0 ? (
            <Empty>Aucune création comptée sur la période.</Empty>
          ) : (
            <table className="tb">
              <thead>
                <tr>
                  <th>Type</th>
                  <th className="r">Choisi</th>
                  <th className="r">Dans un compte</th>
                </tr>
              </thead>
              <tbody>
                {families.map((r) => (
                  <tr key={r.f}>
                    <td>
                      <span className="row" style={{ gap: 8, fontWeight: 700 }}>
                        <i
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: 3,
                            background: FAMILY_COLOR[r.f],
                          }}
                          aria-hidden="true"
                        />
                        {familyLabel(r.f)}
                      </span>
                    </td>
                    <td className="r">{fmtN(r.chosen)}</td>
                    <td className="r">
                      <b>{fmtN(r.saved)}</b>{" "}
                      <span className="mut">{fmtPct(share(r.saved, r.chosen), 0)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        <Card title="Délai avant publication" sub="depuis la création de l'invitation">
          {d.delay.n === 0 ? (
            <Empty>Aucune publication sur la période.</Empty>
          ) : (
            late.map((r) => (
              <BarRow key={r.label} label={r.label} value={r.v} max={d.delay.n} color="#16110F" />
            ))
          )}
        </Card>
      </div>
    </>
  );
}

/** Chaque étape, sa part du départ, et ce qui s'est perdu depuis la précédente. */
function Funnel({ steps }: { steps: { key: string; label: string; v: number }[] }) {
  const first = steps[0].v;
  const losses = steps.map((s, i) => (i ? steps[i - 1].v - s.v : 0));
  const worst = Math.max(...losses);
  return (
    <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
      {steps.map((s, i) => {
        const part = share(s.v, first);
        const lost = losses[i];
        return (
          <li key={s.key} style={{ padding: "8px 0" }}>
            <div className="row" style={{ gap: 8, marginBottom: 6, fontSize: 13.5 }}>
              <b style={{ flex: 1, minWidth: 0 }}>{s.label}</b>
              {lost > 0 ? (
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: lost === worst ? "#C23B3B" : "#6B625E",
                  }}
                >
                  {fmtN(lost)} perdu{lost > 1 ? "s" : ""}
                </span>
              ) : null}
              <b className="num" style={{ minWidth: 34, textAlign: "right" }}>
                {fmtN(s.v)}
              </b>
              <span className="mut num" style={{ width: 46, textAlign: "right", fontSize: 12.5 }}>
                {fmtPct(part, 0)}
              </span>
            </div>
            <div className="bar">
              <i
                style={{
                  width: `${Math.min(100, part ?? 0)}%`,
                  background: i === steps.length - 1 ? "#E82050" : "#16110F",
                }}
              />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

const Note = ({ children }: { children: ReactNode }) => (
  <p className="mut" style={{ margin: "12px 0 0", fontSize: 12.5, lineHeight: 1.5 }}>
    {children}
  </p>
);
