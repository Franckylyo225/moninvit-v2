import { createFileRoute } from "@tanstack/react-router";
import { PageHead } from "@/components/admin3/ui";
import { useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  Plus,
  Pencil,
  Trash,
  LoaderCircle,
  Eye,
  EyeOff,
  Star,
  ExternalLink,
  Upload,
} from "lucide-react";
import {
  listBlogPosts,
  upsertBlogPost,
  setBlogPostPublished,
  deleteBlogPost,
} from "@/lib/admin.functions";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { uploadBlogImage } from "@/lib/blog-upload";
import { CATEGORY_LABELS, type BlogCategory } from "@/lib/blog";
import {
  GUIDE_PATHS,
  GUIDE_PATH_INFO,
  GUIDE_TOPICS,
  GUIDE_TOPIC_LABELS,
  type GuidePath,
  type GuideTopic,
} from "@/lib/guide";

export const Route = createFileRoute("/admin/blog")({
  component: AdminBlog,
});

type PostRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string | null;
  cover_image_url: string | null;
  category: BlogCategory;
  author_name: string;
  author_avatar_url: string | null;
  reading_time_minutes: number;
  is_featured: boolean;
  is_published: boolean;
  published_at: string | null;
  seo_title: string | null;
  seo_description: string | null;
  show_in_blog: boolean;
  show_in_guide: boolean;
  guide_topic: GuideTopic | null;
  guide_path: GuidePath | null;
  guide_path_order: number | null;
  view_count: number;
  created_at: string;
  updated_at: string;
};

type FormState = {
  id?: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  cover_image_url: string;
  category: BlogCategory;
  author_name: string;
  author_avatar_url: string;
  reading_time_minutes: number;
  is_featured: boolean;
  is_published: boolean;
  seo_title: string;
  seo_description: string;
  show_in_blog: boolean;
  show_in_guide: boolean;
  guide_topic: GuideTopic | "";
  guide_path: GuidePath | "";
  guide_path_order: number;
};

const EMPTY_FORM: FormState = {
  slug: "",
  title: "",
  excerpt: "",
  content: "",
  cover_image_url: "",
  category: "organisation",
  author_name: "L'équipe MonInvit",
  author_avatar_url: "",
  reading_time_minutes: 4,
  is_featured: false,
  is_published: false,
  seo_title: "",
  seo_description: "",
  show_in_blog: true,
  show_in_guide: false,
  guide_topic: "",
  guide_path: "",
  guide_path_order: 1,
};

