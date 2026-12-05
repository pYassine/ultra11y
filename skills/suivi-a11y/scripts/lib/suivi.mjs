// Suivi de l'équipe : un seul fichier, data/suivi.json.
//   items    statut de chaque remarque d'audit                 { "<clé d'audit>-<n>": { s, at, par } }
//   tk       vérifications et actions cochées par ticket        { "<PRÉFIXE>-<critère>": { todo, tests, par } }
//   rc       état de recette par ticket                         { "<PRÉFIXE>-<critère>": { s, acc, draft, pret, at, par } }
//   recette  journal des notes de recette (on ajoute, on ne réécrit jamais)   [{ at, id, s, who, note, tests, acc }]
//   signalements  problèmes signalés hors tickets (on ajoute, on ne réécrit jamais)   [{ at, sp, titre, page, crit, desc, who }]
//   maj      date de dernière modification des entrées sans date propre     { "tk:<id>": iso }
import { readFile, writeFile, rename, mkdir } from "node:fs/promises";
import path from "node:path";
import { assainir } from "./regles.mjs";

export const SECTIONS = ["items", "tk", "rc", "ch"];
export const fichierSuivi = racine => path.join(racine, "data/suivi.json");
/** Lit le suivi. Tout passe par le filtre : un fichier modifié à la main ou reçu d'ailleurs ne contamine ni la page ni les rapports. */
export async function lireSuivi(racine) { return assainir(JSON.parse(await readFile(fichierSuivi(racine), "utf8").catch(() => "{}"))); }
export async function ecrireSuivi(racine, s) {
  const f = fichierSuivi(racine);
  await mkdir(path.dirname(f), { recursive: true });
  await writeFile(f + ".tmp", JSON.stringify(assainir(s), null, 1) + "\n");
  await rename(f + ".tmp", f);
}
// Les écritures passent l'une après l'autre.
let file = Promise.resolve();
export const verrou = fn => (file = file.then(fn, fn));

/** Enregistrement depuis l'interface : le journal et les signalements restent ceux du serveur ; chaque entrée modifiée est datée. */
export function depuisInterface(ancien, recu) {
  const s = assainir(recu), now = new Date().toISOString();
  s.recette = ancien.recette; s.signalements = ancien.signalements; s.maj = { ...ancien.maj };
  for (const sec of SECTIONS)
    for (const k of new Set([...Object.keys(ancien[sec]), ...Object.keys(s[sec])]))
      if (JSON.stringify(ancien[sec][k]) !== JSON.stringify(s[sec][k]) && !(s[sec][k]?.at > (ancien[sec][k]?.at || ""))) s.maj[`${sec}:${k}`] = now;
  return s;
}
