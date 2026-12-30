// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from "vite-plugin-pwa";

// Detect deploy target. Inside the Lovable sandbox the Cloudflare preset is
// forced automatically; on Vercel we hard-pin the vercel preset so that
// dynamic routes like `/e/$slug` are served by the SSR function instead of
// being treated as missing static files (which caused 500/404 on refresh
// and on direct link opens from WhatsApp).
const isVercel = !!process.env.VERCEL;

// Une vignette refaite garde son nom de fichier, et les navigateurs la gardent
// une semaine : son empreinte, ajoutée à l'adresse, fait paraître la nouvelle.
const THUMBS = "public/images/theme-thumbs";
const themeThumbs = Object.fromEntries(
  readdirSync(THUMBS)
    .filter((name) => name.endsWith(".webp"))
    .map((name) => [
      name.slice(0, -5),
      createHash("sha1")
        .update(readFileSync(`${THUMBS}/${name}`))
        .digest("hex")
        .slice(0, 6),
    ]),
);

// Écran « Connexion indisponible » : gardé sur le téléphone, et renouvelé dès
// que l'un de ces fichiers change.
const offlineFiles = ["/offline-dashboard.html", "/icons/icon-192.png"].map((url) => ({
  url,
  revision: createHash("sha1")
    .update(readFileSync(`public${url}`))
    .digest("hex")
    .slice(0, 8),
}));

// Le domaine principal du projet, donné par Vercel. Sert aux adresses d'images des
// liens partagés, qui doivent toujours mener à ce site-ci, jamais à l'ancien.
const hostedOrigin = /(^|\.)moninvit\.com$/.test(process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "")
  ? "https://www.moninvit.com"
  : "https://v2moninvit.vercel.app";

export default defineConfig({
  vite: {
    define: {
      __THEME_THUMBS__: JSON.stringify(themeThumbs),
      __HOSTED_ORIGIN__: JSON.stringify(hostedOrigin),
    },
    plugins: [
      VitePWA({
        strategies: "generateSW",
        registerType: "autoUpdate",
        injectRegister: null,
        filename: "sw.js",
        manifest: false,
        devOptions: { enabled: false },
        workbox: {
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          navigateFallback: null,
          additionalManifestEntries: offlineFiles,
          // Rien d'autre n'est téléchargé d'avance : trop lourd en données mobiles.
          globPatterns: [],
          runtimeCaching: [
            {
              // Les pages viennent toujours du réseau, sans délai maximum : une
              // connexion lente ne doit pas passer pour une coupure. Le service
              // worker ne voit que l'espace client (portée `/app`).
              urlPattern: ({ request, url }) =>
                request.mode === "navigate" && url.origin === self.location.origin,
              handler: "NetworkOnly",
              options: {
                precacheFallback: { fallbackURL: "/offline-dashboard.html" },
              },
            },
            {
              urlPattern: ({ request, url }) =>
                url.origin === self.location.origin &&
                url.pathname.startsWith("/assets/") &&
                ["script", "style", "font", "image"].includes(request.destination),
              handler: "CacheFirst",
              options: {
                cacheName: "moninvit-static-assets",
                expiration: { maxEntries: 120, maxAgeSeconds: 30 * 24 * 60 * 60 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
          ],
        },
      }),
    ],
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    pages: [{ path: "/" }],
    prerender: {
      enabled: true,
      autoStaticPathsDiscovery: false,
      // Le Blog et le Guide lisent les articles publiés depuis l'administration :
      // figés au build, une publication n'y apparaîtrait qu'au déploiement suivant.
      // La création (`/creer`) dépend d'un interrupteur lu à chaque visite : figée,
      // elle ne pourrait plus être arrêtée sans redéployer.
      filter: ({ path }: { path: string }) => !/^\/(blog|guide|creer)([/?#]|$)/.test(path),
    },
  },
  nitro: {
    ...(isVercel
      ? {
          preset: "vercel",
          // Fonctions à Dublin, à côté de la base Supabase (eu-west-1). Sans
          // ce réglage, Vercel les place aux États-Unis (iad1) et chaque
          // requête SQL traverse l'Atlantique. Même valeur dans vercel.json.
          vercel: { functions: { regions: ["dub1"] } },
        }
      : {}),
  },
});
