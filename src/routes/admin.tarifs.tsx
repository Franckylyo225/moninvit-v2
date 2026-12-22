import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Pencil, Plus, Trash } from "lucide-react";
import { toast } from "sonner";
import { getAdminPricing, saveFamilySetting, saveGridPrices } from "@/lib/admin-v3.functions";
import { deletePromoCode, listPromoCodes, upsertPromoCode } from "@/lib/admin.functions";
import { familyLabel } from "@/components/admin3/families";
import { Card, Empty, PageHead, Pill, fmtDate, fmtF, fmtN } from "@/components/admin3/ui";

export const Route = createFileRoute("/admin/tarifs")({
  head: () => ({ meta: [{ title: "Tarifs et promotions — Admin MonInvit" }] }),
  component: AdminPricing,
});

type Pricing = Awaited<ReturnType<typeof getAdminPricing>>;
type Family = Pricing["families"][number];
type Promo = {
  id: string;
  code: string;
  discount_percent: number;
  max_uses: number | null;
  uses: number;
  valid_from: string | null;
  valid_until: string | null;
  is_active: boolean;
  notes: string | null;
};

const FAMILY_ORDER = ["mariage", "entreprise", "anniversaire", "bapteme", "inauguration", "hommage", "autres"];
const FAMILY_NAME: Record<string, string> = { inauguration: "Inauguration", autres: "Autres événements" };
const famName = (f: string) => FAMILY_NAME[f] ?? familyLabel(f);

