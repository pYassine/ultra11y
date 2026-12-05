import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// The suivi-a11y skill ships its own dependency-free tool (skills/suivi-a11y/scripts). These
// tests pin the rules it promises: the reference audit is never reclassified, shared tracking
// data is sanitised before it reaches a page or a file, and the rates are computed as documented.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKILL = join(ROOT, "skills", "suivi-a11y");
const CLI = join(SKILL, "scripts", "suivi.mjs");
const lib = (f: string): Promise<any> => import(pathToFileURL(join(SKILL, "scripts", "lib", f)).href);
const run = (cwd: string, ...args: string[]) => execFileSync(process.execPath, [CLI, ...args], { cwd, encoding: "utf8" });

describe("suivi-a11y: configuration", () => {
  it("reads an Ara report id from an address or a bare id", async () => {
    const { idAra } = await lib("config.mjs");
    expect(idAra("https://ara.numerique.gouv.fr/rapport/AbCdEfGhIjKlMnOpQrStU/resultats")).toBe("AbCdEfGhIjKlMnOpQrStU");
    expect(idAra("AbCdEfGhIjKlMnOpQrStU")).toBe("AbCdEfGhIjKlMnOpQrStU");
    expect(idAra(null)).toBeNull();
    expect(() => idAra("pas un rapport")).toThrow();
  });

  it("refuses a site with no audit, a duplicate id, a duplicate ticket prefix and a non-http address", async () => {
    const { normaliser } = await lib("config.mjs");
    const site = (o: object) => ({ id: "a", nom: "A", ultra11y: "sources/ultra11y/a", ...o });
    expect(() => normaliser({ sites: [] })).toThrow();
    expect(() => normaliser({ sites: [site({ ultra11y: null })] })).toThrow(/ni rapport Ara/);
    expect(() => normaliser({ sites: [site({}), site({})] })).toThrow(/deux fois/);
    expect(() => normaliser({ sites: [site({ prefixe: "XX" }), site({ id: "b", prefixe: "XX" })] })).toThrow(/préfixe/);
    expect(() => normaliser({ sites: [site({ recette: "javascript:alert(1)" })] })).toThrow(/http/);
    expect(normaliser({ sites: [site({ id: "portail" })] }).sites[0].prefixe).toBe("POR");
  });
});

describe("suivi-a11y: Ara report", () => {
  it("strips e-mail addresses wherever they sit in the report", async () => {
    const { sansEmails } = await lib("ara.mjs");
    expect(sansEmails({ contactEmail: "a@b.fr", context: { auditorEmail: "c@d.fr", name: "x" }, list: [{ email: "e@f.fr" }] })).toEqual({
      contactEmail: null,
      context: { auditorEmail: null, name: "x" },
      list: [{ email: null }],
    });
  });

  it("escapes auditor comments and neutralises non-http links", async () => {
    const { commentaire } = await lib("ara.mjs");
    const doc = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: "<img src=x onerror=alert(1)>", marks: [{ type: "link", attrs: { href: "javascript:alert(2)" } }] }],
        },
      ],
    };
    const [html, text] = commentaire(JSON.stringify(doc), "id");
    expect(html).not.toContain("<img");
    expect(html).not.toContain("javascript:");
    expect(html).toContain('href="#"');
    expect(text).toContain("<img src=x onerror=alert(1)>");
    expect(commentaire("<script>x</script>", "id")[0]).toBe("<p>&lt;script&gt;x&lt;/script&gt;</p>");
  });

  it("converts the example report into a grid whose counts match the report's own", async () => {
    const { convertirAra } = await lib("ara.mjs");
    const { referentiel } = await lib("data.mjs");
    const id = readdirSync(join(SKILL, "exemples", "valmont", "sources", "ara"))[0]!;
    const rep = JSON.parse(readFileSync(join(SKILL, "exemples", "valmont", "sources", "ara", id, "rapport.json"), "utf8"));
    const { audit, items, pages } = convertirAra(rep, { cle: "s-ara", site: { id: "s", nom: "S" }, id, criteres: (await referentiel()).criteres });
    const n = (v: string) => Object.values(audit.global).filter((x) => x === v).length;
    expect([n("C"), n("NC"), n("NA")]).toEqual([rep.criteriaCount.compliant, rep.criteriaCount.notCompliant, rep.criteriaCount.notApplicable]);
    expect(Object.keys(audit.global)).toHaveLength(106);
    expect(pages["s-ara:transverse"]).toBeDefined();
    expect(pages["s:/connexion"].route).toBe("/connexion");
    expect(items.every((i: any) => i.src === "s-ara" && i.id.startsWith("s-ara-"))).toBe(true);
  });
});

