import type { CSSProperties, ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { hasSidebar, showsEventChrome } from "@/lib/event-sections";

/*
 * Squelettes de chargement V3.
 *
 * Chaque squelette reprend la silhouette de la page qu'il remplace (mêmes
 * marges, mêmes cartes, mêmes hauteurs) : quand les données arrivent, rien ne
 * saute. Les « os » pulsent doucement, sauf si l'utilisateur a demandé moins
 * d'animations. Un seul libellé « Chargement » est annoncé aux lecteurs
 * d'écran ; les formes elles-mêmes leur sont masquées.
 */

export function Bone({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <span
      aria-hidden="true"
      className={`block rounded-[10px] bg-v3-border motion-safe:animate-pulse ${className}`}
      style={style}
    />
  );
}

/** Conteneur annoncé comme « Chargement » aux technologies d'assistance. */
export function SkeletonRegion({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div role="status" aria-busy="true" aria-live="polite" className={className}>
      <span className="sr-only">Chargement</span>
      {children}
    </div>
  );
}

/** Bouton retour (44 px) des pages plein écran. */
function BackBone() {
  return <span className="size-11 shrink-0 rounded-pilule border border-v3-border bg-white" />;
}

/** En-tête de page : titre de 28 px sur une ligne de 64 px, puis sous-titre. */
function SkeletonHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div aria-hidden="true">
      <div className="flex h-16 items-center gap-3">
        <BackBone />
        <Bone className={`h-7 ${title}`} />
      </div>
      <Bone className={`h-3.5 ${subtitle}`} />
    </div>
  );
}

/** Carte blanche V3, avec des lignes séparées par un filet. */
function CardRows({ rows, avatar = true }: { rows: number; avatar?: boolean }) {
  return (
    <div aria-hidden="true" className="rounded-feuille border border-v3-border bg-white px-4">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={`flex items-center gap-3 py-3.5 ${i > 0 ? "border-t border-[#F1ECE8]" : ""}`}>
          {avatar && <Bone className="size-10 shrink-0 rounded-pilule" />}
          <span className="flex min-w-0 flex-1 flex-col gap-2">
            <Bone className="h-3.5" style={{ width: `${62 - ((i * 13) % 30)}%` }} />
            <Bone className="h-3 w-1/3" />
          </span>
          <Bone className="h-6 w-16 shrink-0 rounded-pilule" />
        </div>
      ))}
    </div>
  );
}

/** Titre de section (h2 18 px) et éventuel compteur à droite. */
function SectionHead({ aside = true }: { aside?: boolean }) {
  return (
    <div className="mt-6 mb-2.5 flex items-center justify-between">
      <Bone className="h-[18px] w-40" />
      {aside && <Bone className="h-3.5 w-14" />}
    </div>
  );
}

