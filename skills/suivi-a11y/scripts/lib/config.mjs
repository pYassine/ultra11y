// Configuration d'un projet de suivi : suivi-a11y.config.json, à la racine du dossier de suivi.
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export const FICHIER = "suivi-a11y.config.json";
const ID = /^[a-z][a-z0-9-]{0,30}$/;
const PREFIXE = /^[A-Z]{2,6}$/;

/** Identifiant d'un rapport Ara à partir de son adresse ou de l'identifiant seul. */
export function idAra(v) {
  if (!v) return null;
  const m = String(v).trim().match(/(?:\/rapports?\/|\/api\/reports\/)?([A-Za-z0-9_-]{15,40})(?:[/?#]|$)/);
  if (!m) throw new Error(`Rapport Ara illisible : « ${v} ». Attendu : https://ara.numerique.gouv.fr/rapport/<identifiant>`);
  return m[1];
}

/** Vérifie la configuration et la complète (préfixes, clés d'audit). Lève une erreur lisible au premier défaut. */
export function normaliser(c) {
  if (!c || typeof c !== "object" || !Array.isArray(c.sites) || !c.sites.length) throw new Error(`${FICHIER} : « sites » doit lister au moins un site.`);
  const vus = new Set(), prefixes = new Set();
  const sites = c.sites.map((s, i) => {
    if (!ID.test(s.id || "")) throw new Error(`${FICHIER} : sites[${i}].id doit être en minuscules, chiffres et tirets (ex. « portail »).`);
    if (vus.has(s.id)) throw new Error(`${FICHIER} : l'identifiant de site « ${s.id} » est utilisé deux fois.`);
    vus.add(s.id);
    const prefixe = s.prefixe || s.id.replace(/[^a-z]/g, "").slice(0, 3).toUpperCase().padEnd(2, "X");
    if (!PREFIXE.test(prefixe)) throw new Error(`${FICHIER} : sites[${i}].prefixe doit faire 2 à 6 lettres majuscules (ex. « POR »).`);
    if (prefixes.has(prefixe)) throw new Error(`${FICHIER} : le préfixe de ticket « ${prefixe} » est utilisé deux fois : donnez un « prefixe » distinct à chaque site.`);
    prefixes.add(prefixe);
    const ara = idAra(s.ara), ultra11y = s.ultra11y || null;
    if (!ara && !ultra11y) throw new Error(`${FICHIER} : le site « ${s.id} » n'a ni rapport Ara (« ara ») ni audit ultra11y (« ultra11y »).`);
    for (const k of ["recette", "prod"]) if (s[k] && !/^https?:\/\/[^\s"'<>]+$/.test(s[k])) throw new Error(`${FICHIER} : sites[${i}].${k} doit être une adresse http(s).`);
    return { id: s.id, nom: s.nom || s.id, description: s.description || "", prefixe, ara, ultra11y,
      recette: (s.recette || "").replace(/\/+$/, ""), prod: (s.prod || "").replace(/\/+$/, ""), depot: s.depot || "" };
  });
  const p = c.partage || {};
  if (p.type && !["aucun", "grist"].includes(p.type)) throw new Error(`${FICHIER} : partage.type vaut « aucun » ou « grist ».`);
  if (p.type === "grist" && (!/^https:\/\/[^\s/]+$/.test(p.serveur || "") || !/^[A-Za-z0-9]{6,40}$/.test(p.document || ""))) throw new Error(`${FICHIER} : partage grist attend « serveur » (https://…) et « document » (identifiant du document).`);
  return { titre: c.titre || "Suivi d'accessibilité", sites, partage: p.type === "grist" ? { type: "grist", serveur: p.serveur, document: p.document } : { type: "aucun" } };
}

export const cleAudit = (site, type) => `${site.id}-${type === "ara" ? "ara" : "u11y"}`;

export async function lireConfig(racine) {
  let brut;
  try { brut = await readFile(path.join(racine, FICHIER), "utf8"); }
  catch { throw new Error(`Pas de ${FICHIER} dans ${racine}. Lancez d'abord : suivi.mjs init`); }
  return normaliser(JSON.parse(brut));
}
export const ecrireConfig = (racine, c) => writeFile(path.join(racine, FICHIER), JSON.stringify(c, null, 2) + "\n");
