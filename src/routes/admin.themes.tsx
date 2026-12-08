import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Palette, Eye, EyeOff, AlertTriangle, Plus, Star } from "lucide-react";

export const Route = createFileRoute("/admin/themes")({
  component: AdminThemes,
});

type ThemeCard = {
  id: string;
  name: string;
  slug: string;
  family: string;
  standardEnabled: boolean;
  premiumEnabled: boolean;
  usedCount: number;
  preview: string;
};

const FAMILIES = ["mariage", "anniversaire", "baptême", "entreprise", "inauguration", "hommage", "autres"] as const;

const FAMILY_LABEL: Record<string, string> = {
  mariage: "Mariage",
  anniversaire: "Anniversaire",
  baptême: "Baptême",
  entreprise: "Entreprise",
  inauguration: "Inauguration",
  hommage: "Hommage",
  autres: "Autres",
};

const EXAMPLE_THEMES: ThemeCard[] = [
  { id: "1", name: "Romance Dorée", slug: "romance-doree", family: "mariage", standardEnabled: true, premiumEnabled: true, usedCount: 24, preview: "#F5E6D3" },
  { id: "2", name: "Jardin d'Éden", slug: "jardin-eden", family: "mariage", standardEnabled: true, premiumEnabled: true, usedCount: 18, preview: "#E8F5E9" },
  { id: "3", name: "Nuit Étoilée", slug: "nuit-etoilee", family: "mariage", standardEnabled: true, premiumEnabled: true, usedCount: 31, preview: "#1A237E" },
  { id: "4", name: "Élégance Ivoire", slug: "elegance-ivoire", family: "mariage", standardEnabled: false, premiumEnabled: true, usedCount: 12, preview: "#FFFDE7" },
  { id: "5", name: "Bohème Terracotta", slug: "boheme-terracotta", family: "mariage", standardEnabled: true, premiumEnabled: true, usedCount: 15, preview: "#D4A373" },
  { id: "6", name: "Tropical Chic", slug: "tropical-chic", family: "mariage", standardEnabled: true, premiumEnabled: false, usedCount: 9, preview: "#00897B" },
  { id: "7", name: "Fête Confetti", slug: "fete-confetti", family: "anniversaire", standardEnabled: true, premiumEnabled: true, usedCount: 22, preview: "#FF6F00" },
  { id: "8", name: "Pastel Dreams", slug: "pastel-dreams", family: "anniversaire", standardEnabled: true, premiumEnabled: true, usedCount: 14, preview: "#F8BBD0" },
  { id: "9", name: "Neon Party", slug: "neon-party", family: "anniversaire", standardEnabled: true, premiumEnabled: true, usedCount: 8, preview: "#7C4DFF" },
  { id: "10", name: "Douceur Céleste", slug: "douceur-celeste", family: "baptême", standardEnabled: true, premiumEnabled: true, usedCount: 11, preview: "#E3F2FD" },
  { id: "11", name: "Petit Ange", slug: "petit-ange", family: "baptême", standardEnabled: true, premiumEnabled: true, usedCount: 7, preview: "#FFF3E0" },
  { id: "12", name: "Nuage Rose", slug: "nuage-rose", family: "baptême", standardEnabled: true, premiumEnabled: true, usedCount: 5, preview: "#FCE4EC" },
  { id: "13", name: "Corporate Blue", slug: "corporate-blue", family: "entreprise", standardEnabled: true, premiumEnabled: true, usedCount: 19, preview: "#1565C0" },
  { id: "14", name: "Green Summit", slug: "green-summit", family: "entreprise", standardEnabled: true, premiumEnabled: true, usedCount: 10, preview: "#2E7D32" },
  { id: "15", name: "Prestige Noir", slug: "prestige-noir", family: "entreprise", standardEnabled: true, premiumEnabled: true, usedCount: 6, preview: "#212121" },
  { id: "16", name: "Grand Opening", slug: "grand-opening", family: "inauguration", standardEnabled: true, premiumEnabled: true, usedCount: 4, preview: "#F44336" },
  { id: "17", name: "Ruban d'Or", slug: "ruban-dor", family: "inauguration", standardEnabled: true, premiumEnabled: true, usedCount: 3, preview: "#FFD54F" },
  { id: "18", name: "Premier Pas", slug: "premier-pas", family: "inauguration", standardEnabled: true, premiumEnabled: true, usedCount: 2, preview: "#81C784" },
  { id: "19", name: "Mémoire Douce", slug: "memoire-douce", family: "hommage", standardEnabled: true, premiumEnabled: true, usedCount: 3, preview: "#90CAF9" },
  { id: "20", name: "Lumière Éternelle", slug: "lumiere-eternelle", family: "hommage", standardEnabled: true, premiumEnabled: true, usedCount: 2, preview: "#E0E0E0" },
  { id: "21", name: "Souvenirs", slug: "souvenirs", family: "hommage", standardEnabled: true, premiumEnabled: true, usedCount: 1, preview: "#EFEBE9" },
  { id: "22", name: "Classique Neutre", slug: "classique-neutre", family: "autres", standardEnabled: true, premiumEnabled: true, usedCount: 8, preview: "#ECEFF1" },
  { id: "23", name: "Festivités", slug: "festivites", family: "autres", standardEnabled: true, premiumEnabled: true, usedCount: 5, preview: "#FF8A65" },
  { id: "24", name: "Simplicité", slug: "simplicite", family: "autres", standardEnabled: true, premiumEnabled: true, usedCount: 3, preview: "#F5F5F5" },
];

