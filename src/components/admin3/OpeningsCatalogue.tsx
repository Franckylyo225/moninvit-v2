import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Play, RotateCcw, X } from "lucide-react";
import { DcOpening } from "@/components/public/opening/dc/DcOpening";
import {
  dcEntry,
  dcFamiliesOf,
  dcModelsFor,
  OPENING_FAMILIES,
} from "@/components/public/opening/dc/families";
import type { DcEventData } from "@/components/public/opening/dc/values";
import { ThemedOpening } from "@/components/public/opening/themed/ThemedOpening";
import {
  isOpeningOn,
  isOpeningPremium,
  OPENING_KEYS,
  themeOfKey,
  type OpeningRules,
  type OpeningSetting,
} from "@/lib/opening-rules";
import { Card, Empty, Kpi, fmtN } from "@/components/admin3/ui";

export interface OpeningsData {
  rules: OpeningRules;
  usage: { key: string; chosen: number; published: number }[];
  themes: { id: string; name: string; tier: string; status: string }[];
}

interface Item extends OpeningSetting {
  key: string;
  name: string;
  /** Le thème de l'ouverture assortie, sinon `null`. */
  theme: string | null;
  families: string[];
  note: string;
  chosen: number;
  published: number;
}

const THEMED = "themes";

/** Toutes les pages d'ouverture : proposées ou non, Standard ou Premium. */
export function OpeningsCatalogue({
  data,
  onSave,
}: {
  data: OpeningsData;
  onSave: (key: string, patch: Partial<OpeningSetting>) => Promise<void>;
}) {
  const [group, setGroup] = useState("all");
  const [state, setState] = useState<"all" | "on" | "off">("all");
  const [tier, setTier] = useState<"all" | "standard" | "premium">("all");
  const [playing, setPlaying] = useState<Item | null>(null);

  const items = useMemo<Item[]>(() => {
    const usage = new Map(data.usage.map((u) => [u.key, u]));
    const themes = new Map(data.themes.map((t) => [t.id, t]));
    return OPENING_KEYS.map((key) => {
      const slug = themeOfKey(key);
      const theme = slug ? themes.get(slug) : undefined;
      const families = slug ? [] : dcFamiliesOf(key);
      return {
        key,
        theme: slug,
        name: slug ? (theme?.name ?? slug) : (dcEntry(key)?.label ?? key),
        families,
        note: slug
          ? theme?.status === "published"
            ? theme.tier === "premium"
              ? "Assortie · thème Premium"
              : "Assortie · thème Standard"
            : "Assortie · thème retiré du catalogue"
          : families.map((f) => OPENING_FAMILIES[f]).join(" · "),
        on: isOpeningOn(data.rules, key),
        tier: isOpeningPremium(data.rules, key) ? "premium" : "standard",
        chosen: usage.get(key)?.chosen ?? 0,
        published: usage.get(key)?.published ?? 0,
      };
    });
  }, [data]);

  const inGroup = (i: Item, g: string) =>
    g === "all" || (g === THEMED ? i.theme != null : i.families.includes(g));
  const matches = (i: Item) =>
    (state === "all" || i.on === (state === "on")) && (tier === "all" || i.tier === tier);
  const count = (g: string) => items.filter((i) => inGroup(i, g) && matches(i)).length;
  const list = items.filter((i) => inGroup(i, group) && matches(i));

  const on = items.filter((i) => i.on);
  const top = [...items].sort((a, b) => b.chosen - a.chosen)[0];
  // Un type d'événement sans ouverture Standard : à savoir avant qu'un client le découvre.
  const bare = Object.keys(OPENING_FAMILIES).filter(
    (f) =>
      !dcModelsFor(f).some(
        (m) => isOpeningOn(data.rules, m.id) && !isOpeningPremium(data.rules, m.id),
      ),
  );

  return (
    <>
      <div className="g c4">
        <Kpi
          label="Proposées"
          value={fmtN(on.length)}
          foot={`sur ${fmtN(items.length)} ouvertures`}
        />
        <Kpi
          label="En Premium"
          value={fmtN(on.filter((i) => i.tier === "premium").length)}
          foot={`${fmtN(on.filter((i) => i.tier === "standard").length)} en Standard`}
        />
        <Kpi
          label="Retirées"
          value={fmtN(items.length - on.length)}
          foot="gardées par les pages qui les ont choisies"
        />
        <Kpi
          label="La plus choisie"
          value={<span style={{ fontSize: 21 }}>{top?.chosen ? top.name : "—"}</span>}
          foot={
            top?.chosen
              ? `${fmtN(top.chosen)} page${top.chosen > 1 ? "s" : ""}`
              : "aucun choix pour l'instant"
          }
        />
      </div>

      <Card
        title="Catalogue"
        sub="Sans choix de l'organisateur, une page montre l'ouverture assortie à son thème, sinon la première comprise dans son offre. Un changement est visible en une minute."
        right={
          <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
            <select
              className="chip"
              value={state}
              onChange={(e) => setState(e.target.value as typeof state)}
              aria-label="Disponibilité"
            >
              <option value="all">Proposées et retirées</option>
              <option value="on">Proposées</option>
              <option value="off">Retirées</option>
            </select>
            <select
              className="chip"
              value={tier}
              onChange={(e) => setTier(e.target.value as typeof tier)}
              aria-label="Offre"
            >
              <option value="all">Standard et Premium</option>
              <option value="standard">Standard</option>
              <option value="premium">Premium</option>
            </select>
          </div>
        }
      >
        <div className="row" style={{ flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
          {[
            ["all", "Toutes"],
            [THEMED, "Assorties aux thèmes"],
            ...Object.entries(OPENING_FAMILIES),
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`chip ${group === id ? "on" : ""}`}
              aria-pressed={group === id}
              onClick={() => setGroup(id)}
            >
              {label} · {fmtN(count(id))}
            </button>
          ))}
        </div>

        {bare.length > 0 && (
          <p
            role="status"
            style={{
              margin: "0 0 16px",
              padding: "12px 16px",
              borderRadius: 14,
              background: "#FFF6E6",
              color: "#7A4E12",
              fontSize: 13.5,
            }}
          >
            Aucune ouverture Standard pour {bare.map((f) => OPENING_FAMILIES[f]).join(", ")} : sans
            Premium, ces pages s'affichent directement, sauf si leur thème a une ouverture assortie.
          </p>
        )}

        {list.length ? (
          <div className="opg">
            {list.map((i, n) => (
              <OpeningCard
                key={i.key}
                item={i}
                family={OPENING_FAMILIES[group] ? group : (i.families[0] ?? "mariage")}
                eager={n < 4}
                onPlay={() => setPlaying(i)}
                onSave={onSave}
              />
            ))}
          </div>
        ) : (
          <Empty>Aucune ouverture pour ce filtre.</Empty>
        )}
      </Card>

      {playing && (
        <Player
          item={playing}
          family={OPENING_FAMILIES[group] ? group : (playing.families[0] ?? "mariage")}
          onClose={() => setPlaying(null)}
        />
      )}
    </>
  );
}

