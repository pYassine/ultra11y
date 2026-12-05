// Rapport de suivi d'un site, daté : où en est chaque critère non conforme, ce qui est validé en recette, ce qui reste.
// Deux sorties à partir du même contenu : Markdown (à verser dans un dépôt, un ticket, un wiki) et HTML imprimable.
import { taux, etatRecette } from "./regles.mjs";
import { esc } from "./ara.mjs";

const cmp = (a, b) => { const [a1, a2] = a.split(".").map(Number), [b1, b2] = b.split(".").map(Number); return a1 - b1 || a2 - b2; };
const ETAT = { ok: "Validé en recette", ko: "Refusé en recette", cours: "Recette en cours", pret: "Prêt à recetter", "": "Pas encore prêt" };
const VERDICT = { "a-corriger": "À corriger", "a-verifier": "À vérifier au rendu", recommandation: "Recommandation", rien: "Rien à faire" };
const STATUT = { "a-faire": "à faire", "a-qualifier": "à qualifier", "en-cours": "en cours", "a-verifier": "corrigé, à vérifier", corrige: "corrigé et vérifié", ecarte: "écarté" };
const date = iso => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
const s = n => (n > 1 ? "s" : "");

/** Le contenu du rapport, indépendant de sa mise en forme. */
export function contenu(data, S, idSite) {
  const e = data.espaces.find(x => x.id === idSite);
  if (!e) throw new Error(`Site inconnu : ${idSite}. Sites : ${data.espaces.map(x => x.id).join(", ")}`);
  const ref = data.audits[e.ref], tickets = data.tickets.filter(t => t.espace === e.id).sort((a, b) => cmp(a.critere, b.critere));
  const tk = c => tickets.find(t => t.critere === c);
  const etatRem = i => S.items?.[i.id]?.s || "a-faire";
  const criteres = Object.keys(ref.global).filter(c => ref.global[c] === "NC").sort(cmp).map(c => {
    const rem = data.items.filter(i => i.src === e.ref && i.crit === c && !i.renvoi), t = tk(c);
    return { id: c, titre: data.criteria.find(x => x.id === c)?.title || "", pages: Object.entries(ref.grid[c] || {}).filter(([, v]) => v[0] === "NC").map(([k]) => ref.sampleNames[k] || k),
      remarques: rem.length, resolues: rem.filter(i => ["corrige", "ecarte"].includes(etatRem(i))).length, ecartees: rem.filter(i => etatRem(i) === "ecarte").length, ticket: t?.id || "", etat: t ? etatRecette(t, S) : "" };
  });
  const fiche = t => ({
    id: t.id, critere: t.critere, titre: t.titre, verdict: VERDICT[t.verdict] || t.verdict, etat: ETAT[etatRecette(t, S)], probleme: t.probleme || null, resume: t.probleme ? "" : t.resume || "", attente: t.araEnAttente || "",
    ou: [...new Set((t.constatsCode || []).map(c => c.route).filter(Boolean))],
    verifications: (t.tests || []).map((x, i) => ({ n: i + 1, ecran: x.ecran, geste: x.comment, outil: x.outil, attendu: x.attendu, resultat: { ok: "OK", ko: "KO" }[S.tk?.[t.id]?.tests?.[i]] || "À faire" })),
    notes: (S.recette || []).filter(n => n.id === t.id).map(n => ({ date: date(n.at), qui: n.who, note: n.note })),
    remarques: (t.constatsAudit || []).map(id => data.items.find(i => i.id === id)).filter(Boolean).map(i => ({ id: i.id, page: data.pages[i.page]?.label || i.page, texte: (i.title || i.text || "").slice(0, 300), statut: STATUT[etatRem(i)] })),
  });
  const visibles = tickets.filter(t => t.verdict !== "rien"), compte = k => visibles.filter(t => etatRecette(t, S) === k).length;
  return {
    site: { id: e.id, nom: e.label, description: e.sub, recette: e.recette, prod: e.prod }, date: date(new Date().toISOString()), projet: data.projet.titre,
    audits: e.audits.map(k => { const a = data.audits[k], t = taux(data, S, k), tl = taux(data, S, k, { livre: true });
      return { cle: k, nom: a.label, type: a.type, reference: k === e.ref, publie: a.published || a.created || "", url: a.url || "", pages: a.pages.length, base: t.base, estime: t.estime, livre: tl.estime, conformes: t.conformes, applicables: t.applicables, nonConformes: t.nonConformes, restants: t.restants.sort(cmp) }; }),
    recette: { total: visibles.length, ok: compte("ok"), ko: compte("ko"), cours: compte("cours"), pret: compte("pret"), attente: compte("") },
    criteres, aCorriger: visibles.filter(t => t.verdict === "a-corriger").map(fiche), recommandations: visibles.filter(t => t.verdict !== "a-corriger").map(fiche),
    signalements: (S.signalements || []).filter(x => x.sp === e.id).map(x => ({ date: date(x.at), qui: x.who, page: x.page, texte: x.desc || x.titre })),
    estimations: !!data.estimations,
  };
}