function AdminThemes() {
  const [activeFamily, setActiveFamily] = useState<string>("mariage");
  const [themes, setThemes] = useState(EXAMPLE_THEMES);

  const familyThemes = themes.filter((t) => t.family === activeFamily);
  const standardCount = familyThemes.filter((t) => t.standardEnabled).length;
  const premiumCount = familyThemes.filter((t) => t.premiumEnabled).length;

  function toggleTier(themeId: string, tier: "standard" | "premium") {
    setThemes((prev) =>
      prev.map((t) => {
        if (t.id !== themeId) return t;
        const field = tier === "standard" ? "standardEnabled" : "premiumEnabled";
        const newVal = !t[field];
        const others = prev.filter((o) => o.family === t.family && o.id !== t.id);
        const countAfter = others.filter((o) => (tier === "standard" ? o.standardEnabled : o.premiumEnabled)).length + (newVal ? 1 : 0);
        if (!newVal && countAfter < 3) return t;
        return { ...t, [field]: newVal };
      }),
    );
  }

  return (
    <div className="space-y-6 text-encre-900">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-titre text-[24px] font-semibold">Thèmes V2</h1>
          <p className="mt-1 text-[13px] text-encre-500">
            Gérez les thèmes par famille d'événement — Données d'exemple
          </p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-bouton bg-framboise-500 px-4 py-2.5 text-[13px] font-bold text-white transition hover:bg-framboise-600">
          <Plus size={14} /> Nouveau thème
        </button>
      </div>

      {/* Family tabs */}
      <div className="flex flex-wrap gap-2">
        {FAMILIES.map((f) => {
          const count = themes.filter((t) => t.family === f).length;
          return (
            <button
              key={f}
              onClick={() => setActiveFamily(f)}
              className={`flex items-center gap-1.5 rounded-pilule px-3 py-1.5 text-[12px] font-bold transition ${
                activeFamily === f
                  ? "bg-encre-900 text-white"
                  : "bg-white text-encre-500 ring-1 ring-encre-200 hover:bg-encre-50"
              }`}
            >
              {FAMILY_LABEL[f]}
              <span className={`rounded-full px-1.5 text-[10px] ${activeFamily === f ? "bg-white/20" : "bg-encre-100"}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Minimum rule warning */}
      {(standardCount <= 3 || premiumCount <= 3) && (
        <div className="flex items-center gap-3 rounded-carte bg-champagne-500/10 p-4">
          <AlertTriangle size={18} className="shrink-0 text-champagne-700" />
          <p className="text-[13px] text-champagne-700">
            <strong>Règle : au moins 3 thèmes publiés</strong> par offre et par famille.
            {standardCount <= 3 && ` Standard : ${standardCount} actif(s).`}
            {premiumCount <= 3 && ` Premium : ${premiumCount} actif(s).`}
          </p>
        </div>
      )}

      {/* Theme cards grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {familyThemes.map((theme) => (
          <div key={theme.id} className="overflow-hidden rounded-carte bg-white ring-1 ring-encre-100">
            {/* Color preview */}
            <div className="relative h-28" style={{ backgroundColor: theme.preview }}>
              <div className="absolute inset-0 flex items-center justify-center">
                <Palette size={32} className="text-white/60" strokeWidth={1.5} />
              </div>
              <div className="absolute right-3 top-3 flex gap-1">
                {theme.usedCount > 0 && (
                  <span className="rounded-pilule bg-encre-900/70 px-2 py-0.5 text-[10px] font-bold text-white">
                    {theme.usedCount} utilisations
                  </span>
                )}
              </div>
            </div>

            <div className="p-4">
              <h3 className="font-titre text-[16px] font-semibold">{theme.name}</h3>
              <p className="text-[11px] text-encre-400">{theme.slug}</p>

              {/* Standard / Premium toggles */}
              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-bold">Standard</span>
                  <button
                    onClick={() => toggleTier(theme.id, "standard")}
                    className={`inline-flex items-center gap-1 rounded-pilule px-2.5 py-1 text-[11px] font-bold transition ${
                      theme.standardEnabled
                        ? "bg-green-100 text-green-700"
                        : "bg-encre-100 text-encre-400"
                    }`}
                  >
                    {theme.standardEnabled ? <Eye size={12} /> : <EyeOff size={12} />}
                    {theme.standardEnabled ? "Visible" : "Masqué"}
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-[12px] font-bold">
                    <Star size={12} className="text-champagne-500" /> Premium
                  </span>
                  <button
                    onClick={() => toggleTier(theme.id, "premium")}
                    className={`inline-flex items-center gap-1 rounded-pilule px-2.5 py-1 text-[11px] font-bold transition ${
                      theme.premiumEnabled
                        ? "bg-champagne-500/15 text-champagne-700"
                        : "bg-encre-100 text-encre-400"
                    }`}
                  >
                    {theme.premiumEnabled ? <Eye size={12} /> : <EyeOff size={12} />}
                    {theme.premiumEnabled ? "Visible" : "Masqué"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Slot placeholder */}
        <div className="flex min-h-[220px] items-center justify-center rounded-carte border-2 border-dashed border-encre-200 bg-encre-50/50">
          <div className="text-center">
            <Plus size={24} className="mx-auto text-encre-300" />
            <p className="mt-2 text-[12px] font-bold text-encre-400">Ajouter un thème</p>
            <p className="text-[11px] text-encre-300">pour {FAMILY_LABEL[activeFamily]}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
