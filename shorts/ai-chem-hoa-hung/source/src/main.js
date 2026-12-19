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
import { makeSparkBurst, buildCurvedRoof, addWindowRow, makePlaqueMat, CRIMSON_LACQUER_M, GOLD_M, WHITE_TRIM_M, GLASS_PANE_M, addM, makeWarBanner, makeHanCarriage } from "../../hanArch.js";
import { makeTent } from "../../worldkit.js";
import { makeStoneMat } from "../../textures.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { makePath, EASE, makeDirector } from "../../camDirector.js";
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
LOOKS.golden_epic = { ...LOOKS.golden_epic, exposure: 1.0, bloom: [0.24, 0.5, 1.2] };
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
hideNear(dg, (x, z) => Math.abs(x) < 10.5 && z > -28 && z < 28);   // clear the avenue (and open the rear palisade toward the pass)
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
  if (state >= 1) { x.save(); x.translate(state >= 2 ? 650 : 640, state >= 2 ? 660 : 470); x.rotate(-0.12); x.strokeStyle = "#d61f1f"; x.lineWidth = 12; x.strokeRect(-250, -62, 500, 124); x.font = "900 70px Nunito, DejaVu Sans, sans-serif"; x.textAlign = "center"; x.fillStyle = "#d61f1f"; x.fillText("TIỂU THUYẾT", 0, 6); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (BOARD_TEX[state] = t);
}
const BOARD = new THREE.Group(); BOARD.position.set(-2.4, 0, 3.4); BOARD.rotation.y = 0.35; dg.add(BOARD);
const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.63), new THREE.MeshStandardMaterial({ map: boardTex(0), roughness: 0.85 }));
{ boardFace.position.set(0, 1.75, 0.06); BOARD.add(boardFace); const fr = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.82, 0.1), std(0x5a3a1e, 0.8)); fr.position.set(0, 1.75, 0); BOARD.add(fr);
  for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.7, 0.12), std(0x4a2a18)); leg.position.set(s * 1.05, 1.35, -0.06); BOARD.add(leg); }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.1, 0.5), std(0x264b3a, 0.6)); roof.position.set(0, 2.75, 0.05); roof.rotation.x = 0.15; BOARD.add(roof);
  BOARD.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }
const setBoard = (s) => { boardFace.material.map = boardTex(s); boardFace.material.needsUpdate = true; };
// rolling helmet (Hoa Hùng's, in the novel scene)
const HELM = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.34, 12), std(0x4b5563, 0.35, 0.6)); HELM.castShadow = true; dg.add(HELM); HELM.visible = false;

// --- BIG HERO: Tỵ Thủy Quan, a 36 m pass gatehouse at the end of the coalition camp avenue (the novel stages the Hoa Hùng duel here)
const GATE_Z = -48;
const plaqueTex = () => labelTex("TỴ THỦY QUAN", { w: 1024, h: 266, size: 170, fg: "#facc15", stroke: "#1a0d0c", bg: "#1a0d0c" });
const PLAQUE_M = new THREE.MeshStandardMaterial({ map: plaqueTex(), emissive: 0x332200, roughness: 0.5 });
const PASS = new THREE.Group(); PASS.position.set(0, 0, GATE_Z); dg.add(PASS);
{
  const wallStone = makeStoneMat(0x8f8a80, 6, 3, { roughness: 0.74 }), rampStone = makeStoneMat(0x9c968a, 3, 2), palaceWallM = makeStoneMat(0x9e3229, 3, 1, { roughness: 0.55 });
  const RB = (w, h, d, r = 0.1) => new RoundedBoxGeometry(w, h, d, 2, r);
  addM(PASS, RB(30, 12, 10.2, 0.22), wallStone, [-19.2, 6, 0]); addM(PASS, RB(30, 12, 10.2, 0.22), wallStone, [19.2, 6, 0]);
  addM(PASS, RB(8.8, 4, 10.2, 0.18), wallStone, [0, 10, 0]);
  addM(PASS, RB(68, 0.42, 10.6, 0.04), WHITE_TRIM_M, [0, 12.05, 0]);
  addM(PASS, RB(9.4, 0.42, 0.55, 0.04), GOLD_M, [0, 8.1, 4.95]);
  for (const side of [-1, 1]) { const pv = new THREE.Group(); pv.position.set(side * 4.15, 0, 3.8); PASS.add(pv);   // closed crimson doors, gold studs
    addM(pv, RB(4.15, 8, 0.32, 0.04), CRIMSON_LACQUER_M, [-side * 2.08, 4, 0]);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) addM(pv, new THREE.SphereGeometry(0.13, 8, 6), GOLD_M, [-side * (0.65 + c * 0.92), 1.6 + r * 1.35, 0.18], [0, 0, 0], false); }
  for (let mx = -32; mx <= 32; mx += 2.5) { if (Math.abs(mx) < 12.8) continue; addM(PASS, RB(1.45, 1.45, 0.85, 0.05), rampStone, [mx, 12.9, 4.65]); }
  addM(PASS, RB(25.2, 1.25, 0.65, 0.05), WHITE_TRIM_M, [0, 12.85, 4.7]);
  addM(PASS, RB(22.4, 7, 8, 0.14), palaceWallM, [0, 15.7, -0.4]); addM(PASS, RB(23, 0.32, 8.5, 0.04), WHITE_TRIM_M, [0, 12.4, -0.4]);
  addWindowRow(PASS, 15.6, 3.62, 6, 3.2, 1.35, 2.35, WHITE_TRIM_M, GLASS_PANE_M, 1);
  for (let cx = -10.5; cx <= 10.5; cx += 3.5) addM(PASS, new THREE.CylinderGeometry(0.36, 0.4, 7.2, 12), CRIMSON_LACQUER_M, [cx, 15.8, 4.05]);
  const r1 = buildCurvedRoof(28.5, 13.4, 3.6, 0x1f4e5f, 1.25); r1.position.set(0, 19.4, 0); PASS.add(r1);
  addM(PASS, RB(12, 3.1, 0.35, 0.06), PLAQUE_M, [0, 17.5, 4.3], [0, 0, 0], false);
  addM(PASS, RB(16.4, 5.4, 6.2, 0.12), palaceWallM, [0, 24.2, -0.3]); addM(PASS, RB(17.8, 0.85, 7.2, 0.04), WHITE_TRIM_M, [0, 21.9, -0.3]);
  addWindowRow(PASS, 24.3, 2.82, 5, 2.8, 1.15, 1.95, WHITE_TRIM_M, GLASS_PANE_M, 1);
  const r2 = buildCurvedRoof(21.8, 10.8, 3.2, 0x1f4e5f, 1.05); r2.position.set(0, 27, -0.2); PASS.add(r2);
  addM(PASS, RB(11.2, 4.2, 4.8, 0.1), palaceWallM, [0, 31, -0.3]); addWindowRow(PASS, 31, 2.12, 3, 2.8, 1.05, 1.65, WHITE_TRIM_M, GLASS_PANE_M, 1);
  const r3 = buildCurvedRoof(15.6, 8.4, 3.4, 0x24596b, 0.98); r3.position.set(0, 33.2, -0.3); PASS.add(r3);
  for (const bx of [-23.5, 23.5]) { addM(PASS, RB(7, 5.8, 7.2, 0.12), wallStone, [bx, 15.1, 0.4]); addM(PASS, RB(6, 3.4, 6, 0.1), palaceWallM, [bx, 19.5, 0.4]);
    addWindowRow(PASS, 19.5, 3.42, 2, 2.4, 0.95, 1.35, WHITE_TRIM_M, GLASS_PANE_M, 1); const br = buildCurvedRoof(9.2, 9.2, 2.5, 0x1f4e5f, 0.78); br.position.set(bx, 21.3, 0.4); PASS.add(br); }
  // Đổng Trác's black banners on the battlements
  for (const bx of [-30, -16, 16, 30]) { const b = makeWarBanner("ĐỔNG", "#1f1624", "#c084fc", 2.2); b.position.set(bx, 12.3, 4.4); PASS.add(b); }
  // the pass: steep ridges climbing away on both sides of the wall
  const rockM = makeStoneMat(0x7d7a70, 4, 4, { roughness: 0.9 }), rockM2 = makeStoneMat(0x6c6f66, 4, 4, { roughness: 0.9 });
  const ridge = [[-44, 0, 26, 30], [-60, -8, 30, 46], [-78, -16, 26, 38], [44, 0, 26, 32], [61, -6, 30, 48], [80, -18, 28, 36], [-50, -30, 34, 58], [52, -32, 36, 60]];
  ridge.forEach(([x, z, r, h], i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7, 3), i % 2 ? rockM : rockM2); m.position.set(x, h / 2 - 1, z); m.rotation.y = i * 0.9; m.castShadow = true; m.receiveShadow = true; m.userData.noInk = true; PASS.add(m); });
  PASS.traverse((o) => { if (o.isMesh) { o.receiveShadow = true; o.userData.noInk = true; } });
}
// the coalition avenue: tents, lords' banners and honour guards lining the road from the camp gate to the table
const AVE = new THREE.Group(); dg.add(AVE);
{
  const ar = mulberry(77), lords = [["TÀO", "#1e2a4a"], ["VIÊN", "#713f12"], ["TÔN", "#7a1612"], ["LƯU", "#14532d"], ["KHỔNG", "#4c1d95"], ["HÀN", "#7f1d1d"], ["BÀO", "#0f4c5c"]];
  for (const side of [-1, 1]) {
    for (const z of [22, 16, 10, 3, -4, -11, -18, -25]) { const t = makeTent(ar, { hex: [0xe6d9bd, 0xd6c7ad, 0xcbb994][Math.floor(ar() * 3)], trim: 0x8a2424 }); t.position.set(side * 7.2, 0, z); t.rotation.y = side * P / 2 + (ar() - 0.5) * 0.3; AVE.add(t); }
    [19, 13, 7, 0, -7, -14, -21].forEach((z, i) => { const [txt, bg] = lords[(i + (side > 0 ? 3 : 0)) % lords.length]; const b = makeWarBanner(txt, bg, "#facc15", 1.55); b.position.set(side * 4.5, 0, z); b.rotation.y = side > 0 ? P : 0; AVE.add(b); });
  }
  const car = makeHanCarriage(0xb31919, 0x1d5b6e, 0.95); car.position.set(3.1, 0.05, 6.6); car.rotation.y = P * 0.5; AVE.add(car);
  AVE.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.userData.noInk = true; } });
}
const GUARDS = [["wei", -3.3, 15, P / 2], ["yuan", 3.3, 15, -P / 2], ["shu", -3.3, -13, P / 2], ["han", 3.3, -13, -P / 2]].map(([f, x, z, ry], i) => {
  const a = makeArmy({ faction: f, unit: "spear", rows: 2, cols: 4, spacing: [1.2, 1.3], seed: 20 + i }); a.group.position.set(x, 0, z); a.group.rotation.y = ry; dg.add(a.group); return a; });

