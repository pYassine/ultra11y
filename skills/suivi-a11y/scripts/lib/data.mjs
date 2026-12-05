// Construit data.json, ce que lit la page : sites, audits, grille, remarques, tickets.
import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { cleAudit } from "./config.mjs";
import { lireRapport, lireManifeste, convertirAra } from "./ara.mjs";
import { lireUltra11y, convertirUltra11y } from "./ultra11y.mjs";
import { auditFaitFoi } from "./regles.mjs";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const lire = async (f, defaut) => { try { return JSON.parse(await readFile(f, "utf8")); } catch (e) { if (defaut !== undefined && e.code === "ENOENT") return defaut; throw new Error(`${f} : ${e.message}`); } };
export const referentiel = () => lire(path.join(ICI, "rgaa-criteres.json"));

export async function construire(racine, config) {
  const ref = await referentiel();
  const audits = {}, pages = {}, items = [], espaces = [];
  for (const site of config.sites) {
    const cles = [];
    if (site.ara) {
      const cle = cleAudit(site, "ara");
      const r = convertirAra(await lireRapport(racine, site.ara), { cle, site, id: site.ara, criteres: ref.criteres, manifeste: await lireManifeste(racine, site.ara) });
      audits[cle] = r.audit; Object.assign(pages, r.pages); items.push(...r.items); cles.push(cle);
    }
    if (site.ultra11y) {
      const cle = cleAudit(site, "ultra11y");
      const r = convertirUltra11y(await lireUltra11y(path.resolve(racine, site.ultra11y)), { cle, site });
      audits[cle] = r.audit; for (const [k, p] of Object.entries(r.pages)) pages[k] ??= p; items.push(...r.items); cles.push(cle);
    }
    espaces.push({ id: site.id, label: site.nom, sub: site.description, prefixe: site.prefixe, audits: cles, ref: cles[0], recette: site.recette, prod: site.prod });
  }
  const tickets = (await lire(path.join(racine, "data/tickets.json"), { tickets: [] })).tickets || [];
  const inconnus = tickets.filter(t => !espaces.some(e => e.id === t.espace)).map(t => t.id);
  if (inconnus.length) throw new Error(`data/tickets.json : tickets rattachés à un site inconnu : ${inconnus.slice(0, 5).join(", ")}`);
  const hdir = path.join(racine, "data/historique");
  const historique = await Promise.all((await readdir(hdir).catch(() => [])).filter(f => f.endsWith(".json")).sort().map(f => lire(path.join(hdir, f))));
  return {
    built: new Date().toISOString().slice(0, 10), projet: { titre: config.titre }, espaces,
    themes: ref.themes, criteria: ref.criteres, referentiel: {}, audits, pages, items,
    tickets: auditFaitFoi(tickets, audits, espaces), estimations: await lire(path.join(racine, "data/estimations.json"), null), historique, chantiers: [], cover: [],
  };
}

export function resume(data) {
  return data.espaces.map(e => `${e.label} : ${e.audits.map(k => `${data.audits[k].label} (${data.items.filter(i => i.src === k && !i.renvoi).length} remarques)`).join(", ")}, ${data.tickets.filter(t => t.espace === e.id).length} tickets`).join(" · ");
}
