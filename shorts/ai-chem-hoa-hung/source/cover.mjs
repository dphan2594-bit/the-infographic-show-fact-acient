import http from "http"; import fs from "fs"; import path from "path";
import puppeteer from "puppeteer-core";
const W = +(process.env.CW || 1080), H = +(process.env.CH || 1920), DIST = path.resolve("dist"); const MIME = { ".html": "text/html; charset=utf-8", ".js": "application/javascript", ".css": "text/css", ".woff2": "font/woff2", ".woff": "font/woff", ".json": "application/json" };
const server = http.createServer((q, r) => { const p = (q.url || "/").split("?")[0]; const f = path.join(DIST, p === "/" ? "index.html" : p); if (!fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", `--window-size=${W},${H}`] });
const page = await browser.newPage(); await page.setViewport({ width: W, height: H }); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: "load", timeout: 120000 }); await page.waitForFunction(() => !!window.cover, { timeout: 120000 }); await page.evaluate(() => window.__fontsReady);
const jobs = JSON.parse(process.argv[2]);
for (const j of jobs) { await page.evaluate((k, t, o) => window.cover(k, t, o), j.k, j.text, j.opts || {}); await page.screenshot({ path: j.out, type: "jpeg", quality: 92 }); console.log("saved", j.out); }
console.log("errors", errs); await browser.close(); server.close();
