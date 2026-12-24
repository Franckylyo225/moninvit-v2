import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  LoaderCircle,
  Pencil,
  Plus,
  Star,
  Trash,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  deleteTestimonial,
  listTestimonials,
  reorderTestimonials,
  saveTestimonial,
  setTestimonialPublished,
} from "@/lib/admin.functions";
import { uploadBlogImage } from "@/lib/blog-upload";
import { Card, Empty, PageHead, Pill } from "@/components/admin3/ui";

export const Route = createFileRoute("/admin/temoignages")({
  head: () => ({ meta: [{ title: "Témoignages — Admin MonInvit" }] }),
  component: AdminTestimonials,
});

type Row = Awaited<ReturnType<typeof listTestimonials>>[number];

type Form = {
  id?: string;
  quote: string;
  authorName: string;
  authorDetail: string;
  photoUrl: string;
  rating: number;
  isPublished: boolean;
};

const EMPTY: Form = {
  quote: "",
  authorName: "",
  authorDetail: "",
  photoUrl: "",
  rating: 5,
  isPublished: true,
};
const KEY = ["admin", "testimonials"];
/** L'accueil en affiche au plus six, sur une grille de trois colonnes. */
const MAX_HOME = 6;

function errorText(e: unknown) {
  if (e instanceof Error) {
    // Erreurs de validation zod : on garde la première phrase lisible.
    try {
      const issues = JSON.parse(e.message) as Array<{ message?: string }>;
      if (Array.isArray(issues) && issues[0]?.message) return issues[0].message;
    } catch {
      /* message simple */
    }
    return e.message;
  }
  return "L'enregistrement n'a pas abouti.";
}

