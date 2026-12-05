// Serveur local du suivi (127.0.0.1 seulement) : la page, ses données, et l'enregistrement du suivi dans data/suivi.json.
import http from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { construire } from "./data.mjs";
import { lireSuivi, ecrireSuivi, depuisInterface, verrou } from "./suivi.mjs";

const GABARIT = path.join(path.dirname(fileURLToPath(import.meta.url)), "../app/template.html");
const TYPES = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".csv": "text/csv; charset=utf-8", ".json": "application/json; charset=utf-8" };

export function serveur(racine, config, { port = 4310 } = {}) {
  const hotes = new Set([`127.0.0.1:${port}`, `localhost:${port}`]);
  const envoyer = (res, code, corps, type = "application/json; charset=utf-8") => { res.writeHead(code, { "content-type": type, "cache-control": "no-store", "x-content-type-options": "nosniff" }); res.end(corps); };
  const corps = req => new Promise((ok, ko) => { let n = 0; const p = []; req.on("data", d => { n += d.length; if (n > 5e6) { ko(new Error("corps trop long")); req.destroy(); } else p.push(d); }); req.on("end", () => ok(Buffer.concat(p).toString("utf8"))); req.on("error", ko); });
  const t = (x, n) => String(x ?? "").trim().slice(0, n);
  return http.createServer(async (req, res) => {
    try {
      // Une autre page web ouverte dans le navigateur ne doit pas pouvoir piloter ce serveur :
      // on refuse tout appel dont l'hôte ou l'origine n'est pas l'adresse locale.
      const origine = req.headers.origin;
      if (!hotes.has(req.headers.host) || (origine && !hotes.has(origine.replace(/^https?:\/\//, "")))) return envoyer(res, 403, '{"error":"origine refusée"}');
      const url = new URL(req.url, "http://x"), ecrit = req.method !== "GET" && req.method !== "HEAD";
      if (ecrit && !/^application\/json\b/.test(req.headers["content-type"] || "")) return envoyer(res, 415, '{"error":"application/json attendu"}');
      if (url.pathname === "/" && !ecrit) return envoyer(res, 200, await readFile(GABARIT), "text/html; charset=utf-8");
      if (url.pathname === "/data.json" && !ecrit) return envoyer(res, 200, JSON.stringify(await construire(racine, config)));
      if (url.pathname === "/api/suivi" && req.method === "GET") return envoyer(res, 200, JSON.stringify(await lireSuivi(racine)));
      if (url.pathname === "/api/suivi" && req.method === "PUT") {
        const recu = JSON.parse(await corps(req));
        await verrou(async () => ecrireSuivi(racine, depuisInterface(await lireSuivi(racine), recu)));
        return envoyer(res, 200, '{"ok":true}');
      }
      if (url.pathname === "/api/recette" && req.method === "POST") {
        const o = JSON.parse(await corps(req));
        if (!o || typeof o.id !== "string" || !["", "cours", "ok", "ko"].includes(o.s)) return envoyer(res, 400, '{"error":"format attendu : {id, s, who, note}"}');
        const e = { at: new Date().toISOString(), id: o.id, s: o.s, who: t(o.who, 80), note: t(o.note, 5000), tests: o.tests || {}, acc: o.acc || {} };
        await verrou(async () => { const S = await lireSuivi(racine); S.recette.push(e); await ecrireSuivi(racine, S); });
        return envoyer(res, 200, JSON.stringify(e));
      }
      if (url.pathname === "/api/signalement" && req.method === "POST") {
        const o = JSON.parse(await corps(req));
        if (!o || !config.sites.some(s => s.id === o.sp) || !t(o.titre, 200)) return envoyer(res, 400, '{"error":"format attendu : {sp, titre, page, desc, who}"}');
        const e = { at: new Date().toISOString(), sp: o.sp, titre: t(o.titre, 200), page: t(o.page, 300), crit: /^\d{1,2}\.\d{1,2}$/.test(o.crit) ? o.crit : "", desc: t(o.desc, 5000), who: t(o.who, 80) };
        await verrou(async () => { const S = await lireSuivi(racine); S.signalements.push(e); await ecrireSuivi(racine, S); });
        return envoyer(res, 200, JSON.stringify(e));
      }
      // captures et exports des rapports Ara importés
      const m = url.pathname.match(/^\/sources\/ara\/([A-Za-z0-9_-]{15,40})\/(images\/[A-Za-z0-9_-]+\.[A-Za-z0-9]{1,5}|export\.csv|declaration\.json)$/);
      if (m && !ecrit) return readFile(path.join(racine, "sources/ara", m[1], m[2])).then(b => envoyer(res, 200, b, TYPES[path.extname(m[2]).toLowerCase()] || "application/octet-stream"), () => envoyer(res, 404, '{"error":"introuvable"}'));
      return envoyer(res, 404, '{"error":"introuvable"}');
    } catch (e) { envoyer(res, 500, JSON.stringify({ error: String(e.message || e).slice(0, 300) })); }
  }).listen(port, "127.0.0.1");
}