describe("suivi-a11y: the reference audit is never reclassified", () => {
  const audits = { "s-ara": { global: { "1.1": "NC", "2.1": "C", "3.1": "NA" }, grid: { "1.1": { "s:/": ["NC", 1] } }, sampleNames: { "s:/": "Accueil" } } };
  const espaces = [{ id: "s", ref: "s-ara" }];
  const t = (critere: string, verdict: string) => ({ id: "S-" + critere, espace: "s", critere, verdict });

  it("forces « à corriger » on a criterion the audit judges non-compliant, whatever the tool said", async () => {
    const { auditFaitFoi } = await lib("regles.mjs");
    for (const v of ["rien", "recommandation", "a-verifier"]) {
      const [r] = auditFaitFoi([t("1.1", v)], audits, espaces);
      expect(r.verdict).toBe("a-corriger");
      expect(r.verdictOutil).toBe(v);
      expect(r.araFaitFoi).toContain("Accueil");
    }
  });

  it("downgrades a tool finding to « recommandation » when the audit says compliant or not applicable", async () => {
    const { auditFaitFoi } = await lib("regles.mjs");
    const out = auditFaitFoi([t("2.1", "a-corriger"), t("3.1", "a-verifier"), t("2.1", "rien")], audits, espaces);
    expect(out.map((x: any) => x.verdict)).toEqual(["recommandation", "recommandation", "rien"]);
  });
});

describe("suivi-a11y: shared tracking data is sanitised", () => {
  it("keeps only values of the expected shape", async () => {
    const { assainir } = await lib("regles.mjs");
    const xss = '"><img src=x onerror=alert(1)>';
    const out = assainir({
      items: {
        "s-ara-1": { s: "corrige", at: "2026-01-02T03:04:05.000Z", par: "A", extra: xss },
        "s-ara-2": { s: xss },
        [xss]: { s: "corrige" },
        __proto__: { s: "corrige" },
      },
      tk: { "S-1.1": { tests: { 0: "ok", 1: xss, x: "ok" }, todo: { 0: true, 1: "oui" } } },
      rc: { "S-1.1": { s: xss, pret: "hier", draft: "x".repeat(6000) } },
      obj: { s: "80", t: 75 },
      recette: [
        { at: "2026-01-02T03:04:05.000Z", id: "SIT-1.1", s: "ok", note: xss },
        { at: "x", id: "SIT-1.1" },
        { at: "2026-01-02T03:04:05.000Z", id: xss },
        { at: "2026-01-02T03:04:05.000Z", id: "S-1.1" },
      ],
      signalements: [
        { at: "2026-01-02T03:04:05.000Z", sp: "s", titre: "t", crit: xss },
        { at: "2026-01-02T03:04:05.000Z", sp: xss, titre: "t" },
      ],
      inconnu: { x: 1 },
    });
    expect(out.items).toEqual({ "s-ara-1": { s: "corrige", at: "2026-01-02T03:04:05.000Z", par: "A" }, "s-ara-2": {} });
    expect(out.tk["S-1.1"]).toEqual({ tests: { 0: "ok" }, todo: { 0: true } });
    expect(out.rc["S-1.1"].s).toBeUndefined();
    expect(out.rc["S-1.1"].pret).toBeUndefined();
    expect(out.rc["S-1.1"].draft).toHaveLength(5000);
    expect(out.obj).toEqual({ t: 75 });
    expect(out.recette).toHaveLength(1);
    expect(out.recette[0].note).toBe(xss); // free text is kept as text: the page escapes it when rendering
    expect(out.signalements).toEqual([{ at: "2026-01-02T03:04:05.000Z", sp: "s", titre: "t", page: "", crit: "", desc: "", who: "" }]);
    expect(out.inconnu).toBeUndefined();
  });

  it("survives junk", async () => {
    const { assainir } = await lib("regles.mjs");
    for (const junk of [null, 1, "x", [], { items: [], tk: "x", recette: {}, signalements: 3 }]) expect(assainir(junk).items).toEqual({});
  });
});

