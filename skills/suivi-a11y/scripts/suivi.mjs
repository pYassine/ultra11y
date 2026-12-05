#!/usr/bin/env node
// suivi-a11y — visualisation et suivi d'une mise en conformité RGAA : un ou plusieurs sites, un audit Ara et/ou ultra11y par site.
// Sans dépendance (Node ≥ 20). Se lance depuis le dossier de suivi (celui qui contient suivi-a11y.config.json), ou avec --racine <dossier>.
import { mkdir, writeFile, readFile, cp, access } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { lireConfig, normaliser, FICHIER } from "./lib/config.mjs";
import { importerAra } from "./lib/ara.mjs";
import { construire, resume } from "./lib/data.mjs";
import { lireSuivi } from "./lib/suivi.mjs";
import { lireTickets, ecrireTickets, squelettes, controlerProbleme } from "./lib/tickets.mjs";
import { contenu, markdown, html } from "./lib/rapport.mjs";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const AIDE = `suivi-a11y — suivre la mise en conformité RGAA d'un ou plusieurs sites

Usage : node suivi.mjs <commande> [options]      (depuis le dossier de suivi, ou --racine <dossier>)

  init                        prépare le dossier de suivi et une configuration à compléter
  init --exemple [<nom>]      copie un exemple dans un dossier vide ; sans nom : « valmont », projet fictif complet à deux sites
  exemples                    liste les exemples fournis
  verifier                    contrôle ${FICHIER} et la présence des sources de chaque site
  ara [<site>]                importe ou réimporte les rapports Ara (API publique, lecture seule)
  tickets                     crée les tickets manquants, un par critère non conforme (ne modifie aucun ticket existant)
  probleme lots <dossier> [<site>] [--tous]     prépare les tickets à rédiger (bloc « Ce qui posait problème »)
  probleme verifier <fichier.json>…             contrôle des blocs rédigés
  probleme integrer <fichier.json>…             inscrit les blocs contrôlés dans data/tickets.json
  build [--out <dossier>]     construit le site statique (défaut : public/)
  serve [--port <n>]          lance le suivi en local, enregistré dans data/suivi.json (défaut : port 4310)
  rapport [<site>] [--out <dossier>]            écrit le rapport de suivi de chaque site, en Markdown et en HTML (défaut : rapports/)
`;
const args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i < 0 ? undefined : args.splice(i, 2)[1]; }, drapeau = n => { const i = args.indexOf(n); return i >= 0 && !!args.splice(i, 1); };
// les options sont retirées de la ligne de commande avant de lire la commande et ses arguments
const racine = path.resolve(opt("--racine") || process.cwd()), OUT = opt("--out"), PORT = opt("--port"), EXEMPLE = (() => { const i = args.indexOf("--exemple"); if (i < 0) return null; const nom = args[i + 1] && !args[i + 1].startsWith("-") && args[i - 1] === "init" ? args[i + 1] : null; args.splice(i, nom ? 2 : 1); return nom || "valmont"; })(), TOUS = drapeau("--tous");
const existe = f => access(f).then(() => true, () => false);
const [cmd, ...reste] = args;

async function init() {
  if (EXEMPLE) {
    if (await existe(path.join(racine, FICHIER))) throw new Error(`${FICHIER} existe déjà dans ${racine} : l'exemple n'écrase rien.`);
    const src = path.join(ICI, "../exemples", EXEMPLE);
    if (!/^[a-z0-9-]+$/.test(EXEMPLE) || !(await existe(path.join(src, FICHIER)))) throw new Error(`Exemple inconnu : « ${EXEMPLE} ». Liste : suivi.mjs exemples`);
    await cp(src, racine, { recursive: true });
    const moi = `node ${path.relative(racine, path.join(ICI, "suivi.mjs")) || "suivi.mjs"}`, pret = await existe(path.join(racine, "data/tickets.json"));
    return console.log(`Projet d'exemple « ${EXEMPLE} » copié dans ${racine}.\nEnsuite : ${pret ? `${moi} serve` : `${moi} ara    (télécharge les rapports Ara publics), puis ${moi} tickets et ${moi} serve`}`);
  }
  for (const d of ["data", "sources/ara", "rapports"]) await mkdir(path.join(racine, d), { recursive: true });
  if (!(await existe(path.join(racine, ".gitignore")))) await writeFile(path.join(racine, ".gitignore"), "# site construit et clés : jamais versionnés\npublic/\n.env\n*.token\n.DS_Store\n");
  if (await existe(path.join(racine, FICHIER))) return console.log(`${FICHIER} existe déjà : rien n'a été modifié. Contrôle : suivi.mjs verifier`);
  await writeFile(path.join(racine, FICHIER), JSON.stringify({ titre: "Suivi RGAA — <nom du projet>", sites: [{ id: "site", nom: "<Nom du site>", description: "<à qui il s'adresse>", prefixe: "SIT", ara: "https://ara.numerique.gouv.fr/rapport/<identifiant>", ultra11y: null, recette: "", prod: "", depot: "" }], partage: { type: "aucun" } }, null, 2) + "\n");
  console.log(`Dossier prêt. Complétez ${FICHIER} (un bloc par site), puis : suivi.mjs verifier`);
}

