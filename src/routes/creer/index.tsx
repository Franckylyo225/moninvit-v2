import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Check } from "lucide-react";
import { CreerShell, formatXOF } from "@/components/creer/creer-layout";
import type { EventFamily } from "@/server/types";

interface FamilyPrice {
  family: EventFamily;
  standardPrice: number;
  premiumPrice: number;
}

const FALLBACK_PRICES: FamilyPrice[] = [
  { family: "mariage", standardPrice: 9900, premiumPrice: 14900 },
  { family: "entreprise", standardPrice: 9900, premiumPrice: 14900 },
  { family: "anniversaire", standardPrice: 3900, premiumPrice: 6900 },
  { family: "bapteme", standardPrice: 3900, premiumPrice: 6900 },
  { family: "inauguration", standardPrice: 3900, premiumPrice: 6900 },
  { family: "hommage", standardPrice: 3900, premiumPrice: 6900 },
  { family: "autres", standardPrice: 3900, premiumPrice: 6900 },
];

const fetchFamilyPrices = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { db } = await import("@/db/index.server");
    const schema = await import("../../../drizzle/schema");
    const grids = await db.select().from(schema.priceGrids);
    const settings = await db.select().from(schema.familySettings);
    if (grids.length === 0 || settings.length === 0) return FALLBACK_PRICES;
    const gridMap = Object.fromEntries(grids.map((g) => [g.id, g]));
    return settings.map((s) => {
      const grid = gridMap[s.priceGridId];
      return {
        family: s.family as EventFamily,
        standardPrice: grid?.standardPrice ?? 3900,
        premiumPrice: grid?.premiumPrice ?? 6900,
      };
    });
  } catch {
    return FALLBACK_PRICES;
  }
});

const FAMILY_META: Record<EventFamily, { label: string; sub: string; color: string; photo: string }> = {
  mariage: { label: "Mariage", sub: "Civil, coutumier, religieux, dot", color: "#5E2433", photo: "Photo · mariage à Abidjan" },
  anniversaire: { label: "Anniversaire", sub: "Un moment de fête à partager", color: "#8A3F1F", photo: "Photo · anniversaire en famille" },
  bapteme: { label: "Baptême", sub: "Cérémonie et réception", color: "#3F5A6B", photo: "Photo · baptême" },
  entreprise: { label: "Événement d'entreprise", sub: "Séminaire, lancement, gala", color: "#1E2B3C", photo: "Photo · cocktail, Plateau" },
  inauguration: { label: "Inauguration", sub: "Boutique, bureau, restaurant", color: "#2C4436", photo: "Photo · coupure de ruban" },
  hommage: { label: "Hommage et funérailles", sub: "Sobre et digne", color: "#3A3634", photo: "Photo · neutre, sans fleur" },
  autres: { label: "Autres célébrations", sub: "Fiançailles, diplôme, départ", color: "#5E5446", photo: "Photo · fête entre proches" },
};

const FAMILY_ORDER: EventFamily[] = ["mariage", "anniversaire", "bapteme", "entreprise", "inauguration", "hommage", "autres"];

export const Route = createFileRoute("/creer/")({
  head: () => ({ meta: [{ title: "Votre événement — MonInvit" }] }),
  loader: () => fetchFamilyPrices(),
  component: CreerIndex,
});

function CreerIndex() {
  const prices = Route.useLoaderData();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<EventFamily>("mariage");

  const priceMap = Object.fromEntries(prices.map((p) => [p.family, p])) as Record<EventFamily, FamilyPrice>;
  const sel = priceMap[selected] ?? FALLBACK_PRICES[0];
  const meta = FAMILY_META[selected];

  const next = () => {
    navigate({ to: "/creer/noms", search: { family: selected } });
  };

  return (
    <CreerShell
      step="/creer"
      footer={
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between text-[13px]">
            <span className="text-encre-500">{meta.label} · payé à la publication</span>
            <span className="font-bold">
              {formatXOF(sel.standardPrice)}{" "}
              <span className="font-normal text-encre-500">ou</span>{" "}
              <span className="text-champagne-700">{formatXOF(sel.premiumPrice)} Premium</span>
            </span>
          </div>
          <button
            type="button"
            onClick={next}
            className="flex h-[52px] items-center justify-center rounded-bouton bg-framboise-500 text-[16px] font-extrabold text-white transition hover:bg-framboise-600"
          >
            Continuer
          </button>
        </div>
      }
    >
      <div className="mt-4 flex flex-col gap-2">
        <p className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-encre-500">
          Votre événement
        </p>
        <h1 className="font-titre text-[28px] font-semibold leading-[1.2]">
          Quel événement préparez-vous ?
        </h1>
        <p className="text-[14px] leading-relaxed text-encre-500">
          Ce choix règle les thèmes, les sections et le prix. Il ne se change plus après la création.
        </p>
      </div>

      <div className="mt-4 flex flex-col gap-2.5">
        {/* Mariage hero tile */}
        <FamilyTile
          family="mariage"
          meta={FAMILY_META.mariage}
          price={priceMap.mariage}
          selected={selected === "mariage"}
          onSelect={() => setSelected("mariage")}
          hero
        />

        {/* Grid of other families */}
        <div className="grid grid-cols-2 gap-2.5">
          {FAMILY_ORDER.filter((f) => f !== "mariage").map((f) => (
            <FamilyTile
              key={f}
              family={f}
              meta={FAMILY_META[f]}
              price={priceMap[f]}
              selected={selected === f}
              onSelect={() => setSelected(f)}
            />
          ))}
        </div>
      </div>
    </CreerShell>
  );
}

function FamilyTile({
  family,
  meta,
  price,
  selected,
  onSelect,
  hero,
}: {
  family: EventFamily;
  meta: (typeof FAMILY_META)[EventFamily];
  price?: FamilyPrice;
  selected: boolean;
  onSelect: () => void;
  hero?: boolean;
}) {
  const std = price?.standardPrice ?? 3900;
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`relative overflow-hidden rounded-carte text-left text-white transition ${
        hero ? "h-[132px]" : "h-[108px]"
      } ${selected ? "ring-2 ring-framboise-500 ring-offset-2 ring-offset-greige" : ""}`}
      style={{ background: meta.color }}
    >
      <div className="flex h-full flex-col justify-between p-3">
        <div className="flex items-start justify-between">
          <span className="font-marque text-[9px] font-bold uppercase tracking-[0.08em] text-white/70">
            {meta.photo}
          </span>
          {selected && (
            <span className="grid size-[26px] place-items-center rounded-full bg-white text-framboise-500">
              <Check className="size-4" strokeWidth={2.4} />
            </span>
          )}
        </div>
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className={`font-titre font-semibold ${hero ? "text-[22px] leading-[1.2]" : "text-[17px] leading-[1.25]"}`}>
              {meta.label}
            </div>
            {hero && <div className="mt-0.5 text-[13px] text-white/85">{meta.sub}</div>}
          </div>
          <div className="text-right">
            {hero && <div className="text-[11px] text-white/80">dès</div>}
            <div className={`font-titre font-semibold tabular-nums ${hero ? "text-[18px]" : "text-[12px] font-bold"}`}>
              {hero ? formatXOF(std) : `dès ${formatXOF(std)}`}
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}