describe("suivi-a11y: rates", () => {
  const data = {
    audits: {
      a: {
        global: { "1.1": "NC", "1.2": "NC", "2.1": "C", "3.1": "NA" },
        pages: ["p"],
        grid: { "1.1": { p: ["NC", 1] }, "1.2": { p: ["NC", 2] }, "2.1": { p: ["C", 0] } },
        counts: { compliant: 1, applicable: 3 },
      },
    },
    items: [
      { id: "a-1", src: "a", page: "p", crit: "1.1" },
      { id: "a-2", src: "a", page: "p", crit: "1.2" },
      { id: "a-3", src: "a", page: "p", crit: "1.2" },
    ],
    estimations: { items: { "a-3": { est: "corrige", horsProd: true } } },
  };

  it("never moves the audit's own rate, and only flips a criterion once ALL its remarks are resolved", async () => {
    const { taux } = await lib("regles.mjs");
    expect(taux(data, {}, "a")).toMatchObject({ base: 33, estime: 33, restants: ["1.1", "1.2"] });
    expect(taux(data, { items: { "a-1": { s: "corrige" } } }, "a")).toMatchObject({ base: 33, estime: 67, bascules: ["1.1"] });
    expect(taux(data, { items: { "a-2": { s: "ecarte" } } }, "a").estime).toBe(33); // a-3 is fixed in the code but not shipped
    expect(taux(data, { items: { "a-2": { s: "ecarte" } } }, "a", { livre: true }).estime).toBe(67);
  });

  it("derives a ticket's acceptance state from its checks", async () => {
    const { etatRecette } = await lib("regles.mjs");
    const tk = { id: "S-1", tests: [{}, {}] };
    expect(etatRecette(tk, {})).toBe("");
    expect(etatRecette(tk, { rc: { "S-1": { pret: "x" } } })).toBe("pret");
    expect(etatRecette(tk, { tk: { "S-1": { tests: { 0: "ok" } } } })).toBe("cours");
    expect(etatRecette(tk, { tk: { "S-1": { tests: { 0: "ok", 1: "ok" } } } })).toBe("ok");
    expect(etatRecette(tk, { tk: { "S-1": { tests: { 0: "ok", 1: "ko" } } } })).toBe("ko");
  });
});

