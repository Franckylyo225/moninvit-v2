import { defineConfig } from "drizzle-kit";

// La base est désormais Neon, plus Lovable. On vise la connexion DIRECTE
// (`DATABASE_URL_UNPOOLED`, celle sans `-pooler.` dans l'hôte) : le pooler coupe
// les transactions longues, et une migration en est une.
//
// `.env` est chargé ici explicitement. drizzle-kit le fait de son côté, mais
// s'en remettre à lui rendrait la commande dépendante d'un détail de version,
// et l'échec serait muet — une URL vide, puis un refus de connexion sans rapport
// apparent avec la cause.
try {
  process.loadEnvFile(".env");
} catch {
  // Absent en CI, où les variables viennent de l'environnement : ce n'est pas
  // une erreur.
}

const url = process.env.DATABASE_URL_UNPOOLED ?? "";
if (url.includes("-pooler.")) {
  throw new Error("DATABASE_URL_UNPOOLED pointe sur le pooler ; utilise la connexion directe.");
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./drizzle/schema.ts",
  out: "./drizzle/migrations",
  dbCredentials: { url },
});
