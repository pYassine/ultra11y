// Projet d'exemple de la skill suivi-a11y : une commune fictive, deux sites.
//   « demarches »  audité à la main (rapport au format Ara, inventé)
//   « agenda »     audité par ultra11y seulement (audit et grille par page, inventés)
// Tout est fictif : aucune donnée d'un vrai site ni d'un vrai rapport. Sorties : skills/suivi-a11y/exemples/valmont/
// (les autres dossiers de exemples/ ne contiennent qu'une configuration : leurs rapports Ara, publics, sont téléchargés à la demande)
//   node scripts/build-suivi-a11y-exemple.mjs
import { mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "skills/suivi-a11y/exemples/valmont");
const pack = JSON.parse(readFileSync(path.join(root, "src/data/standards/rgaa.json"), "utf8"));
const ecrire = (f, o) => { mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); writeFileSync(path.join(out, f), (typeof o === "string" ? o : JSON.stringify(o, null, 1)) + "\n"); };
rmSync(out, { recursive: true, force: true });

/* ---------- site 1 : rapport au format Ara ---------- */
const ARA = "EXEMPLEvalmontDemarches01";
const pm = (...paras) => JSON.stringify({ type: "doc", content: paras.map(t => ({ type: "paragraph", content: [{ type: "text", text: t }] })) });
const pagesA = [
  { id: 1, order: -1, number: 1, name: "Éléments transverses", url: "" },
  { id: 2, order: 0, number: 2, name: "Accueil", url: "https://demarches.valmont.example/" },
  { id: 3, order: 1, number: 3, name: "Connexion", url: "https://demarches.valmont.example/connexion" },
  { id: 4, order: 2, number: 4, name: "Demande d'acte d'état civil", url: "https://demarches.valmont.example/etat-civil/demande" },
  { id: 5, order: 3, number: 5, name: "Suivi de mes demandes", url: "https://demarches.valmont.example/mes-demandes" },
  { id: 6, order: 4, number: 6, name: "Contact", url: "https://demarches.valmont.example/contact" },
];
// remarques inventées : [critère, page, impact, titre, description, résultat attendu]
const NC = [
  ["1.1", 2, "MAJOR", "Carte des services sans alternative", "L'image de la carte des services municipaux n'a pas d'alternative textuelle : son contenu n'est pas restitué.", "Décrire dans l'alternative ce que montre la carte, ou proposer la liste des services à côté."],
  ["3.2", 1, "MAJOR", "Liens du pied de page peu contrastés", "Les liens du pied de page sont gris clair sur fond blanc, avec un rapport de contraste de 3,1:1.", "Atteindre un rapport d'au moins 4,5:1."],
  ["3.2", 4, "MINOR", "Texte d'aide peu contrasté", "Le texte d'aide sous le champ « Date de l'acte » a un rapport de contraste de 3,8:1.", "Atteindre un rapport d'au moins 4,5:1."],
  ["6.1", 5, "MAJOR", "Liens « Voir » identiques", "Chaque ligne du tableau des demandes porte un lien « Voir », sans rien qui distingue les demandes entre elles.", "Compléter l'intitulé : « Voir la demande n° 2026-0412 »."],
  ["7.1", 1, "BLOCKING", "Menu du compte mal restitué", "Le bouton qui ouvre le menu du compte n'indique pas s'il est ouvert ou fermé.", "Indiquer l'état du bouton avec aria-expanded."],
  ["7.3", 4, "BLOCKING", "Sélecteur de date inutilisable au clavier", "Le calendrier du champ « Date de l'acte » ne peut pas être parcouru au clavier.", "Rendre le calendrier utilisable au clavier, ou autoriser la saisie directe."],
  ["8.9", 2, "MINOR", "Paragraphes vides", "Des paragraphes vides servent à espacer les blocs de la page d'accueil.", "Gérer les espacements en CSS."],
  ["10.7", 1, "BLOCKING", "Focus invisible dans le menu", "La prise de focus n'est pas visible sur les entrées du menu principal.", "Conserver un indicateur de focus visible."],
  ["11.1", 6, "MAJOR", "Champ « Objet » sans étiquette", "La liste déroulante de l'objet du message n'a pas d'étiquette.", "Associer une étiquette visible à la liste."],
  ["11.10", 3, "MAJOR", "Erreur de connexion non reliée", "Le message « Identifiant ou mot de passe incorrect » n'est pas relié aux champs.", "Relier le message aux champs concernés."],
  ["11.10", 4, "MAJOR", "Champs obligatoires non signalés", "Rien n'indique que « Nom de naissance » et « Date de l'acte » sont obligatoires avant l'envoi.", "Signaler les champs obligatoires dans leur étiquette."],
  ["12.6", 1, "MINOR", "Zone de recherche sans repère", "Le moteur de recherche de l'en-tête n'est pas dans une région identifiable.", "Placer la recherche dans une région role=\"search\"."],
];
const NA_THEMES = new Set([2, 4]); // pas de cadre ni de média sur ce site fictif
let rid = 0, iid = 100;
const results = [];
for (const c of pack.criteria) for (const p of pagesA) {
  const [topic, criterium] = c.id.split(".").map(Number), rem = NC.filter(n => n[0] === c.id && n[1] === p.id);
  const na = NA_THEMES.has(topic) || (topic === 5 && p.id !== 5) || (topic === 11 && [2, 5].includes(p.id)) || (topic === 13 && criterium > 6) || (topic === 1 && criterium > 3) || (p.order === -1 && [5, 13].includes(topic));
  results.push({ id: ++rid, pageId: p.id, topic, criterium, status: rem.length ? "NOT_COMPLIANT" : na ? "NOT_APPLICABLE" : "COMPLIANT", compliantComment: null, notApplicableComment: null,
    notCompliantItems: rem.map(n => ({ id: ++iid, title: n[3], comment: pm("Description : " + n[4], "Résultat attendu : " + n[5]), userImpact: n[2], quickWin: n[2] === "MINOR" })) });
}
const glob = id => { const s = results.filter(r => `${r.topic}.${r.criterium}` === id).map(r => r.status); return s.includes("NOT_COMPLIANT") ? "NC" : s.includes("COMPLIANT") ? "C" : "NA"; };
const g = pack.criteria.map(c => glob(c.id)), nb = x => g.filter(y => y === x).length;
ecrire(`sources/ara/${ARA}/rapport.json`, { consultUniqueId: ARA, procedureName: "Démarches en ligne de Valmont (exemple fictif)", procedureUrl: "https://demarches.valmont.example/", auditType: "FULL",
  creationDate: "2026-03-02T09:00:00.000Z", publishDate: "2026-03-20T09:00:00.000Z", updateDate: "2026-03-20T09:00:00.000Z",
  notes: pm("Rapport inventé pour l'exemple de la skill suivi-a11y. Il reprend la forme d'un rapport Ara, pas le contenu d'un audit réel."),
  criteriaCount: { total: 106, compliant: nb("C"), notCompliant: nb("NC"), notApplicable: nb("NA"), applicable: nb("C") + nb("NC"), blocking: 3 },
  accessibilityRate: Math.round(nb("C") / (nb("C") + nb("NC")) * 100),
  context: { samples: pagesA, tools: ["NVDA", "Colour Contrast Analyser"], environments: [{ platform: "Ordinateur", operatingSystem: "Windows 11", assistiveTechnology: "NVDA", browser: "Firefox" }] }, results });
