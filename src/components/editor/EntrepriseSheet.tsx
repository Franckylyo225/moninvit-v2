import { useRef, useState } from "react";
import imageCompression from "browser-image-compression";
import { ImagePlus, Loader2, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { photoPath } from "@/lib/photo-path";
import { ensureAuthOrMessage, friendlyUploadError } from "@/lib/upload-errors";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import type { Couple } from "@/lib/wedding-store";
import { useAutosaveContext } from "@/lib/autosave-context";
import {
  MAX_PARTNERS,
  MAX_PERKS,
  MAX_SPEAKERS,
  newId,
  type EventPartner,
  type EventPerk,
  type EventSpeaker,
} from "@/lib/entreprise-sections";

export type EntrepriseKind = "speakers" | "perks" | "partners";

const FIELD =
  "h-12 w-full rounded-[14px] border border-v3-border-soft bg-white px-3.5 text-[16px] outline-none focus-visible:border-framboise-500 focus-visible:ring-2 focus-visible:ring-framboise-500/20";

interface Props {
  open: boolean;
  kind: EntrepriseKind;
  onOpenChange: (o: boolean) => void;
  couple: Couple;
  persist: (patch: Partial<Couple>) => void;
  eventId: string | null;
}

const SIGNED_URL_EXPIRY = 60 * 60 * 24 * 365 * 10;

const COPY: Record<EntrepriseKind, { title: string; intro: string; add: string; empty: string }> = {
  speakers: {
    title: "Intervenants",
    intro: "Les personnes qui prendront la parole : nom, fonction et horaire de passage.",
    add: "Ajouter un intervenant",
    empty: "Aucun intervenant. La section reste masquée tant que la liste est vide.",
  },
  perks: {
    title: "Avantages invités",
    intro: "Ce que vos invités obtiennent en venant : une valeur mise en avant et sa description.",
    add: "Ajouter un avantage",
    empty: "Aucun avantage. La section reste masquée tant que la liste est vide.",
  },
  partners: {
    title: "Partenaires",
    intro: "Les marques et organisations qui vous accompagnent.",
    add: "Ajouter un partenaire",
    empty: "Aucun partenaire. La section reste masquée tant que la liste est vide.",
  },
};

export function EntrepriseSheet({ open, kind, onOpenChange, couple, persist, eventId }: Props) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { track, beginOp } = useAutosaveContext();
  // Un nouveau logo pour le même partenaire : l'envoi plus ancien ne l'écrase pas.
  const logoRev = useRef<Map<string, number>>(new Map());
  const target = useRef<string | null>(null);
  const partnersRef = useRef<EventPartner[]>([]);
  const copy = COPY[kind];
  const speakers = couple.speakers ?? [];
  const perks = couple.perks ?? [];
  const partners = couple.partners ?? [];
  const count =
    kind === "speakers" ? speakers.length : kind === "perks" ? perks.length : partners.length;
  partnersRef.current = partners;
  // Toute écriture de la liste part de sa version la plus récente, mise à jour
  // tout de suite : deux logos qui finissent en même temps ne s'effacent pas.
  const setPartners = (update: (list: EventPartner[]) => EventPartner[]) => {
    const next = update(partnersRef.current);
    partnersRef.current = next;
    persist({ partners: next });
  };
  const bumpLogo = (id: string) => {
    const n = (logoRev.current.get(id) ?? 0) + 1;
    logoRev.current.set(id, n);
    return n;
  };
  const max = kind === "speakers" ? MAX_SPEAKERS : kind === "perks" ? MAX_PERKS : MAX_PARTNERS;

  const add = () => {
    if (count >= max) return;
    if (kind === "speakers")
      persist({ speakers: [...speakers, { id: newId(), nom: "", role: "", quand: "" }] });
    if (kind === "perks") persist({ perks: [...perks, { id: newId(), v: "", t: "" }] });
    if (kind === "partners") setPartners((list) => [...list, { id: newId(), nom: "" }]);
  };

  const patchItem = <T extends { id: string }>(list: T[], id: string, p: Partial<T>) =>
    list.map((x) => (x.id === id ? { ...x, ...p } : x));

  const uploadLogo = (file: File) => track(sendLogo(file));

  const sendLogo = async (file: File) => {
    const alive = beginOp();
    const id = target.current;
    if (!id) return;
    const rev = bumpLogo(id);
    if (!eventId) {
      setError("Terminez d'abord votre profil pour envoyer un logo.");
      return;
    }
    if (!/^image\/(png|jpe?g|webp)$/i.test(file.type)) {
      setError("Choisissez un logo au format PNG, JPEG ou WebP.");
      return;
    }
    setError(null);
    const authMsg = await ensureAuthOrMessage();
    if (authMsg) {
      setError(authMsg);
      // Échec signalé à l\'enregistrement : la sortie de l\'éditeur le dira.
      throw new Error(authMsg);
    }
    setBusyId(id);
    try {
      // PNG conservé : un logo a souvent un fond transparent.
      const keepPng = /png|webp/i.test(file.type);
      let payload: Blob = file;
      try {
        payload = await imageCompression(file, {
          maxSizeMB: 0.4,
          maxWidthOrHeight: 600,
          useWebWorker: true,
          fileType: keepPng ? "image/png" : "image/jpeg",
        });
      } catch (compErr) {
        console.warn("[logo] compression failed, uploading original", compErr);
      }
      const ext = keepPng ? "png" : "jpg";
      const path = await photoPath(eventId, "partners", ext);
      if (!alive()) return;
      const { error: upErr } = await supabase.storage.from("wedding-photos").upload(path, payload, {
        contentType: keepPng ? "image/png" : "image/jpeg",
        upsert: false,
      });
      if (upErr) throw upErr;
      const { data: signed, error: sErr } = await supabase.storage
        .from("wedding-photos")
        .createSignedUrl(path, SIGNED_URL_EXPIRY);
      if (sErr || !signed?.signedUrl) throw sErr ?? new Error("URL introuvable");
      if (!alive() || logoRev.current.get(id) !== rev) return;
      setPartners((list) => patchItem(list, id, { logoUrl: signed.signedUrl }));
    } catch (err) {
      console.error("[partner logo]", err);
      setError(friendlyUploadError(err));
      throw err;
    } finally {
      setBusyId(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title={copy.title}>
      <div className="space-y-4">
        <p className="text-[13px] opacity-70">{copy.intro}</p>

        {count === 0 && (
          <p className="rounded-[16px] bg-v3-bg px-4 py-3 text-[13px] font-semibold text-v3-muted">
            {copy.empty}
          </p>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void uploadLogo(f);
          }}
        />
        {error && (
          <p role="alert" className="text-[13px] font-semibold text-[#B3261E]">
            {error}
          </p>
        )}
        <ul className="space-y-3">
          {kind === "speakers" &&
            speakers.map((s: EventSpeaker) => (
              <Row
                key={s.id}
                label={s.nom || "Nouvel intervenant"}
                onDelete={() => persist({ speakers: speakers.filter((x) => x.id !== s.id) })}
              >
                <input
                  className={FIELD}
                  placeholder="Nom et prénom"
                  aria-label="Nom"
                  maxLength={80}
                  value={s.nom}
                  onChange={(e) =>
                    persist({ speakers: patchItem(speakers, s.id, { nom: e.target.value }) })
                  }
                />
                <input
                  className={FIELD}
                  placeholder="Fonction, entreprise"
                  aria-label="Fonction"
                  maxLength={80}
                  value={s.role}
                  onChange={(e) =>
                    persist({ speakers: patchItem(speakers, s.id, { role: e.target.value }) })
                  }
                />
                <input
                  className={FIELD}
                  placeholder="Horaire, par exemple 10 h 30"
                  aria-label="Horaire"
                  maxLength={30}
                  value={s.quand}
                  onChange={(e) =>
                    persist({ speakers: patchItem(speakers, s.id, { quand: e.target.value }) })
                  }
                />
              </Row>
            ))}
          {kind === "perks" &&
            perks.map((p: EventPerk) => (
              <Row
                key={p.id}
                label={p.v || p.t || "Nouvel avantage"}
                onDelete={() => persist({ perks: perks.filter((x) => x.id !== p.id) })}
              >
                <input
                  className={FIELD}
                  placeholder="Valeur : -20 %, Offert, 2 pour 1"
                  aria-label="Valeur"
                  maxLength={20}
                  value={p.v}
                  onChange={(e) =>
                    persist({ perks: patchItem(perks, p.id, { v: e.target.value }) })
                  }
                />
                <input
                  className={FIELD}
                  placeholder="Description"
                  aria-label="Description"
                  maxLength={90}
                  value={p.t}
                  onChange={(e) =>
                    persist({ perks: patchItem(perks, p.id, { t: e.target.value }) })
                  }
                />
              </Row>
            ))}
          {kind === "partners" &&
            partners.map((p: EventPartner) => (
              <Row
                key={p.id}
                label={p.nom || "Nouveau partenaire"}
                onDelete={() => {
                  bumpLogo(p.id);
                  setPartners((list) => list.filter((x) => x.id !== p.id));
                }}
              >
                <input
                  className={FIELD}
                  placeholder="Nom du partenaire"
                  aria-label="Nom du partenaire"
                  maxLength={60}
                  value={p.nom}
                  onChange={(e) =>
                    setPartners((list) => patchItem(list, p.id, { nom: e.target.value }))
                  }
                />
                <div className="flex items-center gap-3">
                  <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-[12px] border border-v3-border-soft bg-white">
                    {p.logoUrl ? (
                      <img
                        src={p.logoUrl}
                        alt=""
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <ImagePlus size={20} className="text-v3-muted" aria-hidden="true" />
                    )}
                  </span>
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() => {
                      target.current = p.id;
                      fileRef.current?.click();
                    }}
                    className="inline-flex h-11 items-center gap-2 rounded-pilule bg-white px-4 text-[14px] font-bold text-v3-ink transition active:scale-[0.97] disabled:opacity-50"
                  >
                    {busyId === p.id && <Loader2 size={15} className="animate-spin" />}
                    {p.logoUrl ? "Changer le logo" : "Ajouter un logo"}
                  </button>
                  {p.logoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        // Un logo en cours d'envoi ne revient pas après le retrait.
                        bumpLogo(p.id);
                        setPartners((list) => patchItem(list, p.id, { logoUrl: undefined }));
                      }}
                      className="h-11 px-2 text-[13.5px] font-semibold text-v3-muted"
                    >
                      Retirer
                    </button>
                  )}
                </div>
              </Row>
            ))}
        </ul>

        <button
          type="button"
          onClick={add}
          disabled={count >= max}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-pilule border border-dashed border-v3-border text-[14.5px] font-bold text-v3-ink transition active:scale-[0.98] disabled:opacity-45"
        >
          <Plus size={17} strokeWidth={2.2} />
          {count >= max ? `Maximum atteint (${max})` : copy.add}
        </button>
      </div>
    </BottomSheet>
  );
}

function Row({
  label,
  onDelete,
  children,
}: {
  label: string;
  onDelete: () => void;
  children: React.ReactNode;
}) {
  return (
    <li className="space-y-2 rounded-[18px] border border-v3-border-soft bg-v3-bg p-3">
      <div className="flex items-center justify-between gap-2">
        <b className="min-w-0 truncate text-[13.5px]">{label}</b>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Supprimer ${label}`}
          className="grid size-11 shrink-0 place-items-center rounded-pilule text-v3-muted transition active:scale-95"
        >
          <Trash2 size={16} />
        </button>
      </div>
      {children}
    </li>
  );
}
