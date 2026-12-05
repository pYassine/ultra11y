// Référentiel embarqué par la skill suivi-a11y : la liste des critères RGAA (numéro, thème, intitulé), tirée du pack RGAA du dépôt.
// La skill est copiée seule par `npx skills add` : elle ne peut pas lire src/ à l'exécution.
//   node scripts/build-suivi-a11y.mjs          écrit skills/suivi-a11y/scripts/lib/rgaa-criteres.json
//   node scripts/build-suivi-a11y.mjs --check  échoue si le fichier n'est pas à jour
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pack = JSON.parse(readFileSync(path.join(root, "src/data/standards/rgaa.json"), "utf8"));
const out = path.join(root, "skills/suivi-a11y/scripts/lib/rgaa-criteres.json");
const contenu = JSON.stringify({
  referentiel: `${pack.name} ${pack.baseVersion}`, attribution: pack.attribution,
  themes: pack.themes.map(t => t.name.fr),
  criteres: pack.criteria.map(c => ({ id: c.id, theme: c.theme, title: c.titlePlain?.fr || c.title.fr })),
}, null, 1) + "\n";
if (process.argv.includes("--check")) {
  if (readFileSync(out, "utf8") !== contenu) { console.error("skills/suivi-a11y/scripts/lib/rgaa-criteres.json n'est pas à jour : node scripts/build-suivi-a11y.mjs"); process.exit(1); }
  console.log("suivi-a11y : référentiel à jour");
} else { writeFileSync(out, contenu); console.log(`suivi-a11y : ${pack.criteria.length} critères écrits`); }