// --- Lương Đông / Dương Nhân: ground year signs
const groundSign = (loc, text, z, col, x0 = 0, w0 = 8) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w0, w0 / 4), new THREE.MeshBasicMaterial({ map: labelTex(text, { fg: col, w: 2048, h: 512, size: 300 }), transparent: true, depthWrite: false })); m.rotation.x = -P / 2; m.position.set(x0, loc.heightAt(x0, z) + 0.25, z); loc.group.add(m); m.visible = false; return m; };
const sign190 = groundSign(LOC.luong, "190 · LƯƠNG ĐÔNG", 16, "#fde68a", 2.0, 10.5), sign191 = groundSign(LOC.duong, "191 · DƯƠNG NHÂN", 21, "#fde68a", 1.3, 7.5); sign191.rotation.z = P;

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
const GRASS_HOLES = [[3.5, 6.25, 1.9], [-0.75, 1.0, 0.7], [-1.3, 6.6, 0.8], [0.3, 2.6, 0.45], [3.2, 0.35, 1.0], [4.3, 3.2, 1.1], [3.6, 1.4, 0.9], [1.9, 4.3, 0.95], [3.0, 3.7, 1.1]];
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
  return { group: a.group, set(t, cx, cy, cz, r, w, a0, walk = 1, dirO = 0) { a.group.visible = true;
    for (let k = 0; k < n; k++) { const ang = a0 + (k / n) * P * 2 + w * t, x = cx + Math.cos(ang) * r, z = cz + Math.sin(ang) * r, dir = dirO || Math.sign(w) || 1;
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
let SHAKE = 0, MARKER_AUTO = 0;
const shake = (amp) => { SHAKE = Math.max(SHAKE, amp); };
const flash = (a, rgb = "255,248,230") => (elFlash.style.background = `rgba(${rgb},${clamp(a)})`);
const popK = (age) => (age < 0 ? 0 : age < 0.12 ? 0.6 + 0.5 * (age / 0.12) : age < 0.2 ? 1.1 - 0.1 * ((age - 0.12) / 0.08) : 1);
const tkZ = (t) => lerp(0, 26, clamp((t - LT(5)) / (LT(6) - LT(5))));

// ---------------------------------------------------------------- shots (absolute seconds, timed to the voice lines)
// v2: characters are continuous functions of t inside each camera segment, so EPISODE_DIRECTOR paths can run across beats.
const SH = [];
const shot = (t0, t1, loc, time, look, fn) => SH.push({ t0, t1, loc, time, look, fn });
const lerpArm = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

// ===== SEGMENT A — the novel (ink): flycam to the Big Hero, hero shot, freeze, the board =====
const qvZ = (t) => Math.min(-6.2 + 2.2 * t, 4.43);
function novelCamp(t, L) {
  updSteam(t, t < LT(1) || t > LT(1) + 1.6); GUARDS.forEach((a) => a.update(t));
  place(huaxiong, L, -1.4, -7.6, 0.4); huaxiong.applyKnockdown(1); huaxiong.setFace("shock"); huaxiong.hatGroup.visible = false;
  HELM.visible = true; const hk = easeOut(clamp((t - 2.35) / 2.3)), hz = lerp(-6.9, 2.6, hk); HELM.position.set(lerp(-1.1, -0.35, hk), 0.24, hz); HELM.rotation.set(P / 2, 0, -hz * 2.6);
}
// A0 + A1: one shot function 0 → LT2 (the camera does the cutting)
shot(0, LT(2), "doanh", "day", "ink_wash", (u, t, L) => { novelCamp(t, L);
  place(guanyu, L, 0.4, qvZ(t), 0); guanyu.setFace("cold_glare");
  if (t < LT(1)) guanyu.applyWalk(t * 6.5, 0.9); else { guanyu.resetPose(); guanyu.setFace(t < LT(1) + 0.57 ? "deadpan" : "shock"); }
  if (t >= LT(1) && t < LT(1) + 0.12) flash((1 - (t - LT(1)) / 0.12) * 0.8);
  const tb = LT(1) + 1.35 + 0.5; setBoard(t < tb ? 0 : 1); const age = t - tb; if (age > 0 && age < 0.25) shake(0.035 * (1 - age / 0.25), t); });

// ===== SEGMENT B — history: Tôn Kiên (Dương Nhân, bright) → K1 through the red scarf → one year earlier (Lương Đông) =====
const ARMS_A = [[-0.2, -0.16, -0.02], [-0.1, -0.06, 0.1], [0.2, -0.16, -0.02], [0.1, -0.06, 0.1]], ARMS_B = [[-0.2, -0.16, -0.02], [-0.1, -0.06, 0.1], [0.12, -0.16, 0.06], [0.28, -0.32, 0.06]];
shot(LT(2), LT(3), "duong", "day", "bright", (u, t, L) => { place(tkFoot, L, 0, 4, 0.12); tkFoot.resetPose();
  const kq = ease(clamp((t - LT(2) - 2.25) / 0.3)); tkFoot.setArms(...lerpArm(ARMS_A.flat(), ARMS_B.flat(), kq).reduce((a, v, i) => (i % 3 ? a[a.length - 1].push(v) : a.push([v]), a), []));
  tkFoot.setFace(t < LT(2) + 2.25 ? "cold_glare" : "deadpan"); scarfOn(tkFoot); flutter(t, 0.5);
  army(wuSpear, L, 0, -2.5, 0, t); army(dongSpear, L, 0, -30, 0, t); flash((1 - clamp((t - LT(2)) / 0.1)) * 0.9);
  if (t >= LT(2) + 2.25) { place(kidQuan, L, 0.75, 4.35, -0.12); kidQuan.root.scale.setScalar(0.6 * Math.max(0.05, popK(t - LT(2) - 2.25))); kidQuan.resetPose();
    kidQuan.setArms([-0.1, -0.24, 0.02], [-0.14, -0.48, 0.08], [0.16, 0.06, 0.04], [0.2, 0.3 + Math.sin(t * 12) * 0.05, 0.04]); kidQuan.setFace("deadpan");
    if (t < LT(3) - 0.75) showTag("TÔN QUYỀN", V(L.x + 0.45, 1.72, 4.35), 0.95, "#fde68a", popK(t - LT(2) - 2.45)); } });
shot(LT(3), LT(5), "luong", "overcast", "steel_cold", (u, t, L) => { place(tkFoot, L, 0, 0, 0); tkFoot.resetPose(); scarfOn(tkFoot); flutter(t, 0.8);
  tkFoot.setFace(t < LT(3) + 2.1 ? "deadpan" : "panic"); if (t > LT(3) + 2.1) tkFoot.headPivot.rotation.y = Math.sin((t - LT(3)) * 4) * 0.5;
  const h = headTop(tkFoot).y;
  if (t > LT(3) + 1.0 && t < LT(3) + 2.2) showTag("1 NĂM TRƯỚC", V(L.x + 0.08, h + 0.62, 0), 1.3, "#fde68a", popK(t - LT(3) - 1.0));
  if (t > LT(3) + 2.25 && t < LT(4) + 0.6) showMarker(t, 0.55, popK(t - LT(3) - 2.25));
  if (t >= LT(4)) { const k = (t - LT(4)) / (LT(5) - LT(4)); sign190.visible = true;
    army(wuRout, L, -6.5, lerp(3, 10, k), 0, t * 2.4); army(dongCav2, L, -2, lerp(-26, -14, k), 0, t); army(dongCav, L, 14, lerp(-20, -10, k), -0.3, t); dustAt(L, 0, lerp(-18, -9, k), 0.28); } });

// ===== SEGMENT C — the chase (one 10 s R9 tracking path in Tôn Kiên's moving frame), then the escape =====
const zChase = (t) => (t - LT(5)) * 5.4;
const HAND0 = LT(6) + 0.22 * (LT(7) - LT(6)), HAND1 = LT(6) + 0.72 * (LT(7) - LT(6));
shot(LT(5), LT(7) + 2.4, "luong", "overcast", "steel_cold", (u, t, L) => {
  const z = zChase(t), fu = clamp((t - LT(7)) / 2.4), k = ease(fu);
  const xT = -7 * k, xZ = 1.7 + 3 * k, zZ = z + 0.4 + fu * 4;
  ride(hTK, L, xT, z, -0.9 * Math.sin(P * clamp(fu * 1.4)), t); ride(hZM, L, xZ, zZ, 0.2 * k, t + 0.21);
  const lx = lerp(-1.7, xZ - 1.4, k), lz = lerp(z - 6.5, zZ - 6.5, k); ride(hDL, L, lx, lz, 0.05 + 0.2 * k, t + 0.3); dlRide.setFace("cold_glare"); dlRide.setArms(REINS[0], REINS[1], [0.18, 0.12, 0.2], [0.14, 0.32, 0.5]);
  army(dongCav, L, lerp(0.5, xZ, k), lerp(z - 11, zZ - 11, k), 0.2 * k, t); dustAt(L, lerp(0.5, xZ, k), lerp(z - 12, zZ - 12, k), 0.24);
  const kk = ease(clamp((t - HAND0) / (HAND1 - HAND0)));
  if (t < HAND0) { scarfOn(tkRide); tkRide.setFace(t < LT(6) ? "panic" : "cold_glare"); zmRide.setFace("deadpan"); }
  else if (t >= HAND1) { scarfOn(zmRide); tkRide.setFace("smirk"); zmRide.setFace(t > LT(7) ? "panic" : t > LT(6) + 0.88 * (LT(7) - LT(6)) ? "deadpan" : "shock"); }
  else { const a = headTop(tkRide), b = headTop(zmRide); const p = a.clone().lerp(b, kk); p.y += Math.sin(P * kk) * 0.55; scarfWorld(p); SCARF.rotation.z = -kk * P * 2; tkRide.setFace("smirk"); zmRide.setFace("shock");
    tkRide.setArms(REINS[0], REINS[1], [0.2, 0.1 + 0.1 * Math.sin(P * kk), 0.12], [0.22 + kk * 0.3, 0.36, 0.2]); }
  flutter(t, 1.2);
  if (t > LT(5) + 2.0) MARKER_AUTO = Math.max(0.001, popK(t - LT(5) - 2.0)); });
shot(LT(7) + 2.4, LT(8), "luong", "overcast", "steel_cold", (u, t, L) => { const z = lerp(58, 66, u); ride(hTK, L, -14, z, -0.15, t); tkRide.setFace("smirk"); tkRide.hatGroup.visible = true;
  army(dongCav, L, 10, z - 2, 0.25, t); dustAt(L, 9, z - 4, 0.2);
  cam(L, [-12.8, 1.0, z + 5.6], [-14, 2.0, z], [-12.4, 1.1, z + 4.8], [-14, 2.0, z], u, 46, 44, -0.06, t); });

// ===== SEGMENT D — the burnt pillar: one 8.6 s path from the run to the over-pillar shot, then crash zoom + deadpan hold =====
const HANG0 = LT(8) + 1.7, DIVE0 = LT(8) + 3.6, RING1 = LT(9) + 1.9, RYH = Math.atan2(-0.62, -0.72) + P * 2;
const ringAng = (t, w1, w2) => w1 * (clamp(t, LT(9), RING1) - LT(9)) + w2 * (clamp(t, RING1, LT(10)) - RING1);
const pilTop = (L) => V(L.x + PIL_TOP.x, PIL_TOP.y, PIL_TOP.z);
function zuMaoField(t, L) {
  if (t < HANG0) { const k = (t - LT(8)) / 1.7; place(zmFoot, L, lerp(1.6, 0.62, k), lerp(11, 2.72, k), P - 0.12); zmFoot.applyCharge(t * 9); zmFoot.setFace("panic"); scarfOn(zmFoot); }
  else if (t < DIVE0) { const u = (t - HANG0) / (DIVE0 - HANG0); place(zmFoot, L, 0.62, 2.72, lerp(P - 0.12, RYH, ease(clamp(u / 0.18)))); zmFoot.resetPose(); zmFoot.setFace("panic"); if (zmFoot.gear.right) zmFoot.gear.right.visible = false;
    const k = ease(clamp((u - 0.15) / 0.5)); zmFoot.setArms([-0.16, 0.05, 0.2], [-0.12, 0.32 * (1 - k) + 0.1, 0.36], [0.16, 0.05 + 0.1 * k, 0.2], [0.12, 0.36, 0.34]);
    if (k <= 0) scarfOn(zmFoot); else { const a = headTop(zmFoot), p = a.lerp(pilTop(L), k); p.y += Math.sin(P * k) * 0.25; scarfWorld(p); } }
  else { const u = (t - DIVE0) / (LT(9) - DIVE0), m = clamp(u / 0.4); scarfWorld(pilTop(L)); if (zmFoot.gear.right) zmFoot.gear.right.visible = false;
    if (u < 0.4) { place(zmFoot, L, lerp(0.62, 1.9, m), lerp(2.72, 4.3, m), lerp(RYH, 0.68 + P * 2, ease(clamp(m * 3)))); zmFoot.applyCharge(t * 9); zmFoot.setFace("panic"); }
    else { place(zmFoot, L, 1.9, 4.3, lerp(0.68, P * 0.62, ease(clamp((u - 0.4) / 0.2)))); zmFoot.applyKnockdown(easeOut(clamp((u - 0.4) / 0.3))); zmFoot.setFace(u < 0.75 ? "panic" : "deadpan"); } }
}
shot(LT(8), LT(10), "co", "day", "bright", (u, t, L) => {
  if (t < LT(9)) zuMaoField(t, L);
  else { scarfWorld(pilTop(L)); place(zmFoot, L, 1.9, 4.3, P * 0.62); zmFoot.applyKnockdown(1); zmFoot.setFace("deadpan"); if (zmFoot.gear.right) zmFoot.gear.right.visible = false; }
  flutter(t, t < DIVE0 ? 0.8 : 0.4);
  const y0 = hy(L, 0, 2);
  if (t < LT(9)) { army(dongCav, L, 1, lerp(30, 19, clamp((t - LT(8)) / (LT(9) - LT(8)))), P, t); dustAt(L, 1, lerp(28, 17, clamp((t - LT(8)) / (LT(9) - LT(8)))), 0.18); }
  else { const kr = ease(clamp((t - LT(9)) / 1.9)), walk = t < RING1 ? 1 : 0.3;
    ring1.set(t, L.x, y0, 2, lerp(22, 8.5, kr), 0, ringAng(t, 0.45, 0.1), walk, 1); ring2.set(t, L.x, y0, 2, lerp(19, 6.2, kr), 0, 0.4 + ringAng(t, -0.55, -0.12), walk, -1);
    const n = 1 + Math.min(2, Math.floor(((t - LT(9)) / 1.9) * 3)); if (t < RING1 + 0.15) showTag(`VÒNG ${n}`, V(L.x, PIL_TOP.y + 2.6, 2), 3.6, "#fde68a", popK(t - LT(9) - (n - 1) * 1.9 / 3));
    const z = t < RING1 ? 7.6 : lerp(7.6, 4.6, (t - RING1) / (LT(10) - RING1)); place(dlFoot, L, 0.45, z, P);
    if (t < RING1) { dlFoot.resetPose(); dlFoot.setFace("cold_glare"); } else { dlFoot.applyWalk(t * 3, 0.45); dlFoot.torso.rotation.x = 0.32; dlFoot.setFace("cold_glare"); } } });
const ringStill = (L) => { const y0 = hy(L, 0, 2); ring1.set(0, L.x, y0, 2, 8.5, 0, ringAng(LT(10), 0.45, 0.1), 0, 1); ring2.set(0, L.x, y0, 2, 6.2, 0, 0.4 + ringAng(LT(10), -0.55, -0.12), 0, -1); };
shot(LT(10), LT(10) + 1.4, "co", "day", "bright", (u, t, L) => { scarfWorld(pilTop(L)); DRIFT = 0.5; ringStill(L);
  place(dlFoot, L, 0.45, 4.6, P); dlFoot.resetPose(); dlFoot.torso.rotation.x = u < 0.35 ? 0.32 : 0; dlFoot.setFace(u < 0.35 ? "cold_glare" : "shock");
  const h = headTop(dlFoot).y; const z = easeOut(clamp((u - 0.35) / 0.15));
  cam(L, [0.3, h - 0.2, 2.6], [0.45, h - 0.32, 4.6], [0.3, h - 0.2, 2.6], [0.45, h - 0.32, 4.6], 0, lerp(42, 26, z)); });
shot(LT(10) + 1.4, LT(11), "co", "day", "bright", (u, t, L) => { scarfWorld(pilTop(L)); DRIFT = 0; ringStill(L);
  place(dlFoot, L, 0.95, 3.4, -P * 0.75); dlFoot.resetPose(); dlFoot.setFace("shock");
  place(zmFoot, L, 1.9, 4.3, P * 0.62); zmFoot.applyKnockdown(1); zmFoot.setFace("smirk"); if (zmFoot.gear.right) zmFoot.gear.right.visible = false;
  showMarker(t, 0.6); cam(L, [-1.3, 1.45, 6.6], [0.15, 1.35, 2.3], [-1.3, 1.45, 6.6], [0.15, 1.35, 2.3], 0, 44); });

// ===== SEGMENT E — Dương Nhân (golden): crane down into the charge, the strike, K4 banner wipe to the empty camp =====
const zCharge = (t) => 24 - (t - LT(11)) * 5.7;
shot(LT(11), LT(12), "duong", "day", "golden_epic", (u, t, L) => { const z = zCharge(t); flash((1 - clamp((t - LT(11)) / 0.1)) * 0.7);
  if (t < LT(11) + 2.4) sign191.visible = true;
  ride(hTK, L, 0, z, P, t, "gallop", 1.9); tkRide.setFace("angry"); scarfOn(tkRide); flutter(t, 1.2); tkRide.setArms(REINS[0], REINS[1], [0.2, 0.1, 0.1], [0.16, 0.42, 0.28]);
  army(wuCav, L, 0, z + 4.5, P, t); dustAt(L, 0, z + 6, 0.24); army(wuSpear, L, -11, 16, P, t); army(dongSpear, L, 0, -20, 0, t); army(dongCav2, L, 18, -22, -0.2, t);
  if (t > LT(11) + 2.6) shake(0.015, t); });
shot(LT(12), LT(13), "duong", "day", "golden_epic", (u, t, L) => { place(tkFoot, L, 0, 0, P); tkFoot.resetPose(); tkFoot.applyMeleeStrike(clamp(u * 1.25)); tkFoot.setFace("angry"); scarfOn(tkFoot); flutter(t, 0.8);
  place(huaxiong, L, 0, -1.7, 0); huaxiong.resetPose(); huaxiong.hatGroup.visible = true; if (u < 0.45) { huaxiong.applyParry(0.6); huaxiong.setFace("angry"); } else { huaxiong.applyKnockdown(easeOut(clamp((u - 0.45) / 0.35))); huaxiong.setFace("shock"); }
  army(dongSpear, L, 0, -14, 0, t); army(wuSpear, L, 0, 12, P, t);
  if (u > 0.42 && u < 0.62) { spark.visible = true; spark.position.set(L.x, 1.6, -0.95); spark.scale.setScalar(0.5 + (u - 0.42) * 3); flash((0.62 - u) * 4); shake(0.06, t); } });
const TB2 = LT(13) + 1.5 + 0.35 * (LT(14) - LT(13) - 1.5);
shot(LT(13), LT(14), "doanh", "day", "bright", (u, t, L) => { updSteam(t); GUARDS.forEach((a) => a.update(t));
  place(guanyu, L, 1.4, 8.8, 0.3); guanyu.resetPose(); guanyu.headPivot.rotation.y = Math.sin(t * 3) * 0.6; guanyu.setFace("deadpan");
  if (t < LT(13) + 1.8) { qmark.visible = true; qmark.position.set(L.x + 1.4, 3.5 + Math.sin(t * 5) * 0.08, 8.8); qmark.scale.setScalar(1.3 * popK(t - LT(13) - 0.15)); }
  setBoard(t < TB2 ? 1 : 2); const age = t - TB2; if (age > 0 && age < 0.25) shake(0.035 * (1 - age / 0.25), t); });

// ===== SEGMENT F — the cup (ink) → Tôn Kiên takes it, pull back to the Big Hero =====
shot(LT(14), LT(14) + 2.0, "doanh", "day", "ink_wash", (u, t, L) => { updSteam(t); flash((1 - clamp(u / 0.12)) * 0.8); setBoard(2);
  showTag("TIỂU THUYẾT", V(L.x + 0.3, 1.07, 6.18), 0.22, "#ef4444", popK(t - LT(14) - 0.75)); });
shot(LT(14) + 2.0, DUR + 0.5, "doanh", "day", "golden_epic", (u, t, L) => { setBoard(2); GUARDS.forEach((a) => a.update(t)); place(tkFoot, L, 0.2, 5.25, 0); tkFoot.resetPose(); tkFoot.setFace(u < 0.3 ? "deadpan" : "smirk"); scarfOn(tkFoot); flutter(t, 0.4); if (tkFoot.gear.right) tkFoot.gear.right.visible = false;
  const k1 = ease(clamp(u / 0.25)), k2 = ease(clamp((u - 0.25) / 0.25));
  tkFoot.setArms([-0.1, -0.24, 0.02], [-0.14, -0.48, 0.08], [0.14, lerp(-0.2, -0.02, k2), lerp(0.1, 0.16, k2)], [lerp(0.1, 0.06, k2), lerp(-0.4, 0.2, k2), lerp(0.42, 0.22, k2)]);
  if (k1 > 0.98) { tkFoot.root.updateMatrixWorld(true); const hp = tkFoot.armR.hand.getWorldPosition(new THREE.Vector3()); CUP.position.set(hp.x - L.x, hp.y - 0.05, hp.z); updSteam(t, false); } else updSteam(t); });

// ---------------------------------------------------------------- EPISODE CAMERA DIRECTOR (camDirector.js; transition codes from transitions-guide.md)
const _FM = new THREE.Matrix4();
const fLoc = (id) => () => _FM.makeTranslation(LOC[id].x, 0, 0);
const capC = (id) => { SCARF.updateWorldMatrix(true, true); return SCARF.children[0].getWorldPosition(new THREE.Vector3()).sub(V(LOC[id].x, 0, 0)); };
const SCARF_N = V(0, 0.45, 0.89).normalize();
const scarfP = (id) => () => capC(id).addScaledVector(SCARF_N, 0.305 + 0.075), scarfL = (id) => () => capC(id);
const hdL = (dx, dy, dz) => () => headTop(tkFoot).sub(V(LOC.luong.x, 0, 0)).add(V(dx, dy, dz));
const zmRun = (dx, y, dz) => (t) => { const k = clamp((t - LT(8)) / 1.7); return V(lerp(1.6, 0.62, k) + dx, y, lerp(11, 2.72, k) + dz); };
const zmDive = (e) => (t) => { const u = clamp((t - DIVE0) / (LT(9) - DIVE0)), p = zmFoot.root.position;
  const trk = V(p.x - LOC.co.x + e, lerp(1.45, 0.42, clamp((u - 0.35) / 0.4)), p.z); return V(0.3, 1.75, 2.35).lerp(trk, ease(clamp(u / 0.3))); };
const seg = (loc, o) => ({ path: makePath({ frame: fLoc(loc), ...o }) });
const EPISODE_DIRECTOR = makeDirector([
  // A0  flycam dive over the coalition avenue toward the Big Hero (Tỵ Thủy Quan) — hard cut at 2.35 s
  seg("doanh", { t0: 0, t1: 2.35, ease: "in2", pos: [[0.8, 30, 52], [0.6, 19, 38], [0.7, 9.5, 24.5], [1.0, 4.6, 15.8]], look: [[0, 9, -48], [0, 7.5, -34], [0, 5, -14], [0, 3.6, -4]], fov: [56, 52, 48, 46], roll: [-0.07, -0.04, -0.02, 0] }),
  // A1a 3/4 street-level hero: cup in the foreground, Quan Vũ striding in, the gate looming behind; tilt down onto his face
  seg("doanh", { t0: 2.35, t1: LT(1), ease: "out2", pos: [[1.9, 0.6, 9.6], [1.0, 0.78, 8.3], [0.2, 1.05, 7.4]], look: [[0.6, 3.4, -8], [0.3, 2.3, -1], [0.4, 1.75, 4.4]], fov: [50, 46, 42], roll: [-0.05, -0.02, 0] }),
  // A1b freeze + crash zoom ("Chỉ có một vấn đề")
  seg("doanh", { t0: LT(1), t1: LT(1) + 1.35, drift: 0, ease: (u) => (u < 0.42 ? 0 : EASE.out(clamp((u - 0.42) / 0.18))), pos: [[0.2, 1.05, 7.4], [0.2, 1.05, 7.38]], look: [[0.4, 1.75, 4.4], [0.4, 1.76, 4.4]], fov: [42, 22] }),
  // A1c R8 whip-zoom out onto the story board as the stamp lands
  seg("doanh", { t0: LT(1) + 1.35, t1: LT(2), ease: "inout", pos: [[0.2, 1.05, 7.4], [0.0, 1.5, 8.5], [-0.35, 1.78, 9.1]], look: [[0.4, 1.75, 4.4], [-1.2, 1.76, 3.9], [-2.4, 1.75, 3.4]], fov: [22, 34, 40], roll: [0, 0.03, 0] }),
  // B1a K7 → Dương Nhân: low hero on Tôn Kiên, drift to the kid
  seg("duong", { t0: LT(2), t1: LT(2) + 3.0, pos: [[1.4, 0.45, 8.4], [1.6, 0.8, 7.9], [0.9, 1.15, 7.6], [0.4, 1.3, 7.5]], look: [[0, 1.95, 4], [0.02, 1.9, 4], [0.2, 1.6, 4.1], [0.3, 1.45, 4.1]], fov: [46, 44, 42, 40], roll: [0.05, 0.03, 0.01, 0] }),
  // B1b K1 push into the red scarf until it fills the frame
  seg("duong", { t0: LT(2) + 3.0, t1: LT(3), ease: "in2", drift: 0.3, pos: [[0.4, 1.3, 7.5], [0.22, 1.85, 5.9], scarfP("duong")], look: [[0.3, 1.45, 4.1], [0.12, 1.75, 4.05], scarfL("duong")], fov: [40, 40] }),
  // B2a …and out of the same scarf one year earlier (Lương Đông)
  seg("luong", { t0: LT(3), t1: LT(4), ease: "out2", drift: 0.5, pos: [scarfP("luong"), hdL(0.25, 0.1, 1.25), hdL(0.7, -0.15, 3.6), hdL(0.8, -0.2, 4.3)], look: [scarfL("luong"), hdL(0, -0.1, 0), hdL(0, -0.3, 0), hdL(0, -0.32, 0)], fov: [40, 42, 44, 44] }),
  // B2b crane up to the routed field
  seg("luong", { t0: LT(4), t1: LT(5), pos: [hdL(0.8, -0.2, 4.3), [3, 6, 13], [5.5, 13, 24], [6, 17, 31]], look: [hdL(0, -0.32, 0), [0, 0.6, 3], [0, 0, 5.5], [0, 0, 6.2]], fov: [44, 48, 50, 50], roll: [0, 0.02, 0.04, 0.04] }),
  // C1 R9 tracking in Tôn Kiên's frame: at the lens → round to his left flank (cavalry and leader on his tail)
  { path: makePath({ t0: LT(5), t1: LT(6), frame: (t) => _FM.makeTranslation(LOC.luong.x, 0, zChase(t)),
      pos: [[-1.0, 1.9, 6.8], [-2.6, 2.1, 5.9], [-4.2, 2.2, 3.8], [-5.1, 2.15, 2.3], [-5.4, 2.1, 1.6]], look: [[0, 1.9, 0], [0.15, 1.9, 0], [0.4, 1.9, 0], [0.7, 1.9, 0], [0.9, 1.9, 0]], fov: [48, 46, 44, 42], roll: [0.03, 0.02, 0.02, 0.03] }) },
  // C2 locked side tracking for the hand-over
  { path: makePath({ t0: LT(6), t1: LT(7), ease: "linear", frame: (t) => _FM.makeTranslation(LOC.luong.x, 0, zChase(t)),
      pos: [[-5.4, 2.1, 1.6], [-5.3, 2.05, 1.4], [-5.2, 2.0, 1.2]], look: [[0.9, 1.9, 0], [0.9, 1.9, 0.05], [0.9, 1.9, 0.1]], fov: [42, 42], roll: [0.03, 0.03] }) },
  // C3 crane up to top-down: the cavalry forks after the red scarf
  { path: makePath({ t0: LT(7), t1: LT(7) + 2.4, frame: (t) => _FM.makeTranslation(LOC.luong.x, 0, zChase(t)),
      pos: [[-5.2, 2.0, 1.2], [-5.5, 7, 7], [-3, 18, 13], [-1.5, 30, 16]], look: [[0.9, 1.9, 0.1], [0, 1.2, 3], [-1.2, 0.3, 5], [-1.5, 0, 6]], fov: [42, 46, 50, 52], roll: [0.03, 0, 0, 0] }) },
  // D1 K7 → the pillar: track Tổ Mậu's run, arc round as he hangs the scarf, drop into the grass, rise and orbit the rings, descend behind the pillar
  seg("co", { t0: LT(8), t1: HANG0, ease: "linear", pos: [zmRun(2.0, 2.0, 5.0), zmRun(2.4, 1.8, 3.5)], look: [zmRun(-0.3, 1.35, -2.4), zmRun(-0.27, 1.6, -0.12)], fov: [46, 44] }),
  seg("co", { t0: HANG0, t1: DIVE0, pos: [[3.0, 1.8, 6.2], [3.7, 1.75, 3.0], [3.3, 1.7, 0.7]], look: [[0.35, 1.6, 2.6], [0.3, 1.7, 2.4], [0.3, 1.75, 2.35]], fov: [44, 42] }),
  seg("co", { t0: DIVE0, t1: LT(9), pos: [[3.3, 1.7, 0.7], [3.9, 1.25, 2.9], [4.3, 0.75, 5.2]], look: [zmDive(0), zmDive(0.001)], fov: [42, 46, 46], roll: [0, 0.03, 0.04] }),
  seg("co", { t0: LT(9), t1: RING1, pos: [[4.3, 0.75, 5.2], [5.5, 2.5, 10.0], [7.0, 6.5, 12.5], [10.2, 7.5, 9.6], [11.5, 7.5, 4.8]], look: [zmDive(0), [0.9, 0.7, 3.2], [0.1, 0.6, 2.2], [0.02, 0.6, 2.1], [0.03, 0.6, 2.1]], fov: [46, 48, 48], roll: [0.02, 0, 0] }),
  seg("co", { t0: RING1, t1: LT(10), pos: [[11.5, 7.5, 4.8], [9.6, 6.2, 5.2], [7.6, 5.1, 5.4], [6.4, 4.6, 5.4]], look: [[0.03, 0.6, 2.1], [0.1, 0.9, 2.8], [0.2, 1.05, 3.2], [0.2, 1.1, 3.4]], fov: [48, 47, 46, 46] }),
  // E1 K7 → Dương Nhân: crane down over both armies into a hoof-level R9 tracking shot on the charge (in Tôn Kiên's frame)
  { path: makePath({ t0: LT(11), t1: LT(12), frame: (t) => _FM.makeTranslation(LOC.duong.x, 0, zCharge(t)),
      pos: [[1.2, 12, -15], [1.5, 7, -11.5], [1.8, 3, -8], [1.9, 1.25, -6.6], [1.6, 1.35, -5.6]], look: [[0, 0.5, 1], [0, 1.0, 0.5], [0, 1.6, 0], [0, 2.0, 0], [0.02, 2.1, 0]], fov: [50, 49, 47, 46, 48], roll: [0, 0, 0.02, 0.04, 0.04] }) },
  // E2 the strike: behind Hoa Hùng's shoulder (parry) → hard cut side-on (knockdown + spark)
  seg("duong", { t0: LT(12), t1: LT(12) + 0.75, pos: [[-1.9, 1.35, -5.6], [-1.7, 1.35, -5.3]], look: [[0.25, 1.45, 0], [0.3, 1.5, 0]], fov: [42, 40], roll: [-0.04, -0.04] }),
  seg("duong", { t0: LT(12) + 0.75, t1: LT(13), pos: [[6.2, 1.15, -0.95], [5.6, 1.2, -0.7]], look: [[0, 1.3, -0.85], [0, 1.3, -0.8]], fov: [44, 42], roll: [0.05, 0.05] }),
  // E3 K4 banner wipe → the empty camp: Quan Vũ alone, glide into the board (R8) as Tôn Kiên ✓ is added
  seg("doanh", { t0: LT(13), t1: LT(14), pos: [[4.4, 4.0, 16.8], [1.2, 2.8, 14.2], [-0.6, 2.0, 11.0], [-0.35, 1.78, 9.1]], look: [[1.4, 1.6, 8.8], [-0.4, 1.65, 6.8], [-2.1, 1.74, 4.0], [-2.4, 1.75, 3.4]], fov: [46, 44, 41, 40] }),
  // F1 K7 → the warm cup in ink, the Big Hero soft behind it
  seg("doanh", { t0: LT(14), t1: LT(14) + 2.0, drift: 0, pos: [[0.08, 1.01, 7.3], [0.08, 1.01, 7.29]], look: [[0.28, 0.99, 6.18], [0.28, 0.99, 6.18001]], fov: [38, 38], roll: [0.02, 0.02] }),
  // F2 Tôn Kiên takes the cup; crane back and up to reveal Tỵ Thủy Quan again
  seg("doanh", { t0: LT(14) + 2.0, t1: DUR + 0.5, pos: [[0.65, 1.55, 7.7], [1.2, 2.2, 9.6], [2.2, 4.0, 14.5]], look: [[0.2, 1.45, 5.4], [0, 2.2, 0], [-0.3, 4.5, -20]], fov: [42, 46, 52], roll: [0.02, 0.01, 0] }),
]);

// K4 foreground wipe: a Wu war banner sweeps across the lens (attached to the camera); the set switches at full cover
const wipeTex = (() => { const c = document.createElement("canvas"); c.width = 640; c.height = 540; const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 640, 0); g.addColorStop(0, "#5c0f0c"); g.addColorStop(0.5, "#a3201a"); g.addColorStop(1, "#6e130f"); x.fillStyle = g; x.fillRect(0, 0, 640, 540);
  for (let i = 0; i < 7; i++) { x.fillStyle = `rgba(0,0,0,${0.08 + (i % 2) * 0.06})`; x.fillRect(i * 92 + 30, 0, 26, 540); }
  x.fillStyle = "#2a1a10"; x.fillRect(0, 0, 34, 540); x.fillStyle = "#facc15"; x.font = "900 40px Nunito, DejaVu Sans, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("TÔN", 330, 273); x.strokeStyle = "#facc15"; x.lineWidth = 5; x.strokeRect(285, 240, 90, 66);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const WIPE = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.42), new THREE.MeshBasicMaterial({ map: wipeTex, transparent: true, opacity: 1, depthTest: false, depthWrite: false, fog: false, toneMapped: false }));
WIPE.renderOrder = 50; WIPE.position.set(0, 0, -0.3); camera.add(WIPE); WIPE.visible = false;
const WIPE_T = LT(13);
const updWipe = (t) => { const k = (t - (WIPE_T - 0.15)) / 0.3; WIPE.visible = k > 0 && k < 1; WIPE.position.x = 0.45 - 0.9 * k; WIPE.rotation.z = 0.06; };

// ---------------------------------------------------------------- per-frame
function setTime(t) {
  const s = SH.find((x) => t >= x.t0 && t < x.t1) || SH[SH.length - 1]; const u = clamp((t - s.t0) / (s.t1 - s.t0));
  const L = LOC[s.loc];
  for (const [, l] of world) l.group.visible = l === L;
  ALLC.forEach((c) => { c.root.visible = false; c.shadow.visible = false; c.resetPose(); c.torso.rotation.set(0, 0, 0); c.headPivot.rotation.set(0, 0, 0); c.hatGroup.visible = true; if (c.gear.right) c.gear.right.visible = true; });
  HORSES.forEach((h) => { h.root.visible = false; h.shadow.visible = false; h.stand(); });
  ARMIES.forEach((a) => (a.group.visible = false)); ring1.group.visible = false; ring2.group.visible = false;
  dust.obj.visible = false; sign190.visible = false; sign191.visible = false; HELM.visible = false; marker.visible = false; tag.visible = false; qmark.visible = false; spark.visible = false; SCARF.visible = false; scene.add(SCARF);
  CUP.position.copy(CUP_HOME); setBoard(0); elFlash.style.background = "rgba(0,0,0,0)"; camera.up.set(0, 1, 0); DRIFT = 1; SHAKE = 0; MARKER_AUTO = 0;
  // look + lighting
  const LK = applyLook(s.look, { renderer, grade, bloom }), Pt = TIME_PRESETS[s.time] || TIME_PRESETS.day, sk = (LK.sky && LK.sky[s.time]) || SKY[s.time] || SKY.day;
  PAL.skyTop.set(sk[0]); PAL.horizon.set(sk[1]); sky.material.uniforms.uCl.value = 1; sky.position.set(L.x, 0, 0); sky.visible = true;
  scene.background.set(sk[1]); scene.fog.color.setHex(Pt.fog).lerp(new THREE.Color(sk[1]), 0.5); scene.fog.near = Pt.fogNear * LK.fogMul; scene.fog.far = Pt.fogFar * LK.fogMul;
  sunDir.set(...Pt.sunOff).normalize(); sun.color.setHex(Pt.sun); if (LK.sunTint) sun.color.lerp(new THREE.Color(LK.sunTint), 0.5); sun.intensity = Pt.sunI * LK.sunMul * (s.time === "overcast" ? 1.5 : 1);
  hemi.color.setHex(Pt.hemiSky); hemi.groundColor.setHex(Pt.hemiGnd).lerp(hemi.color, 0.5); hemi.intensity = Pt.hemiI * 2.3 * LK.hemiMul;
  s.fn(u, t, L);
  const dir = window.__dbgCam ? null : EPISODE_DIRECTOR.evaluate(t);
  if (dir) { camera.position.copy(dir.pos); camera.up.set(0, 1, 0); camera.lookAt(dir.look); if (dir.roll) camera.rotateZ(dir.roll); camera.fov = dir.fov; }
  if (window.__dbgCam) { camera.position.set(...window.__dbgCam.pos); camera.up.set(0, 1, 0); camera.lookAt(...window.__dbgCam.look); camera.fov = window.__dbgCam.fov || 46; }
  if (SHAKE > 0) { camera.position.x += Math.sin(t * 53) * SHAKE; camera.position.y += Math.sin(t * 61 + 1) * SHAKE; }
  updWipe(t);
  camera.aspect = W / H; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd); const focus = camera.position.clone().addScaledVector(fwd, 14); focus.y = 0;
  sun.position.copy(focus).addScaledVector(sunDir, 90); sun.target.position.copy(focus); sun.target.updateMatrixWorld();
  scene.fog.near = Math.max(scene.fog.near, 24); scene.fog.far = Math.max(scene.fog.far, 120);
  if (L === LOC.doanh) { scene.fog.near = Math.max(scene.fog.near, 75); scene.fog.far = Math.max(scene.fog.far, 360); }
  if (MARKER_AUTO) { SCARF.updateWorldMatrix(true, false); const dd = camera.position.distanceTo(SCARF.getWorldPosition(new THREE.Vector3())); showMarker(t, clamp(dd * 0.085, 0.55, 2.0), MARKER_AUTO); }
  if (L.update) L.update(t, camera);
  if (dust.obj.visible) dust.update(t);
  scene.updateMatrixWorld(); grade.uniforms.uTime.value = t;
  updateCaptions(t);
  composer.render();
}
window.__fontsReady = document.fonts.load('900 64px "Nunito"', "Hoa Hùng Tôn Kiên ẩ ố ư").then(() => document.fonts.ready).then(() => { marker.material.map = drawMarker(); marker.material.needsUpdate = true; sign190.material.map = labelTex("190 · LƯƠNG ĐÔNG", { fg: "#fde68a", w: 2048, h: 512, size: 300 }); sign191.material.map = labelTex("191 · DƯƠNG NHÂN", { fg: "#fde68a", w: 2048, h: 512, size: 300 }); PLAQUE_M.map = plaqueTex(); PLAQUE_M.needsUpdate = true; Object.keys(BOARD_TEX).forEach((k) => delete BOARD_TEX[k]); for (const k in TEXC) delete TEXC[k]; });
window.DirectorTimeline = { setTime, duration: DUR, fps: FPS, totalFrames: Math.ceil(DUR * FPS), setPlateMode(v) { PLATE = !!v; }, shots: SH.map((s) => [s.t0, s.t1, s.loc]) };

// ---------------------------------------------------------------- cover frames (packaging): window.cover(k, text)
const elCover = document.getElementById("cover"), elX = document.getElementById("xmark");
window.cover = (k, text, opts = {}) => {
  elX.style.display = "none";
  if (k === 0) { // Quan Vũ with the red X — "not X" reversal
    setTime(4.0); HELM.visible = false; const L = LOC.doanh; place(guanyu, L, 0.4, 3.6, 0); guanyu.resetPose(); guanyu.setFace("cold_glare");
    camera.fov = 44; camera.position.set(L.x + 0.9, 1.15, 8.0); camera.up.set(0, 1, 0); camera.lookAt(L.x + 0.3, 2.6, 0); elX.style.display = "block"; elX.style.top = "62%";
  } else if (k === 1) { // a log in a red headscarf, surrounded by cavalry
    setTime(LT(10) + 2.0); const L = LOC.co; tag.visible = false; marker.visible = false; camera.fov = 46; camera.position.set(L.x - 2.2, 4.4, 9.5); camera.lookAt(L.x, 1.3, 2.2);
    showMarker(0, 0.9);
  }
  else if (k === 2) { // novel vs history, side by side before the gate (thumbnail)
    setTime(LT(13) + 0.3); const L = LOC.doanh, wide = W > H; qmark.visible = false; tag.visible = false; BOARD.visible = false; CUP.visible = false;
    const gx = wide ? -1.25 : -0.5, tx = wide ? 1.25 : 0.55, zz = 6.2;
    place(guanyu, L, gx, zz, 0.35); guanyu.resetPose(); guanyu.setFace("shock");
    place(tkFoot, L, tx, zz, -0.35); tkFoot.resetPose(); tkFoot.applyMeleeStrike(0.28); tkFoot.setFace("smirk"); scarfOn(tkFoot);
    TABLE.visible = false; HELM.visible = false;
    camera.fov = wide ? 36 : 40; camera.position.set(L.x, 1.15, zz + (wide ? 4.0 : 5.6)); camera.up.set(0, 1, 0); camera.lookAt(L.x, wide ? 2.5 : 3.2, zz - 4);
  } else if (k === 3) { // Tổ Mậu hiding in the grass, cavalry circling the scarf-log behind (thumbnail)
    setTime(LT(10) + 2.0); const L = LOC.co, wide = W > H; tag.visible = false; marker.visible = false;
    zmFoot.setFace("smirk"); dlFoot.root.visible = false; dlFoot.shadow.visible = false; { const zx = wide ? 2.2 : 1.9, zz2 = 5.0; place(zmFoot, L, zx, zz2, 0.75, hy(L, zx, zz2) - (wide ? 0.8 : 0.62)); zmFoot.resetPose(); zmFoot.shadow.visible = false; }
    camera.fov = wide ? 44 : 50;
    camera.position.set(L.x + 3.0, 1.05, 7.4); camera.up.set(0, 1, 0); camera.lookAt(L.x + (wide ? 1.0 : 0.95), wide ? 1.45 : 1.75, 2.6);
    showMarker(0, 0.9);
  }
  camera.aspect = W / H; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); scene.updateMatrixWorld();
  if (opts.plate) { elCap.innerHTML = ""; elCover.style.display = "none"; composer.render(); return; }
  const elThumb = document.getElementById("thumb");
  if (opts.abs) { elCap.innerHTML = ""; elCover.style.display = "none"; elX.style.display = "none"; elThumb.innerHTML = text; elThumb.style.display = "block"; composer.render(); return; }
  elThumb.style.display = "none";
  elCap.innerHTML = ""; elCover.innerHTML = text; elCover.style.display = "flex"; composer.render();
};
