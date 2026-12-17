// Confere um artigo no site rodando (npm run build && npm run start).
// Uso: node conferir_artigo.js <slug> [baseUrl=http://localhost:3000]
// Sai com código 1 se algo falhar. Playwright e o Chromium já vêm instalados na sessão.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const [slug, base = "http://localhost:3000"] = process.argv.slice(2);
if (!slug) { console.error("uso: node conferir_artigo.js <slug> [baseUrl]"); process.exit(2); }
const repo = path.resolve(__dirname, "../../../..");
const axe = fs.readFileSync(path.join(repo, "node_modules/axe-core/axe.min.js"), "utf8");
const falhas = [];

(async () => {
  const b = await chromium.launch();
  for (const lang of ["pt", "en", "fr"]) {
    for (const width of [1280, 375]) {
      const p = await b.newPage({ viewport: { width, height: 900 } });
      const r = await p.goto(`${base}/${lang}/blog/${slug}`);
      // Mede no HTML bruto, como cypress/e2e/seo.cy.js (entidades como &#x27; contam).
      const raw = await r.text();
      const title = (/<title>([^<]*)<\/title>/.exec(raw)?.[1] || "").trim();
      const desc = (/<meta name="description" content="([^"]*)"/.exec(raw)?.[1] || "").trim();
      const sw = await p.evaluate(() => document.documentElement.scrollWidth);
      await p.addScriptTag({ content: axe });
      const v = await p.evaluate(async () => (await axe.run()).violations.map((x) => `${x.id}(${x.nodes.length})`));
      console.log(`${lang} ${width}px status=${r.status()} title=${title.length} desc=${desc.length} scrollWidth=${sw} axe=[${v.join(",")}]`);
      if (r.status() !== 200) falhas.push(`${lang}: status ${r.status()}`);
      if (title.length > 60) falhas.push(`${lang}: <title> com ${title.length} > 60`);
      if (!desc || desc.length > 160) falhas.push(`${lang}: meta description com ${desc.length}`);
      if (sw > width) falhas.push(`${lang} ${width}px: rolagem lateral (${sw}px)`);
      if (v.length) falhas.push(`${lang} ${width}px: axe ${v.join(",")}`);
      if (lang === "pt" && width === 375) await p.screenshot({ path: path.join(process.env.TMPDIR || "/tmp", `${slug}-375.png`) });
      await p.close();
    }
    const lista = await (await b.newPage()).goto(`${base}/${lang}/blog`);
    // Em PT o site serve sem prefixo (/pt/blog redireciona para /blog).
    if (!(await lista.text()).includes(`/blog/${slug}`)) falhas.push(`${lang}: artigo fora da lista /${lang}/blog`);
  }
  const p = await b.newPage();
  const sm = await (await p.request.get(`${base}/sitemap.xml`)).text();
  if (!sm.includes(slug)) falhas.push("artigo fora do sitemap.xml");
  await b.close();
  if (falhas.length) { console.error("FALHAS:\n- " + falhas.join("\n- ")); process.exit(1); }
  console.log("ok: artigo conferido nos 3 idiomas");
})();
