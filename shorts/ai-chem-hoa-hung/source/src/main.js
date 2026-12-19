// Tập "Ai chém Hoa Hùng?" — Tôn Kiên, cái khăn đỏ và cột gỗ cháy (Lương Đông 190 → Dương Nhân 191).
// rickclips-pro-3d v7 + setkit. Timed to the vidIQ voice (Ninh Đôn, 56.06 s).
// Nguồn: Tam quốc chí, Ngô thư, Tôn Phá Lỗ Thảo Nghịch truyện (khăn đỏ, Tổ Mậu, cột cháy; Dương Nhân "kiêu kỳ đô đốc Hoa Hùng").
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildWorld, TIME_PRESETS, makeCharacter, makeHorse, makeArmy, applyLook, makeGradeShader, FX } from "../../setkit.js";
import { ROLES } from "../../castkit.js";
import { LOOKS } from "../../lookkit.js";
import { inkOutline } from "../../ink.js";
import { RIG } from "../../StickmanRig.js";
import { paintedSky, contactShadow } from "../../kit/light.ts";
import { makeSparkBurst } from "../../hanArch.js";
import { mulberry } from "../../textures.js";
import VOICE from "./voice.json";
import LINES from "./lines.json";
import "@fontsource/nunito/900.css";

const W = window.innerWidth || 720, H = window.innerHeight || 1280, FPS = 30, DUR = 56.7;
const P = Math.PI, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2), easeOut = (u) => 1 - Math.pow(1 - u, 3);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const fract = (x) => x - Math.floor(x);

// bright daylight look (v7.7 AVENUE_LOOK values: saturation under 1, cool lift, high exposure)
LOOKS.bright = { ...LOOKS.ricks, exposure: 1.24, sat: 0.86, con: 1.04, lift: [0.55, 0.72, 1.0], liftAmt: 0.06, tint: [1, 1, 1], tintAmt: 0, vig: 0.08, grain: 0, paper: 0, bloom: [0.16, 0.4, 1.15], sunMul: 1.0, hemiMul: 1.25, fogMul: 1.1, sky: { day: ["#3d7fd0", "#cfe3f5"] } };

// ---------------------------------------------------------------- renderer / post
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1); document.getElementById("app").prepend(renderer.domElement);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NeutralToneMapping;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x8ec2eb); scene.fog = new THREE.Fog(0xc8e0f4, 45, 190);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.5;
const camera = new THREE.PerspectiveCamera(46, W / H, 0.05, 1200); scene.add(camera);
const hemi = new THREE.HemisphereLight(0xadd6ff, 0x383532, 0.38); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2d6, 4.8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 260 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; scene.add(sun, sun.target);
const PAL = { skyTop: new THREE.Color("#3f78c8"), horizon: new THREE.Color("#c9dcf0"), shadow: new THREE.Color("#3d63b0") };
const sunDir = new THREE.Vector3(-0.55, 0.62, 0.55); const sky = paintedSky(scene, PAL, sunDir);
const SKY = { day: ["#3d7fd0", "#cfe3f5"], dusk: ["#4a6fb0", "#f2b27a"], overcast: ["#7d8b99", "#c3ccd4"] };
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: "varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
  fragmentShader: "uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c=texture2D(tDiffuse,vUv); if(any(isnan(c))||any(isinf(c))) c=vec4(0.5,0.5,0.5,1.0); gl_FragColor=clamp(c,vec4(0.0),vec4(48.0)); }" }));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.3, 0.45, 1.08); composer.addPass(bloom); composer.addPass(new OutputPass());
const grade = new ShaderPass(makeGradeShader()); grade.uniforms.uAspect.value = W / H; composer.addPass(grade);

// ---------------------------------------------------------------- world
const SPEC = { episode: "ai-chem-hoa-hung", era: "han", seed: 191, look: "bright", locations: [
  { id: "doanh", kind: "camp", time: "day", tents: 8, density: 8, life: ["birds", "flags"], fx: [] },
  { id: "luong", kind: "battlefield", time: "overcast", armies: [], ally: "wu", enemy: "dong", stuckArrows: 180, density: 6 },
  { id: "co", kind: "steppe", terrain: "grass", time: "day", density: 4, life: ["birds"], fx: [] },
  { id: "duong", kind: "battlefield", time: "day", armies: [], ally: "wu", enemy: "dong", stuckArrows: 120, density: 6 },
] };
const world = buildWorld(scene, SPEC, { xStart: 0, spacing: 420 });
const LOC = Object.fromEntries([...world].map(([k, v]) => [k, v]));
const rng = mulberry(191);
const hideNear = (g, test) => g.children.forEach((c) => { const p = c.position; if ((p.x !== 0 || p.z !== 0) && test(p.x, p.z)) c.visible = false; });

// --- coalition camp: table, warm cup, story board
const dg = LOC.doanh.group;
hideNear(dg, (x, z) => Math.abs(x) < 7 && z > 2 && z < 25);
const std = (hex, r = 0.6, m = 0) => new THREE.MeshStandardMaterial({ color: hex, roughness: r, metalness: m });
const TABLE = new THREE.Group(); TABLE.position.set(0, 0, 6); dg.add(TABLE);
{ const top = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.9), std(0x6b3a22, 0.45)); top.position.y = 0.8; TABLE.add(top);
  for (const [x, z] of [[-0.75, -0.38], [0.75, -0.38], [-0.75, 0.38], [0.75, 0.38]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.8, 0.08), std(0x4a2a18)); l.position.set(x, 0.4, z); TABLE.add(l); }
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.012, 0.5), std(0x8a1c1c, 0.8)); cloth.position.y = 0.846; TABLE.add(cloth);
  const jug = new THREE.Mesh(new THREE.LatheGeometry([V(0.0, 0, 0), V(0.09, 0, 0), V(0.12, 0.08, 0), V(0.1, 0.2, 0), V(0.05, 0.26, 0), V(0.06, 0.3, 0)].map((v) => new THREE.Vector2(v.x, v.y)), 16), std(0x2f4a5a, 0.25, 0.1)); jug.position.set(-0.5, 0.84, 0.05); TABLE.add(jug);
  TABLE.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }
// the cup (bronze rim, warm wine), lives in camp space so it can be picked up
const CUP = new THREE.Group(); dg.add(CUP);
{ const body = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.05, 0], [0.055, 0.01], [0.075, 0.09], [0.08, 0.1]].map(([a, b]) => new THREE.Vector2(a, b)), 20), std(0xe9e1cf, 0.25)); CUP.add(body);
  const wine = new THREE.Mesh(new THREE.CircleGeometry(0.072, 20), std(0x7a2a14, 0.12, 0.1)); wine.rotation.x = -P / 2; wine.position.y = 0.085; CUP.add(wine);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.079, 0.006, 6, 24), std(0xc08a3a, 0.3, 0.7)); rim.rotation.x = P / 2; rim.position.y = 0.1; CUP.add(rim);
  CUP.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
const CUP_HOME = V(0.28, 0.85, 6.18);
// steam (pure function of t)
const puffTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); return t; })();
const steam = Array.from({ length: 7 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0.5 })); s.userData.ph = i / 7; CUP.add(s); return s; });
const updSteam = (t, on = true) => steam.forEach((s, i) => { const k = fract(t * 0.55 + s.userData.ph); s.visible = on; s.position.set(Math.sin(t * 1.7 + i * 2) * 0.03 * (1 + k * 2), 0.12 + k * 0.55, Math.cos(t * 1.3 + i) * 0.02); s.scale.setScalar(0.06 + k * 0.16); s.material.opacity = 0.55 * Math.sin(P * k); });