ecrire(`sources/ara/${ARA}/manifest.json`, { id: ARA, procedure: "Démarches en ligne de Valmont (exemple fictif)", importe: "2026-03-21T08:00:00.000Z", captures: { total: 0, telechargees: 0, dejaPresentes: 0, echecs: [] } });

/* ---------- site 2 : audit ultra11y ---------- */
const pagesU = [["accueil", "Agenda — accueil", "https://agenda.valmont.example/"], ["evenement", "Agenda — fiche d'un événement", "https://agenda.valmont.example/evenements/fete-de-la-musique"], ["proposer", "Agenda — proposer un événement", "https://agenda.valmont.example/proposer"]];
const F = [ // constats inventés : [page, critère, sévérité, message, sélecteur]
  ["accueil", "1.1", "majeur", "L'image de l'affiche du mois n'a pas d'alternative textuelle.", "img.affiche"],
  ["accueil", "9.1", "majeur", "La page passe d'un titre de niveau 1 à un titre de niveau 4 : la hiérarchie des titres est rompue.", "h4.rubrique"],
  ["evenement", "6.1", "mineur", "Le lien « Cliquez ici » ne dit pas où il mène.", "a.inscription"],
  ["proposer", "11.1", "bloquant", "Le champ de la date de l'événement n'a pas d'étiquette.", "input#date"],
  ["proposer", "11.10", "majeur", "Le format attendu de la date n'est indiqué nulle part avant la saisie.", "input#date"],
  ["evenement", "3.2", "majeur", "Le texte de la date, gris sur fond gris clair, a un rapport de contraste de 2,9:1.", "p.date"],
];
const ncU = new Set(F.map(f => f[1])), naU = c => [2, 4, 5].includes(c.theme) || (c.theme === 13 && +c.id.split(".")[1] > 6), manuel = new Set(["10.7", "12.8"]);
const stU = c => ncU.has(c.id) ? "NC" : manuel.has(c.id) ? "manual" : naU(c) ? "NA" : "C";
const criteria = pack.criteria.map(c => ({ id: c.id, theme: c.theme, title: c.titlePlain?.fr || c.title.fr, status: stU(c), findings: [], decidedBy: stU(c) === "manual" ? undefined : "agent",
  justification: stU(c) === "manual" ? "À vérifier dans un navigateur : le rendu n'a pas pu être contrôlé." : undefined }));
