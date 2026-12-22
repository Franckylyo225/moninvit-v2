import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { getAdminThemes, saveTheme } from "@/lib/admin-v3.functions";
import { THEME_THUMBNAIL_URL } from "@/lib/theme-thumbnails";
import { FAMILY_ORDER, familyLabel } from "@/components/admin3/families";
import { Card, Empty, Kpi, PageHead, Pill, fmtN, fmtPct } from "@/components/admin3/ui";

export const Route = createFileRoute("/admin/themes")({
  head: () => ({ meta: [{ title: "Thèmes — Admin MonInvit" }] }),
  component: AdminThemes,
});

type Theme = Awaited<ReturnType<typeof getAdminThemes>>["themes"][number];
type Sort = "chosen" | "chosen30" | "conversion" | "name";

function AdminThemes() {
  const fetchThemes = useServerFn(getAdminThemes);
  const { data, isLoading } = useQuery({ queryKey: ["admin", "themes"], queryFn: () => fetchThemes() });
  const [family, setFamily] = useState<string>("all");
  const [status, setStatus] = useState<"published" | "archived">("published");
  const [sort, setSort] = useState<Sort>("chosen");

  const all = data?.themes ?? [];
  const published = all.filter((t) => t.status === "published");
  const top = [...published].sort((a, b) => b.chosen30 - a.chosen30 || b.chosen - a.chosen)[0];
  const never = published.filter((t) => t.chosen === 0).length;
  const premiumThemes = published.filter((t) => t.tier === "premium");

  const list = useMemo(() => {
    const rows = all.filter((t) => t.status === status && (family === "all" || t.families.includes(family)));
    const conv = (t: Theme) => (t.chosen ? t.published / t.chosen : -1);
    return rows.sort((a, b) =>
      sort === "name"
        ? a.name.localeCompare(b.name, "fr")
        : sort === "conversion"
          ? conv(b) - conv(a)
          : sort === "chosen30"
            ? b.chosen30 - a.chosen30
            : b.chosen - a.chosen,
    );
  }, [all, family, status, sort]);

  const familyCounts = (f: string) => all.filter((t) => t.status === status && t.families.includes(f)).length;

  return (
    <>
      <PageHead eyebrow="Standard ou Premium, sans redéploiement" title="Thèmes" />

      <div className="g c5">
        <Kpi label="Thèmes publiés" value={isLoading ? "…" : fmtN(published.length)} foot={`${fmtN(premiumThemes.length)} en Premium`} />
        <Kpi
          label="Le plus choisi (30 j)"
          value={<span style={{ fontSize: 21 }}>{top && top.chosen30 > 0 ? top.name : "—"}</span>}
          foot={top && top.chosen30 > 0 ? `${fmtN(top.chosen30)} page${top.chosen30 > 1 ? "s" : ""} créée${top.chosen30 > 1 ? "s" : ""}` : "aucune page sur 30 jours"}
        />
        <Kpi
          label="Pages sur un thème Premium"
          value={fmtN(all.filter((t) => t.tier === "premium").reduce((a, t) => a + t.chosen, 0))}
          foot={`sur ${fmtN(all.reduce((a, t) => a + t.chosen, 0))} pages avec thème`}
        />
        <Kpi label="Jamais choisis" value={fmtN(never)} foot="thèmes publiés sans aucune page" />
        <Kpi label="Retirés du catalogue" value={fmtN(all.filter((t) => t.status === "archived").length)} foot="masqués dans le wizard" />
      </div>

      <Card
        title="Catalogue"
        sub="choisis = pages créées avec ce thème · publiées = pages mises en ligne"
        right={
          <div className="row" style={{ gap: 8 }}>
            <select className="chip" value={status} onChange={(e) => setStatus(e.target.value as "published" | "archived")} aria-label="Statut">
              <option value="published">Au catalogue</option>
              <option value="archived">Retirés</option>
            </select>
            <select className="chip" value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Trier">
              <option value="chosen">Trier : les plus choisis</option>
              <option value="chosen30">Trier : choisis sur 30 j</option>
              <option value="conversion">Trier : publication</option>
              <option value="name">Trier : nom</option>
            </select>
          </div>
        }
      >
        <div className="row" style={{ flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
          <button type="button" className={`chip ${family === "all" ? "on" : ""}`} aria-pressed={family === "all"} onClick={() => setFamily("all")}>
            Tous · {fmtN(all.filter((t) => t.status === status).length)}
          </button>
          {[...FAMILY_ORDER, "inauguration"].map((f) =>
            familyCounts(f) ? (
              <button key={f} type="button" className={`chip ${family === f ? "on" : ""}`} aria-pressed={family === f} onClick={() => setFamily(f)}>
                {f === "inauguration" ? "Inauguration" : familyLabel(f)} · {fmtN(familyCounts(f))}
              </button>
            ) : null,
          )}
        </div>

        {isLoading ? (
          <Empty>Chargement du catalogue…</Empty>
        ) : !list.length ? (
          <Empty>Aucun thème pour ce filtre.</Empty>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 14 }}>
            {list.map((t) => (
              <ThemeCard key={t.id} t={t} />
            ))}
          </div>
        )}
      </Card>

      {data?.orphans.length ? (
        <>
          <div style={{ height: 16 }} />
          <Card title="Thèmes hors catalogue" sub="encore utilisés par des pages, mais absents de la table des thèmes">
            <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
              {data.orphans.map((o) => (
                <span key={o.id} className="chip" style={{ cursor: "default" }}>
                  {o.id} · {fmtN(o.chosen)} page{o.chosen > 1 ? "s" : ""}
                </span>
              ))}
            </div>
          </Card>
        </>
      ) : null}
    </>
  );
}