async function verifier() {
  const c = await lireConfig(racine);
  let manque = 0;
  for (const s of c.sites) {
    const etat = [];
    if (s.ara) { const ok = await existe(path.join(racine, "sources/ara", s.ara, "rapport.json")); etat.push(`Ara ${ok ? "importé" : "À IMPORTER (suivi.mjs ara)"}`); manque += !ok; }
    if (s.ultra11y) { const ok = await existe(path.resolve(racine, s.ultra11y)); etat.push(`ultra11y ${ok ? "présent" : "INTROUVABLE : " + s.ultra11y}`); manque += !ok; }
    console.log(`${s.id} (${s.nom}, tickets ${s.prefixe}-…) : ${etat.join(" ; ")}${s.recette ? "" : " ; pas de site de recette déclaré"}`);
  }
  console.log(`Partage du suivi : ${c.partage.type === "grist" ? "Grist, document " + c.partage.document : "local (data/suivi.json)"}`);
  if (manque) { console.log(`${manque} source(s) manquante(s).`); process.exitCode = 1; } else console.log("Configuration complète.");
}

async function ara() {
  const c = await lireConfig(racine), cible = reste[0];
  const sites = c.sites.filter(s => s.ara && (!cible || s.id === cible));
  if (!sites.length) throw new Error(cible ? `Aucun site « ${cible} » avec un rapport Ara.` : "Aucun site n'a de rapport Ara.");
  for (const s of sites) await importerAra(racine, s.ara);
}

async function tickets() {
  const c = await lireConfig(racine), data = await construire(racine, c), T = await lireTickets(racine);
  const nouveaux = squelettes(data, T.tickets || []);
  T.tickets = [...(T.tickets || []), ...nouveaux];
  await ecrireTickets(racine, T);
  console.log(nouveaux.length ? `${nouveaux.length} ticket(s) créé(s) : ${nouveaux.map(t => t.id).join(", ")}\nÀ compléter : problème en clair, actions, vérifications (references/tickets.md).` : "Aucun ticket à créer : chaque critère non conforme a déjà le sien.");
}