function AdminPricing() {
  const fetchPricing = useServerFn(getAdminPricing);
  const fetchPromos = useServerFn(listPromoCodes);
  const { data, isLoading } = useQuery({ queryKey: ["admin", "pricing"], queryFn: () => fetchPricing() });
  const { data: promos } = useQuery({ queryKey: ["admin", "promos"], queryFn: () => fetchPromos() });

  return (
    <>
      <PageHead eyebrow="Finance · prix lus en direct par le paiement" title="Tarifs et promotions" />

      {isLoading || !data ? (
        <Card>
          <Empty>Chargement des tarifs…</Empty>
        </Card>
      ) : (
        <>
          <div className="g c2">
            {data.grids.map((g) => (
              <GridCard
                key={g.id}
                grid={g}
                families={data.families.filter((f) => f.priceGridId === g.id).map((f) => famName(f.family))}
              />
            ))}
          </div>
          <FamilyTable families={data.families} grids={data.grids} />
          <div style={{ height: 16 }} />
          <div className="g" style={{ gridTemplateColumns: "minmax(0,1fr) 360px", alignItems: "start" }}>
            <PromoCodes promos={(promos ?? []) as unknown as Promo[]} />
            <Card title="Historique des prix">
              {data.history.length === 0 ? (
                <Empty>Aucune modification enregistrée.</Empty>
              ) : (
                <div style={{ display: "grid", gap: 12 }}>
                  {data.history.map((h) => (
                    <div key={h.id}>
                      <div style={{ fontWeight: 700, fontSize: 13.5 }}>{h.summary}</div>
                      <div className="mut" style={{ fontSize: 12 }}>
                        {fmtDate(h.created_at)} · {h.by || h.by_email || "système"}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </>
  );
}

function GridCard({ grid, families }: { grid: Pricing["grids"][number]; families: string[] }) {
  const save = useServerFn(saveGridPrices);
  const qc = useQueryClient();
  const [edit, setEdit] = useState(false);
  const [std, setStd] = useState(String(grid.standardPrice));
  const [prem, setPrem] = useState(String(grid.premiumPrice));
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const s = Number(std.replace(/\s/g, ""));
    const p = Number(prem.replace(/\s/g, ""));
    if (!confirm(`Appliquer ${fmtF(s)} / ${fmtF(p)} à la grille ${grid.id} ? Les prochains paiements utiliseront ces prix.`)) return;
    setBusy(true);
    try {
      await save({ data: { id: grid.id, standard: s, premium: p } });
      toast.success("Prix mis à jour.");
      setEdit(false);
      await qc.invalidateQueries({ queryKey: ["admin", "pricing"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Mise à jour impossible");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card
      title={`Grille ${grid.id} · ${grid.name}`}
      sub={`mise à jour le ${fmtDate(grid.updatedAt)}`}
      right={
        !edit ? (
          <button type="button" className="bt sm" onClick={() => setEdit(true)}>
            <Pencil size={13} aria-hidden="true" /> Modifier
          </button>
        ) : null
      }
    >
      {!edit ? (
        <div className="g c2" style={{ gap: 10, marginBottom: 12 }}>
          <div style={{ background: "#F6F3EF", borderRadius: 16, padding: 16 }}>
            <div className="eb">Standard</div>
            <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.02em" }}>{fmtF(grid.standardPrice)}</div>
          </div>
          <div style={{ background: "#FBF5EA", borderRadius: 16, padding: 16, border: "1px solid #EEDFC2" }}>
            <div className="eb" style={{ color: "#9A7A3A" }}>
              Premium
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.02em" }}>{fmtF(grid.premiumPrice)}</div>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} style={{ marginBottom: 12 }}>
          <div className="g c2" style={{ gap: 10, marginBottom: 10 }}>
            <label>
              <span className="lbl">Standard (F CFA)</span>
              <input className="inp" inputMode="numeric" value={std} onChange={(e) => setStd(e.target.value)} required />
            </label>
            <label>
              <span className="lbl">Premium (F CFA)</span>
              <input className="inp" inputMode="numeric" value={prem} onChange={(e) => setPrem(e.target.value)} required />
            </label>
          </div>
          <div className="row" style={{ justifyContent: "flex-end", gap: 8 }}>
            <button type="button" className="bt" onClick={() => setEdit(false)}>
              Annuler
            </button>
            <button type="submit" className="bt acc" disabled={busy}>
              {busy ? "Enregistrement…" : "Enregistrer"}
            </button>
          </div>
        </form>
      )}
      <p className="mut" style={{ fontSize: 12.5, margin: 0 }}>
        S'applique à : {families.length ? families.join(", ") : "aucune famille"}
      </p>
    </Card>
  );
}

function FamilyTable({ families, grids }: { families: Family[]; grids: Pricing["grids"] }) {
  const sorted = [...families].sort((a, b) => FAMILY_ORDER.indexOf(a.family) - FAMILY_ORDER.indexOf(b.family));
  const [editing, setEditing] = useState<string | null>(null);
  return (
    <Card title="Réglages par famille" sub="grille, plafond d'invités et durée de mise en ligne">
      <div style={{ overflowX: "auto" }}>
        <table className="tb">
          <thead>
            <tr>
              <th>Famille</th>
              <th>Grille</th>
              <th className="r">Standard</th>
              <th className="r">Premium</th>
              <th className="r">Invités Standard</th>
              <th className="r">En ligne Standard</th>
              <th className="r">En ligne Premium</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {sorted.map((f) =>
              editing === f.family ? (
                <FamilyEditRow key={f.family} f={f} grids={grids} onDone={() => setEditing(null)} />
              ) : (
                <tr key={f.family}>
                  <td style={{ fontWeight: 700 }}>{famName(f.family)}</td>
                  <td>
                    <Pill tone="gy">{f.priceGridId}</Pill>
                  </td>
                  <td className="r">{fmtF(grids.find((g) => g.id === f.priceGridId)?.standardPrice)}</td>
                  <td className="r">{fmtF(grids.find((g) => g.id === f.priceGridId)?.premiumPrice)}</td>
                  <td className="r">{fmtN(f.standardGuestCap)}</td>
                  <td className="r">{f.standardDaysAfterEvent} j après</td>
                  <td className="r">{f.premiumMonthsOnline} mois</td>
                  <td className="r">
                    <button type="button" className="bt sm" onClick={() => setEditing(f.family)} aria-label={`Modifier ${famName(f.family)}`}>
                      <Pencil size={13} aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function FamilyEditRow({ f, grids, onDone }: { f: Family; grids: Pricing["grids"]; onDone: () => void }) {
  const save = useServerFn(saveFamilySetting);
  const qc = useQueryClient();
  const [grid, setGrid] = useState(f.priceGridId);
  const [cap, setCap] = useState(String(f.standardGuestCap));
  const [daysAfter, setDaysAfter] = useState(String(f.standardDaysAfterEvent));
  const [months, setMonths] = useState(String(f.premiumMonthsOnline));
  const [busy, setBusy] = useState(false);
  const num = { className: "inp", inputMode: "numeric" as const, style: { width: 90, height: 38, textAlign: "right" as const } };

  async function submit() {
    setBusy(true);
    try {
      await save({
        data: {
          family: f.family,
          priceGridId: grid,
          standardGuestCap: Number(cap),
          standardDaysAfterEvent: Number(daysAfter),
          premiumMonthsOnline: Number(months),
        },
      });
      toast.success("Réglages enregistrés.");
      await qc.invalidateQueries({ queryKey: ["admin", "pricing"] });
      onDone();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Enregistrement impossible");
    } finally {
      setBusy(false);
    }
  }

  return (
    <tr className="sel">
      <td style={{ fontWeight: 700 }}>{famName(f.family)}</td>
      <td>
        <select className="inp" style={{ width: 80, height: 38 }} value={grid} onChange={(e) => setGrid(e.target.value)} aria-label="Grille">
          {grids.map((g) => (
            <option key={g.id} value={g.id}>
              {g.id}
            </option>
          ))}
        </select>
      </td>
      <td className="r">{fmtF(grids.find((g) => g.id === grid)?.standardPrice)}</td>
      <td className="r">{fmtF(grids.find((g) => g.id === grid)?.premiumPrice)}</td>
      <td className="r">
        <input {...num} value={cap} onChange={(e) => setCap(e.target.value)} aria-label="Plafond d'invités Standard" />
      </td>
      <td className="r">
        <input {...num} value={daysAfter} onChange={(e) => setDaysAfter(e.target.value)} aria-label="Jours en ligne après l'événement (Standard)" />
      </td>
      <td className="r">
        <input {...num} value={months} onChange={(e) => setMonths(e.target.value)} aria-label="Mois en ligne (Premium)" />
      </td>
      <td className="r" style={{ whiteSpace: "nowrap" }}>
        <button type="button" className="bt sm" onClick={onDone}>
          Annuler
        </button>{" "}
        <button type="button" className="bt sm acc" onClick={() => void submit()} disabled={busy}>
          {busy ? "…" : "Enregistrer"}
        </button>
      </td>
    </tr>
  );
}

const emptyPromo = { code: "", discount: "20", maxUses: "", from: "", until: "", notes: "", active: true };

function PromoCodes({ promos }: { promos: Promo[] }) {
  const upsert = useServerFn(upsertPromoCode);
  const remove = useServerFn(deletePromoCode);
  const qc = useQueryClient();
  const [form, setForm] = useState<(typeof emptyPromo & { id?: string }) | null>(null);
  const [busy, setBusy] = useState(false);
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "promos"] });

  const status = (p: Promo) => {
    if (!p.is_active) return <Pill tone="gy">Désactivé</Pill>;
    if (p.valid_until && new Date(p.valid_until).getTime() < Date.now()) return <Pill tone="gy">Expiré</Pill>;
    if (p.max_uses != null && p.uses >= p.max_uses) return <Pill tone="am">Épuisé</Pill>;
    return <Pill tone="gr" dot>Actif</Pill>;
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setBusy(true);
    try {
      await upsert({
        data: {
          id: form.id,
          code: form.code,
          discount_percent: Number(form.discount),
          max_uses: form.maxUses ? Number(form.maxUses) : null,
          valid_from: form.from || null,
          valid_until: form.until || null,
          is_active: form.active,
          notes: form.notes || null,
        },
      });
      toast.success(form.id ? "Code mis à jour." : "Code créé.");
      setForm(null);
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Enregistrement impossible");
    } finally {
      setBusy(false);
    }
  }

  async function toggle(p: Promo) {
    try {
      await upsert({
        data: {
          id: p.id,
          code: p.code,
          discount_percent: p.discount_percent,
          max_uses: p.max_uses,
          valid_from: p.valid_from,
          valid_until: p.valid_until,
          is_active: !p.is_active,
          notes: p.notes,
        },
      });
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action impossible");
    }
  }

  async function del(p: Promo) {
    if (!confirm(`Supprimer le code ${p.code} ?`)) return;
    try {
      await remove({ data: { id: p.id } });
      toast.success("Code supprimé.");
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Suppression impossible");
    }
  }

  return (
    <Card
      title="Codes promo"
      sub="saisis par la cliente au paiement"
      right={
        <button type="button" className="bt ink sm" onClick={() => setForm({ ...emptyPromo })}>
          <Plus size={14} aria-hidden="true" /> Nouveau code
        </button>
      }
    >
      {form ? (
        <form onSubmit={submit} className="card" style={{ background: "#FAF7F4", marginBottom: 16, padding: 16 }}>
          <div className="g c3" style={{ gap: 10, marginBottom: 10 }}>
            <label>
              <span className="lbl">Code</span>
              <input
                className="inp"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                required
                maxLength={32}
                placeholder="NOEL25"
              />
            </label>
            <label>
              <span className="lbl">Remise (%)</span>
              <input className="inp" inputMode="numeric" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} required />
            </label>
            <label>
              <span className="lbl">Utilisations max</span>
              <input className="inp" inputMode="numeric" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: e.target.value })} placeholder="illimité" />
            </label>
            <label>
              <span className="lbl">Valable à partir du</span>
              <input className="inp" type="date" value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} />
            </label>
            <label>
              <span className="lbl">Jusqu'au</span>
              <input className="inp" type="date" value={form.until} onChange={(e) => setForm({ ...form, until: e.target.value })} />
            </label>
            <label>
              <span className="lbl">Note interne</span>
              <input className="inp" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </label>
          </div>
          <div className="row" style={{ gap: 8 }}>
            <label className="row" style={{ gap: 8, fontWeight: 600, fontSize: 13.5 }}>
              <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Actif
            </label>
            <span style={{ flex: 1 }} />
            <button type="button" className="bt" onClick={() => setForm(null)}>
              Annuler
            </button>
            <button type="submit" className="bt acc" disabled={busy}>
              {busy ? "Enregistrement…" : form.id ? "Enregistrer" : "Créer le code"}
            </button>
          </div>
        </form>
      ) : null}

      {promos.length === 0 ? (
        <Empty>Aucun code promo.</Empty>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="tb">
            <thead>
              <tr>
                <th>Code</th>
                <th className="r">Remise</th>
                <th className="r">Utilisations</th>
                <th>Validité</th>
                <th>État</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {promos.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div style={{ fontWeight: 800, letterSpacing: "0.03em" }}>{p.code}</div>
                    {p.notes ? (
                      <div className="mut" style={{ fontSize: 12 }}>
                        {p.notes}
                      </div>
                    ) : null}
                  </td>
                  <td className="r" style={{ fontWeight: 700 }}>
                    {p.discount_percent} %
                  </td>
                  <td className="r">
                    {fmtN(p.uses)}
                    {p.max_uses != null ? ` / ${fmtN(p.max_uses)}` : ""}
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    {p.valid_until ? `jusqu'au ${fmtDate(p.valid_until)}` : "sans fin"}
                  </td>
                  <td>{status(p)}</td>
                  <td className="r" style={{ whiteSpace: "nowrap" }}>
                    <button type="button" className="bt sm" onClick={() => void toggle(p)}>
                      {p.is_active ? "Désactiver" : "Activer"}
                    </button>{" "}
                    <button
                      type="button"
                      className="bt sm"
                      aria-label={`Modifier ${p.code}`}
                      onClick={() =>
                        setForm({
                          id: p.id,
                          code: p.code,
                          discount: String(p.discount_percent),
                          maxUses: p.max_uses != null ? String(p.max_uses) : "",
                          from: p.valid_from ? p.valid_from.slice(0, 10) : "",
                          until: p.valid_until ? p.valid_until.slice(0, 10) : "",
                          notes: p.notes ?? "",
                          active: p.is_active,
                        })
                      }
                    >
                      <Pencil size={13} aria-hidden="true" />
                    </button>{" "}
                    <button type="button" className="bt sm" style={{ color: "#C23B3B" }} aria-label={`Supprimer ${p.code}`} onClick={() => void del(p)}>
                      <Trash size={13} aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
