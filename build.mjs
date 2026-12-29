// Makes dist/, the only thing Vercel serves. No dependencies.
// The preview-comment script is cut out here, so it can never reach a public page.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
const OUT = "dist", site = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || "shellhub.ai"}`;
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT);
for (const f of ["app.js", "data.js", "glass.js", "styles.css", "assets"]) cpSync(f, `${OUT}/${f}`, { recursive: true });
const html = readFileSync("index.html", "utf8").replace(/\s*<!-- Preview comments[\s\S]*?<\/script>/, "").replaceAll("https://shellhub.ai/assets/", `${site}/assets/`);
if (/inspect\.js|\.ts\.net/.test(html)) throw new Error("The preview-comment script is still in the page. Not building.");
writeFileSync(`${OUT}/index.html`, html); console.log(`dist/ ready for ${site}`);