const CATEGORY_KEYS = Object.keys(CATEGORY_LABELS) as BlogCategory[];

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function fmt(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const inputCls =
  "w-full rounded-md border border-border/70 bg-white px-3 py-2 text-sm outline-none focus:border-primary/60";

function AdminBlog() {
  const load = useServerFn(listBlogPosts);
  const save = useServerFn(upsertBlogPost);
  const togglePublish = useServerFn(setBlogPostPublished);
  const remove = useServerFn(deleteBlogPost);

  const [rows, setRows] = useState<PostRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "published" | "draft" | "guide" | "blog">("all");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [coverUploading, setCoverUploading] = useState(false);
  const coverRef = useRef<HTMLInputElement>(null);

  async function handleCoverUpload(file: File) {
    setCoverUploading(true);
    try {
      const url = await uploadBlogImage(file);
      setForm((f) => (f ? { ...f, cover_image_url: url } : f));
      toast.success("Image de couverture ajoutée");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Envoi impossible");
    } finally {
      setCoverUploading(false);
    }
  }

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const data = (await load()) as unknown as PostRow[];
      setRows(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chargement impossible");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter === "published" && !r.is_published) return false;
      if (filter === "draft" && r.is_published) return false;
      if (filter === "guide" && !r.show_in_guide) return false;
      if (filter === "blog" && !r.show_in_blog) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.slug.toLowerCase().includes(q) ||
        (r.excerpt ?? "").toLowerCase().includes(q)
      );
    });
  }, [rows, filter, search]);

  const stats = useMemo(
    () => ({
      total: rows.length,
      published: rows.filter((r) => r.is_published).length,
      drafts: rows.filter((r) => !r.is_published).length,
      guide: rows.filter((r) => r.show_in_guide).length,
    }),
    [rows],
  );

  function openNew() {
    setForm({ ...EMPTY_FORM });
  }

  function openEdit(row: PostRow) {
    setForm({
      id: row.id,
      slug: row.slug,
      title: row.title,
      excerpt: row.excerpt ?? "",
      content: row.content ?? "",
      cover_image_url: row.cover_image_url ?? "",
      category: row.category,
      author_name: row.author_name,
      author_avatar_url: row.author_avatar_url ?? "",
      reading_time_minutes: row.reading_time_minutes,
      is_featured: row.is_featured,
      is_published: row.is_published,
      seo_title: row.seo_title ?? "",
      seo_description: row.seo_description ?? "",
      show_in_blog: row.show_in_blog,
      show_in_guide: row.show_in_guide,
      guide_topic: row.guide_topic ?? "",
      guide_path: row.guide_path ?? "",
      guide_path_order: row.guide_path_order ?? 1,
    });
  }

  /** Prochaine étape libre d'un parcours, pour pré-remplir le numéro. */
  function nextStep(path: GuidePath, exceptId?: string) {
    const orders = rows
      .filter((r) => r.guide_path === path && r.id !== exceptId)
      .map((r) => r.guide_path_order ?? 0);
    return orders.length ? Math.max(...orders) + 1 : 1;
  }

  async function handleSave() {
    if (!form) return;
    if (!form.show_in_blog && !form.show_in_guide) {
      toast.error("Choisissez au moins une rubrique : Guide ou Blog.");
      return;
    }
    if (form.show_in_guide && !form.guide_topic) {
      toast.error("Choisissez le thème du guide.");
      return;
    }
    setSaving(true);
    try {
      await save({
        data: {
          ...(form.id ? { id: form.id } : {}),
          slug: form.slug || slugify(form.title),
          title: form.title,
          excerpt: form.excerpt || null,
          content: form.content || null,
          cover_image_url: form.cover_image_url || null,
          category: form.category,
          author_name: form.author_name,
          author_avatar_url: form.author_avatar_url || null,
          reading_time_minutes: form.reading_time_minutes,
          is_featured: form.is_featured,
          is_published: form.is_published,
          published_at: null,
          seo_title: form.seo_title || null,
          seo_description: form.seo_description || null,
          show_in_blog: form.show_in_blog,
          show_in_guide: form.show_in_guide,
          guide_topic: form.show_in_guide ? form.guide_topic || null : null,
          guide_path: form.show_in_guide ? form.guide_path || null : null,
          guide_path_order: form.show_in_guide && form.guide_path ? form.guide_path_order : null,
        },
      });
      toast.success(form.id ? "Article mis à jour" : "Article créé");
      setForm(null);
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Enregistrement impossible");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(row: PostRow) {
    setBusyId(row.id);
    try {
      await togglePublish({ data: { id: row.id, is_published: !row.is_published } });
      toast.success(row.is_published ? "Article dépublié" : "Article publié");
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action impossible");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(row: PostRow) {
    if (!window.confirm(`Supprimer définitivement « ${row.title} » ?`)) return;
    setBusyId(row.id);
    try {
      await remove({ data: { id: row.id } });
      toast.success("Article supprimé");
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Suppression impossible");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="mr-auto">
          <PageHead eyebrow="Marketing · articles du Guide et du Blog" title="Blog et Guide" />
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground"
        >
          <Plus size={15} /> Nouvel article
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total", value: stats.total },
          { label: "Publiés", value: stats.published },
          { label: "Brouillons", value: stats.drafts },
          { label: "Dans le Guide", value: stats.guide },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border/70 bg-white p-4">
            <p className="text-[11px] uppercase tracking-widest text-muted-foreground">{s.label}</p>
            <p className="font-serif text-2xl">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(["all", "published", "draft", "guide", "blog"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-3 py-1.5 text-[12px] ${
              filter === f
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border/70 bg-white hover:bg-secondary"
            }`}
          >
            {
              {
                all: "Tous",
                published: "Publiés",
                draft: "Brouillons",
                guide: "Guide",
                blog: "Blog",
              }[f]
            }
          </button>
        ))}
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un titre, un slug…"
          className="ml-auto w-full max-w-xs rounded-full border border-border/70 bg-white px-3 py-1.5 text-[13px] outline-none focus:border-primary/60"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-border/70 bg-white">
        {loading ? (
          <p className="p-6 text-center text-sm text-muted-foreground">Chargement…</p>
        ) : error ? (
          <p className="p-6 text-center text-sm text-destructive">{error}</p>
        ) : filtered.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted-foreground">Aucun article.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border/70 bg-neutral-50 text-[11px] uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="px-4 py-2 font-normal">Titre</th>
                <th className="px-4 py-2 font-normal">Rubriques</th>
                <th className="px-4 py-2 font-normal">Statut</th>
                <th className="px-4 py-2 font-normal">Publié le</th>
                <th className="px-4 py-2 font-normal text-right">Lectures</th>
                <th className="px-4 py-2 font-normal text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id} className="border-b border-border/50 last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {row.is_featured && <Star size={14} className="text-primary" />}
                      <div className="min-w-0">
                        <p className="truncate font-medium">{row.title}</p>
                        <p className="truncate text-[11px] text-muted-foreground">/{row.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[12px] leading-5">
                    {row.show_in_guide ? (
                      <div>
                        <b className="font-medium">Guide</b>
                        {row.guide_topic ? ` · ${GUIDE_TOPIC_LABELS[row.guide_topic]}` : ""}
                        {row.guide_path ? (
                          <span className="text-muted-foreground">
                            {` · ${GUIDE_PATH_INFO[row.guide_path].title}, étape ${row.guide_path_order ?? 1}`}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                    {row.show_in_blog ? (
                      <div>
                        <b className="font-medium">Blog</b>
                        {` · ${CATEGORY_LABELS[row.category] ?? row.category}`}
                      </div>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] ${
                        row.is_published
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-neutral-100 text-neutral-600"
                      }`}
                    >
                      {row.is_published ? "Publié" : "Brouillon"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[12px] text-muted-foreground">
                    {fmt(row.published_at)}
                  </td>
                  <td className="px-4 py-3 text-right text-[12px] tabular-nums">
                    {row.view_count.toLocaleString("fr-FR")}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {row.is_published && (
                        <a
                          href={`/${row.show_in_blog ? "blog" : "guide"}/${row.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          title="Voir l'article"
                          className="rounded-md p-1.5 hover:bg-secondary"
                        >
                          <ExternalLink size={15} />
                        </a>
                      )}
                      <button
                        onClick={() => handleToggle(row)}
                        disabled={busyId === row.id}
                        title={row.is_published ? "Dépublier" : "Publier"}
                        className="rounded-md p-1.5 hover:bg-secondary disabled:opacity-50"
                      >
                        {busyId === row.id ? (
                          <LoaderCircle size={15} className="animate-spin" />
                        ) : row.is_published ? (
                          <EyeOff size={15} />
                        ) : (
                          <Eye size={15} />
                        )}
                      </button>
                      <button
                        onClick={() => openEdit(row)}
                        title="Modifier"
                        className="rounded-md p-1.5 hover:bg-secondary"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => handleDelete(row)}
                        disabled={busyId === row.id}
                        title="Supprimer"
                        className="rounded-md p-1.5 text-destructive hover:bg-destructive/10 disabled:opacity-50"
                      >
                        <Trash size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {form && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-6 w-full max-w-2xl space-y-4 rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center gap-3">
              <h2 className="mr-auto font-serif text-lg">
                {form.id ? "Modifier l'article" : "Nouvel article"}
              </h2>
              <button
                onClick={() => setForm(null)}
                className="rounded-full border border-border/70 px-3 py-1 text-[12px] hover:bg-secondary"
              >
                Fermer
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="sm:col-span-2 space-y-1">
                <span className="text-[12px] text-muted-foreground">Titre</span>
                <input
                  className={inputCls}
                  value={form.title}
                  onChange={(e) =>
                    setForm((f) =>
                      f
                        ? {
                            ...f,
                            title: e.target.value,
                            slug: f.id || f.slug ? f.slug : slugify(e.target.value),
                          }
                        : f,
                    )
                  }
                />
              </label>

              <label className="space-y-1">
                <span className="text-[12px] text-muted-foreground">Slug</span>
                <input
                  className={inputCls}
                  value={form.slug}
                  onChange={(e) => setForm((f) => (f ? { ...f, slug: e.target.value } : f))}
                  onBlur={(e) =>
                    setForm((f) => (f ? { ...f, slug: slugify(e.target.value || f.title) } : f))
                  }
                />
              </label>

              <fieldset className="sm:col-span-2 space-y-2 rounded-xl border border-border/70 p-3">
                <legend className="px-1 text-[12px] text-muted-foreground">Où publier</legend>
                <div className="flex flex-wrap gap-4">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.show_in_guide}
                      onChange={(e) =>
                        setForm((f) => (f ? { ...f, show_in_guide: e.target.checked } : f))
                      }
                    />
                    Guide de l'organisatrice
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.show_in_blog}
                      onChange={(e) =>
                        setForm((f) => (f ? { ...f, show_in_blog: e.target.checked } : f))
                      }
                    />
                    Blog
                  </label>
                </div>
                {form.show_in_guide ? (
                  <div className="grid gap-3 sm:grid-cols-3">
                    <label className="space-y-1">
                      <span className="text-[12px] text-muted-foreground">Thème du guide</span>
                      <select
                        className={inputCls}
                        value={form.guide_topic}
                        onChange={(e) =>
                          setForm((f) =>
                            f ? { ...f, guide_topic: e.target.value as GuideTopic | "" } : f,
                          )
                        }
                      >
                        <option value="">Choisir…</option>
                        {GUIDE_TOPICS.map((t) => (
                          <option key={t} value={t}>
                            {GUIDE_TOPIC_LABELS[t]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="text-[12px] text-muted-foreground">Parcours</span>
                      <select
                        className={inputCls}
                        value={form.guide_path}
                        onChange={(e) => {
                          const path = e.target.value as GuidePath | "";
                          setForm((f) =>
                            f
                              ? {
                                  ...f,
                                  guide_path: path,
                                  guide_path_order:
                                    path && path !== f.guide_path
                                      ? nextStep(path, f.id)
                                      : f.guide_path_order,
                                }
                              : f,
                          );
                        }}
                      >
                        <option value="">Aucun parcours</option>
                        {GUIDE_PATHS.map((p) => (
                          <option key={p} value={p}>
                            {GUIDE_PATH_INFO[p].title}
                          </option>
                        ))}
                      </select>
                    </label>
                    {form.guide_path ? (
                      <label className="space-y-1">
                        <span className="text-[12px] text-muted-foreground">Étape n°</span>
                        <input
                          type="number"
                          min={1}
                          max={99}
                          className={inputCls}
                          value={form.guide_path_order}
                          onChange={(e) =>
                            setForm((f) =>
                              f ? { ...f, guide_path_order: Number(e.target.value) || 1 } : f,
                            )
                          }
                        />
                      </label>
                    ) : null}
                  </div>
                ) : null}
              </fieldset>

              <label className={`space-y-1 ${form.show_in_blog ? "" : "hidden"}`}>
                <span className="text-[12px] text-muted-foreground">Catégorie du blog</span>
                <select
                  className={inputCls}
                  value={form.category}
                  onChange={(e) =>
                    setForm((f) => (f ? { ...f, category: e.target.value as BlogCategory } : f))
                  }
                >
                  {CATEGORY_KEYS.map((k) => (
                    <option key={k} value={k}>
                      {CATEGORY_LABELS[k]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="sm:col-span-2 space-y-1">
                <span className="text-[12px] text-muted-foreground">Extrait</span>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={form.excerpt}
                  onChange={(e) => setForm((f) => (f ? { ...f, excerpt: e.target.value } : f))}
                />
              </label>

              <div className="sm:col-span-2 space-y-1">
                <span className="text-[12px] text-muted-foreground">Contenu</span>
                <RichTextEditor
                  value={form.content}
                  onChange={(html) => setForm((f) => (f ? { ...f, content: html } : f))}
                />
              </div>

              <div className="sm:col-span-2 space-y-2">
                <span className="text-[12px] text-muted-foreground">Image de couverture</span>
                {form.cover_image_url ? (
                  <div className="relative overflow-hidden rounded-xl border border-border/70">
                    <img
                      src={form.cover_image_url}
                      alt="Aperçu de la couverture"
                      className="h-44 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setForm((f) => (f ? { ...f, cover_image_url: "" } : f))}
                      className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 shadow hover:bg-white"
                      title="Retirer l'image"
                    >
                      <Trash size={15} className="text-destructive" />
                    </button>
                  </div>
                ) : null}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => coverRef.current?.click()}
                    disabled={coverUploading}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border/70 px-3 py-1.5 text-[12px] hover:bg-secondary disabled:opacity-60"
                  >
                    {coverUploading ? (
                      <LoaderCircle size={14} className="animate-spin" />
                    ) : (
                      <Upload size={14} />
                    )}
                    {form.cover_image_url ? "Remplacer l'image" : "Téléverser une image"}
                  </button>
                  <input
                    ref={coverRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      if (f) void handleCoverUpload(f);
                    }}
                  />
                  <input
                    className={`${inputCls} flex-1 min-w-[220px]`}
                    placeholder="…ou collez une URL d'image"
                    value={form.cover_image_url}
                    onChange={(e) =>
                      setForm((f) => (f ? { ...f, cover_image_url: e.target.value } : f))
                    }
                  />
                </div>
              </div>

              <label className="space-y-1">
                <span className="text-[12px] text-muted-foreground">Auteur</span>
                <input
                  className={inputCls}
                  value={form.author_name}
                  onChange={(e) => setForm((f) => (f ? { ...f, author_name: e.target.value } : f))}
                />
              </label>

              <label className="space-y-1">
                <span className="text-[12px] text-muted-foreground">Temps de lecture (min)</span>
                <input
                  type="number"
                  min={1}
                  className={inputCls}
                  value={form.reading_time_minutes}
                  onChange={(e) =>
                    setForm((f) =>
                      f ? { ...f, reading_time_minutes: Number(e.target.value) || 1 } : f,
                    )
                  }
                />
              </label>

              <label className="space-y-1">
                <span className="text-[12px] text-muted-foreground">Titre SEO</span>
                <input
                  className={inputCls}
                  value={form.seo_title}
                  onChange={(e) => setForm((f) => (f ? { ...f, seo_title: e.target.value } : f))}
                />
              </label>

              <label className="space-y-1">
                <span className="text-[12px] text-muted-foreground">Description SEO</span>
                <input
                  className={inputCls}
                  value={form.seo_description}
                  onChange={(e) =>
                    setForm((f) => (f ? { ...f, seo_description: e.target.value } : f))
                  }
                />
              </label>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) =>
                    setForm((f) => (f ? { ...f, is_published: e.target.checked } : f))
                  }
                />
                Publier l'article
              </label>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) =>
                    setForm((f) => (f ? { ...f, is_featured: e.target.checked } : f))
                  }
                />
                Mettre à la une
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setForm(null)}
                className="rounded-full border border-border/70 px-4 py-2 text-sm hover:bg-secondary"
              >
                Annuler
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-60"
              >
                {saving && <LoaderCircle size={15} className="animate-spin" />} Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