describe("suivi-a11y: tickets", () => {
  it("refuses a problem statement that leaks code, progress or an opinion against the audit", async () => {
    const { controlerProbleme } = await lib("tickets.mjs");
    const t = { constatsAudit: ["s-ara-12"] };
    const ok = {
      bref: "Au clavier, le menu ne peut pas être ouvert.",
      points: ["Toutes les pages, menu principal : le bouton ne réagit pas à la touche Entrée."],
    };
    expect(controlerProbleme(ok, t, { refNC: true })).toEqual([]);
    const refus = (p: object, o = {}) => controlerProbleme({ ...ok, ...p }, t, { refNC: true, ids: t.constatsAudit, ...o }).join(" | ");
    expect(refus({ bref: "Le bouton de header.component.html ne réagit pas." })).toMatch(/nom de fichier/);
    expect(refus({ bref: "Corrigé depuis, le menu ne s'ouvrait pas." })).toMatch(/avancement/);
    expect(refus({ bref: "Le critère est conforme en pratique." })).toMatch(/non conforme/);
    expect(refus({ bref: "Voir s-ara-12 pour le détail." })).toMatch(/identifiant de remarque/);
    expect(refus({ points: ["Le bouton ne réagit pas."] })).toMatch(/l'endroit/);
    expect(refus({ points: [] })).toMatch(/1 à 5/);
    expect(controlerProbleme(ok, { constatsAudit: [] }, {}).join()).toMatch(/Repéré à la lecture du code/);
  });
});

describe("suivi-a11y: the tool, end to end on the shipped example", () => {
  let dir = "";
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "suivi-a11y-"));
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it("copies the example, checks it, creates no duplicate ticket, builds the site and writes one report per site", () => {
    expect(run(dir, "init", "--exemple")).toContain("Projet d'exemple");
    expect(() => run(dir, "init", "--exemple")).toThrow(); // never overwrites a tracking folder
    expect(run(dir, "verifier")).toContain("Configuration complète");
    expect(run(dir, "tickets")).toContain("Aucun ticket à créer");
    run(dir, "build");
    const data = JSON.parse(readFileSync(join(dir, "public", "data.json"), "utf8"));
    expect(data.espaces.map((e: any) => [e.id, e.ref])).toEqual([
      ["demarches", "demarches-ara"],
      ["agenda", "agenda-u11y"],
    ]);
    expect(
      data.tickets.filter(
        (t: any) => t.verdict === "a-corriger" && data.audits[data.espaces.find((e: any) => e.id === t.espace).ref].global[t.critere] !== "NC",
      ),
    ).toEqual([]);
    expect(existsSync(join(dir, "public", "index.html"))).toBe(true);
    expect(JSON.parse(readFileSync(join(dir, "public", "suivi.json"), "utf8")).gristPublic).toBeUndefined();
    const out = run(dir, "rapport");
    expect(out).toMatch(/Démarches en ligne : audit 87 %, estimation 90 %, 1\/10 tickets validés/);
    const md = readdirSync(join(dir, "rapports")).filter((f) => f.endsWith(".md"));
    expect(md).toHaveLength(2);
    const rapport = readFileSync(join(dir, "rapports", md.find((f) => f.includes("demarches"))!), "utf8");
    expect(rapport).toContain("dont 1 écartée");
    expect(rapport).toContain("Refusé en recette");
  });

  it("escapes recette notes in the HTML report", () => {
    const f = join(dir, "data", "suivi.json");
    const S = JSON.parse(readFileSync(f, "utf8"));
    S.recette.push({ at: "2026-05-01T08:00:00.000Z", id: "DEM-7.3", s: "ok", who: "<b>x</b>", note: "<script>alert(1)</script>", tests: {}, acc: {} });
    writeFileSync(f, JSON.stringify(S));
    run(dir, "rapport", "demarches");
    const html = readFileSync(join(dir, "rapports", readdirSync(join(dir, "rapports")).find((x) => x.endsWith(".html") && x.includes("demarches"))!), "utf8");
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
  });

  it("refuses a ticket attached to an unknown site and a config with no source", () => {
    const d2 = mkdtempSync(join(tmpdir(), "suivi-a11y-"));
    try {
      cpSync(join(SKILL, "exemples", "valmont"), d2, { recursive: true });
      const f = join(d2, "data", "tickets.json");
      const T = JSON.parse(readFileSync(f, "utf8"));
      T.tickets[0].espace = "ailleurs";
      writeFileSync(f, JSON.stringify(T));
      expect(() => run(d2, "build")).toThrow();
    } finally {
      rmSync(d2, { recursive: true, force: true });
    }
  });
});

describe("suivi-a11y: shipped examples", () => {
  it("lists every example, each with a valid configuration, and only the fictitious one carries data", async () => {
    const { lireConfig } = await lib("config.mjs");
    const noms = readdirSync(join(SKILL, "exemples")).filter((n) => !n.includes("."));
    expect(noms).toContain("valmont");
    const liste = run(SKILL, "exemples");
    for (const nom of noms) {
      expect(liste).toContain(nom);
      const c = await lireConfig(join(SKILL, "exemples", nom));
      expect(c.sites.length).toBeGreaterThan(0);
      // a real example is a pointer to a public Ara report: nothing of the report is vendored here
      if (nom !== "valmont") expect(readdirSync(join(SKILL, "exemples", nom)).sort()).toEqual([".gitignore", "suivi-a11y.config.json"]);
    }
    expect(() => run(mkdtempSync(join(tmpdir(), "suivi-a11y-")), "init", "--exemple", "inconnu")).toThrow();
  });
});

