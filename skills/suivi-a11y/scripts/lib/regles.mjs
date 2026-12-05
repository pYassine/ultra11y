// Les règles du suivi, sans entrée-sortie : qui fait foi, ce qu'on accepte d'un suivi partagé, comment se calculent les taux.

/* ---------- 1. L'audit de référence fait foi ---------- */
// L'audit de référence d'un site est son audit humain (Ara) quand il existe, sinon son audit ultra11y.
// Aucune analyse outillée ne reclasse ce que cet audit a jugé :
//   - critère non conforme pour l'audit : le ticket est « à corriger », quel que soit l'avis de l'outil ;
//   - critère conforme ou non applicable pour l'audit : un constat de l'outil n'est qu'une « recommandation ».
// L'avis d'origine est gardé dans verdictOutil, jamais affiché comme un verdict.
export function auditFaitFoi(tickets, audits, espaces) {
  const ref = Object.fromEntries(espaces.map(e => [e.id, audits[e.ref]]));
  const LIB = { rien: "rien à faire", recommandation: "recommandation", "a-verifier": "à vérifier au rendu" };
  for (const t of tickets) {
    const a = ref[t.espace];
    if (!a) continue;
    if (a.global?.[t.critere] !== "NC") {
      if (["a-corriger", "a-verifier"].includes(t.verdict)) { t.verdictOutil = t.verdict; t.verdict = "recommandation"; }
      continue;
    }
    if (t.verdict === "a-corriger") continue;
    const pages = Object.entries(a.grid?.[t.critere] || {}).filter(([, v]) => v[0] === "NC").map(([k]) => a.sampleNames?.[k] || k);
    t.verdictOutil = t.verdict;
    t.verdict = "a-corriger";
    t.araFaitFoi = t.araEnAttente || `L'audit de référence juge ce critère non conforme (${pages.join(", ")}). L'analyse outillée concluait « ${LIB[t.verdictOutil] || t.verdictOutil} » : c'est un avis, il ne remplace pas l'audit.`;
  }
  return tickets;
}

/* ---------- 2. Ce qu'on accepte d'un suivi partagé ---------- */
// Un suivi partagé (Grist ouvert en écriture, fichier reçu) peut avoir été modifié par n'importe qui.
// On ne garde que des valeurs de la forme attendue ; le reste est écarté avant d'atteindre une page ou un fichier.
// La même fonction est recopiée dans app/template.html (la page n'importe aucun module) : tests/suivi-a11y.test.ts vérifie qu'elles s'accordent.
export const STATUTS = ["a-faire", "a-qualifier", "en-cours", "a-verifier", "corrige", "ecarte"];
export function assainir(S) {
  S = S && typeof S === "object" ? S : {};
  const cle = k => typeof k === "string" && /^[\w.:-]{1,80}$/.test(k) && !["__proto__", "constructor", "prototype"].includes(k);
  const iso = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}T[\d:.]{5,15}Z$/.test(v);
  const parmi = (v, liste) => liste.includes(v) ? v : undefined;
  const ident = v => typeof v === "string" && /^[a-z0-9-]{1,40}$/.test(v) ? v : undefined;
  const texte = (v, max) => typeof v === "string" ? v.slice(0, max) : undefined;
  const cases = (o, valeur) => Object.fromEntries(Object.entries(o && typeof o === "object" && !Array.isArray(o) ? o : {})
    .filter(([k]) => /^\d{1,3}$/.test(k)).map(([k, v]) => [k, valeur(v)]).filter(([, v]) => v !== undefined));
  const bool = v => typeof v === "boolean" ? v : undefined, essai = v => parmi(v, ["", "ok", "ko"]);
  const garder = (o, f) => { const r = {}; for (const [k, v] of Object.entries(o && typeof o === "object" && !Array.isArray(o) ? o : {})) { if (!cle(k) || !v || typeof v !== "object") continue; const x = f(v); for (const p of Object.keys(x)) if (x[p] === undefined) delete x[p]; r[k] = x; } return r; };
  const RC = ["", "cours", "ok", "ko"];
  const out = {
    items: garder(S.items, v => ({ s: parmi(v.s, STATUTS), c: ident(v.c), at: iso(v.at) ? v.at : undefined, par: texte(v.par, 80) })),
    tk: garder(S.tk, v => ({ todo: cases(v.todo, bool), tests: cases(v.tests, essai), par: texte(v.par, 80) })),
    rc: garder(S.rc, v => ({ s: parmi(v.s, RC), acc: cases(v.acc, bool), draft: texte(v.draft, 5000), pret: iso(v.pret) ? v.pret : undefined, at: iso(v.at) ? v.at : undefined, par: texte(v.par, 80) })),
    ch: garder(S.ch, v => ({ s: parmi(v.s, ["", "na", "obsolete"]), at: iso(v.at) ? v.at : undefined })),
    obj: {}, p80pin: {}, notion: {}, maj: {}, recette: [], signalements: [],
  };
  for (const [k, v] of Object.entries(S.obj && typeof S.obj === "object" ? S.obj : {})) if (ident(k) && typeof v === "number" && v >= 0 && v <= 100) out.obj[k] = Math.round(v);
  for (const [k, v] of Object.entries(S.maj && typeof S.maj === "object" ? S.maj : {})) if (cle(k) && iso(v)) out.maj[k] = v;
  for (const e of Array.isArray(S.recette) ? S.recette : []) {
    if (!e || !iso(e.at) || typeof e.id !== "string" || !/^[A-Z]{2,6}-[\d.]{1,8}$/.test(e.id)) continue;
    out.recette.push({ at: e.at, id: e.id, s: parmi(e.s, RC) ?? "", who: texte(e.who, 80) ?? "", note: texte(e.note, 5000) ?? "", tests: cases(e.tests, essai), acc: cases(e.acc, bool) });
  }
  for (const e of Array.isArray(S.signalements) ? S.signalements : []) {
    if (!e || !iso(e.at) || !ident(e.sp) || typeof e.titre !== "string" || !e.titre.trim()) continue;
    out.signalements.push({ at: e.at, sp: e.sp, titre: e.titre.slice(0, 200), page: texte(e.page, 300) ?? "", crit: typeof e.crit === "string" && /^\d{1,2}\.\d{1,2}$/.test(e.crit) ? e.crit : "", desc: texte(e.desc, 5000) ?? "", who: texte(e.who, 80) ?? "" });
  }
  return out;
}