const findings = F.map(([pg, cid, sev, message, sel]) => ({ ruleId: "exemple", file: `.ultra11y/pages/${pg}/page.html`, line: 1, col: 1, selectorHint: sel, severity: sev, message, criteriaId: cid, criteriaIds: [cid] }));
const cnt = s => criteria.filter(c => c.status === s).length;
ecrire("sources/ultra11y/agenda/audit-latest.json", { tool: "ultra11y", kind: "pack-audit", standard: "rgaa", standardLabel: "RGAA 4.1.2", version: "exemple", schemaVersion: 2, date: "2026-04-14",
  scope: { inputs: ["exemple fictif"], files: 3 }, themes: pack.themes.map(t => ({ number: t.number, title: t.name.fr })), criteria, findings, residualRisks: [],
  conformancePct: Math.round(cnt("C") / (cnt("C") + cnt("NC") + cnt("manual")) * 100) });
ecrire("sources/ultra11y/agenda/pages.json", { pages: pagesU.map(([id, name, url]) => ({ id, name, url, basis: "snapshot",
  criteria: criteria.map(c => { const f = F.filter(x => x[0] === id && x[1] === c.id); return { id: c.id, status: f.length ? "NC" : c.status === "NC" ? "C" : c.status, findings: f.map(x => x[3]) }; }) })) });

/* ---------- configuration, tickets rédigés, suivi en cours ---------- */
ecrire("suivi-a11y.config.json", JSON.stringify({ titre: "Suivi RGAA — commune de Valmont (exemple fictif)", sites: [
  { id: "demarches", nom: "Démarches en ligne", description: "démarches administratives des habitants", prefixe: "DEM", ara: ARA, ultra11y: null, recette: "https://demarches-recette.valmont.example", prod: "https://demarches.valmont.example", depot: "" },
  { id: "agenda", nom: "Agenda", description: "agenda des événements de la commune", prefixe: "AGE", ara: null, ultra11y: "sources/ultra11y/agenda", recette: "https://agenda-recette.valmont.example", prod: "https://agenda.valmont.example", depot: "" }],
  partage: { type: "aucun" } }, null, 2));
ecrire(".gitignore", "# site construit et clés : jamais versionnés\npublic/\n.env\n*.token\n.DS_Store");
console.log(`exemple : démarches ${nb("C")} C / ${nb("NC")} NC / ${nb("NA")} NA ; agenda ${cnt("C")} C / ${cnt("NC")} NC / ${cnt("NA")} NA / ${cnt("manual")} à évaluer`);