describe("suivi-a11y: its docs match its own tool", () => {
  it("documents only flags and commands that suivi.mjs --help knows", () => {
    const help = run(SKILL, "--help");
    const docs = [
      readFileSync(join(SKILL, "SKILL.md"), "utf8"),
      ...readdirSync(join(SKILL, "references")).map((f) => readFileSync(join(SKILL, "references", f), "utf8")),
    ].join("\n");
    // --standard and --out <dossier> on an `ultra11y.mjs audit` line belong to the engine, not to this tool.
    const lignes = docs.split("\n").filter((l) => !l.includes("ultra11y.mjs"));
    for (const f of new Set(lignes.join("\n").match(/--[a-z][a-z-]+/g) ?? [])) expect(help.includes(f), `suivi.mjs --help omits ${f}`).toBe(true);
    for (const c of new Set([...docs.matchAll(/\$SUIVI ([a-z]+)/g)].map((m) => m[1]!))) expect(help).toMatch(new RegExp(`^  ${c}\\b`, "m"));
  });
});

describe("suivi-a11y: the page", () => {
  const page = readFileSync(join(SKILL, "scripts", "app", "template.html"), "utf8");

  it("carries its own copy of the sanitiser, and that copy agrees with the tool's", async () => {
    const { assainir } = await lib("regles.mjs");
    // The page imports no module: it embeds `function assainir(S) { … }` in its boot script.
    const debut = page.indexOf("function assainir(S) {");
    expect(debut).toBeGreaterThan(0);
    let fin = debut;
    for (let profondeur = 0, i = page.indexOf("{", debut); i < page.length; i++) {
      if (page[i] === "{") profondeur++;
      else if (page[i] === "}" && --profondeur === 0) {
        fin = i + 1;
        break;
      }
    }
    const dansLaPage = new Function(`${page.slice(debut, fin)}; return assainir;`)() as (s: unknown) => unknown;
    const xss = '"><img src=x onerror=alert(1)>';
    const cas: unknown[] = [
      null,
      "x",
      [],
      {},
      JSON.parse(readFileSync(join(SKILL, "exemples", "valmont", "data", "suivi.json"), "utf8")),
      {
        items: { a: { s: "corrige", c: "x-1", at: "2026-01-02T03:04:05.000Z", par: xss, n: 1 }, [xss]: { s: "corrige" }, b: { s: xss } },
        tk: { "S-1": { tests: { 0: xss, 1: "ko" }, todo: { 2: true } } },
      },
      {
        rc: { "S-1": { s: "ok", acc: { 0: 1, 1: false }, draft: "d".repeat(6000), pret: "x", at: "2026-01-02T03:04:05.000Z" } },
        ch: { a: { s: "na" }, b: { s: xss } },
        obj: { s: 12.6, [xss]: 3, t: "80" },
        maj: { "tk:S-1": "2026-01-02T03:04:05.000Z", x: 1 },
      },
      {
        recette: [
          { at: "2026-01-02T03:04:05.000Z", id: "SIT-1.1", s: xss, who: xss, note: xss, tests: { 0: "ok" } },
          3,
          null,
          { at: "2026-01-02T03:04:05.000Z", id: xss },
        ],
      },
      {
        signalements: [
          { at: "2026-01-02T03:04:05.000Z", sp: "site-1", titre: xss, page: xss, crit: "11.10", desc: xss, who: xss },
          { at: "2026-01-02T03:04:05.000Z", sp: "MAJ", titre: "t" },
          { at: "x", sp: "s", titre: "t" },
        ],
      },
      { items: [], tk: "x", rc: 3, ch: null, obj: [], maj: "x", recette: {}, signalements: 4, p80pin: { s: ["a"] }, notion: { a: "https://x.example/y" } },
    ];
    for (const c of cas) expect(dansLaPage(structuredClone(c))).toEqual(assainir(structuredClone(c)));
  });

  it("names no project: sites, audits and addresses come from the data", () => {
    expect(page).not.toMatch(/domifa/i);
    expect(page).toContain("DATA.espaces");
    expect(page).not.toMatch(/(src|espace|SPACE)\s*===\s*"(D|M|U|mon)"/); // audit and site keys are free-form strings
  });
});

describe("suivi-a11y: generated files are current", () => {
  it("embeds the RGAA criteria list of the repo's own pack", () => {
    expect(() => execFileSync(process.execPath, [join(ROOT, "scripts", "build-suivi-a11y.mjs"), "--check"], { encoding: "utf8" })).not.toThrow();
  });
});