export function markdown(R) {
  const cell = x => String(x ?? "").replace(/\|/g, "/").replace(/\s*\n\s*/g, " "), L = [];
  const ref = R.audits.find(a => a.reference);
  L.push(`# Suivi d'accessibilité — ${R.site.nom}`, "", `Rapport du ${R.date} · ${R.projet}`, "");
  L.push("## En bref", "", `- **Audit de référence** : ${ref.nom}${ref.publie ? `, publié le ${ref.publie}` : ""} — ${ref.conformes} critères conformes sur ${ref.applicables} applicables, soit **${ref.base} %**.`,
    `- **Estimation à ce jour** : **${ref.estime} %**${R.estimations && ref.livre !== ref.estime ? ` en production, ${ref.livre} % une fois les corrections en attente livrées` : ""}. Reste ${ref.restants.length} critère${s(ref.restants.length)} non conforme${s(ref.restants.length)}${ref.restants.length ? ` : ${ref.restants.join(", ")}` : ""}.`,
    `- **Recette** : ${R.recette.ok} ticket${s(R.recette.ok)} validé${s(R.recette.ok)} sur ${R.recette.total}, ${R.recette.ko} refusé${s(R.recette.ko)}, ${R.recette.pret + R.recette.cours} à recetter, ${R.recette.attente} pas encore prêt${s(R.recette.attente)}.`, "",
    "> Le taux de l'audit ne change que si l'audit change. L'estimation retire les critères dont toutes les remarques sont marquées corrigées ou écartées dans le suivi" + (R.estimations ? ", ou estimées corrigées à la lecture du code" : "") + " : elle ne vaut pas constat d'audit.", "");
  L.push("## Sources", "", "| Audit | Nature | Publié | Pages | Taux de l'audit | Estimation |", "|---|---|---|---|---|---|",
    ...R.audits.map(a => `| ${a.url ? `[${cell(a.nom)}](${a.url})` : cell(a.nom)}${a.reference ? " (référence)" : ""} | ${a.type === "ara" ? "Audit humain (Ara)" : "Audit outillé (ultra11y)"} | ${a.publie || "—"} | ${a.pages} | ${a.base} % | ${a.estime} % |`), "");
  L.push("## Critères non conformes de l'audit de référence", "", "| Critère | Intitulé | Pages concernées | Remarques résolues | Ticket | Recette |", "|---|---|---|---|---|---|",
    ...R.criteres.map(c => `| ${c.id} | ${cell(c.titre)} | ${cell(c.pages.join(", "))} | ${c.resolues}/${c.remarques}${c.ecartees ? ` (dont ${c.ecartees} écartée${s(c.ecartees)})` : ""} | ${c.ticket || "—"} | ${c.ticket ? ETAT[c.etat] : "—"} |`), "");
  const fiche = t => {
    L.push(`### ${t.id} — ${t.titre}`, "", `**${t.verdict}** · ${t.etat}`, "");
    if (t.attente) L.push(`> ${t.attente}`, "");
    if (t.probleme) L.push(`**${t.probleme.bref}**`, "", ...t.probleme.points.map(p => `- ${p}`), ""); else if (t.resume) L.push(t.resume, "");
    if (t.ou.length) L.push(`Où vérifier : ${t.ou.map(r => "`" + r + "`").join(", ")}`, "");
    if (t.verifications.length) L.push("| # | Écran | Ce qu'il faut faire | Outil | Attendu | Résultat |", "|---|---|---|---|---|---|", ...t.verifications.map(v => `| ${v.n} | ${cell(v.ecran)} | ${cell(v.geste)} | ${cell(v.outil)} | ${cell(v.attendu)} | ${v.resultat} |`), "");
    if (t.remarques.length) L.push(`Remarques d'audit (${t.remarques.length}) :`, "", ...t.remarques.map(r => `- ${r.page} — ${cell(r.texte)} *(${r.statut})*`), "");
    if (t.notes.length) L.push("Notes de recette :", "", ...t.notes.map(n => `- ${n.date}${n.qui ? `, ${n.qui}` : ""} : ${cell(n.note)}`), "");
  };
  L.push(`## Tickets à corriger (${R.aCorriger.length})`, ""); R.aCorriger.forEach(fiche);
  if (R.recommandations.length) { L.push(`## Recommandations (${R.recommandations.length})`, "", "Constats sur des critères que l'audit de référence ne juge pas non conformes : ils ne comptent pas dans le taux.", ""); R.recommandations.forEach(fiche); }
  if (R.signalements.length) L.push(`## Problèmes signalés pendant la recette (${R.signalements.length})`, "", ...R.signalements.map(x => `- ${x.date}${x.qui ? `, ${x.qui}` : ""} — ${cell(x.page)} : ${cell(x.texte)}`), "");
  return L.join("\n");
}