/* ---------- tickets (squelettes de la skill, puis rédaction) et suivi en cours ---------- */
const lib = f => import(path.join(root, "skills/suivi-a11y/scripts/lib", f));
const { lireConfig } = await lib("config.mjs"), { construire } = await lib("data.mjs"), { squelettes, controlerProbleme } = await lib("tickets.mjs"), { assainir } = await lib("regles.mjs");
const data = await construire(out, await lireConfig(out));
const tickets = squelettes({ ...data, built: "2026-04-20" }, []);
const REDACTION = {
  "DEM-7.3": { titre: "Calendrier de la demande d'acte inutilisable au clavier",
    probleme: { bref: "Au clavier, il est impossible de choisir la date de l'acte : la demande ne peut pas être envoyée sans souris.", points: ["Demande d'acte d'état civil, champ « Date de l'acte » : le calendrier s'ouvre mais ses jours ne reçoivent pas le focus.", "Même champ : la saisie directe de la date au clavier est refusée."] },
    actions: ["Autoriser la saisie directe de la date dans le champ.", "Rendre le calendrier utilisable aux flèches, avec Échap pour le fermer."],
    tests: [{ ref: "7.3.1", ecran: "/etat-civil/demande", comment: "Atteindre « Date de l'acte » avec Tab, puis saisir 12/03/1987.", outil: "Clavier seul", attendu: "La date est acceptée sans ouvrir le calendrier." },
      { ref: "7.3.1", ecran: "/etat-civil/demande", comment: "Ouvrir le calendrier avec Entrée, changer de jour aux flèches, valider avec Entrée, fermer avec Échap.", outil: "Clavier seul", attendu: "Chaque geste fonctionne, le focus revient sur le champ." }],
    acceptation: ["La demande d'acte peut être remplie et envoyée sans souris."] },
  "DEM-10.7": { titre: "Focus invisible dans le menu principal",
    probleme: { bref: "Dans le menu principal, rien ne montre où se trouve le focus : la personne au clavier avance à l'aveugle.", points: ["Toutes les pages, menu principal : aucune entrée ne change d'apparence quand elle reçoit le focus."] },
    actions: ["Rétablir un contour de focus visible sur les entrées du menu."],
    tests: [{ ref: "10.7.1", ecran: "/", comment: "Parcourir le menu principal avec Tab.", outil: "Clavier seul", attendu: "Un contour net entoure l'entrée qui a le focus." }],
    acceptation: ["Le focus est visible sur chaque entrée du menu, sur ordinateur et sur mobile."] },
  "DEM-11.10": { titre: "Champs obligatoires et erreurs mal signalés",
    probleme: { bref: "Les formulaires ne disent pas ce qui est obligatoire, et l'erreur de connexion n'est pas rattachée aux champs.", points: ["Connexion : le message « Identifiant ou mot de passe incorrect » n'est pas lu avec les champs.", "Demande d'acte d'état civil : « Nom de naissance » et « Date de l'acte » sont obligatoires sans que rien ne l'indique."] },
    actions: ["Signaler les champs obligatoires dans leur étiquette.", "Relier le message d'erreur aux deux champs de connexion."],
    tests: [{ ref: "11.10.1", ecran: "/etat-civil/demande", comment: "Lire les étiquettes des champs avant toute saisie.", outil: "NVDA + Firefox", attendu: "« obligatoire » est annoncé pour les deux champs." },
      { ref: "11.10.2", ecran: "/connexion", comment: "Envoyer un mot de passe faux, puis revenir sur le champ.", outil: "NVDA + Firefox", attendu: "Le message d'erreur est lu avec le champ." }],
    acceptation: ["Chaque champ obligatoire est annoncé comme tel.", "L'erreur de connexion est restituée avec les champs."] },
  "DEM-6.1": { titre: "Liens « Voir » identiques dans le tableau des demandes",
    probleme: { bref: "Dans la liste des demandes, tous les liens s'appellent « Voir » : au lecteur d'écran, on ne sait pas quelle demande on ouvre.", points: ["Suivi de mes demandes, tableau : chaque ligne porte un lien « Voir » sans numéro ni objet de la demande."] },
    actions: ["Compléter l'intitulé de chaque lien avec le numéro de la demande."],
    tests: [{ ref: "6.1.1", ecran: "/mes-demandes", comment: "Afficher la liste des liens de la page.", outil: "NVDA (Insert+F7) + Firefox", attendu: "Chaque lien nomme sa demande : « Voir la demande n° … »." }],
    acceptation: ["Aucun lien « Voir » seul dans la liste des liens."] },
  "AGE-11.1": { titre: "Date de l'événement sans étiquette",
    probleme: { bref: "Le champ de date du formulaire de proposition n'a pas d'étiquette : au lecteur d'écran, on ne sait pas quoi y saisir.", points: ["Proposer un événement, champ de date : aucune étiquette n'est rattachée au champ."] },
    actions: ["Ajouter une étiquette visible « Date de l'événement » reliée au champ."],
    tests: [{ ref: "11.1.1", ecran: "/proposer", comment: "Atteindre le champ de date avec Tab.", outil: "NVDA + Firefox", attendu: "« Date de l'événement, zone d'édition » est annoncé." }],
    acceptation: ["Le champ de date a une étiquette visible et restituée."] },
};
for (const t of tickets) {
  const r = REDACTION[t.id]; if (!r) continue;
  const e = controlerProbleme(r.probleme, t, { refNC: data.audits[data.espaces.find(x => x.id === t.espace).ref].global[t.critere] === "NC", ids: t.constatsAudit });
  if (e.length) throw new Error(`${t.id} : ${e.join(" ; ")}`);
  Object.assign(t, r, { resume: r.probleme.bref });
}
ecrire("data/tickets.json", { _source: "Exemple fictif. Squelettes créés par « suivi.mjs tickets », cinq tickets rédigés à la main.", tickets });
const rem = (cle, c) => data.items.filter(i => i.src === cle && i.crit === c).map(i => i.id);
ecrire("data/suivi.json", assainir({
  items: { ...Object.fromEntries(rem("demarches-ara", "7.3").map(id => [id, { s: "corrige", at: "2026-04-28T09:12:00.000Z", par: "Camille Martin" }])),
    ...Object.fromEntries(rem("demarches-ara", "10.7").map(id => [id, { s: "a-verifier", at: "2026-04-27T15:40:00.000Z", par: "Sacha Durand" }])),
    ...Object.fromEntries(rem("demarches-ara", "8.9").map(id => [id, { s: "ecarte", at: "2026-04-22T10:05:00.000Z", par: "Camille Martin" }])) },
  tk: { "DEM-7.3": { todo: { 0: true, 1: true }, tests: { 0: "ok", 1: "ok" }, par: "Camille Martin" }, "DEM-11.10": { todo: {}, tests: { 0: "ok", 1: "ko" }, par: "Camille Martin" } },
  rc: { "DEM-7.3": { s: "ok", acc: { 0: true }, pret: "2026-04-25T08:00:00.000Z", at: "2026-04-28T09:12:00.000Z", par: "Camille Martin" }, "DEM-10.7": { s: "", acc: {}, pret: "2026-04-27T15:40:00.000Z", at: "2026-04-27T15:40:00.000Z", par: "Sacha Durand" },
    "DEM-11.10": { s: "ko", acc: {}, pret: "2026-04-25T08:00:00.000Z", at: "2026-04-28T09:30:00.000Z", par: "Camille Martin" }, "DEM-6.1": { s: "", acc: {}, pret: "2026-04-27T15:40:00.000Z", at: "2026-04-27T15:40:00.000Z", par: "Sacha Durand" } },
  maj: { "tk:DEM-7.3": "2026-04-28T09:10:00.000Z", "tk:DEM-11.10": "2026-04-28T09:28:00.000Z" },
  recette: [{ at: "2026-04-28T09:12:00.000Z", id: "DEM-7.3", s: "ok", who: "Camille Martin", note: "Saisie directe et calendrier testés au clavier, tout passe.", tests: { 0: "ok", 1: "ok" }, acc: { 0: true } },
    { at: "2026-04-28T09:30:00.000Z", id: "DEM-11.10", s: "ko", who: "Camille Martin", note: "Champs obligatoires annoncés. L'erreur de connexion n'est toujours pas lue avec le champ.", tests: { 0: "ok", 1: "ko" }, acc: {} }],
  signalements: [{ at: "2026-04-28T09:45:00.000Z", sp: "demarches", titre: "Le bouton « Joindre un fichier » n'est pas atteignable au clavier.", page: "Demande d'acte d'état civil", crit: "", desc: "Le bouton « Joindre un fichier » n'est pas atteignable au clavier.\nVu avec Firefox, au clavier seul.", who: "Camille Martin" }],
}));
console.log(`exemple : ${tickets.length} tickets dont ${Object.keys(REDACTION).length} rédigés`);
