import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useCallback } from "react";
import { Check, Sparkles, ChevronLeft, Smartphone, Monitor } from "lucide-react";
import { useEditorEvent } from "../$id";
import { ThemePanel } from "@/components/editor/ThemePanel";
import { ColorsPanel } from "@/components/editor/ColorsPanel";
import { SectionsPanel } from "@/components/editor/SectionsPanel";
import { PhotosPanel } from "@/components/editor/PhotosPanel";
import { EffectsPanel } from "@/components/editor/EffectsPanel";
import { InvitationPreview } from "@/components/editor/InvitationPreview";

export const Route = createFileRoute("/app/e/$id/edition")({
  head: () => ({ meta: [{ title: "Modifier — MonInvit" }] }),
  component: EditionPage,
});

const TABS = ["Thème", "Couleurs", "Sections", "Photos", "Effets"] as const;
type TabId = (typeof TABS)[number];

function EditionPage() {
  const { event, ceremonies, themes } = useEditorEvent();
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabId>("Thème");
  const [previewMode, setPreviewMode] = useState<"mobile" | "desktop">("mobile");
  const [saved, setSaved] = useState(true);

  const title = event.partner1Name && event.partner2Name
    ? `${event.partner1Name} & ${event.partner2Name}`
    : event.partner1Name || "Mon événement";

  const markDirty = useCallback(() => setSaved(false), []);
  const markSaved = useCallback(() => setSaved(true), []);

  const premiumTabs: TabId[] = [];
  if (event.tier !== "premium") {
    premiumTabs.push("Effets");
  }

  return (
    <div className="flex min-h-dvh flex-col bg-greige lg:flex-row">
      {/* ── Desktop: left panel ── */}
      <div className="flex flex-col lg:w-[380px] lg:shrink-0 lg:border-r lg:border-encre-100">
        {/* Editor header */}
        <header className="flex items-center justify-between border-b border-encre-100 px-4 py-3">
          <div>
            <p className="text-[14px] font-bold leading-tight">{title}</p>
            <p className="flex items-center gap-1.5 text-[12px] text-green-600">
              <Check className="size-3.5" />
              {saved ? "Enregistré" : "Enregistrement..."}
            </p>
          </div>
          <Link
            to="/app/e/$id/page"
            params={{ id }}
            className="text-[14px] font-bold text-framboise-500"
          >
            Terminer
          </Link>
        </header>

        {/* Mobile: live preview (compact) */}
        <div className="lg:hidden">
          <div className="mx-4 mt-3 overflow-hidden rounded-carte bg-rose-poudre shadow-sm">
            <InvitationPreview event={event} ceremonies={ceremonies} compact />
          </div>
        </div>

        {/* Tab bar */}
        <div className="flex border-b border-encre-100 px-4">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`relative px-3 py-3 text-[14px] font-bold transition ${
                activeTab === tab
                  ? "text-encre-900 after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-encre-900"
                  : "text-encre-400 hover:text-encre-700"
              }`}
            >
              {tab}
              {premiumTabs.includes(tab) && (
                <span className="ml-1 inline-block size-1.5 rounded-full bg-champagne-500" />
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {activeTab === "Thème" && (
            <ThemePanel
              event={event}
              themes={themes}
              onDirty={markDirty}
              onSaved={markSaved}
            />
          )}
          {activeTab === "Couleurs" && (
            <ColorsPanel
              event={event}
              onDirty={markDirty}
              onSaved={markSaved}
            />
          )}
          {activeTab === "Sections" && (
            <SectionsPanel
              event={event}
              onDirty={markDirty}
              onSaved={markSaved}
            />
          )}
          {activeTab === "Photos" && (
            <PhotosPanel
              event={event}
              onDirty={markDirty}
              onSaved={markSaved}
            />
          )}
          {activeTab === "Effets" && (
            <EffectsPanel
              event={event}
              onDirty={markDirty}
              onSaved={markSaved}
            />
          )}
        </div>
      </div>

      {/* ── Desktop: right preview panel ── */}
      <div className="hidden flex-1 flex-col items-center bg-encre-50/50 lg:flex">
        {/* Preview toolbar */}
        <div className="flex w-full items-center justify-center gap-4 border-b border-encre-100 px-4 py-2.5">
          <div className="flex rounded-champ border border-encre-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setPreviewMode("mobile")}
              className={`flex items-center gap-1.5 rounded-champ px-3 py-1.5 text-[13px] font-bold transition ${
                previewMode === "mobile"
                  ? "bg-encre-900 text-white"
                  : "text-encre-500 hover:text-encre-700"
              }`}
            >
              <Smartphone className="size-4" /> Mobile
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode("desktop")}
              className={`flex items-center gap-1.5 rounded-champ px-3 py-1.5 text-[13px] font-bold transition ${
                previewMode === "desktop"
                  ? "bg-encre-900 text-white"
                  : "text-encre-500 hover:text-encre-700"
              }`}
            >
              <Monitor className="size-4" /> Ordinateur
            </button>
          </div>
          <span className="text-[12px] font-bold uppercase tracking-[0.08em] text-encre-400">
            Aperçu mobile · mis à jour en direct
          </span>
        </div>

        {/* Preview frame */}
        <div className="flex flex-1 items-start justify-center overflow-y-auto p-8">
          <div
            className={`overflow-hidden rounded-[32px] bg-white shadow-xl ring-1 ring-encre-100 ${
              previewMode === "mobile" ? "w-[390px]" : "w-[800px]"
            }`}
          >
            <InvitationPreview event={event} ceremonies={ceremonies} />
          </div>
        </div>
      </div>

      {/* Mobile: publish bar hint */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-encre-100 bg-greige/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between">
          <div className="text-[13px]">
            {event.theme && (
              <span className="font-bold">{event.theme}</span>
            )}
            {!saved && <span className="ml-2 text-encre-500">Enregistrement...</span>}
          </div>
          <Link
            to="/app/e/$id/page"
            params={{ id }}
            className="rounded-bouton bg-framboise-500 px-5 py-2 text-[14px] font-bold text-white"
          >
            Terminer
          </Link>
        </div>
      </div>
    </div>
  );
}
