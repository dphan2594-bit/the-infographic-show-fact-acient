// Headless Chrome WebGL capture + FFmpeg pipe renderer for Giả Hủ Episode 1 (59.87s · 30 fps)
import http from "http";
import fs from "fs";
import path from "path";
import { spawn } from "child_process";
import puppeteer from "puppeteer-core";
// Browser: CHROME_PATH env > system Chrome > bundled @sparticuz/chromium (works in locked-down cloud sandboxes)
const SYS_CHROME = ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find((p) => fs.existsSync(p));
let chromium = null;
if (!process.env.CHROME_PATH && !SYS_CHROME) chromium = (await import("@sparticuz/chromium")).default;
const CHROME = process.env.CHROME_PATH || SYS_CHROME || await chromium.executablePath();
const FFMPEG = process.env.FFMPEG_PATH || "ffmpeg";
const DIST = path.resolve("dist");
const MODE = process.argv[2] || "qa";
const W = parseInt(process.env.RENDER_W || "720", 10);  // v3 default 720x1280 (540x960 for drafts)
const H = parseInt(process.env.RENDER_H || "1280", 10);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".json": "application/json",
  ".wav": "audio/wav",
  ".png": "image/png",
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];
  if (urlPath === "/favicon.ico") { res.writeHead(204); res.end(); return; }
  const filePath = path.join(DIST, urlPath === "/" ? "index.html" : urlPath);
  if (!fs.existsSync(filePath)) { res.writeHead(404); res.end("not found"); return; }
  res.writeHead(200, { "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const url = `http://127.0.0.1:${server.address().port}/`;

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: [
    ...(chromium ? chromium.args : []).filter((a) => !/use-gl|use-angle|headless|single-process|disable-gpu|window-size/.test(a)),
    "--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage",
    "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist", `--window-size=${W},${H}`,
  ],
});

const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(String(e)));

await page.goto(url, { waitUntil: "load", timeout: 120000 });
await page.waitForFunction(() => !!window.DirectorTimeline, { timeout: 120000 });
await page.evaluate(() => window.__fontsReady);
const info = await page.evaluate(() => ({
  duration: window.DirectorTimeline.duration,
  fps: window.DirectorTimeline.fps,
  totalFrames: window.DirectorTimeline.totalFrames,
}));
console.log(`Loaded DirectorTimeline (${W}x${H}):`, info, "errors:", errors.length);

if (MODE === "qa") {
  fs.mkdirSync("out/qa_v3", { recursive: true });
  // 12 action keyframes across Lã Bố duel, march columns, checkpoint ambush, 180° rally, Chang'an siege & 3D map!
  const times = [1.2, 6.65, 9.2, 13.5, 19.85, 23.85, 29.8, 34.0, 37.2, 42.3, 47.6, 58.6];
  for (let i = 0; i < times.length; i++) {
    await page.evaluate((tt) => window.DirectorTimeline.setTime(tt), times[i]);
    await page.screenshot({ path: `out/qa_v3/q_${i}.png` });
  }
  console.log("QA 12-scene v3 screenshots saved! Errors:", errors.length);
} else if (MODE === "stills") {
  // Batch capture: node render.mjs stills t1 out1.png t2 out2.png ...
  for (let i = 3; i + 1 < process.argv.length; i += 2) {
    const t = parseFloat(process.argv[i]);
    const outPng = path.resolve(process.argv[i + 1]);
    fs.mkdirSync(path.dirname(outPng), { recursive: true });
    await page.evaluate((tt) => {
      window.DirectorTimeline.setPlateMode(false);
      window.DirectorTimeline.setTime(tt);
    }, t);
    await page.screenshot({ path: outPng });
    console.log(`Still saved (${W}x${H} @ t=${t}s) -> ${outPng}`);
  }
} else if (MODE === "still") {
  const t = parseFloat(process.argv[3]);
  const outPng = path.resolve(process.argv[4]);
  fs.mkdirSync(path.dirname(outPng), { recursive: true });
  await page.evaluate((tt) => {
    window.DirectorTimeline.setPlateMode(false);
    window.DirectorTimeline.setTime(tt);
  }, t);
  await page.screenshot({ path: outPng });
  console.log(`Still saved (${W}x${H} @ t=${t}s) -> ${outPng}`);
} else if (MODE === "plate") {
  // Capture clean raw 3D plate (no captions/HUD) for YouTube Cover / Thumbnail composition!
  const t = parseFloat(process.argv[3]);
  const outPng = path.resolve(process.argv[4]);
  fs.mkdirSync(path.dirname(outPng), { recursive: true });
  await page.evaluate((tt) => {
    window.DirectorTimeline.setPlateMode(true);
    window.DirectorTimeline.setTime(tt);
  }, t);
  await page.screenshot({ path: outPng });
  console.log(`Plate saved (${W}x${H} @ t=${t}s) -> ${outPng}`);
} else if (MODE === "chunk") {
  const f0 = parseInt(process.argv[3], 10);
  const f1 = parseInt(process.argv[4], 10);
  const outMp4 = path.resolve(process.argv[5]);
  fs.mkdirSync(path.dirname(outMp4), { recursive: true });
  const ff = spawn(FFMPEG, [
    "-y",
    "-f", "image2pipe", "-vcodec", "mjpeg", "-framerate", String(info.fps), "-i", "pipe:0",
    "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-preset", "fast", outMp4,
  ], { stdio: ["pipe", "ignore", "pipe"] });
  let ffErr = "";
  ff.stderr.on("data", (d) => { ffErr += d.toString(); });
  const t0 = Date.now();
  const count = f1 - f0 + 1;
  for (let f = f0; f <= f1; f++) {
    await page.evaluate((tt) => window.DirectorTimeline.setTime(tt), f / info.fps);
    const buf = await page.screenshot({ type: "jpeg", quality: 88 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    const done = f - f0 + 1;
    if (done % 150 === 0 || f === f1) {
      console.log(`Chunk [${f0}..${f1}]: ${done}/${count} frames (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
    }
  }
  ff.stdin.end();
  const code = await new Promise((r) => ff.on("close", r));
  console.log(`Chunk done (exit=${code}) in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${outMp4}`);
  if (code !== 0) { console.error(ffErr.slice(-600)); process.exit(1); }
}

await browser.close();
server.close();
if (errors.length) { console.error("PAGE ERRORS:", errors); process.exit(1); }