function AdminTestimonials() {
  const fetchList = useServerFn(listTestimonials);
  const qc = useQueryClient();
  const { data: rows, isLoading } = useQuery({ queryKey: KEY, queryFn: () => fetchList() });
  const [form, setForm] = useState<Form | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: KEY });

  const published = (rows ?? []).filter((r) => r.isPublished);

  return (
    <>
      <PageHead eyebrow="Marketing · page d'accueil" title="Témoignages">
        <button type="button" className="bt acc" onClick={() => setForm({ ...EMPTY })}>
          <Plus size={15} aria-hidden="true" /> Nouveau témoignage
        </button>
      </PageHead>

      <p className="mut" style={{ margin: "-6px 0 18px", fontSize: 13.5, maxWidth: 720 }}>
        Les témoignages publiés s'affichent sur l'accueil, dans l'ordre de cette liste, dans la
        section « Ils nous ont fait confiance ». L'accueil en montre {MAX_HOME} au plus, sur trois
        colonnes : 3 ou 6 tombent juste. Sans témoignage publié, la section disparaît.
      </p>

      {form ? (
        <TestimonialForm initial={form} onClose={() => setForm(null)} onSaved={refresh} />
      ) : null}

      <Card
        title="Sur l'accueil"
        sub={`${published.length} publié${published.length > 1 ? "s" : ""}${
          published.length > MAX_HOME ? ` · seuls les ${MAX_HOME} premiers s'affichent` : ""
        }`}
      >
        {isLoading ? (
          <Empty>Chargement…</Empty>
        ) : !rows?.length ? (
          <Empty>Aucun témoignage. Ajoutez-en un pour l'afficher sur l'accueil.</Empty>
        ) : (
          <TestimonialList rows={rows} onEdit={(r) => setForm(toForm(r))} onChanged={refresh} />
        )}
      </Card>
    </>
  );
}

function toForm(r: Row): Form {
  return {
    id: r.id,
    quote: r.quote,
    authorName: r.authorName,
    authorDetail: r.authorDetail ?? "",
    photoUrl: r.photoUrl ?? "",
    rating: r.rating,
    isPublished: r.isPublished,
  };
}

function TestimonialList({
  rows,
  onEdit,
  onChanged,
}: {
  rows: Row[];
  onEdit: (r: Row) => void;
  onChanged: () => void;
}) {
  const publish = useServerFn(setTestimonialPublished);
  const remove = useServerFn(deleteTestimonial);
  const reorder = useServerFn(reorderTestimonials);
  const [busy, setBusy] = useState<string | null>(null);

  const run = async (key: string, fn: () => Promise<unknown>, ok: string) => {
    setBusy(key);
    try {
      await fn();
      toast.success(ok);
      onChanged();
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setBusy(null);
    }
  };

  const move = (i: number, dir: -1 | 1) => {
    const ids = rows.map((r) => r.id);
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    void run(`move-${rows[i].id}`, () => reorder({ data: { ids } }), "Ordre enregistré");
  };

  let shown = 0;
  return (
    <table className="tb">
      <thead>
        <tr>
          <th style={{ width: 70 }}>Ordre</th>
          <th>Témoignage</th>
          <th>Auteur</th>
          <th>État</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => {
          const onHome = r.isPublished && ++shown <= MAX_HOME;
          return (
            <tr key={r.id}>
              <td>
                <div className="row" style={{ gap: 4 }}>
                  <button
                    type="button"
                    className="bt sm"
                    style={{ padding: "0 8px" }}
                    disabled={i === 0 || busy !== null}
                    onClick={() => move(i, -1)}
                    aria-label="Monter"
                  >
                    <ArrowUp size={13} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="bt sm"
                    style={{ padding: "0 8px" }}
                    disabled={i === rows.length - 1 || busy !== null}
                    onClick={() => move(i, 1)}
                    aria-label="Descendre"
                  >
                    <ArrowDown size={13} aria-hidden="true" />
                  </button>
                </div>
              </td>
              <td style={{ maxWidth: 420 }}>
                <div style={{ fontSize: 13.5, lineHeight: 1.45 }}>« {r.quote} »</div>
                <div className="mut" style={{ fontSize: 12, marginTop: 4 }}>
                  {"★".repeat(r.rating)}
                  <span style={{ opacity: 0.35 }}>{"★".repeat(5 - r.rating)}</span>
                </div>
              </td>
              <td>
                <div className="row" style={{ gap: 10 }}>
                  <Avatar url={r.photoUrl} name={r.authorName} />
                  <div>
                    <div style={{ fontWeight: 700 }}>{r.authorName}</div>
                    {r.authorDetail ? (
                      <div className="mut" style={{ fontSize: 12.5 }}>
                        {r.authorDetail}
                      </div>
                    ) : null}
                  </div>
                </div>
              </td>
              <td>
                {onHome ? (
                  <Pill tone="gr" dot>
                    Sur l'accueil
                  </Pill>
                ) : r.isPublished ? (
                  <Pill tone="am" dot>
                    Publié, hors des {MAX_HOME}
                  </Pill>
                ) : (
                  <Pill tone="gy" dot>
                    Masqué
                  </Pill>
                )}
              </td>
              <td className="r">
                <div className="row" style={{ gap: 6, justifyContent: "flex-end" }}>
                  <button
                    type="button"
                    className="bt sm"
                    disabled={busy !== null}
                    onClick={() =>
                      void run(
                        `pub-${r.id}`,
                        () => publish({ data: { id: r.id, isPublished: !r.isPublished } }),
                        r.isPublished ? "Témoignage masqué" : "Témoignage publié",
                      )
                    }
                  >
                    {r.isPublished ? (
                      <EyeOff size={13} aria-hidden="true" />
                    ) : (
                      <Eye size={13} aria-hidden="true" />
                    )}
                    {r.isPublished ? "Masquer" : "Publier"}
                  </button>
                  <button
                    type="button"
                    className="bt sm"
                    onClick={() => onEdit(r)}
                    aria-label={`Modifier le témoignage de ${r.authorName}`}
                  >
                    <Pencil size={13} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="bt sm"
                    disabled={busy !== null}
                    aria-label={`Supprimer le témoignage de ${r.authorName}`}
                    onClick={() => {
                      if (!window.confirm(`Supprimer le témoignage de ${r.authorName} ?`)) return;
                      void run(
                        `del-${r.id}`,
                        () => remove({ data: { id: r.id } }),
                        "Témoignage supprimé",
                      );
                    }}
                  >
                    {busy === `del-${r.id}` ? (
                      <LoaderCircle size={13} className="animate-spin" aria-hidden="true" />
                    ) : (
                      <Trash size={13} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function Avatar({ url, name, size = 36 }: { url: string | null; name: string; size?: number }) {
  if (url)
    return (
      <img
        src={url}
        alt=""
        style={{ width: size, height: size, borderRadius: 999, objectFit: "cover", flex: "none" }}
      />
    );
  const ini = name
    .replace(/[&,]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        borderRadius: 999,
        flex: "none",
        display: "grid",
        placeItems: "center",
        background: "#16110F",
        color: "#fff",
        fontWeight: 700,
        fontSize: 12,
      }}
    >
      {ini || "·"}
    </span>
  );
}

function TestimonialForm({
  initial,
  onClose,
  onSaved,
}: {
  initial: Form;
  onClose: () => void;
  onSaved: () => void;
}) {
  const save = useServerFn(saveTestimonial);
  const [f, setF] = useState<Form>(initial);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = (patch: Partial<Form>) => setF((v) => ({ ...v, ...patch }));
  const quoteLen = f.quote.trim().length;

  const submit = async () => {
    setSaving(true);
    try {
      await save({
        data: {
          id: f.id,
          quote: f.quote.trim().replace(/^«\s*|\s*»$/g, ""),
          authorName: f.authorName,
          authorDetail: f.authorDetail,
          photoUrl: f.photoUrl,
          rating: f.rating,
          isPublished: f.isPublished,
        },
      });
      toast.success(f.id ? "Témoignage modifié" : "Témoignage ajouté");
      onSaved();
      onClose();
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setSaving(false);
    }
  };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      set({ photoUrl: await uploadBlogImage(file) });
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <Card
      title={f.id ? "Modifier le témoignage" : "Nouveau témoignage"}
      right={
        <button type="button" className="bt sm" onClick={onClose} aria-label="Fermer">
          <X size={14} aria-hidden="true" />
        </button>
      }
      style={{ marginBottom: 16 }}
    >
      <div className="g c2" style={{ alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <label>
            <span className="lbl">Témoignage</span>
            <textarea
              className="inp"
              style={{ height: 120, padding: "12px 14px", resize: "vertical", lineHeight: 1.45 }}
              value={f.quote}
              maxLength={400}
              onChange={(e) => set({ quote: e.target.value })}
              placeholder="Toute la famille a confirmé depuis le groupe WhatsApp…"
            />
            <span className="mut" style={{ fontSize: 12 }}>
              {quoteLen} / 400 caractères · sans guillemets, ils sont ajoutés à l'affichage
            </span>
          </label>
          <div className="g c2" style={{ marginBottom: 0 }}>
            <label>
              <span className="lbl">Nom</span>
              <input
                className="inp"
                value={f.authorName}
                maxLength={80}
                onChange={(e) => set({ authorName: e.target.value })}
                placeholder="Mariam & Ibrahim"
              />
            </label>
            <label>
              <span className="lbl">Précision · facultatif</span>
              <input
                className="inp"
                value={f.authorDetail}
                maxLength={80}
                onChange={(e) => set({ authorDetail: e.target.value })}
                placeholder="Mariage · Yopougon"
              />
            </label>
          </div>
          <div>
            <span className="lbl">Note</span>
            <div className="row" style={{ gap: 4 }} role="radiogroup" aria-label="Note sur 5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={f.rating === n}
                  aria-label={`${n} sur 5`}
                  onClick={() => set({ rating: n })}
                  style={{ background: "none", border: 0, padding: 4, cursor: "pointer" }}
                >
                  <Star
                    size={22}
                    aria-hidden="true"
                    fill={n <= f.rating ? "#E82050" : "none"}
                    color={n <= f.rating ? "#E82050" : "#C9BFB8"}
                  />
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="lbl">Photo · facultatif</span>
            <div className="row">
              <Avatar url={f.photoUrl || null} name={f.authorName || "?"} size={48} />
              <button
                type="button"
                className="bt sm"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? (
                  <LoaderCircle size={13} className="animate-spin" aria-hidden="true" />
                ) : (
                  <Upload size={13} aria-hidden="true" />
                )}
                {f.photoUrl ? "Changer" : "Ajouter une photo"}
              </button>
              {f.photoUrl ? (
                <button type="button" className="bt sm" onClick={() => set({ photoUrl: "" })}>
                  Retirer
                </button>
              ) : null}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => void upload(e.target.files?.[0])}
              />
            </div>
            <span className="mut" style={{ fontSize: 12 }}>
              Sans photo, les initiales s'affichent.
            </span>
          </div>
          <label className="row" style={{ gap: 8, cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={f.isPublished}
              onChange={(e) => set({ isPublished: e.target.checked })}
            />
            <span style={{ fontWeight: 600, fontSize: 14 }}>Publier sur l'accueil</span>
          </label>
          <div className="row">
            <button
              type="button"
              className="bt acc"
              onClick={() => void submit()}
              disabled={saving || uploading}
            >
              {saving ? (
                <LoaderCircle size={14} className="animate-spin" aria-hidden="true" />
              ) : null}
              Enregistrer
            </button>
            <button type="button" className="bt" onClick={onClose}>
              Annuler
            </button>
          </div>
        </div>
        <div>
          <span className="lbl">Aperçu</span>
          <div
            style={{
              background: "#EFE8E1",
              borderRadius: 20,
              padding: 20,
            }}
          >
            <div
              style={{
                background: "#fff",
                borderRadius: 22,
                padding: 24,
                display: "flex",
                flexDirection: "column",
                gap: 16,
                minHeight: 220,
              }}
            >
              <div>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    size={16}
                    aria-hidden="true"
                    fill={n <= f.rating ? "#E82050" : "#D9D0C9"}
                    color={n <= f.rating ? "#E82050" : "#D9D0C9"}
                    style={{ display: "inline-block" }}
                  />
                ))}
              </div>
              <p
                style={{
                  margin: 0,
                  fontFamily: "'Cormorant Garamond', Georgia, serif",
                  fontSize: 22,
                  lineHeight: 1.3,
                }}
              >
                « {f.quote.trim() || "Votre témoignage"} »
              </p>
              <div className="row" style={{ marginTop: "auto" }}>
                <Avatar url={f.photoUrl || null} name={f.authorName || "?"} size={40} />
                <div>
                  <div style={{ fontWeight: 700 }}>{f.authorName || "Nom"}</div>
                  {f.authorDetail ? (
                    <div className="mut" style={{ fontSize: 12.5 }}>
                      {f.authorDetail}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
