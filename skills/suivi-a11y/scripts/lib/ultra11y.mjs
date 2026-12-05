// Audit ultra11y (audit-latest.json, vue RGAA, et pages.json s'il existe) → audit du suivi.
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { esc, routeDe } from "./ara.mjs";

const lire = async f => JSON.parse(await readFile(f, "utf8"));
/** Lit le dossier d'un audit ultra11y : l'audit en vue RGAA (obligatoire) et la grille par page (facultative). */
export async function lireUltra11y(dossier) {
  const noms = await readdir(dossier).catch(() => { throw new Error(`Dossier d'audit ultra11y introuvable : ${dossier}`); });
  const nom = noms.includes("audit-latest.json") ? "audit-latest.json" : noms.filter(n => /^audit.*\.json$/.test(n)).sort().at(-1);
  if (!nom) throw new Error(`Aucun audit-*.json dans ${dossier}. Lancez d'abord un audit ultra11y avec --standard rgaa --out <dossier>.`);
  const audit = await lire(path.join(dossier, nom));
  if (!Array.isArray(audit.criteria) || !Array.isArray(audit.findings)) throw new Error(`${path.join(dossier, nom)} n'est pas un audit ultra11y en vue RGAA (critères et constats attendus).`);
  const pages = noms.includes("pages.json") ? await lire(path.join(dossier, "pages.json")) : null;
  return { audit, pages };
}

const ST = { C: "C", NC: "NC", NA: "NA", manual: "?" };
const IMPACT = { bloquant: "B", majeur: "M", mineur: "m", blocking: "B", major: "M", minor: "m" };
export function convertirUltra11y({ audit, pages: grille }, { cle, site }) {
  const pages = {}, grid = {}, items = [], cles = [], noms = {}, parId = new Map();
  for (const pg of grille?.pages || []) {
    const k = `${site.id}:${routeDe(pg.url, pg.name || pg.id)}`;
    parId.set(pg.id, k); cles.push(k); noms[k] = pg.name || pg.id;
    pages[k] = { key: k, label: pg.name || pg.id, espace: site.id, route: k.slice(site.id.length + 1), url: pg.url || undefined };
    for (const c of pg.criteria || []) (grid[c.id] ??= {})[k] = [ST[c.status] || "?", (c.findings || []).length];
  }
  const source = `${cle}:source`;
  cles.push(source); noms[source] = "Code source (sans page rendue)";
  pages[source] = { key: source, label: "Code source (sans page rendue)", espace: site.id };
  audit.findings.forEach((f, i) => {
    const m = String(f.file || "").match(/\.ultra11y\/pages\/([^/]+)\//), k = (m && parId.get(m[1])) || source;
    const lieu = k === source ? `${f.file}:${f.line ?? ""}` : "";
    const cids = f.criteriaIds?.length ? f.criteriaIds : [f.criteriaId].filter(Boolean);
    for (const cid of cids) {
      if (k === source) { const cell = ((grid[cid] ??= {})[source] ??= ["NC", 0]); cell[1]++; }
      items.push({ id: `${cle}-${i + 1}${cids.length === 1 ? "" : "-" + cid}`, src: cle, page: k, crit: cid, impact: IMPACT[f.severity] || null, qw: false, advisory: !!f.advisory,
        title: String(f.message || "").slice(0, 160), text: String(f.message || ""), file: lieu, renvoi: false,
        html: `<p>${esc(f.message)}</p>` + (lieu ? `<p><strong>Emplacement :</strong> <code>${esc(lieu)}</code></p>` : "")
          + (f.selectorHint ? `<p><strong>Sélecteur :</strong> <code>${esc(f.selectorHint)}</code></p>` : "") + (f.snippet ? `<pre><code>${esc(f.snippet)}</code></pre>` : "") });
    }
  });
  // La grille par page recopie le statut global d'un critère sur chaque page, même sans constat sur la page.
  // Une telle cellule n'est pas un constat de page : on la retire quand le critère a des constats ailleurs,
  // sinon elle resterait non conforme pour toujours et le critère ne pourrait jamais être estimé corrigé.
  for (const [cid, cells] of Object.entries(grid)) {
    const avec = new Set(items.filter(i => i.crit === cid).map(i => i.page));
    if (avec.size) for (const k of Object.keys(cells)) if (cells[k][0] === "NC" && !avec.has(k)) delete cells[k];
  }
  const n = s => audit.criteria.filter(c => c.status === s).length;
  // Non applicables : statut « NA » du critère quand l'audit le porte, sinon le décompte par thème (les anciens audits les rangent avec les conformes).
  const na = n("NA") || (audit.themes || []).reduce((x, t) => x + (Number(t.na) || 0), 0);
  const conformes = n("NA") ? n("C") : Math.max(0, n("C") - na), applicables = conformes + n("NC") + n("manual");
  return { pages, items, audit: {
    id: cle, type: "ultra11y", espace: site.id, label: `ultra11y ${site.nom}`, name: `${site.nom} — audit outillé`, kind: "ultra11y — audit outillé et arbitrage par l'agent",
    published: String(audit.date || "").slice(0, 10), version: audit.version, rate: audit.conformancePct ?? null,
    counts: { compliant: conformes, notCompliant: n("NC"), notApplicable: na, toAssess: n("manual"), applicable: applicables, base: conformes },
    pages: cles, sampleNames: noms, grid, global: Object.fromEntries(audit.criteria.map(c => [c.id, ST[c.status] || "?"])),
    justif: Object.fromEntries(audit.criteria.filter(c => c.status !== "C" && c.justification).map(c => [c.id, String(c.justification).slice(0, 900)])),
  } };
}