function ThemeCard({ t }: { t: Theme }) {
  const save = useServerFn(saveTheme);
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const thumb = (THEME_THUMBNAIL_URL as Record<string, string | undefined>)[t.id];

  async function update(patch: { tier?: "standard" | "premium"; status?: "published" | "archived" }, msg: string) {
    if (!confirm(msg)) return;
    setBusy(true);
    try {
      await save({ data: { id: t.id, ...patch } });
      toast.success("Thème mis à jour.");
      await qc.invalidateQueries({ queryKey: ["admin", "themes"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Mise à jour impossible");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ border: "1px solid #EEE8E3", borderRadius: 20, overflow: "hidden", background: "#fff", display: "flex", flexDirection: "column" }}>
      <div style={{ position: "relative", aspectRatio: "4 / 3", background: "#F1ECE8" }}>
        {thumb ? (
          <img src={thumb} alt="" loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} />
        ) : null}
        <span style={{ position: "absolute", top: 10, left: 10 }}>
          {t.tier === "premium" ? (
            <span className="pl" style={{ background: "#C6A15B", color: "#16110F" }}>
              Premium
            </span>
          ) : (
            <span className="pl" style={{ background: "#fff", color: "#16110F" }}>
              Standard
            </span>
          )}
        </span>
      </div>
      <div style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>{t.name}</div>
          <div className="mut" style={{ fontSize: 12 }}>
            {t.families.map((f) => (f === "inauguration" ? "Inauguration" : familyLabel(f))).join(" · ")}
          </div>
        </div>
        <div className="row" style={{ gap: 16 }}>
          <div>
            <div className="mut" style={{ fontSize: 11.5 }}>Choisi</div>
            <b>{fmtN(t.chosen)}</b>
          </div>
          <div>
            <div className="mut" style={{ fontSize: 11.5 }}>Publiées</div>
            <b>
              {fmtN(t.published)}
              {t.chosen ? <span className="mut" style={{ fontWeight: 600 }}> · {fmtPct((t.published / t.chosen) * 100, 0)}</span> : null}
            </b>
          </div>
          <div>
            <div className="mut" style={{ fontSize: 11.5 }}>30 j</div>
            <b>{fmtN(t.chosen30)}</b>
          </div>
        </div>
        <div className="row" style={{ gap: 6, marginTop: "auto" }}>
          <button
            type="button"
            className="bt sm"
            style={{ flex: 1 }}
            disabled={busy}
            onClick={() =>
              void update(
                { tier: t.tier === "premium" ? "standard" : "premium" },
                t.tier === "premium"
                  ? `Passer « ${t.name} » en Standard ? Il deviendra disponible sans l'offre Premium.`
                  : `Passer « ${t.name} » en Premium ? Les nouvelles pages devront prendre l'offre Premium pour l'utiliser.`,
              )
            }
          >
            {t.tier === "premium" ? "Passer en Standard" : "Passer en Premium"}
          </button>
          <button
            type="button"
            className="bt sm"
            disabled={busy}
            aria-label={t.status === "published" ? `Retirer ${t.name} du catalogue` : `Remettre ${t.name} au catalogue`}
            onClick={() =>
              void update(
                { status: t.status === "published" ? "archived" : "published" },
                t.status === "published"
                  ? `Retirer « ${t.name} » du catalogue ? Les pages qui l'utilisent déjà ne changent pas.`
                  : `Remettre « ${t.name} » au catalogue ?`,
              )
            }
          >
            {t.status === "published" ? "Retirer" : "Remettre"}
          </button>
        </div>
        {t.status === "archived" ? <Pill tone="gy">Retiré du catalogue</Pill> : null}
      </div>
    </div>
  );
}