export function html(R) {
  const ref = R.audits.find(a => a.reference), e = esc;
  const fiche = t => `<article><h3>${e(t.id)} — ${e(t.titre)}</h3><p><strong>${e(t.verdict)}</strong> · ${e(t.etat)}</p>
    ${t.attente ? `<p class="note">${e(t.attente)}</p>` : ""}
    ${t.probleme ? `<p><strong>${e(t.probleme.bref)}</strong></p><ul>${t.probleme.points.map(p => `<li>${e(p)}</li>`).join("")}</ul>` : t.resume ? `<p>${e(t.resume)}</p>` : ""}
    ${t.ou.length ? `<p>Où vérifier : ${t.ou.map(r => `<code>${e(r)}</code>`).join(", ")}</p>` : ""}
    ${t.verifications.length ? `<table><caption>Vérifications de ${e(t.id)}</caption><thead><tr><th scope="col">N°</th><th scope="col">Écran</th><th scope="col">Ce qu'il faut faire</th><th scope="col">Outil</th><th scope="col">Attendu</th><th scope="col">Résultat</th></tr></thead><tbody>${t.verifications.map(v => `<tr><td>${v.n}</td><td>${e(v.ecran)}</td><td>${e(v.geste)}</td><td>${e(v.outil)}</td><td>${e(v.attendu)}</td><td>${e(v.resultat)}</td></tr>`).join("")}</tbody></table>` : ""}
    ${t.remarques.length ? `<p>Remarques d'audit (${t.remarques.length}) :</p><ul>${t.remarques.map(r => `<li>${e(r.page)} — ${e(r.texte)} <em>(${e(r.statut)})</em></li>`).join("")}</ul>` : ""}
    ${t.notes.length ? `<p>Notes de recette :</p><ul>${t.notes.map(n => `<li>${e(n.date)}${n.qui ? `, ${e(n.qui)}` : ""} : ${e(n.note)}</li>`).join("")}</ul>` : ""}</article>`;
  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Suivi d'accessibilité — ${e(R.site.nom)} — ${e(R.date)}</title>
<style>
body{font:1rem/1.5 system-ui,sans-serif;color:#161616;background:#fff;max-width:60rem;margin:0 auto;padding:1.5rem}
h1{font-size:1.9rem;margin:0 0 .25rem}h2{font-size:1.4rem;margin:2.5rem 0 .75rem;border-bottom:2px solid #000091;padding-bottom:.25rem}h3{font-size:1.1rem;margin:1.75rem 0 .5rem}
table{border-collapse:collapse;width:100%;margin:.75rem 0;font-size:.9rem}caption{text-align:left;font-weight:700;margin-bottom:.25rem}
th,td{border:1px solid #ccc;padding:.4rem .5rem;text-align:left;vertical-align:top}th{background:#f6f6f6}
.chiffres{display:grid;grid-template-columns:repeat(auto-fit,minmax(13rem,1fr));gap:1rem;margin:1rem 0;padding:0;list-style:none}
.chiffres li{border:1px solid #ddd;border-left:.3rem solid #000091;padding:.75rem 1rem}.chiffres strong{display:block;font-size:1.75rem}
.note{border-left:.3rem solid #0063cb;background:#f4f6ff;padding:.6rem .9rem}article{break-inside:avoid}a{color:#000091}code{background:#f0f0f0;padding:0 .2rem}
@media print{body{max-width:none;padding:0}h2{break-after:avoid}}
</style></head><body>
<header><h1>Suivi d'accessibilité — ${e(R.site.nom)}</h1><p>Rapport du ${e(R.date)} · ${e(R.projet)}</p></header>
<main>
<h2>En bref</h2>
<ul class="chiffres"><li><strong>${ref.base} %</strong>Taux de l'audit de référence (${ref.conformes} critères conformes sur ${ref.applicables})</li>
<li><strong>${ref.estime} %</strong>Estimation à ce jour, ${ref.restants.length} critère${s(ref.restants.length)} restant${s(ref.restants.length)}</li>
<li><strong>${R.recette.ok} / ${R.recette.total}</strong>Tickets validés en recette, ${R.recette.ko} refusé${s(R.recette.ko)}</li></ul>
<p class="note">Le taux de l'audit ne change que si l'audit change. L'estimation retire les critères dont toutes les remarques sont marquées corrigées ou écartées dans le suivi${R.estimations ? ", ou estimées corrigées à la lecture du code" : ""} : elle ne vaut pas constat d'audit.</p>
<h2>Sources</h2>
<table><caption>Audits pris en compte</caption><thead><tr><th scope="col">Audit</th><th scope="col">Nature</th><th scope="col">Publié</th><th scope="col">Pages</th><th scope="col">Taux de l'audit</th><th scope="col">Estimation</th></tr></thead><tbody>
${R.audits.map(a => `<tr><th scope="row">${a.url ? `<a href="${e(a.url)}">${e(a.nom)}</a>` : e(a.nom)}${a.reference ? " (référence)" : ""}</th><td>${a.type === "ara" ? "Audit humain (Ara)" : "Audit outillé (ultra11y)"}</td><td>${e(a.publie || "—")}</td><td>${a.pages}</td><td>${a.base} %</td><td>${a.estime} %</td></tr>`).join("")}</tbody></table>
<h2>Critères non conformes de l'audit de référence</h2>
<table><caption>${R.criteres.length} critère${s(R.criteres.length)} non conforme${s(R.criteres.length)}</caption><thead><tr><th scope="col">Critère</th><th scope="col">Intitulé</th><th scope="col">Pages concernées</th><th scope="col">Remarques résolues</th><th scope="col">Ticket</th><th scope="col">Recette</th></tr></thead><tbody>
${R.criteres.map(c => `<tr><th scope="row">${e(c.id)}</th><td>${e(c.titre)}</td><td>${e(c.pages.join(", "))}</td><td>${c.resolues}/${c.remarques}${c.ecartees ? ` (dont ${c.ecartees} écartée${s(c.ecartees)})` : ""}</td><td>${e(c.ticket || "—")}</td><td>${c.ticket ? e(ETAT[c.etat]) : "—"}</td></tr>`).join("")}</tbody></table>
<h2>Tickets à corriger (${R.aCorriger.length})</h2>${R.aCorriger.map(fiche).join("")}
${R.recommandations.length ? `<h2>Recommandations (${R.recommandations.length})</h2><p>Constats sur des critères que l'audit de référence ne juge pas non conformes : ils ne comptent pas dans le taux.</p>${R.recommandations.map(fiche).join("")}` : ""}
${R.signalements.length ? `<h2>Problèmes signalés pendant la recette (${R.signalements.length})</h2><ul>${R.signalements.map(x => `<li>${e(x.date)}${x.qui ? `, ${e(x.qui)}` : ""} — ${e(x.page)} : ${e(x.texte)}</li>`).join("")}</ul>` : ""}
</main></body></html>
`;
}