/* ---------- 3. États et taux ---------- */
const RESOLU = new Set(["corrige", "ecarte"]);
/** État de recette d'un ticket : "ok", "ko", "cours", "pret" ou "" (rien de fait). */
export function etatRecette(t, S) {
  const r = Object.values(S.tk?.[t.id]?.tests || {}), n = (t.tests || []).length;
  if (r.includes("ko")) return "ko";
  if (n && r.filter(x => x === "ok").length >= n) return "ok";
  if (r.includes("ok")) return "cours";
  return S.rc?.[t.id]?.pret ? "pret" : "";
}
/**
 * Taux d'un audit : celui de l'audit (base), puis l'estimation une fois retirés les critères dont toutes les remarques
 * sont résolues dans le suivi (corrigé ou écarté) ou estimées corrigées dans le code (data/estimations.json).
 * `livre: true` compte aussi les corrections présentes dans le code mais pas encore en production.
 * Le taux de base n'est jamais modifié : seul l'audit le fixe.
 */
export function taux(data, S, cle, { livre = false } = {}) {
  const a = data.audits[cle], EST = data.estimations?.items || {};
  const utiles = (p, c) => data.items.filter(i => i.src === cle && i.page === p && i.crit === c && !i.renvoi);
  const corrige = i => RESOLU.has(S.items?.[i.id]?.s) || (EST[i.id]?.est === "corrige" && (livre || !EST[i.id]?.horsProd));
  const cellule = (p, c, prof = 0) => {
    const v = a.grid[c]?.[p]; if (!v) return "";
    if (v[0] !== "NC") return v[0];
    const its = utiles(p, c);
    if (its.length) return its.every(corrige) ? "CORRIGE" : "NC";
    // cellule non conforme sans remarque propre : elle renvoie aux éléments transverses
    const tk = `${cle}:transverse`;
    if (prof === 0 && p !== tk && a.grid[c]?.[tk]) { const t = cellule(tk, c, 1); return t === "CORRIGE" || t === "C" || t === "" ? "CORRIGE" : "NC"; }
    return "NC";
  };
  const nc = Object.keys(a.global).filter(c => a.global[c] === "NC");
  const bascules = nc.filter(c => a.pages.every(p => cellule(p, c) !== "NC"));
  const conformes = Object.values(a.global).filter(g => g === "C").length;
  const applicables = a.counts?.applicable ?? conformes + nc.length;
  const base = a.counts?.compliant ?? conformes;
  const pct = (x, y) => y ? Math.round(x / y * 100) : 0;
  return { cle, base: pct(base, applicables), estime: pct(base + bascules.length, applicables), conformes: base, applicables, nonConformes: nc.length, bascules, restants: nc.filter(c => !bascules.includes(c)) };
}
