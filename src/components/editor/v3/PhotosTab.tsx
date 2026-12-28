import { familyCopy } from "@/lib/family-copy";
import { BookHeart, Crop, ImageIcon, Plus, RefreshCw, Shirt, Sparkles } from "lucide-react";
import { PremiumPill } from "@/components/organisation/ui";
import { resolveOpening } from "@/components/public/opening/config";
import { openingModelMeta } from "@/components/public/opening/types";
import { Card, Chip, GroupLabel, RowButton } from "./ui";
import type { EditorApi } from "./types";

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n > 1 ? many : one}`;

import { hasOpeningPage } from "@/lib/opening-pages";
import { themeCapabilities } from "@/lib/theme-capabilities";

export function PhotosTab({ api }: { api: EditorApi }) {
  const { couple, openSheet, persist, reveal, isPremium } = api;
  const gallery = (couple.galleryImages ?? []).filter(Boolean);
  const galleryOn = couple.galleryEnabled ?? false;
  const steps = couple.storySteps ?? [];
  const storyPhotos = steps.filter((s) => s.photoUrl).length;
  const dressPhotos = (couple.dressCodeImages ?? []).filter(Boolean).length;
  const opening = resolveOpening(couple, api.family, api.openings);
  const openingMeta = openingModelMeta(opening.model);
  const openingTakesPhoto = openingMeta.fields.includes("photo") && hasOpeningPage(api.family);

  const openGallery = () => {
    if (!galleryOn) {
      persist({ galleryEnabled: true });
      reveal("gallery");
    }
    openSheet("gallery");
  };

  return (
    <div className="space-y-6">
      {/* Photo principale */}
      <section className="px-4">
        <div className="flex gap-3.5 rounded-[20px] border border-v3-border bg-white p-3">
          <button
            type="button"
            onClick={() => openSheet("hero")}
            aria-label={
              couple.heroImageUrl ? "Changer la photo principale" : "Ajouter une photo principale"
            }
            className="relative h-[112px] w-[80px] shrink-0 overflow-hidden rounded-[14px] bg-v3-bg"
          >
            {couple.heroImageUrl ? (
              <img src={couple.heroImageUrl} alt="" className="size-full object-cover" />
            ) : (
              <span className="grid size-full place-items-center text-v3-muted">
                <ImageIcon size={22} strokeWidth={1.8} />
              </span>
            )}
          </button>
          <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
            <div>
              <b className="block text-[15px] leading-tight">Photo principale</b>
              <span className="mt-1 block text-[13px] leading-snug font-semibold text-v3-muted">
                {!themeCapabilities(couple.theme).heroPhoto
                  ? "Ce modèle n'a pas de photo en haut de page. Elle illustre le partage et la réponse."
                  : couple.heroImageUrl
                    ? "Nette · allégée pour la 4G"
                    : "Une photo de vous deux, en tête de page."}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Chip onClick={() => openSheet("hero")} className="px-3.5">
                <RefreshCw size={15} strokeWidth={2} />
                {couple.heroImageUrl ? "Changer" : "Ajouter"}
              </Chip>
              {couple.heroImageUrl && (
                <Chip onClick={() => openSheet("hero-crop")} className="px-3.5">
                  <Crop size={15} strokeWidth={2} />
                  Recadrer
                </Chip>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Galerie */}
      <section>
        <GroupLabel aside={!isPremium ? <PremiumPill /> : undefined}>
          Galerie · {plural(gallery.length, "photo")}
        </GroupLabel>
        <div className="grid grid-cols-4 gap-2 px-4">
          {gallery.slice(0, 7).map((url, i) => (
            <button
              key={`${url}-${i}`}
              type="button"
              onClick={openGallery}
              className="relative aspect-square overflow-hidden rounded-[14px] bg-v3-bg"
              aria-label={`Photo ${i + 1} de la galerie`}
            >
              <img src={url} alt="" loading="lazy" className="size-full object-cover" />
              {i === 6 && gallery.length > 7 && (
                <span className="absolute inset-0 grid place-items-center bg-v3-ink/55 text-[15px] font-bold text-white">
                  +{gallery.length - 7}
                </span>
              )}
            </button>
          ))}
          <button
            type="button"
            onClick={openGallery}
            className="grid aspect-square place-items-center rounded-[14px] border-[1.5px] border-dashed border-v3-hover text-v3-muted transition active:scale-95"
            aria-label="Ajouter des photos à la galerie"
          >
            <Plus size={20} strokeWidth={2} />
          </button>
        </div>
        {!galleryOn && gallery.length > 0 && (
          <p className="mt-2 px-4 text-[12.5px] font-semibold text-v3-muted">
            La galerie est masquée. Ajoutez une photo ou activez-la dans Sections.
          </p>
        )}
      </section>

      {/* Autres photos */}
      <section>
        <GroupLabel>Ailleurs sur la page</GroupLabel>
        <Card>
          <RowButton
            icon={<BookHeart size={18} strokeWidth={1.9} />}
            title={`Photos : ${familyCopy(api.family).storyTitle}`}
            value={
              steps.length === 0
                ? familyCopy(api.family).storyDescription
                : `${plural(storyPhotos, "photo")} · ${
                    steps
                      .map((s) => s.title || s.year)
                      .filter(Boolean)
                      .join(", ") || plural(steps.length, "étape")
                  }`
            }
            onClick={() => openSheet("story")}
          />
          <RowButton
            icon={<Shirt size={18} strokeWidth={1.9} />}
            title={`Photos : ${familyCopy(api.family).dressTitle}`}
            value={
              dressPhotos > 0 ? plural(dressPhotos, "photo") : "Quelques tenues pour donner le ton"
            }
            onClick={() => openSheet("dress")}
          />
          {openingTakesPhoto && (
            <RowButton
              icon={<Sparkles size={18} strokeWidth={1.9} />}
              title="Photo de la page d'ouverture"
              value={
                couple.openingPageConfig?.photoUrl || couple.splashBgImageUrl
                  ? `Photo dédiée · modèle ${openingMeta.label}`
                  : "Reprend la photo principale"
              }
              onClick={() => openSheet("splash")}
            />
          )}
        </Card>
      </section>
    </div>
  );
}
