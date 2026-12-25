// Applique les sections communes aux thèmes V2 déjà générés.
// Usage : node scripts/apply-dc-sections.mjs
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { commonSections } from "./dc-sections.mjs";

const dir = "src/components/invitation-templates/v2/themes";
let changed = 0;
for (const f of readdirSync(dir).filter((x) => x.endsWith(".tsx"))) {
  const src = readFileSync(`${dir}/${f}`, "utf8");
  const i = src.indexOf("export function markup");
  const next = src.slice(0, i) + commonSections(src.slice(i));
  if (next !== src) {
    writeFileSync(`${dir}/${f}`, next);
    changed++;
  }
}
console.log(`${changed} thème(s) modifié(s)`);
