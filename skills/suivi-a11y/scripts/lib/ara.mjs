// Rapport Ara (https://ara.numerique.gouv.fr) : import complet par l'API publique, en lecture seule, puis conversion.
//   sources/ara/<id>/rapport.json      la réponse de /api/reports/<id>
//   sources/ara/<id>/export.csv        /api/reports/<id>/exports/csv
//   sources/ara/<id>/declaration.json  /api/reports/<id>/declaration (sans l'email de l'auditeur)
//   sources/ara/<id>/images/<clé>.<ext>  les captures jointes aux remarques
//   sources/ara/<id>/manifest.json     date d'import, tailles, captures en échec
import { mkdir, writeFile, readFile, access } from "node:fs/promises";
import path from "node:path";

const BASE = "https://ara.numerique.gouv.fr";
const pause = ms => new Promise(r => setTimeout(r, ms));
export const dossierAra = (racine, id) => path.join(racine, "sources/ara", id);

/** Toutes les images ProseMirror d'un rapport : commentaires de remarques, commentaires C/NA, notes. */
export function imagesDe(rep) {
  const out = new Set();
  const marche = n => { if (!n || typeof n !== "object") return; if (n.type === "image" && n.attrs?.src) out.add(n.attrs.src); (n.content || []).forEach(marche); };
  const doc = brut => { if (!brut) return; try { marche(JSON.parse(brut)); } catch { /* texte brut */ } };
  doc(rep.notes);
  for (const r of rep.results || []) { doc(r.compliantComment); doc(r.notApplicableComment); for (const it of r.notCompliantItems || []) doc(it.comment); }
  return [...out];
}
/** Nom de fichier local d'une capture : /uploads/editor/<clé>/image.png → <clé>.png */
export const imageLocale = src => { const m = String(src).match(/\/uploads\/[^/]+\/([A-Za-z0-9_-]+)\/([^/?#]+)$/); return m ? `${m[1]}${(path.extname(m[2]).match(/^\.[A-Za-z0-9]{1,5}$/) || [".png"])[0]}` : null; };

/** Retire les adresses électroniques d'un document Ara (le dossier de suivi peut être publié). */
export function sansEmails(o) {
  if (Array.isArray(o)) return o.map(sansEmails);
  if (o && typeof o === "object") return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, /email/i.test(k) && typeof v === "string" ? null : sansEmails(v)]));
  return o;
}

async function get(url, forme = "text") {
  const r = await fetch(url, { headers: { "user-agent": "suivi-a11y (import local)" }, signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error(`${url} : HTTP ${r.status}`);
  return forme === "buffer" ? Buffer.from(await r.arrayBuffer()) : r.text();
}

export async function importerAra(racine, id, { log = console.log } = {}) {
  const dir = dossierAra(racine, id), imgDir = path.join(dir, "images");
  await mkdir(imgDir, { recursive: true });
  const rep = sansEmails(JSON.parse(await get(`${BASE}/api/reports/${id}`)));
  const json = JSON.stringify(rep);
  await writeFile(path.join(dir, "rapport.json"), json);
  const csv = await get(`${BASE}/api/reports/${id}/exports/csv`).catch(() => "");
  if (csv) await writeFile(path.join(dir, "export.csv"), csv);
  const decl = await get(`${BASE}/api/reports/${id}/declaration`).then(t => JSON.stringify(sansEmails(JSON.parse(t))), e => JSON.stringify({ erreur: e.message }));
  await writeFile(path.join(dir, "declaration.json"), decl);
  const srcs = imagesDe(rep), echecs = [];
  let nouvelles = 0, gardees = 0;
  for (const src of srcs) {
    const nom = imageLocale(src); if (!nom || !src.startsWith("/")) { echecs.push(src); continue; }
    const f = path.join(imgDir, nom);
    if (await access(f).then(() => true, () => false)) { gardees++; continue; } // déjà là : les clés Ara sont uniques
    try { await writeFile(f, await get(BASE + src, "buffer")); nouvelles++; await pause(150); }
    catch (e) { echecs.push(src); log("  capture en échec :", src, e.message); }
  }
  const manifest = { id, procedure: rep.procedureName, importe: new Date().toISOString(), captures: { total: srcs.length, telechargees: nouvelles, dejaPresentes: gardees, echecs } };
  await writeFile(path.join(dir, "manifest.json"), JSON.stringify(manifest, null, 1));
  log(`Ara ${id} : « ${rep.procedureName} », ${(rep.results || []).length} résultats, ${srcs.length} captures (${nouvelles} nouvelles, ${gardees} déjà là, ${echecs.length} en échec)`);
  return manifest;
}

export const lireRapport = async (racine, id) => JSON.parse(await readFile(path.join(dossierAra(racine, id), "rapport.json"), "utf8").catch(() => { throw new Error(`Rapport Ara ${id} absent de sources/ara : lancez « suivi.mjs ara ».`); }));
export const lireManifeste = async (racine, id) => JSON.parse(await readFile(path.join(dossierAra(racine, id), "manifest.json"), "utf8").catch(() => "null"));

/* ---------- ProseMirror (commentaires Ara) → HTML sûr / texte ---------- */
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const desesc = s => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const lienSur = h => /^(https?:|mailto:)/i.test(h || "") ? h : "#";
function pmHtml(n, id) {
  if (!n) return "";
  const k = (n.content || []).map(x => pmHtml(x, id)).join("");
  switch (n.type) {
    case "text": {
      let s = esc(n.text || "");
      for (const m of n.marks || []) {
        if (m.type === "bold") s = `<strong>${s}</strong>`;
        else if (m.type === "italic") s = `<em>${s}</em>`;
        else if (m.type === "code") s = `<code>${s}</code>`;
        else if (m.type === "link") s = `<a href="${esc(lienSur(m.attrs?.href))}" target="_blank" rel="noopener">${s}</a>`;
      }
      return s;
    }
    case "paragraph": return k ? `<p>${k}</p>` : "";
    case "heading": { const l = Math.min(6, Math.max(2, (Number(n.attrs?.level) || 4) + 1)); return `<h${l} class="fr-text--md fr-mb-1w">${k}</h${l}>`; }
    case "bulletList": return `<ul>${k}</ul>`;
    case "orderedList": return `<ol>${k}</ol>`;
    case "listItem": return `<li>${k}</li>`;
    case "codeBlock": return `<pre><code>${k}</code></pre>`;
    case "blockquote": return `<blockquote>${k}</blockquote>`;
    case "hardBreak": return "<br>";
    case "image": {
      const nom = imageLocale(n.attrs?.src || "");
      if (!nom) return "[capture]";
      const f = `sources/ara/${id}/images/${nom}`, alt = n.attrs?.alt && n.attrs.alt !== "image.png" ? " : " + esc(n.attrs.alt) : "";
      return `<a class="ara-shot" href="${f}" target="_blank" rel="noopener"><img src="${f}" loading="lazy" alt="Capture jointe par l'auditeur ou l'auditrice${alt}"></a>`;
    }
    default: return k;
  }
}
/** Commentaire Ara (JSON ProseMirror ou texte) → [html échappé, texte brut]. */
export function commentaire(brut, id) {
  if (!brut) return ["", ""];
  let doc;
  try { doc = JSON.parse(brut); } catch { return [`<p>${esc(brut)}</p>`, String(brut)]; }
  const h = pmHtml(doc, id);
  return [h, desesc(h.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim()];
}

const STATUT = { COMPLIANT: "C", NOT_COMPLIANT: "NC", NOT_APPLICABLE: "NA" };
const IMPACT = { BLOCKING: "B", MAJOR: "M", MINOR: "m" };
/** Route d'une page de l'échantillon : le chemin de son adresse, sinon un nom de page stable. */
export function routeDe(url, repli) {
  try { const u = new URL(url); return (u.pathname.replace(/\/+$/, "") || "/") + (u.hash.startsWith("#/") ? u.hash.slice(1) : ""); }
  catch { return "/" + String(repli).toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60); }
}

/** Convertit un rapport Ara en audit du suivi : grille critère × page, statut global, remarques. */
export function convertirAra(rep, { cle, site, id, criteres, manifeste = null }) {
  const echantillon = [...(rep.context?.samples || [])].sort((a, b) => a.order - b.order);
  const cles = {}, pages = {}, pris = new Set();
  for (const s of echantillon) {
    let k = s.order === -1 ? `${cle}:transverse` : `${site.id}:${routeDe(s.url, s.name)}`;
    for (let n = 2; pris.has(k); n++) k = `${site.id}:${routeDe(s.url, s.name)}-${n}`; // deux pages de l'échantillon à la même adresse
    pris.add(k); cles[s.id] = k;
    pages[k] = { key: k, label: s.order === -1 ? `Éléments transverses (${site.nom})` : s.name, espace: site.id, route: s.order === -1 ? undefined : k.slice(site.id.length + 1), url: s.url || undefined };
  }
  const grid = {}, comments = {}, items = [];
  for (const r of rep.results || []) {
    const cid = `${r.topic}.${r.criterium}`, k = cles[r.pageId];
    if (!k) continue;
    (grid[cid] ??= {})[k] = [STATUT[r.status] || "?", (r.notCompliantItems || []).length];
    const cc = commentaire(r.compliantComment, id)[0], na = commentaire(r.notApplicableComment, id)[0];
    if (cc || na) (comments[cid] ??= {})[k] = { c: cc, na };
    for (const it of r.notCompliantItems || []) {
      const [html, texte] = commentaire(it.comment, id), titre = (it.title || "").trim(), vide = !titre && !texte;
      // remarque qui renvoie aux éléments transverses : elle ne compte pas comme un constat propre à la page
      const renvoi = vide || (/(voir|cf\.?)\s+(les\s+)?[ée]l[ée]ments?\s+transverses?/iu.test(titre + " " + texte) && texte.length < 80);
      items.push({ id: `${cle}-${it.id}`, src: cle, page: k, crit: cid, impact: IMPACT[it.userImpact] || null, qw: !!it.quickWin, title: titre, html, text: texte.slice(0, 600), renvoi, vide });
    }
  }
  const global = {};
  for (const c of criteres) { const sts = Object.values(grid[c.id] || {}).map(v => v[0]); global[c.id] = sts.includes("NC") ? "NC" : sts.includes("C") ? "C" : "NA"; }
  const audit = {
    id: cle, type: "ara", espace: site.id, label: `Ara ${site.nom}`, name: site.nom, kind: "Ara — audit humain", ara: id, procedure: rep.procedureName,
    created: (rep.creationDate || "").slice(0, 10), published: (rep.publishDate || "").slice(0, 10), updated: (rep.updateDate || "").slice(0, 10),
    rate: rep.accessibilityRate, counts: rep.criteriaCount, env: rep.context?.environments || [], tools: rep.context?.tools || [],
    pages: echantillon.map(s => cles[s.id]), sampleNames: Object.fromEntries(echantillon.map(s => [cles[s.id], s.name])),
    grid, global, notes: commentaire(rep.notes, id)[0], comments,
    fichiers: { csv: `sources/ara/${id}/export.csv`, declaration: `sources/ara/${id}/declaration.json`, manifest: manifeste },
    url: `https://ara.numerique.gouv.fr/rapport/${id}/details-des-non-conformites`,
  };
  return { audit, pages, items };
}