/** Trois tuiles chiffrées (Invités, Réponses, Aperçus). */
export function StatTilesSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div aria-hidden="true" className={`grid gap-2.5 ${count === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex flex-col rounded-feuille border border-v3-border bg-white px-3.5 py-3.5">
          <Bone className="h-3 w-3/5" />
          <Bone className="mt-3 h-[26px] w-1/2" />
          <Bone className="mt-2 h-2.5 w-4/5" />
        </div>
      ))}
    </div>
  );
}

/** Liste de préparation de l'accueil. */
export function ChecklistSkeleton() {
  return (
    <div aria-hidden="true">
      <SectionHead />
      <div className="rounded-feuille border border-v3-border bg-white px-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`flex items-center gap-3 py-3.5 ${i > 0 ? "border-t border-[#F1ECE8]" : ""}`}>
            <Bone className="size-7 shrink-0 rounded-pilule" />
            <Bone className="h-3.5" style={{ width: `${58 - i * 9}%` }} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Menu de gauche, sur ordinateur. */
function SidebarBone() {
  return (
    <div
      aria-hidden="true"
      className="hidden h-dvh w-[268px] shrink-0 flex-col gap-3 border-r border-v3-border bg-white px-6 pt-6 lg:flex"
    >
      <Bone className="h-7 w-32" />
      <Bone className="mt-2 mb-3 h-[66px] rounded-carte" />
      {[70, 48, 52, 60, 66, 78].map((w) => (
        <Bone key={w} className="my-1.5 h-4" style={{ width: `${w}%` }} />
      ))}
    </div>
  );
}

/**
 * Gabarit de l'espace événement pendant le premier chargement. Sur Accueil et
 * Organisation : en-tête, contenu et menu du bas. Sur une page plein écran :
 * seulement le bouton retour et le contenu, comme la page qui va s'afficher.
 */
export function EventShellSkeleton() {
  const pathname = useRouterState({ select: (st) => st.location.pathname });
  const editing = useRouterState({
    select: (st) => (st.location.search as { edit?: boolean }).edit === true,
  });
  if (!showsEventChrome(pathname)) {
    return (
      <div
        className="v3-app flex min-h-dvh bg-v3-bg font-site text-v3-ink"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        {hasSidebar(pathname, { editing, premium: true }) && <SidebarBone />}
        <div className="mx-auto w-full max-w-xl flex-1">
          <PageSkeleton />
        </div>
      </div>
    );
  }
  return (
    <div className="v3-app flex min-h-dvh bg-v3-bg font-site text-v3-ink">
      <SidebarBone />
      <SkeletonRegion className="min-w-0 flex-1">
        <div style={{ paddingTop: "env(safe-area-inset-top)" }}>
          <div className="mx-auto flex h-16 max-w-xl items-center gap-3 px-5 lg:max-w-[1240px] lg:px-8 xl:px-10">
            <Bone className="size-11 shrink-0 rounded-pilule" />
            <span className="flex min-w-0 flex-1 flex-col gap-2">
              <Bone className="h-3 w-24" />
              <Bone className="h-4 w-44" />
            </span>
            <Bone className="size-11 shrink-0 rounded-pilule" />
          </div>
        </div>
        <div className="mx-auto w-full max-w-xl px-5 pb-28 lg:max-w-[1240px] lg:px-8 xl:px-10">
          <Bone className="mt-3 h-[280px] rounded-[30px]" />
          <div className="mt-3.5">
            <StatTilesSkeleton />
          </div>
          <ChecklistSkeleton />
        </div>
      </SkeletonRegion>
      <div
        aria-hidden="true"
        className="fixed z-30 flex h-[66px] items-center justify-between rounded-pilule bg-v3-ink px-2.5 lg:hidden"
        style={{
          left: "16px",
          right: "16px",
          bottom: "max(22px, env(safe-area-inset-bottom))",
          maxWidth: "480px",
          marginInline: "auto",
        }}
      >
        <span className="h-[50px] w-[118px] rounded-pilule bg-white/90" />
        {[0, 1, 2].map((i) => (
          <span key={i} className="flex w-14 flex-col items-center gap-1.5">
            <span className="size-5 rounded-[6px] bg-white/20" />
            <span className="h-2 w-10 rounded-pilule bg-white/15" />
          </span>
        ))}
      </div>
    </div>
  );
}

/** Liste d'invités : recherche, filtres, lignes. */
export function GuestListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <SkeletonRegion>
      <CardRows rows={rows} />
    </SkeletonRegion>
  );
}

/** Page générique : titre, sous-titre et quelques cartes. */
export function PageSkeleton({
  tiles = false,
  rows = 4,
  avatar = true,
}: {
  tiles?: boolean;
  rows?: number;
  avatar?: boolean;
}) {
  return (
    <SkeletonRegion className="px-5 pt-2 lg:px-8 lg:pt-4 xl:px-10">
      <SkeletonHeader title="w-48" subtitle="w-64 max-w-full" />
      {tiles && (
        <div className="mt-5">
          <StatTilesSkeleton />
        </div>
      )}
      <SectionHead />
      <CardRows rows={rows} avatar={avatar} />
    </SkeletonRegion>
  );
}

/** Statistiques : tuiles, courbe, répartition par groupe. */
export function StatsSkeleton() {
  return (
    <SkeletonRegion className="px-5 pt-2 lg:px-8 lg:pt-4 xl:px-10">
      <SkeletonHeader title="w-40" subtitle="w-56" />
      <div className="mt-5">
        <StatTilesSkeleton />
      </div>
      <SectionHead aside={false} />
      <div aria-hidden="true" className="rounded-feuille border border-v3-border bg-white p-4">
        <div className="flex h-[150px] items-end gap-2">
          {[30, 42, 38, 55, 61, 70, 82, 88].map((h, i) => (
            <Bone key={i} className="flex-1 rounded-[6px]" style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
      <SectionHead aside={false} />
      <div aria-hidden="true" className="flex flex-col gap-3 rounded-feuille border border-v3-border bg-white p-4">
        {[80, 64, 45, 30].map((w, i) => (
          <div key={i} className="flex flex-col gap-2">
            <Bone className="h-3 w-1/3" />
            <Bone className="h-2 rounded-pilule" style={{ width: `${w}%` }} />
          </div>
        ))}
      </div>
    </SkeletonRegion>
  );
}

/** Partage : carte du lien, QR code, canaux. */
export function SharingSkeleton() {
  return (
    <SkeletonRegion className="px-5 pt-2 lg:px-8 lg:pt-4 xl:px-10">
      <SkeletonHeader title="w-36" subtitle="w-60 max-w-full" />
      <div aria-hidden="true" className="mt-5 rounded-feuille border border-v3-border bg-white p-4">
        <Bone className="h-3 w-24" />
        <Bone className="mt-3 h-12 rounded-pilule" />
        <div className="mt-4 flex justify-center">
          <Bone className="size-[180px] rounded-[18px]" />
        </div>
      </div>
      <SectionHead aside={false} />
      <div aria-hidden="true" className="grid grid-cols-4 gap-2.5">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="flex flex-col items-center gap-2">
            <Bone className="size-[56px] rounded-pilule" />
            <Bone className="h-2.5 w-12" />
          </span>
        ))}
      </div>
    </SkeletonRegion>
  );
}

/** Livre d'or : messages sous forme de cartes. */
export function GuestbookSkeleton() {
  return (
    <SkeletonRegion className="px-5 pt-2 lg:px-8 lg:pt-4 xl:px-10">
      <SkeletonHeader title="w-32" subtitle="w-56" />
      <div aria-hidden="true" className="mt-5 flex flex-col gap-2.5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-feuille border border-v3-border bg-white p-4">
            <div className="flex items-center gap-3">
              <Bone className="size-9 rounded-pilule" />
              <span className="flex flex-1 flex-col gap-2">
                <Bone className="h-3.5 w-1/3" />
                <Bone className="h-2.5 w-1/5" />
              </span>
            </div>
            <Bone className="mt-3.5 h-3 w-full" />
            <Bone className="mt-2 h-3" style={{ width: `${80 - i * 15}%` }} />
          </div>
        ))}
      </div>
    </SkeletonRegion>
  );
}

/** Plan de table : carte du lien invité, puis tables en grille. */
export function SeatingSkeleton() {
  return (
    <SkeletonRegion className="px-5 pt-2 lg:px-8 lg:pt-4 xl:px-10">
      <SkeletonHeader title="w-40" subtitle="w-60 max-w-full" />
      <Bone className="mt-5 h-[68px] rounded-feuille" />
      <SectionHead />
      <div aria-hidden="true" className="grid grid-cols-2 gap-2.5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex flex-col items-center rounded-feuille border border-v3-border bg-white p-4">
            <Bone className="size-[74px] rounded-pilule" />
            <Bone className="mt-3 h-3.5 w-2/3" />
            <Bone className="mt-2 h-2.5 w-1/3" />
          </div>
        ))}
      </div>
    </SkeletonRegion>
  );
}

/** Organisation, budget et planning : titre, carte sombre d'avancement, cartes. */
export function OrganisationSkeleton() {
  return (
    <SkeletonRegion className="px-5 pt-2 lg:px-8 lg:pt-4 xl:px-10">
      <div aria-hidden="true" className="flex h-16 items-center justify-between">
        <Bone className="h-7 w-44" />
        <Bone className="h-[30px] w-14 rounded-pilule" />
      </div>
      <div aria-hidden="true" className="mt-1 rounded-[26px] bg-v3-ink p-4.5">
        <div className="flex items-center justify-between">
          <Bone className="h-3.5 w-32 bg-white/15" />
          <Bone className="h-5 w-12 bg-white/15" />
        </div>
        <Bone className="mt-3 h-2 rounded-[8px] bg-white/10" />
        <Bone className="mt-4 h-3.5 w-3/4 bg-white/10" />
      </div>
      <div aria-hidden="true" className="mt-5.5 mb-2.5">
        <Bone className="h-[17px] w-28" />
      </div>
      <div aria-hidden="true" className="grid grid-cols-2 gap-2.5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-feuille border border-v3-border bg-white p-3.5">
            <Bone className="size-9 rounded-[12px]" />
            <Bone className="mt-3 h-3 w-1/2" />
            <Bone className="mt-2 h-6 w-1/3" />
            <Bone className="mt-3 h-1.5 rounded-pilule" />
          </div>
        ))}
      </div>
    </SkeletonRegion>
  );
}