function OpeningCard({
  item,
  family,
  eager,
  onPlay,
  onSave,
}: {
  item: Item;
  family: string;
  eager: boolean;
  onPlay: () => void;
  onSave: (key: string, patch: Partial<OpeningSetting>) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLButtonElement>(null);
  // Une vraie ouverture par carte : elle ne se charge qu'à l'approche.
  const [near, setNear] = useState(eager);
  useEffect(() => {
    const el = box.current;
    if (near || !el) return;
    const io = new IntersectionObserver(
      (entries) => entries.some((e) => e.isIntersecting) && setNear(true),
      { rootMargin: "300px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  async function update(patch: Partial<OpeningSetting>) {
    const count =
      item.published > 0
        ? ` ${item.published} page${item.published > 1 ? "s" : ""} en ligne l'${item.published > 1 ? "ont" : "a"} choisie.`
        : "";
    const warning =
      patch.tier === "premium"
        ? `Réserver « ${item.name} » à Premium ? Les pages en ligne sans Premium qui l'affichent passeront à une ouverture Standard.${count}`
        : patch.on === false
          ? `Retirer « ${item.name} » ? Les pages qui l'ont choisie la gardent. Celles qui l'affichent sans l'avoir choisie passeront à la suivante.${count}`
          : null;
    if (warning && !confirm(warning)) return;
    setBusy(true);
    try {
      await onSave(item.key, patch);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="opc">
      <button
        ref={box}
        type="button"
        onClick={onPlay}
        aria-label={`Voir l'ouverture ${item.name}`}
        className="opv"
        style={{
          opacity: item.on ? 1 : 0.45,
        }}
      >
        {near && <Visual item={item} family={family} mode="thumb" />}
        <span
          style={{
            position: "absolute",
            right: 10,
            bottom: 10,
            width: 36,
            height: 36,
            borderRadius: 99,
            background: "rgba(255,255,255,.92)",
            color: "#16110F",
            display: "grid",
            placeItems: "center",
          }}
        >
          <Play size={15} strokeWidth={2.4} aria-hidden="true" />
        </span>
      </button>

      <div className="opb">
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>{item.name}</div>
          <div className="mut" style={{ fontSize: 12 }}>
            {item.note}
          </div>
          <div className="mut" style={{ fontSize: 12 }}>
            {item.chosen
              ? `Choisie par ${fmtN(item.chosen)} page${item.chosen > 1 ? "s" : ""}, ${fmtN(item.published)} en ligne`
              : "Pas encore choisie"}
          </div>
        </div>

        <div
          role="group"
          aria-label={`Offre de ${item.name}`}
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 4,
            padding: 4,
            borderRadius: 14,
            background: "#F6F2EF",
            marginTop: "auto",
          }}
        >
          {(["standard", "premium"] as const).map((t) => {
            const active = item.tier === t;
            return (
              <button
                key={t}
                type="button"
                disabled={busy}
                aria-pressed={active}
                onClick={() => !active && void update({ tier: t })}
                style={{
                  minHeight: 44,
                  border: 0,
                  borderRadius: 10,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: active ? "default" : "pointer",
                  color: active ? "#16110F" : "#6B625E",
                  background: active ? (t === "premium" ? "#C6A15B" : "#fff") : "transparent",
                }}
              >
                {t === "premium" ? "Premium" : "Standard"}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={item.on}
          aria-label={`Proposer ${item.name}`}
          disabled={busy}
          onClick={() => void update({ on: !item.on })}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            minHeight: 44,
            padding: "0 2px",
            border: 0,
            background: "none",
            cursor: "pointer",
            fontSize: 13.5,
            fontWeight: 700,
            color: item.on ? "#16110F" : "#6B625E",
          }}
        >
          {item.on ? "Proposée" : "Retirée"}
          <span
            aria-hidden="true"
            style={{
              position: "relative",
              width: 46,
              height: 28,
              borderRadius: 99,
              background: item.on ? "#16110F" : "#D9D0CA",
              transition: "background .2s",
            }}
          >
            <span
              style={{
                position: "absolute",
                top: 3,
                left: 3,
                width: 22,
                height: 22,
                borderRadius: 99,
                background: "#fff",
                transform: item.on ? "translateX(18px)" : "none",
                transition: "transform .2s",
              }}
            />
          </span>
        </button>
      </div>
    </div>
  );
}

/** L'ouverture jouée en plein écran, comme chez un invité. */
function Player({ item, family, onClose }: { item: Item; family: string; onClose: () => void }) {
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(false);
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const button = {
    minHeight: 44,
    borderRadius: 99,
    background: "#fff",
    boxShadow: "0 8px 24px rgba(22,17,15,.2)",
  };
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Ouverture ${item.name}`}
      style={{ position: "fixed", inset: 0, zIndex: 9998, background: "#FBF8F5" }}
    >
      {done ? (
        <p
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            margin: 24,
            textAlign: "center",
            color: "#6B625E",
          }}
        >
          L'invitation s'affiche ici.
        </p>
      ) : (
        <div key={run}>
          <Visual item={item} family={family} mode="live" onDone={() => setDone(true)} />
        </div>
      )}
      <div
        className="adm3"
        style={{
          position: "fixed",
          top: 16,
          right: 16,
          zIndex: 10000,
          display: "flex",
          flexDirection: "row",
          gap: 8,
          background: "none",
          minHeight: 0,
        }}
      >
        <button
          type="button"
          className="bt sm"
          style={button}
          onClick={() => {
            setDone(false);
            setRun((r) => r + 1);
          }}
        >
          <RotateCcw size={15} aria-hidden="true" /> Revoir
        </button>
        <button ref={close} type="button" className="bt sm" style={button} onClick={onClose}>
          <X size={15} aria-hidden="true" /> Fermer
        </button>
      </div>
    </div>,
    document.body,
  );
}

const NAMES: Record<string, string> = {
  entreprise: "Atlantis Partners",
  inauguration: "Atlantis Partners",
  autres: "Atlantis Partners",
  hommage: "Papa Joseph",
};

const demo = (family: string): DcEventData => ({
  family,
  p1: family === "mariage" ? "Aïcha" : (NAMES[family] ?? "Mariam"),
  p2: family === "mariage" ? "Loïc" : "",
  whenISO: "2027-02-14T16:00",
  endTime: null,
  venue: "Hôtel Ivoire",
  city: "Abidjan",
  slug: "demo",
  rsvpDeadline: null,
  dressNote: "",
  firstLabel: "",
  quote: "",
});

const DEMO_COUPLE = { partner1Name: "Aïcha", partner2Name: "Loïc", eventDate: "2027-02-14" };

function Visual({
  item,
  family,
  mode,
  onDone,
}: {
  item: Item;
  family: string;
  mode: "thumb" | "live";
  onDone?: () => void;
}) {
  const data = useMemo(() => demo(family), [family]);
  if (item.theme)
    return (
      <ThemedOpening
        mode={mode}
        theme={item.theme}
        couple={DEMO_COUPLE}
        family="mariage"
        photoUrl="/images/wizard/mariage.jpg"
        onDone={onDone}
      />
    );
  return (
    <DcOpening
      mode={mode}
      modelId={item.key}
      family={family}
      data={data}
      photoUrl={null}
      samplePhotos
      onDone={onDone}
    />
  );
}
