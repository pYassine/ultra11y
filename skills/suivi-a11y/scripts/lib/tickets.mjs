// Tickets : un par critère à traiter et par site (data/tickets.json). Le squelette est déduit des audits ;
// l'agent le complète ensuite (problème en clair, actions, vérifications), en suivant references/tickets.md.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

export const fichierTickets = racine => path.join(racine, "data/tickets.json");
export const lireTickets = async racine => JSON.parse(await readFile(fichierTickets(racine), "utf8").catch(() => '{"tickets":[]}'));
export async function ecrireTickets(racine, T) { await mkdir(path.dirname(fichierTickets(racine)), { recursive: true }); await writeFile(fichierTickets(racine), JSON.stringify(T, null, 1) + "\n"); }
const cmp = (a, b) => { const [a1, a2] = a.split(".").map(Number), [b1, b2] = b.split(".").map(Number); return a1 - b1 || a2 - b2; };

/** Crée les tickets manquants : un par critère non conforme de chaque audit d'un site. Ne touche jamais à un ticket existant. */
export function squelettes(data, existants) {
  const deja = new Set(existants.map(t => t.id)), nouveaux = [];
  for (const e of data.espaces) {
    const crits = new Set(e.audits.flatMap(k => Object.keys(data.audits[k].global).filter(c => data.audits[k].global[c] === "NC")));
    for (const c of [...crits].sort(cmp)) {
      const id = `${e.prefixe}-${c}`;
      if (deja.has(id)) continue;
      const rem = data.items.filter(i => e.audits.includes(i.src) && i.crit === c && !i.renvoi), refNC = data.audits[e.ref].global[c] === "NC";
      const parPage = new Map();
      for (const i of rem) { const p = data.pages[i.page]; if (p?.route && !parPage.has(p.route)) parPage.set(p.route, i); }
      nouveaux.push({
        id, espace: e.id, critere: c, date: data.built, ref: "", titre: data.criteria.find(x => x.id === c)?.title || `Critère ${c}`,
        verdict: refNC ? "a-corriger" : "recommandation", priorite: "", effort: "",
        audits: Object.fromEntries(e.audits.map(k => [k, data.audits[k].global[c] || "non évalué"])),
        constatsAudit: rem.map(i => i.id),
        constatsCode: [...parPage].map(([route, i]) => ({ route, audite: data.audits[e.ref].pages.includes(i.page), fichier: i.file || "", ligne: null, constat: (i.title || i.text || "").slice(0, 240) })),
        resume: rem.length ? `${rem.length} remarque${rem.length > 1 ? "s" : ""} d'audit sur ce critère. Ticket à compléter : problème en clair, actions, vérifications.` : "Critère non conforme sans remarque détaillée. Ticket à compléter.",
        actions: [], acceptation: [], liens: [], tests: [], validation: {},
      });
    }
  }
  return nouveaux;
}

/* ---------- bloc « Ce qui posait problème » : contrôle de forme et d'interdits (references/rediger-probleme.md) ---------- */
const INTERDITS = [
  [/\b[\w-]+\.(html|ts|tsx|jsx|vue|scss|css|mjs|json)\b/, "nom de fichier"],
  [/packages\/|src\/app|node_modules/, "chemin de fichier"],
  [/\bl\.\s?\d+/, "numéro de ligne"],
  [/\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}\b/, "identifiant de commit"],
  [/\bv\d+\.\d+(\.\d+)?\b/, "numéro de version"],
  [/\b(app|dsfr|ngx|fr|mat|v)-[a-z][a-z-]+/, "nom de composant ou de classe"],
  [/\b\d+\s+(des|sur)\s+\d+\b/, "décompte"],
  // pas de \b ici : en JavaScript il ne voit pas la fin d'un mot terminé par une lettre accentuée (« corrigé »)
  [/(?<!\p{L})(corrigée?s?|partielle?s?|reste à faire|depuis la version|déjà fait)(?!\p{L})/iu, "état d'avancement"],
  [/\*ngIf|\[\w+\]=|\(click\)|ngModel|className=|v-if=/, "syntaxe de code"],
];
const AVIS = /(?<!\p{L})(conformes?|hors périmètre|recommandations?|à relativiser|non applicables?)(?!\p{L})/iu;
export function controlerProbleme(p, t, { refNC = false, ids = [] } = {}) {
  if (!p || typeof p.bref !== "string" || !Array.isArray(p.points)) return ["format attendu : { bref, points[] }"];
  const e = [], bref = p.bref.trim();
  if (!bref) e.push("bref vide");
  if (bref.length > 200) e.push(`bref : ${bref.length} caractères (200 au plus)`);
  if ((bref.match(/[.!?](\s|$)/g) || []).length > 1) e.push("bref : une seule phrase");
  if (p.points.length < 1 || p.points.length > 5) e.push(`points : ${p.points.length} (1 à 5)`);
  p.points.forEach((x, i) => {
    if (typeof x !== "string" || !x.trim()) return e.push(`point ${i + 1} vide`);
    if (x.length > 170) e.push(`point ${i + 1} : ${x.length} caractères (170 au plus)`);
    if (!/^[^:]{2,70} : \S/.test(x)) e.push(`point ${i + 1} : doit commencer par l'endroit (70 caractères au plus), suivi de « : »`);
  });
  const tout = [bref, ...p.points].join("\n");
  for (const [re, nom] of INTERDITS) { const m = tout.match(re); if (m) e.push(`${nom} : « ${m[0]} »`); }
  const cite = ids.find(id => tout.includes(id)); if (cite) e.push(`identifiant de remarque : « ${cite} »`);
  if (refNC) { const m = tout.match(AVIS); if (m) e.push(`l'audit de référence juge ce critère non conforme : pas d'avis « ${m[0]} » dans ce bloc`); }
  if (t && !(t.constatsAudit || []).length && !t.araEnAttente && !/^Repéré à la lecture du code/.test(bref)) e.push("ticket sans remarque d'audit : bref doit commencer par « Repéré à la lecture du code : »");
  return e;
}