async function probleme() {
  const [sous, ...f] = reste, c = await lireConfig(racine), data = await construire(racine, c);
  const T = await lireTickets(racine), par = Object.fromEntries((T.tickets || []).map(t => [t.id, t]));
  const refNC = t => { const e = data.espaces.find(x => x.id === t.espace); return data.audits[e.ref].global[t.critere] === "NC"; };
  if (sous === "lots") {
    const tous = TOUS, [dir, site] = f;
    if (!dir) throw new Error("Usage : probleme lots <dossier> [<site>] [--tous]");
    const nu = h => String(h || "").replace(/<[^>]+>/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
    const items = Object.fromEntries(data.items.map(i => [i.id, i]));
    const L = (T.tickets || []).filter(t => t.verdict !== "rien" && (!site || t.espace === site) && (tous || !t.probleme)).map(t => {
      const vus = new Set(), rem = (t.constatsAudit || []).map(id => items[id]).filter(i => i && !i.renvoi).map(i => ({ page: data.pages[i.page]?.label || i.page, texte: (nu(i.html) || i.text || "").slice(0, 600) })).filter(r => { const k = r.texte.slice(0, 120); return !vus.has(k) && vus.add(k); });
      return { id: t.id, site: t.espace, critere: t.critere, critereTitre: data.criteria.find(x => x.id === t.critere)?.title, titre: t.titre, auditDeReferenceJuge: refNC(t) ? "NC" : "pas non conforme", sansRemarqueAudit: !(t.constatsAudit || []).length,
        remarquesAudit: rem.slice(0, 25), remarquesNonMontrees: Math.max(0, rem.length - 25), resumeTechnique: t.resume, constats: (t.constatsCode || []).map(x => `${x.route} : ${x.constat}`).slice(0, 20), verifications: (t.tests || []).map(x => `${x.ecran} : ${x.attendu}`).slice(0, 8) };
    });
    await mkdir(path.resolve(racine, dir), { recursive: true });
    for (let i = 0; i * 20 < L.length; i++) await writeFile(path.resolve(racine, dir, `lot-${String(i + 1).padStart(2, "0")}.json`), JSON.stringify(L.slice(i * 20, i * 20 + 20), null, 1));
    return console.log(`${L.length} ticket(s) à rédiger, ${Math.ceil(L.length / 20)} lot(s) dans ${dir}`);
  }
  if (sous !== "verifier" && sous !== "integrer") throw new Error("Usage : probleme lots|verifier|integrer …");
  let n = 0, ko = 0;
  for (const fichier of f) for (const [id, p] of Object.entries(JSON.parse(await readFile(path.resolve(racine, fichier), "utf8")))) {
    n++;
    const t = par[id], e = t ? controlerProbleme(p, t, { refNC: refNC(t), ids: t.constatsAudit || [] }) : ["ticket inconnu"];
    if (e.length) { ko++; console.log(`${id}\n  - ${e.join("\n  - ")}`); }
    else if (sous === "integrer") t.probleme = { bref: p.bref.trim(), points: p.points.map(x => x.trim()) };
  }
  console.log(`${n} bloc(s), ${ko} en erreur`);
  if (ko) process.exitCode = 1; else if (sous === "integrer") { await ecrireTickets(racine, T); console.log("data/tickets.json mis à jour"); }
}

async function build() {
  const c = await lireConfig(racine), out = path.resolve(racine, OUT || "public"), data = await construire(racine, c), S = await lireSuivi(racine);
  await mkdir(out, { recursive: true });
  await writeFile(path.join(out, "index.html"), await readFile(path.join(ICI, "app/template.html")));
  await writeFile(path.join(out, "data.json"), JSON.stringify(data));
  await writeFile(path.join(out, "suivi.json"), JSON.stringify({ ...S, publie: new Date().toISOString(), ...(c.partage.type === "grist" ? { gristPublic: { server: c.partage.serveur, doc: c.partage.document } } : {}) }));
  for (const s of c.sites) if (s.ara) await cp(path.join(racine, "sources/ara", s.ara), path.join(out, "sources/ara", s.ara), { recursive: true, filter: f => !/rapport\.json$|manifest\.json$/.test(f) });
  console.log(`${path.relative(racine, out) || "."}/ : ${resume(data)}`);
}

async function serve() {
  const c = await lireConfig(racine), port = Number(PORT) || 4310;
  await construire(racine, c); // échoue tout de suite, avec un message lisible, s'il manque une source
  (await import("./lib/serveur.mjs")).serveur(racine, c, { port });
  console.log(`Suivi : http://127.0.0.1:${port}  (enregistré dans data/suivi.json ; Ctrl+C pour arrêter)`);
}

async function rapport() {
  const out = path.resolve(racine, OUT || "rapports"), c = await lireConfig(racine), data = await construire(racine, c), S = await lireSuivi(racine), jour = new Date().toISOString().slice(0, 10);
  await mkdir(out, { recursive: true });
  for (const s of c.sites.filter(x => !reste[0] || x.id === reste[0])) {
    const R = contenu(data, S, s.id), base = path.join(out, `suivi-${s.id}-${jour}`);
    await writeFile(base + ".md", markdown(R) + "\n"); await writeFile(base + ".html", html(R));
    const ref = R.audits.find(a => a.reference);
    console.log(`${s.nom} : audit ${ref.base} %, estimation ${ref.estime} %, ${R.recette.ok}/${R.recette.total} tickets validés → ${path.relative(racine, base)}.md et .html`);
  }
}

async function exemples() {
  const { readdir } = await import("node:fs/promises"), dir = path.join(ICI, "../exemples");
  for (const nom of (await readdir(dir)).sort()) {
    const c = await lireConfig(path.join(dir, nom)).catch(() => null); if (!c) continue;
    const complet = await existe(path.join(dir, nom, "data/tickets.json"));
    console.log(`${nom.padEnd(10)} ${c.titre}\n           ${c.sites.map(s => `${s.nom} (${[s.ara && "Ara", s.ultra11y && "ultra11y"].filter(Boolean).join(" + ")})`).join(", ")} — ${complet ? "complet, hors ligne" : "configuration seule : « suivi.mjs ara » télécharge les rapports"}`);
  }
}

const COMMANDES = { init, exemples, verifier, ara, tickets, probleme, build, serve, rapport };
if (!cmd || cmd === "--help" || cmd === "-h" || cmd === "help") console.log(AIDE);
else if (!COMMANDES[cmd]) { console.error(`Commande inconnue : ${cmd}\n\n${AIDE}`); process.exit(2); }
else COMMANDES[cmd]().catch(e => { console.error("Erreur : " + (e.message || e)); process.exit(1); });
export { normaliser };