// canvas text helpers
function labelTex(text, { w = 1024, h = 256, size = 150, fg = "#fff", stroke = "#111", bg = null } = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
  x.font = `900 ${size}px Nunito, DejaVu Sans, sans-serif`; const mw = x.measureText(text).width; if (mw > w * 0.9) { size = Math.floor(size * (w * 0.9) / mw); x.font = `900 ${size}px Nunito, DejaVu Sans, sans-serif`; } x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round"; x.lineWidth = size * 0.18; x.strokeStyle = stroke; x.strokeText(text, w / 2, h / 2); x.fillStyle = fg; x.fillText(text, w / 2, h / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
// story board: "AI CHÉM HOA HÙNG?" — state 0: Quan Vũ · 1: struck + TIỂU THUYẾT stamp · 2: + Tôn Kiên ✓
const BOARD_TEX = {};
function boardTex(state) {
  if (BOARD_TEX[state]) return BOARD_TEX[state];
  const c = document.createElement("canvas"); c.width = 1024; c.height = 760; const x = c.getContext("2d");
  x.fillStyle = "#e9dcbf"; x.fillRect(0, 0, 1024, 760); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(120,90,50,${0.04 + (i % 3) * 0.02})`; x.fillRect(0, i * 30, 1024, 12); }
  x.strokeStyle = "#5a3a1e"; x.lineWidth = 26; x.strokeRect(13, 13, 998, 734);
  const txt = (s, y, size, col = "#1c1410") => { x.font = `900 ${size}px Nunito, DejaVu Sans, sans-serif`; x.textAlign = "left"; x.textBaseline = "middle"; x.fillStyle = col; x.fillText(s, 120, y); };
  x.font = "900 82px Nunito, DejaVu Sans, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#7a1612"; x.fillText("AI CHÉM HOA HÙNG?", 512, 120);
  x.fillStyle = "#5a3a1e"; x.fillRect(90, 190, 844, 8);
  txt("1.  QUAN VŨ", 310, 118);
  if (state >= 1) { x.strokeStyle = "#d61f1f"; x.lineWidth = 22; x.lineCap = "round"; x.beginPath(); x.moveTo(100, 318); x.lineTo(800, 300); x.stroke(); }
  if (state >= 2) { txt("2.  TÔN KIÊN", 520, 118, "#14532d"); x.strokeStyle = "#16a34a"; x.lineWidth = 30; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); x.moveTo(800, 520); x.lineTo(850, 575); x.lineTo(950, 445); x.stroke(); }
  if (state >= 1) { x.save(); x.translate(700, state >= 2 ? 330 : 470); x.rotate(-0.22); x.strokeStyle = "#d61f1f"; x.lineWidth = 14; x.strokeRect(-260, -70, 520, 140); x.font = "900 86px Nunito, DejaVu Sans, sans-serif"; x.textAlign = "center"; x.fillStyle = "#d61f1f"; x.fillText("TIỂU THUYẾT", 0, 6); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (BOARD_TEX[state] = t);
}
const BOARD = new THREE.Group(); BOARD.position.set(-2.6, 0, 5.2); BOARD.rotation.y = 0.32; dg.add(BOARD);
const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.63), new THREE.MeshStandardMaterial({ map: boardTex(0), roughness: 0.85 }));
{ boardFace.position.set(0, 1.75, 0.06); BOARD.add(boardFace); const fr = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.82, 0.1), std(0x5a3a1e, 0.8)); fr.position.set(0, 1.75, 0); BOARD.add(fr);
  for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.7, 0.12), std(0x4a2a18)); leg.position.set(s * 1.05, 1.35, -0.06); BOARD.add(leg); }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.1, 0.5), std(0x264b3a, 0.6)); roof.position.set(0, 2.75, 0.05); roof.rotation.x = 0.15; BOARD.add(roof);
  BOARD.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }
const setBoard = (s) => { boardFace.material.map = boardTex(s); boardFace.material.needsUpdate = true; };
// rolling helmet (Hoa Hùng's, in the novel scene)
const HELM = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.34, 12), std(0x4b5563, 0.35, 0.6)); HELM.castShadow = true; dg.add(HELM); HELM.visible = false;

// --- Lương Đông / Dương Nhân: ground year signs
const groundSign = (loc, text, z, col, x0 = 0, w0 = 8) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w0, w0 / 4), new THREE.MeshBasicMaterial({ map: labelTex(text, { fg: col, w: 2048, h: 512, size: 300 }), transparent: true, depthWrite: false })); m.rotation.x = -P / 2; m.position.set(x0, loc.heightAt(x0, z) + 0.25, z); loc.group.add(m); m.visible = false; return m; };
const sign190 = groundSign(LOC.luong, "190 · LƯƠNG ĐÔNG", 12, "#fde68a", 0.5, 10.5), sign191 = groundSign(LOC.duong, "191 · DƯƠNG NHÂN", 2, "#fde68a", 1.3, 7.5);

// --- the burnt pillar in the long grass
const co = LOC.co, cog = co.group, PIL = V(0, co.heightAt(0, 2), 2);
hideNear(cog, (x, z) => Math.hypot(x, z - 2) < 16);
const charTex = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 512; const x = c.getContext("2d"); x.fillStyle = "#231a15"; x.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(${10 + Math.random() * 30},${8 + Math.random() * 18},${6 + Math.random() * 12},0.8)`; x.fillRect(Math.random() * 256, Math.random() * 512, 3 + Math.random() * 30, 2 + Math.random() * 6); }
  for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(${200 + Math.random() * 55},${70 + Math.random() * 60},20,${0.25 + Math.random() * 0.35})`; x.lineWidth = 1 + Math.random() * 2; x.beginPath(); const px = Math.random() * 256, py = Math.random() * 512; x.moveTo(px, py); x.lineTo(px + (Math.random() - 0.5) * 30, py + 10 + Math.random() * 30); x.stroke(); }
  for (let y = 0; y < 512; y += 38) { x.fillStyle = "rgba(0,0,0,0.5)"; x.fillRect(0, y, 256, 4); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const PILLAR = new THREE.Group(); PILLAR.position.copy(PIL); cog.add(PILLAR);
{ const m = new THREE.MeshStandardMaterial({ map: charTex, roughness: 0.95, color: 0xbbbbbb });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 1.85, 12), m); shaft.position.y = 0.92; PILLAR.add(shaft);
  for (let i = 0; i < 5; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22 + (i % 2) * 0.12, 5), m); const a = (i / 5) * P * 2; sp.position.set(Math.cos(a) * 0.12, 1.92, Math.sin(a) * 0.12); sp.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); PILLAR.add(sp); }
  const ash = new THREE.Mesh(new THREE.CircleGeometry(0.9, 18), new THREE.MeshStandardMaterial({ color: 0x2b2420, roughness: 1, transparent: true, opacity: 0.75, depthWrite: false })); ash.rotation.x = -P / 2; ash.position.y = 0.04; PILLAR.add(ash);
  PILLAR.traverse((o) => { if (o.isMesh) o.castShadow = true; }); inkOutline(shaft, { width: RIG.inkWidth, min: 2, max: 5, color: "#0e0a0c" }); }
const PIL_TOP = V(PIL.x, PIL.y + 1.86 + 0.14, PIL.z);
const GRASS_HOLES = [[3.5, 6.25, 1.9], [-0.75, 1.0, 0.7], [-1.3, 6.6, 0.8], [0.3, 2.6, 0.45], [3.2, 0.35, 1.0]];
// long grass (instanced, kept off the camera spots by a hole around them)
{ const n = 2600, geo = new THREE.ConeGeometry(0.04, 1, 4); geo.translate(0, 0.5, 0);
  const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), n); const D = new THREE.Object3D(), col = new THREE.Color(), r = mulberry(55);
  for (let i = 0; i < n; i++) { let x, z; do { const a = r() * P * 2, rr = 0.5 + Math.sqrt(r()) * 13; x = Math.cos(a) * rr; z = 2 + Math.sin(a) * rr; } while (Math.hypot(x, z - 2) < 0.45 || GRASS_HOLES.some(([hx, hz, hr]) => Math.hypot(x - hx, z - hz) < hr) || (x > 1.8 && x < 3.6 && z > 6.5 && z < 16));
    D.position.set(x, co.heightAt(x, z) - 0.05, z); D.rotation.set((r() - 0.5) * 0.5, r() * 6, (r() - 0.5) * 0.5); const h = 0.55 + r() * 0.6; D.scale.set(1, h, 1); D.updateMatrix(); im.setMatrixAt(i, D.matrix);
    im.setColorAt(i, col.setHSL(0.16 + r() * 0.08, 0.42 + r() * 0.2, 0.36 + r() * 0.16)); }
  im.castShadow = true; im.receiveShadow = true; im.userData.noInk = true; cog.add(im); }

// ---------------------------------------------------------------- cast
ROLES.sun_jian = () => ({ faction: "wu", rig: { style: "armour", color: "#7a1612", accent: "#c2410c", capeHex: 0xb91c1c, face: "cold_glare", beard: true, bodyW: 0.34 }, right: "sword" });
ROLES.zu_mao = () => ({ faction: "wu", rig: { style: "armour", color: "#9a3412", accent: "#ea580c", capeHex: 0x9a3412, face: "deadpan", bodyW: 0.31 }, hat: "topknot", right: "spear" });
ROLES.hua_xiong = () => ({ faction: "dong", rig: { style: "armour", color: "#2a1f33", accent: "#581c87", capeHex: 0x3b0764, hat: "helmet", face: "angry", beard: true, bodyW: 0.42 }, right: "guandao" });
const C = (role, o = {}) => { const c = makeCharacter(role, { seed: o.seed ?? 3, faction: o.faction }); scene.add(c.root); c.shadow = contactShadow(scene, 0, 0, 0, 0.42, 0.32, 0.55); c.root.visible = false; return c; };
const tkFoot = C("sun_jian"), tkRide = C("sun_jian", { seed: 4 }), zmFoot = C("zu_mao"), zmRide = C("zu_mao", { seed: 5 });
const guanyu = C("guan_yu"), huaxiong = C("hua_xiong"), dlRide = C("general", { faction: "dong", seed: 9 }), dlFoot = C("general", { faction: "dong", seed: 9 });
const kidQuan = C("sun_quan"); kidQuan.root.scale.setScalar(0.6);
const ALLC = [tkFoot, tkRide, zmFoot, zmRide, guanyu, huaxiong, dlRide, dlFoot, kidQuan];
const mkHorse = (coat, faction, rider) => { const h = makeHorse({ coat, faction }); h.mount(rider); scene.add(h.root); h.root.visible = false; h.shadow = contactShadow(scene, 0, 0, 0, 0.7, 1.4, 0.5); h.rider = rider; return h; };
const hTK = mkHorse("chestnut", "wu", tkRide), hZM = mkHorse("bay", "wu", zmRide), hDL = mkHorse("black", "dong", dlRide);
const HORSES = [hTK, hZM, hDL];
const dongCav = makeArmy({ faction: "dong", unit: "cavalry", rows: 4, cols: 10, spacing: [1.7, 2.6], seed: 3 });
const dongCav2 = makeArmy({ faction: "dong", unit: "cavalry", rows: 5, cols: 14, spacing: [1.7, 2.6], seed: 4 });
const dongSpear = makeArmy({ faction: "dong", unit: "spear", rows: 6, cols: 16, seed: 5 });
const wuRout = makeArmy({ faction: "wu", unit: "spear", rows: 3, cols: 8, spacing: [1.6, 1.9], seed: 6 });
const wuSpear = makeArmy({ faction: "wu", unit: "spear", rows: 5, cols: 14, seed: 7 });
const wuCav = makeArmy({ faction: "wu", unit: "cavalry", rows: 3, cols: 8, spacing: [1.7, 2.6], seed: 8 });
const ARMIES = [dongCav, dongCav2, dongSpear, wuRout, wuSpear, wuCav]; ARMIES.forEach((a) => { scene.add(a.group); a.group.visible = false; });
// rings of Dong cavalry circling the pillar (instanced, custom matrices)
function makeRing(n, seed) {
  const a = makeArmy({ faction: "dong", unit: "cavalry", rows: 1, cols: n, seed }); scene.add(a.group); a.group.visible = false;
  a.group.children.forEach((c) => { if (!c.isInstancedMesh) c.visible = false; c.traverse((o) => (o.frustumCulled = false)); });
  const meshes = a.group.children.filter((c) => c.isInstancedMesh); const D = new THREE.Object3D();
  return { group: a.group, set(t, cx, cy, cz, r, w, a0, walk = 1) { a.group.visible = true;
    for (let k = 0; k < n; k++) { const ang = a0 + (k / n) * P * 2 + w * t, x = cx + Math.cos(ang) * r, z = cz + Math.sin(ang) * r, dir = Math.sign(w) || 1;
      D.position.set(x, cy + Math.abs(Math.sin(t * 6 * walk + k)) * 0.06 * walk, z); D.rotation.set(0, Math.atan2(-Math.sin(ang) * dir, Math.cos(ang) * dir), 0); D.scale.setScalar(1); D.updateMatrix(); meshes.forEach((m) => m.setMatrixAt(k, D.matrix)); }
    meshes.forEach((m) => (m.instanceMatrix.needsUpdate = true)); } };
}
const ring1 = makeRing(16, 11), ring2 = makeRing(12, 12);

// the red headscarf (xích trách) — one object that travels: Tôn Kiên → Tổ Mậu → the pillar
const SCARF = new THREE.Group(); scene.add(SCARF);
const scarfTails = [];
{ const red = new THREE.MeshToonMaterial({ color: 0xd71a1a }), dark = new THREE.MeshToonMaterial({ color: 0x9e1010 });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.305, 18, 9, 0, P * 2, 0, P * 0.5), red); cap.position.y = -0.14; cap.scale.set(1, 0.95, 1); SCARF.add(cap);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 8, 22), dark); band.rotation.x = P / 2; band.position.y = -0.12; SCARF.add(band);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), dark); knot.position.set(0, -0.08, -0.3); SCARF.add(knot);
  for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(s * 0.04, -0.1, -0.32); const tl = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 0.02), red); tl.position.y = -0.2; piv.add(tl); SCARF.add(piv); scarfTails.push(piv); }
  SCARF.traverse((o) => { if (o.isMesh) o.castShadow = true; }); inkOutline(SCARF, { width: RIG.inkWidth, min: RIG.inkMin, max: RIG.inkMax, color: "#0e0a0c" }); }
const scarfOn = (rig) => { rig.hatGroup.add(SCARF); SCARF.position.set(0, 0, 0); SCARF.rotation.set(0, 0, 0); SCARF.visible = true; };
const scarfWorld = (p) => { scene.add(SCARF); SCARF.position.copy(p); SCARF.rotation.set(0, 0, 0); SCARF.visible = true; };
const flutter = (t, k = 1) => scarfTails.forEach((tl, i) => { tl.rotation.x = -0.9 * k - Math.sin(t * 14 + i) * 0.25 * k; tl.rotation.z = (i ? 1 : -1) * 0.15; });
const headTop = (rig) => { rig.root.updateMatrixWorld(true); return rig.hatGroup.getWorldPosition(new THREE.Vector3()); };
// sprites: "KHĂN ĐỎ" marker, counters, question mark, stamp, "1 NĂM TRƯỚC"
const drawMarker = () => { const c = document.createElement("canvas"); c.width = 768; c.height = 512; const x = c.getContext("2d"); x.font = "900 120px Nunito, DejaVu Sans"; x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
  x.lineWidth = 22; x.strokeStyle = "#111"; x.strokeText("KHĂN ĐỎ", 384, 110); x.fillStyle = "#fff"; x.fillText("KHĂN ĐỎ", 384, 110);
  x.beginPath(); x.moveTo(278, 220); x.lineTo(490, 220); x.lineTo(384, 470); x.closePath(); x.lineWidth = 24; x.stroke(); x.fillStyle = "#e11d1d"; x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const marker = new THREE.Sprite(new THREE.SpriteMaterial({ map: drawMarker(), transparent: true, depthWrite: false, depthTest: false })); marker.renderOrder = 10; scene.add(marker); marker.visible = false;
const showMarker = (t, scale = 1.1, pop = 1) => { SCARF.updateMatrixWorld(true); const p = SCARF.getWorldPosition(new THREE.Vector3()); marker.visible = true; marker.position.set(p.x, p.y + 0.85 * scale + Math.abs(Math.sin(t * 5)) * 0.12 * scale, p.z); marker.scale.set(scale * pop * 1.5, scale * pop, 1); };
const TEXC = {}; const textSprite = (s, fg = "#fff") => (TEXC[s + fg] ??= labelTex(s, { size: 170, fg }));
const tag = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false })); tag.renderOrder = 11; scene.add(tag); tag.visible = false;
const showTag = (text, pos, w, fg = "#fff", pop = 1) => { tag.material.map = textSprite(text, fg); tag.material.needsUpdate = true; tag.visible = true; tag.position.copy(pos); tag.scale.set(w * pop, w * 0.25 * pop, 1); };
const qmark = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex("?", { w: 512, h: 512, size: 460, fg: "#facc15" }), transparent: true, depthWrite: false })); scene.add(qmark); qmark.visible = false;
const spark = makeSparkBurst(); scene.add(spark); spark.visible = false;
const dust = FX.dust(scene, rng, { center: [0, 0, 0], area: [26, 12], n: 14, size: 6, opacity: 0.3 });

// ---------------------------------------------------------------- captions (voice line timings → ≤2-syllable chunks, names kept whole)
const NAMES = ["Hoa Hùng", "Quan Vũ", "Tôn Kiên", "Tôn Quyền", "Lương Đông", "Đổng Trác", "Tổ Mậu", "Dương Nhân", "một trăm chín mươi", "đô đốc", "kỵ binh", "tiểu thuyết", "khúc gỗ", "khăn đỏ", "đường tắt", "thân cận"];
const SHOW = { "một trăm chín mươi": "190" };
const CAPS = [];
LINES.forEach((line0, i) => { const [t0, d] = VOICE.lines[i]; let line = line0;
  for (const n of NAMES) line = line.split(n).join(n.replace(/ /g, "_"));
  const toks = line.split(/\s+/).filter(Boolean); const w = toks.map((tk) => tk.split("_").length + (/[.?!]$/.test(tk) ? 0.9 : /[,:]$/.test(tk) ? 0.5 : 0));
  const tot = w.reduce((a, b) => a + b, 0), usable = d - 0.12; let acc = 0; const words = toks.map((tk, k) => { const a = t0 + (acc / tot) * usable; acc += w[k]; const raw = tk.replace(/_/g, " "), core = raw.replace(/[.,:?!]$/, ""); return { t: SHOW[core] ? raw.replace(core, SHOW[core]) : raw, syl: tk.split("_").length, t0: a, t1: t0 + (acc / tot) * usable, end: /[.,?!:]$/.test(tk) }; });
  let cur = []; const flush = () => { if (cur.length) CAPS.push({ t: cur.map((x) => x.t).join(" "), t0: cur[0].t0, t1: cur[cur.length - 1].t1 }); cur = []; };
  words.forEach((wd) => { const size = cur.reduce((n, x) => n + x.syl, 0); if (cur.length && (size + wd.syl > 2)) flush(); cur.push(wd); if (wd.end) flush(); }); flush(); });
const elCap = document.getElementById("captions"), elFlash = document.getElementById("flash");
let PLATE = false;
function updateCaptions(t) { const g = !PLATE && CAPS.find((c) => t >= c.t0 - 0.03 && t < c.t1 + 0.06); if (!g) { elCap.innerHTML = ""; return; }
  const age = t - g.t0, pop = age < 0.09 ? 0.86 + 0.14 * clamp(age / 0.09) : 1; elCap.innerHTML = `<span style="transform:scale(${pop.toFixed(3)})">${g.t.replace(/[.,:]$/, "")}</span>`; }

// ---------------------------------------------------------------- helpers
const LT = (i) => VOICE.lines[i][0];
const hy = (L, x, z) => L.heightAt(x, z);
function place(c, L, x, z, ry = 0, y = null) { c.root.visible = true; const yy = y ?? hy(L, x, z); c.root.position.set(L.x + x, yy, z); c.root.rotation.set(0, ry, 0); c.shadow.visible = true; c.shadow.position.set(L.x + x, yy + 0.008, z); }
function army(a, L, x, z, ry, t) { a.group.visible = true; a.group.position.set(L.x + x, hy(L, x, z), z); a.group.rotation.y = ry; a.update(t); }
const REINS = [[-0.12, -0.1, 0.22], [-0.05, 0.0, 0.42], [0.12, -0.1, 0.22], [0.05, 0.0, 0.42]];
function ride(h, L, x, z, ry, t, mode = "gallop", speed = 1.7) { h.root.visible = true; h.root.position.set(L.x + x, hy(L, x, z), z); h.root.rotation.y = ry;
  if (mode === "gallop") h.gallop(t, speed); else if (mode === "walk") h.walk(t, speed); else h.stand();
  h.shadow.visible = true; h.shadow.position.set(L.x + x, h.root.position.y + 0.01, z); h.rider.root.visible = true; h.rider.setArms(...REINS); }
const dustAt = (L, x, z, op = 0.3) => { dust.obj.visible = true; dust.obj.position.set(L.x + x, hy(L, x, z), z); dust.obj.children.forEach((s) => (s.material.opacity = Math.min(s.material.opacity, op))); };
let DRIFT = 1;
function cam(L, p0, l0, p1, l1, u, fov0 = 46, fov1 = fov0, roll = 0, t = 0) { const k = ease(clamp(u));
  const dx = DRIFT * 0.015 * Math.sin(t * 2.3), dy = DRIFT * 0.012 * Math.sin(t * 3.1 + 1);
  camera.position.set(L.x + lerp(p0[0], p1[0], k) + dx, lerp(p0[1], p1[1], k) + dy, lerp(p0[2], p1[2], k));
  camera.up.set(Math.sin(roll), Math.cos(roll), 0); camera.lookAt(L.x + lerp(l0[0], l1[0], k), lerp(l0[1], l1[1], k), lerp(l0[2], l1[2], k)); camera.fov = lerp(fov0, fov1, k); }
const shake = (amp, t) => { camera.position.x += Math.sin(t * 53) * amp; camera.position.y += Math.sin(t * 61 + 1) * amp; };
const flash = (a, rgb = "255,248,230") => (elFlash.style.background = `rgba(${rgb},${clamp(a)})`);
const popK = (age) => (age < 0 ? 0 : age < 0.12 ? 0.6 + 0.5 * (age / 0.12) : age < 0.2 ? 1.1 - 0.1 * ((age - 0.12) / 0.08) : 1);
const tkZ = (t) => lerp(0, 26, clamp((t - LT(5)) / (LT(6) - LT(5))));

// ---------------------------------------------------------------- shots (absolute seconds, timed to the voice lines)
const SH = [];
const shot = (t0, t1, loc, time, look, fn) => SH.push({ t0, t1, loc, time, look, fn });
// L0a: the warm cup, Quan Vũ walking in from the gate (the novel: ink wash)
shot(0, 2.35, "doanh", "day", "ink_wash", (u, t, L) => { updSteam(t); place(guanyu, L, lerp(5.2, 3.0, u), lerp(13.5, 9.6, u), -2.63); guanyu.applyWalk(t * 6.5, 0.9); guanyu.setFace("cold_glare");
  cam(L, [-0.45, 1.0, 4.85], [0.28, 0.95, 6.18], [-0.38, 1.0, 5.1], [0.3, 0.97, 6.18], u, 40, 35, 0.03, t); });
// L0b: low hero — Quan Vũ strides past, Hoa Hùng down behind him, his helmet rolling at the lens
shot(2.35, LT(1), "doanh", "day", "ink_wash", (u, t, L) => { updSteam(t); place(guanyu, L, 0.45, lerp(11.2, 9.8, u), P); guanyu.applyWalk(t * 6.5, 0.8); guanyu.setFace("cold_glare");
  place(huaxiong, L, -1.4, 16.5, 0.4); huaxiong.applyKnockdown(1); huaxiong.setFace("shock"); huaxiong.hatGroup.visible = false;
  HELM.visible = true; const hz = lerp(15.6, 12.2, easeOut(u)); HELM.position.set(lerp(-1.1, -0.4, u), 0.24, hz); HELM.rotation.set(P / 2, 0, -hz * 2.6);
  cam(L, [-0.4, 0.62, 7.2], [0.45, 1.75, 10.4], [1.5, 0.85, 7.6], [0.4, 1.8, 10], u, 46, 44, -0.05, t); });
// L1a: freeze — "Chỉ có một vấn đề"
shot(LT(1), LT(1) + 1.35, "doanh", "day", "ink_wash", (u, t, L) => { DRIFT = 0; place(guanyu, L, 0.45, 9.6, P); guanyu.resetPose(); guanyu.setFace(u < 0.42 ? "deadpan" : "shock");
  flash((1 - clamp(u / 0.12)) * 0.8); const z = u < 0.42 ? 0 : easeOut(clamp((u - 0.42) / 0.18));
  cam(L, [0.45, 1.86, 7.4], [0.45, 1.8, 9.6], [0.45, 1.86, 7.4], [0.45, 1.8, 9.6], 0, lerp(36, 26, z)); });
// L1b: the story board — Quan Vũ struck off, TIỂU THUYẾT stamp
shot(LT(1) + 1.35, LT(2), "doanh", "day", "ink_wash", (u, t, L) => { updSteam(t); setBoard(u < 0.3 ? 0 : 1); const age = (t - (LT(1) + 1.35)) - 0.3 * (LT(2) - LT(1) - 1.35);
  cam(L, [-0.45, 1.8, 11.9], [-2.6, 1.72, 5.2], [-0.8, 1.76, 10.8], [-2.6, 1.74, 5.2], u, 42, 40, 0, t); if (age > 0 && age < 0.25) shake(0.04 * (1 - age / 0.25), t); });
// L2a: colour returns — Tôn Kiên, red headscarf, the Wu army behind him
shot(LT(2), LT(2) + 2.25, "duong", "day", "bright", (u, t, L) => { place(tkFoot, L, 0, 4, 0.12); tkFoot.resetPose(); tkFoot.setArms([-0.2, -0.16, -0.02], [-0.1, -0.06, 0.1], [0.2, -0.16, -0.02], [0.1, -0.06, 0.1]); tkFoot.setFace("cold_glare"); scarfOn(tkFoot); flutter(t, 0.5);
  army(wuSpear, L, 0, -2.5, 0, t); army(dongSpear, L, 0, -30, 0, t); flash((1 - clamp(u / 0.1)) * 0.9);
  cam(L, [1.4, 0.45, 8.4], [0, 1.95, 4], [2.0, 0.95, 7.3], [0, 2.05, 4], u, 46, 44, 0.06, t); });
// L2b: "cha của Tôn Quyền" — the kid beside him
shot(LT(2) + 2.25, LT(3), "duong", "day", "bright", (u, t, L) => { place(tkFoot, L, -0.15, 4, 0.18); tkFoot.resetPose(); tkFoot.setArms([-0.2, -0.16, -0.02], [-0.1, -0.06, 0.1], [0.12, -0.16, 0.06], [0.28, -0.32, 0.06]); tkFoot.setFace("deadpan"); scarfOn(tkFoot); flutter(t, 0.5);
  place(kidQuan, L, 0.75, 4.35, -0.12); kidQuan.resetPose(); kidQuan.setArms([-0.1, -0.24, 0.02], [-0.14, -0.48, 0.08], [0.16, 0.06, 0.04], [0.2, 0.3 + Math.sin(t * 12) * 0.05, 0.04]); kidQuan.setFace("deadpan");
  army(wuSpear, L, 0, -2.5, 0, t); showTag("TÔN QUYỀN", V(L.x + 0.45, 1.72, 4.35), 0.95, "#fde68a", popK(t - LT(2) - 2.45));
  cam(L, [0.35, 1.25, 8.0], [0.3, 1.25, 4.1], [0.35, 1.3, 7.4], [0.3, 1.25, 4.1], u, 44, 40, 0, t); });
// L3: one year earlier — push into the red scarf
shot(LT(3), LT(4), "luong", "overcast", "steel_cold", (u, t, L) => { place(tkFoot, L, 0, 0, 0); tkFoot.resetPose(); tkFoot.setFace(u < 0.6 ? "deadpan" : "panic"); scarfOn(tkFoot); flutter(t, 0.8);
  const h = headTop(tkFoot).y; flash((1 - clamp(u / 0.12)) * 0.85);
  if (u < 0.55) showTag("1 NĂM TRƯỚC", V(L.x + 0.08, h + 0.62, 0), 1.3, "#fde68a", popK(t - LT(3) - 0.15));
  if (u > 0.62) showMarker(t, 0.55, popK(t - LT(3) - 0.62 * (LT(4) - LT(3))));
  cam(L, [0.7, h - 0.25, 4.1], [0, h - 0.3, 0], [0.32, h - 0.05, 1.45], [0, h - 0.12, 0], u, 44, 40, 0.04, t); });
// L4: 190 · Lương Đông — the Wu line routed, Dong cavalry rolling over the field
shot(LT(4), LT(5), "luong", "overcast", "steel_cold", (u, t, L) => { sign190.visible = true; const k = u;
  army(wuRout, L, 0, lerp(2, 8, k), 0, t * 2.4); army(dongCav2, L, -2, lerp(-26, -15, k), 0, t); army(dongCav, L, 14, lerp(-20, -11, k), -0.3, t); dustAt(L, 0, lerp(-18, -10, k), 0.28);
  cam(L, [7, 22, 36], [0, 0, 5], [4, 8.5, 27], [0, 0.5, 7], u, 50, 50, 0.05, t); });
// L5a: Tôn Kiên gallops at the lens, the cavalry behind him
shot(LT(5), LT(5) + 2.1, "luong", "overcast", "steel_cold", (u, t, L) => { const z = tkZ(t); ride(hTK, L, 0, z, 0, t); tkRide.setFace("panic"); scarfOn(tkRide); flutter(t, 1.2);
  army(dongCav, L, 0.5, z - 8, 0, t); dustAt(L, 0, z - 9, 0.26);
  cam(L, [1.7, 2.0, z + 6.6], [0, 1.9, z], [1.4, 2.2, z + 5.8], [0, 2.0, z], u, 48, 46, 0.12, t); });
// L5b: over the Dong leader's shoulder — "KHĂN ĐỎ" marker pops over his head
shot(LT(5) + 2.1, LT(6), "luong", "overcast", "steel_cold", (u, t, L) => { const z = tkZ(t); ride(hTK, L, 0, z, 0, t); tkRide.setFace("panic"); scarfOn(tkRide); flutter(t, 1.2);
  const zl = z - 6.5; ride(hDL, L, -1.7, zl, 0.05, t + 0.3); dlRide.setFace("cold_glare"); dlRide.setArms(REINS[0], REINS[1], [0.18, 0.12, 0.2], [0.14, 0.32, 0.5]);
  army(dongCav, L, 0, zl - 4.5, 0, t); dustAt(L, 0, zl - 5, 0.26);
  showMarker(t, 1.15, popK(t - LT(5) - 2.5));
  cam(L, [-0.15, 3.0, zl - 4.4], [0, 2.0, z + 1], [-0.1, 2.9, zl - 4.0], [0, 2.0, z + 1], u, 42, 40, -0.08, t); });
// L6: side tracking — he unties the scarf and hands it to Tổ Mậu
shot(LT(6), LT(7), "luong", "overcast", "steel_cold", (u, t, L) => { const z = lerp(26, 42, u); ride(hTK, L, 0, z, 0, t); ride(hZM, L, 1.7, z + 0.4, 0, t + 0.21);
  const k = clamp((u - 0.22) / 0.5), kk = ease(k);
  if (k <= 0) { scarfOn(tkRide); tkRide.setFace("cold_glare"); zmRide.setFace("deadpan"); }
  else if (k >= 1) { scarfOn(zmRide); tkRide.setFace("smirk"); zmRide.setFace(u > 0.88 ? "deadpan" : "shock"); }
  else { const a = headTop(tkRide), b = headTop(zmRide); const p = a.clone().lerp(b, kk); p.y += Math.sin(P * kk) * 0.55; scarfWorld(p); SCARF.rotation.z = -kk * P * 2; tkRide.setFace("smirk"); zmRide.setFace("shock");
    tkRide.setArms(REINS[0], REINS[1], [0.2, 0.1 + 0.1 * Math.sin(P * kk), 0.12], [0.22 + kk * 0.3, 0.36, 0.2]); }
  flutter(t, 1.2); showMarker(t, 0.75);
  army(dongCav, L, 0.5, z - 11, 0, t); dustAt(L, 0.5, z - 12, 0.24);
  cam(L, [-5.4, 2.1, z + 1.6], [0.9, 1.9, z], [-5.2, 2.0, z + 1.2], [0.9, 1.9, z], u, 42, 42, 0.05, t); });
// L7a: top-down fork — the whole cavalry follows the red scarf, Tôn Kiên peels off left
shot(LT(7), LT(7) + 2.4, "luong", "overcast", "steel_cold", (u, t, L) => { const k = ease(u);
  ride(hTK, L, -k * 7, 44 + u * 9, -0.9 * Math.sin(P * clamp(u * 1.4)) , t); scarfOn(zmRide); flutter(t, 1.2); tkRide.setFace("smirk"); zmRide.setFace("panic");
  ride(hZM, L, 1.7 + k * 3, 44.4 + u * 13, 0.2 * k, t + 0.21); army(dongCav, L, 1.7 + k * 3, 33 + u * 13, 0.2 * k, t); dustAt(L, 2 + k * 3, 32 + u * 13, 0.22);
  showMarker(t, 1.8);
  cam(L, [-1.5, 30, 63 + u * 5], [-1.5, 0, 49 + u * 6], [-1.5, 30, 63 + u * 5], [-1.5, 0, 49 + u * 6], 0, 52, 52, 0, t); });
// L7b: Tôn Kiên alone on the short cut — escaped
shot(LT(7) + 2.4, LT(8), "luong", "overcast", "steel_cold", (u, t, L) => { const z = lerp(58, 66, u); ride(hTK, L, -14, z, -0.15, t); tkRide.setFace("smirk"); tkRide.hatGroup.visible = true;
  army(dongCav, L, 10, z - 2, 0.25, t); dustAt(L, 9, z - 4, 0.2);
  cam(L, [-12.8, 1.0, z + 5.6], [-14, 2.0, z], [-12.4, 1.1, z + 4.8], [-14, 2.0, z], u, 46, 44, -0.1, t); });
// L8a: Tổ Mậu runs on foot through the grass toward a burnt post
shot(LT(8), LT(8) + 1.7, "co", "day", "bright", (u, t, L) => { const z = lerp(11, 3.6, u), x = lerp(1.6, 0.75, u); place(zmFoot, L, x, z, P - 0.1); zmFoot.applyCharge(t * 9); zmFoot.setFace("panic"); scarfOn(zmFoot); flutter(t, 1);
  ring1.set(t, L.x, hy(L, 0, 14), 26, 0.01, 0, 0); ring1.group.visible = false;
  army(dongCav, L, 1, 28 - u * 3, P, t); dustAt(L, 1, 26, 0.18);
  cam(L, [3.0, 2.0, z + 4.4], [0.2, 1.4, 1.8], [2.5, 1.9, z + 3.6], [0.2, 1.5, 1.8], u, 46, 44, 0.06, t); });
// L8b: he hangs the scarf on the post
shot(LT(8) + 1.7, LT(8) + 3.6, "co", "day", "bright", (u, t, L) => { place(zmFoot, L, 0.62, 2.72, Math.atan2(-0.62, -0.72)); zmFoot.resetPose(); zmFoot.setFace("panic"); zmFoot.gear.right && (zmFoot.gear.right.visible = false);
  const k = ease(clamp((u - 0.15) / 0.5)); zmFoot.setArms([-0.16, 0.05, 0.2], [-0.12, 0.32 * (1 - k) + 0.1, 0.36], [0.16, 0.05 + 0.1 * k, 0.2], [0.12, 0.36, 0.34]);
  if (k <= 0) scarfOn(zmFoot); else { const a = headTop(zmFoot), p = a.lerp(V(L.x + PIL_TOP.x, PIL_TOP.y, PIL_TOP.z), k); p.y += Math.sin(P * k) * 0.25; scarfWorld(p); }
  flutter(t, 0.6); cam(L, [3.4, 1.7, 0.2], [0.3, 1.7, 2.35], [3.1, 1.65, 0.45], [0.3, 1.75, 2.35], u, 44, 42, 0, t); });
// L8c: …and dives flat in the grass
shot(LT(8) + 3.6, LT(9), "co", "day", "bright", (u, t, L) => { scarfWorld(V(L.x + PIL_TOP.x, PIL_TOP.y, PIL_TOP.z)); flutter(t, 0.4);
  place(zmFoot, L, 1.9, 4.3, P * 0.62); zmFoot.applyKnockdown(easeOut(clamp(u * 2.2))); zmFoot.setFace(u < 0.5 ? "panic" : "deadpan"); zmFoot.gear.right && (zmFoot.gear.right.visible = false);
  cam(L, [3.6, 0.42, 6.4], [1.4, 0.45, 3.6], [3.4, 0.4, 6.1], [1.2, 0.55, 3.4], u, 46, 44, 0.04, t); });
// L9a: the cavalry rings the post — round after round (counter escalates)
shot(LT(9), LT(9) + 1.9, "co", "day", "bright", (u, t, L) => { scarfWorld(V(L.x + PIL_TOP.x, PIL_TOP.y, PIL_TOP.z)); flutter(t, 0.4);
  const y0 = hy(L, 0, 2); ring1.set(t, L.x, y0, 2, lerp(12, 8.5, u), 0.7, 0); ring2.set(t, L.x, y0, 2, lerp(9, 6.2, u), -0.85, 0.4);
  const n = 1 + Math.min(2, Math.floor(u * 3)); showTag(`VÒNG ${n}`, V(L.x, PIL_TOP.y + 2.6, 2), 3.6, "#fde68a", popK(t - LT(9) - (n - 1) * 1.9 / 3));
  const a = 0.5 + u * 0.9; cam(L, [Math.sin(a) * 15, 14, 2 + Math.cos(a) * 15], [0, 0.6, 2], [Math.sin(a) * 15, 14, 2 + Math.cos(a) * 15], [0, 0.6, 2], 0, 48, 48, 0, t); });
// L9b: the leader tiptoes in — over the pillar's "shoulder"
shot(LT(9) + 1.9, LT(10), "co", "day", "bright", (u, t, L) => { scarfWorld(V(L.x + PIL_TOP.x, PIL_TOP.y, PIL_TOP.z));
  const y0 = hy(L, 0, 2); ring1.set(t, L.x, y0, 2, 8.5, 0.12, 0, 0.3); ring2.set(t, L.x, y0, 2, 6.2, -0.15, 0.4, 0.3);
  const z = lerp(7.2, 4.6, u); place(dlFoot, L, 0.45, z, P); dlFoot.applyWalk(t * 3, 0.45); dlFoot.torso.rotation.x = 0.32; dlFoot.setFace("cold_glare"); dlFoot.gear.right && (dlFoot.gear.right.visible = true);
  cam(L, [-0.75, 1.75, 0.9], [0.4, 1.55, 5.5], [-0.7, 1.72, 1.1], [0.4, 1.5, 5.2], u, 44, 42, 0.03, t); });
// L10a: crash zoom on his face — it's a log
shot(LT(10), LT(10) + 1.4, "co", "day", "bright", (u, t, L) => { scarfWorld(V(L.x + PIL_TOP.x, PIL_TOP.y, PIL_TOP.z)); DRIFT = 0.5;
  const y0 = hy(L, 0, 2); ring1.set(0, L.x, y0, 2, 8.5, 0, 0, 0); ring2.set(0, L.x, y0, 2, 6.2, 0, 0.4, 0);
  place(dlFoot, L, 0.45, 4.6, P); dlFoot.resetPose(); dlFoot.torso.rotation.x = u < 0.35 ? 0.32 : 0; dlFoot.setFace(u < 0.35 ? "cold_glare" : "shock");
  const h = headTop(dlFoot).y; const z = easeOut(clamp((u - 0.35) / 0.15));
  cam(L, [0.3, h - 0.2, 2.6], [0.45, h - 0.32, 4.6], [0.3, h - 0.2, 2.6], [0.45, h - 0.32, 4.6], 0, lerp(42, 26, z)); });
// L10b: dead-still hold — a log in a red headscarf, surrounded; Tổ Mậu smirks in the grass
shot(LT(10) + 1.4, LT(11), "co", "day", "bright", (u, t, L) => { scarfWorld(V(L.x + PIL_TOP.x, PIL_TOP.y, PIL_TOP.z)); DRIFT = 0;
  const y0 = hy(L, 0, 2); ring1.set(0, L.x, y0, 2, 8.5, 0, 0, 0); ring2.set(0, L.x, y0, 2, 6.2, 0, 0.4, 0);
  place(dlFoot, L, 0.95, 3.4, -P * 0.75); dlFoot.resetPose(); dlFoot.setFace("shock");
  place(zmFoot, L, 1.9, 4.3, P * 0.62); zmFoot.applyKnockdown(1); zmFoot.setFace("smirk"); zmFoot.gear.right && (zmFoot.gear.right.visible = false);
  showMarker(t, 0.6); cam(L, [-1.3, 1.45, 6.6], [0.15, 1.35, 2.3], [-1.3, 1.45, 6.6], [0.15, 1.35, 2.3], 0, 44); });
// L11a: 191 · Dương Nhân — crane down over the two armies
shot(LT(11), LT(11) + 1.9, "duong", "day", "golden_epic", (u, t, L) => { sign191.visible = true; army(wuSpear, L, 0, 16, P, t); army(wuCav, L, -12, 18, P, t); army(dongSpear, L, 0, -24, 0, t); army(dongCav2, L, 18, -22, -0.2, t); flash((1 - clamp(u / 0.1)) * 0.7);
  cam(L, [-7, 19, 28], [0, 0, 6], [-3.5, 6.5, 21], [0, 1, 2], u, 50, 50, -0.06, t); });
// L11b: Tôn Kiên leads the charge (new red scarf)
shot(LT(11) + 1.9, LT(12), "duong", "day", "golden_epic", (u, t, L) => { const z = lerp(10, 0, u); ride(hTK, L, 0, z, P, t, "gallop", 1.9); tkRide.setFace("angry"); scarfOn(tkRide); flutter(t, 1.2); tkRide.setArms(REINS[0], REINS[1], [0.2, 0.1, 0.1], [0.16, 0.42, 0.28]);
  army(wuCav, L, 0, z + 4.5, P, t); dustAt(L, 0, z + 6, 0.24); army(dongSpear, L, 0, -18, 0, t);
  cam(L, [1.9, 1.25, z - 6.6], [0, 2.0, z], [1.6, 1.35, z - 5.6], [0, 2.1, z], u, 46, 48, 0.14, t); shake(0.02, t); });
// L12: the strike — Hoa Hùng goes down
shot(LT(12), LT(13), "duong", "day", "golden_epic", (u, t, L) => { place(tkFoot, L, 0, 0, P); tkFoot.resetPose(); tkFoot.applyMeleeStrike(clamp(u * 1.25)); tkFoot.setFace("angry"); scarfOn(tkFoot); flutter(t, 0.8);
  place(huaxiong, L, 0, -1.7, 0); huaxiong.resetPose(); huaxiong.hatGroup.visible = true; if (u < 0.45) { huaxiong.applyParry(0.6); huaxiong.setFace("angry"); } else { huaxiong.applyKnockdown(easeOut(clamp((u - 0.45) / 0.35))); huaxiong.setFace("shock"); }
  army(dongSpear, L, 0, -14, 0, t); army(wuSpear, L, 0, 12, P, t);
  if (u > 0.42 && u < 0.62) { spark.visible = true; spark.position.set(L.x, 1.6, -0.95); spark.scale.setScalar(0.5 + (u - 0.42) * 3); flash((0.62 - u) * 4); shake(0.06, t); }
  cam(L, [6.2, 1.15, -0.95], [0, 1.3, -0.85], [5.6, 1.2, -0.7], [0, 1.3, -0.85], u, 44, 42, 0.08, t); });
// L13a: and Quan Vũ? — alone in the empty camp
shot(LT(13), LT(13) + 1.5, "doanh", "day", "bright", (u, t, L) => { place(guanyu, L, 0.4, 12, 0.3); guanyu.resetPose(); guanyu.headPivot.rotation.y = Math.sin(t * 3) * 0.6; guanyu.setFace("deadpan");
  setBoard(1); qmark.visible = true; qmark.position.set(L.x + 0.4, 3.6 + Math.sin(t * 5) * 0.08, 12); qmark.scale.setScalar(1.3 * popK(t - LT(13) - 0.1));
  cam(L, [3.8, 4.2, 19.5], [0.4, 1.5, 11.5], [3.2, 3.6, 18], [0.4, 1.6, 11.5], u, 46, 42, 0.04, t); });
// L13b: the board again — Tôn Kiên ✓ added
shot(LT(13) + 1.5, LT(14), "doanh", "day", "bright", (u, t, L) => { setBoard(u < 0.35 ? 1 : 2); updSteam(t);
  const age = t - (LT(13) + 1.5) - 0.35 * (LT(14) - LT(13) - 1.5); if (age > 0 && age < 0.25) shake(0.035 * (1 - age / 0.25), t);
  cam(L, [-0.5, 1.8, 11.9], [-2.6, 1.74, 5.2], [-0.8, 1.76, 10.8], [-2.6, 1.74, 5.2], u, 42, 40, 0, t); });
// L14a: back to the warm cup — that's the novel
shot(LT(14), LT(14) + 2.0, "doanh", "day", "ink_wash", (u, t, L) => { updSteam(t); flash((1 - clamp(u / 0.12)) * 0.8);
  showTag("TIỂU THUYẾT", V(L.x + 0.3, 1.07, 6.18), 0.22, "#ef4444", popK(t - LT(14) - 0.75));
  cam(L, [-0.5, 1.02, 4.85], [0.28, 0.98, 6.18], [-0.35, 1.0, 5.2], [0.28, 1.0, 6.18], u, 40, 36, 0.03, t); });
// L14b: Tôn Kiên takes the cup — the head was his
shot(LT(14) + 2.0, DUR + 0.5, "doanh", "day", "golden_epic", (u, t, L) => { setBoard(2); place(tkFoot, L, 0.2, 5.25, 0); tkFoot.resetPose(); tkFoot.setFace(u < 0.3 ? "deadpan" : "smirk"); scarfOn(tkFoot); flutter(t, 0.4); tkFoot.gear.right && (tkFoot.gear.right.visible = false);
  const k1 = ease(clamp(u / 0.25)), k2 = ease(clamp((u - 0.25) / 0.25));
  tkFoot.setArms([-0.1, -0.24, 0.02], [-0.14, -0.48, 0.08], [0.14, lerp(-0.2, -0.02, k2), lerp(0.1, 0.16, k2)], [lerp(0.1, 0.06, k2), lerp(-0.4, 0.2, k2), lerp(0.42, 0.22, k2)]);
  if (k1 > 0.98) { tkFoot.root.updateMatrixWorld(true); const hp = tkFoot.armR.hand.getWorldPosition(new THREE.Vector3()); CUP.position.set(hp.x - L.x, hp.y - 0.05, hp.z); updSteam(t, false); } else updSteam(t);
  cam(L, [0.65, 1.55, 7.7], [0.2, 1.45, 5.4], [1.9, 2.4, 11.2], [-0.7, 1.5, 5.2], clamp(u * 1.25), 42, 46, 0.03, t); });

// ---------------------------------------------------------------- per-frame
function setTime(t) {
  const s = SH.find((x) => t >= x.t0 && t < x.t1) || SH[SH.length - 1]; const u = clamp((t - s.t0) / (s.t1 - s.t0));
  const L = LOC[s.loc];
  for (const [, l] of world) l.group.visible = l === L;
  ALLC.forEach((c) => { c.root.visible = false; c.shadow.visible = false; c.resetPose(); c.torso.rotation.set(0, 0, 0); c.headPivot.rotation.set(0, 0, 0); c.hatGroup.visible = true; if (c.gear.right) c.gear.right.visible = true; });
  HORSES.forEach((h) => { h.root.visible = false; h.shadow.visible = false; h.stand(); });
  ARMIES.forEach((a) => (a.group.visible = false)); ring1.group.visible = false; ring2.group.visible = false;
  dust.obj.visible = false; sign190.visible = false; sign191.visible = false; HELM.visible = false; marker.visible = false; tag.visible = false; qmark.visible = false; spark.visible = false; SCARF.visible = false; scene.add(SCARF);
  CUP.position.copy(CUP_HOME); setBoard(0); elFlash.style.background = "rgba(0,0,0,0)"; camera.up.set(0, 1, 0); DRIFT = 1;
  // look + lighting
  const LK = applyLook(s.look, { renderer, grade, bloom }), Pt = TIME_PRESETS[s.time] || TIME_PRESETS.day, sk = (LK.sky && LK.sky[s.time]) || SKY[s.time] || SKY.day;
  PAL.skyTop.set(sk[0]); PAL.horizon.set(sk[1]); sky.material.uniforms.uCl.value = 1; sky.position.set(L.x, 0, 0); sky.visible = true;
  scene.background.set(sk[1]); scene.fog.color.setHex(Pt.fog).lerp(new THREE.Color(sk[1]), 0.5); scene.fog.near = Pt.fogNear * LK.fogMul; scene.fog.far = Pt.fogFar * LK.fogMul;
  sunDir.set(...Pt.sunOff).normalize(); sun.color.setHex(Pt.sun); if (LK.sunTint) sun.color.lerp(new THREE.Color(LK.sunTint), 0.5); sun.intensity = Pt.sunI * LK.sunMul * (s.time === "overcast" ? 1.5 : 1);
  hemi.color.setHex(Pt.hemiSky); hemi.groundColor.setHex(Pt.hemiGnd).lerp(hemi.color, 0.5); hemi.intensity = Pt.hemiI * 2.3 * LK.hemiMul;
  s.fn(u, t, L);
  camera.aspect = W / H; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd); const focus = camera.position.clone().addScaledVector(fwd, 14); focus.y = 0;
  sun.position.copy(focus).addScaledVector(sunDir, 90); sun.target.position.copy(focus); sun.target.updateMatrixWorld();
  scene.fog.near = Math.max(scene.fog.near, 24); scene.fog.far = Math.max(scene.fog.far, 120);
  if (L.update) L.update(t, camera);
  if (dust.obj.visible) dust.update(t);
  scene.updateMatrixWorld(); grade.uniforms.uTime.value = t;
  updateCaptions(t);
  composer.render();
}
window.__fontsReady = document.fonts.load('900 64px "Nunito"', "Hoa Hùng Tôn Kiên ẩ ố ư").then(() => document.fonts.ready).then(() => { marker.material.map = drawMarker(); marker.material.needsUpdate = true; sign190.material.map = labelTex("190 · LƯƠNG ĐÔNG", { fg: "#fde68a", w: 2048, h: 512, size: 300 }); sign191.material.map = labelTex("191 · DƯƠNG NHÂN", { fg: "#fde68a", w: 2048, h: 512, size: 300 }); Object.keys(BOARD_TEX).forEach((k) => delete BOARD_TEX[k]); for (const k in TEXC) delete TEXC[k]; });
window.DirectorTimeline = { setTime, duration: DUR, fps: FPS, totalFrames: Math.ceil(DUR * FPS), setPlateMode(v) { PLATE = !!v; }, shots: SH.map((s) => [s.t0, s.t1, s.loc]) };

// ---------------------------------------------------------------- cover frames (packaging): window.cover(k, text)
const elCover = document.getElementById("cover"), elX = document.getElementById("xmark");
window.cover = (k, text) => {
  elX.style.display = "none";
  if (k === 0) { // Quan Vũ with the red X — "not X" reversal
    setTime(2.3); HELM.visible = false; const L = LOC.doanh; place(guanyu, L, 0.45, 9.8, P); guanyu.resetPose(); guanyu.setFace("cold_glare");
    camera.fov = 40; camera.position.set(L.x + 0.6, 2.0, 6.6); camera.lookAt(L.x + 0.45, 1.55, 9.8); elX.style.display = "block"; elX.style.top = "62%";
  } else if (k === 1) { // a log in a red headscarf, surrounded by cavalry
    setTime(LT(10) + 2.0); const L = LOC.co; tag.visible = false; marker.visible = false; camera.fov = 46; camera.position.set(L.x - 2.2, 4.4, 9.5); camera.lookAt(L.x, 1.3, 2.2);
    showMarker(0, 0.9);
  }
  camera.aspect = W / H; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); scene.updateMatrixWorld();
  elCap.innerHTML = ""; elCover.innerHTML = text; elCover.style.display = "flex"; composer.render();
};
