// Kho bối cảnh: trời nhiều tầng, núi, nước, nhà cửa, tường chạm chữ.
// Luật chiều sâu: lớp xa nhạt và ngả theo màu trời, lớp gần đậm và có viền hứng sáng. Lớp nào cũng tự nhúc nhích.
import React, { useId } from "react";
import { Eyes, Mouth } from "../sumer/characters";
import { blink, clamp, mix, range, rnd, rr, wob } from "../sumer/motion";
import { Bg, Glow, Rays, Sparkle } from "../sumer/primitives";
import { Palm } from "../sumer/props";
import { mod } from "./anim";
import { Jar, K } from "./kit";
import { P } from "./stage";

// ───────────────────────── trời ─────────────────────────

/** Mặt trời hoặc mặt trăng với quầng sáng bậc thang, thở nhẹ */
export const Orb: React.FC<{ x: number; y: number; r: number; core: string; halo: string; t: number; n?: number; o?: number; step?: number; moon?: string }> = ({ x, y, r, core, halo, t, n = 4, o = 0.2, step = 0.55, moon }) => (
  <g>
    {range(n).map((i) => { const k = n - i; return <circle key={i} cx={x} cy={y} r={r * (1 + k * step + 0.05 * wob(t, 0.32, k * 0.9))} fill={halo} opacity={o * (1.15 - k / (n + 0.5))} />; })}
    <circle cx={x} cy={y} r={r} fill={core} />
    {moon ? (
      <g fill={moon}>
        <circle cx={x + r * 0.3} cy={y - r * 0.2} r={r * 0.15} /><circle cx={x - r * 0.36} cy={y - r * 0.4} r={r * 0.2} /><circle cx={x - r * 0.22} cy={y + r * 0.36} r={r * 0.12} /><circle cx={x + r * 0.42} cy={y + r * 0.34} r={r * 0.09} />
        <path d={`M${x + r * 0.5} ${y - r * 0.866}A${r} ${r} 0 0 1 ${x - r * 0.1} ${y + r * 0.995}A${r * 1.2} ${r * 1.2} 0 0 0 ${x + r * 0.5} ${y - r * 0.866}Z`} opacity={0.75} />
      </g>
    ) : <circle cx={x - r * 0.08} cy={y - r * 0.08} r={r * 0.74} fill="#FFFFFF" opacity={0.55} />}
  </g>
);

/** Trời sao: chấm to nhỏ nhấp nháy lệch nhau, vài ngôi bốn cánh, dải Ngân Hà nếu cho màu `milky` */
export const Stars: React.FC<{ t: number; n?: number; h?: number; y?: number; seed?: number; c?: readonly string[]; o?: number; milky?: string; tilt?: number }> = ({ t, n = 70, h = 1100, y = -40, seed = 1, c = ["#FFFFFF", "#FFE9B0", "#B9C8FF"], o = 1, milky, tilt = -34 }) => {
  const id = useId();
  return (
  <g opacity={o}>
    {milky ? (
      <g transform={`translate(540 ${y + h * 0.42}) rotate(${tilt})`}>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={milky} stopOpacity={0} /><stop offset="0.5" stopColor={milky} stopOpacity={0.42} /><stop offset="1" stopColor={milky} stopOpacity={0} /></linearGradient>
        <rect x={-1400} y={-210} width={2800} height={420} fill={`url(#${id})`} />
        {range(7).map((i) => <Glow key={i} x={rr(i + seed, -760, 760)} y={rr(i + seed + 9, -60, 60)} r={rr(i + 3, 220, 420)} ry={rr(i + 7, 60, 130)} color={i % 3 ? milky : "#FFFFFF"} o={i % 3 ? 0.42 : 0.2} />)}
        {range(80).map((i) => <circle key={`m${i}`} cx={rr(i * 3 + seed, -1100, 1100)} cy={(rnd(i * 7 + seed) + rnd(i * 5 + seed) - 1) * 140} r={rr(i, 1.2, 3.4)} fill="#FFFFFF" opacity={0.6} />)}
      </g>
    ) : null}
    {range(n).map((i) => {
      const k = (j: number) => rnd(seed * 53 + i * 9.1 + j * 2.3), px = -160 + k(0) * 1400, py = y + k(1) * h, tw = 0.58 + 0.42 * wob(t, 0.3 + 0.7 * k(3), k(4) * 6);
      return k(5) > 0.9 ? <Sparkle key={i} x={px} y={py} r={(12 + 14 * k(2)) * (0.75 + 0.35 * tw)} color={c[i % c.length]} o={tw} /> : <circle key={i} cx={px} cy={py} r={2 + 4.4 * k(2) ** 3} fill={c[i % c.length]} opacity={tw} />;
    })}
  </g>
  );
};

const PUFFS = [[-158, -22, 50], [-104, -58, 66], [-28, -92, 86], [58, -70, 74], [128, -34, 58], [176, -14, 38]] as const;
const puffs = (dx = 0, dy = 0) => [...PUFFS.map(([a, b, r], i) => <circle key={i} cx={a + dx} cy={b + dy} r={r} />), <rect key="r" x={-212 + dx} y={-44 + dy} width={432} height={48} rx={24} />];
/** Mây bông đáy phẳng hai tông: thân sáng, bụng khuất có mép vỏ sò */
export const Cloud: React.FC<{ x: number; y: number; s?: number; c: string; d: string; flip?: boolean; o?: number }> = ({ x, y, s = 1, c, d, flip, o = 1 }) => {
  const id = useId();
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${flip ? -s : s} ${s})`} opacity={o}>
      <clipPath id={id}>{puffs()}</clipPath>
      <g fill={c}>{puffs()}</g><g fill={d} clipPath={`url(#${id})`}>{puffs(24, 52)}</g>
    </g>
  );
};
/** Đàn mây trôi vòng quanh; v = px mỗi giây */
export const Clouds: React.FC<{ t: number; y: number; h?: number; n?: number; s?: number; c: string; d: string; v?: number; seed?: number; o?: number }> = ({ t, y, h = 260, n = 4, s = 1, c, d, v = 14, seed = 1, o = 1 }) => (
  <>{range(n).map((i) => { const k = (j: number) => rnd(seed * 19 + i * 5.3 + j), z = s * (0.6 + 0.7 * k(1)); return <Cloud key={i} x={mod((i + 0.6 * k(2)) * (1800 / n) + t * v * (0.6 + 0.6 * z), 1800) - 360} y={y + k(3) * h} s={z} c={c} d={d} flip={k(4) > 0.5} o={o} />; })}</>
);

/** Mây dải: các thanh bo tròn xếp lệch, hợp hoàng hôn và đêm */
export const Wisps: React.FC<{ t: number; y: number; h?: number; n?: number; c: string; o?: number; v?: number; seed?: number; s?: number }> = ({ t, y, h = 200, n = 5, c, o = 0.5, v = 9, seed = 1, s = 1 }) => (
  <g fill={c} opacity={o}>
    {range(n).map((i) => {
      const k = (j: number) => rnd(seed * 23 + i * 4.7 + j), w = s * rr(seed + i, 220, 520), x = mod(k(0) * 1800 + t * v * (0.6 + 0.8 * k(1)), 1800) - 440, py = y + ((i + 0.5 * k(2)) / n) * h;
      return <g key={i}><rect x={x} y={py} width={w} height={22 * s} rx={11 * s} /><rect x={x + w * 0.2} y={py - 18 * s} width={w * 0.5} height={24 * s} rx={12 * s} /><rect x={x + w * 0.42} y={py + 16 * s} width={w * 0.52} height={18 * s} rx={9 * s} /></g>;
    })}
  </g>
);

/** Đàn chim xa đập cánh */
export const Birds: React.FC<{ t: number; x: number; y: number; n?: number; s?: number; c: string; v?: number; seed?: number }> = ({ t, x, y, n = 5, s = 1, c, v = 46, seed = 1 }) => (
  <g fill="none" stroke={c} strokeWidth={6 * s} strokeLinecap="round" strokeLinejoin="round">
    {range(n).map((i) => { const f = Math.sin(t * 8.5 + i * 1.7 + seed), k = rnd(seed * 3 + i); return <path key={i} transform={`translate(${x + t * v + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 62 * s} ${y + Math.ceil(i / 2) * 34 * s + 8 * wob(t, 0.4, i)}) scale(${s * (0.8 + 0.4 * k)})`} d={`M-28 ${(-13 * f).toFixed(1)}Q-13 ${(-15 * f - 6).toFixed(1)} 0 0Q13 ${(-15 * f - 6).toFixed(1)} 28 ${(-13 * f).toFixed(1)}`} />; })}
  </g>
);

/** Dải sương mềm ngăn hai lớp cảnh */
export const Haze: React.FC<{ y: number; h: number; c: string; o?: number }> = ({ y, h, c, o = 0.6 }) => {
  const id = useId();
  return (
    <>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity={0} /><stop offset="0.7" stopColor={c} stopOpacity={o} /><stop offset="1" stopColor={c} stopOpacity={0} /></linearGradient>
      <rect x={-1200} y={y - h * 0.7} width={3500} height={h} fill={`url(#${id})`} />
    </>
  );
};

/** Luồng sáng xiên, nhạt dần về cuối */
export const Beam: React.FC<{ x: number; y: number; w0: number; w1: number; h: number; a?: number; c: string; o?: number; soft?: boolean }> = ({ x, y, w0, w1, h, a = 0, c, o = 0.3, soft }) => {
  const id = useId();
  return (
    <g transform={`translate(${x} ${y}) rotate(${a.toFixed(2)})`}>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity={soft ? 0 : o} />{soft ? <stop offset="0.34" stopColor={c} stopOpacity={o} /> : null}<stop offset="1" stopColor={c} stopOpacity={0} /></linearGradient>
      <path d={`M${-w0 / 2} 0H${w0 / 2}L${w1 / 2} ${h}H${-w1 / 2}Z`} fill={`url(#${id})`} />
    </g>
  );
};

// ───────────────────────── đất và nước ─────────────────────────

export type Cliffy = { peak: string; peakD: string; lit: string; shade: string; hi: string; talus: string; talusD: string };
/** Vách đá Thebes: đỉnh el-Qurn hình kim tự tháp ở giữa, hai bên là vách ống đàn và sườn đá vụn */
export const Theban: React.FC<{ y: number; c: Cliffy; dx?: number }> = ({ y, c, dx = 0 }) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <g transform={`translate(${dx * 0.4} 0)`}>
      <path d={`M20 ${y}L250 ${y - 262}L352 ${y - 318}L476 ${y - 566}Q516 ${y - 640} 560 ${y - 562}L592 ${y - 470}L556 ${y - 372}L622 ${y - 232}L584 ${y - 116}L650 ${y}Z`} fill={c.peak} />
      <path d={`M560 ${y - 562}L700 ${y - 346}L772 ${y - 312}L1040 ${y}H650L584 ${y - 116}L622 ${y - 232}L556 ${y - 372}L592 ${y - 470}Z`} fill={c.peakD} />
      <path d={`M330 ${y - 292}L440 ${y - 276}L572 ${y - 318}M280 ${y - 214}L430 ${y - 190}L612 ${y - 226}M410 ${y - 424}L496 ${y - 412}L574 ${y - 436}`} fill="none" stroke={c.peakD} strokeWidth={9} opacity={0.4} />
    </g>
    {([-1, 1] as const).map((k) => (
      <g key={k} transform={`translate(${dx} 0)`}>
        {range(7).map((i) => {
          const j = 6 - i, w = 122 - j * 5, a = k < 0 ? -392 + j * 114 : 1472 - j * 114 - w, up = k > 0 ? 44 : 0;
          const top = y - [476, 520, 462, 430, 336, 236, 128][j] - up + 16 * rnd(j + k), bot = y - [150, 164, 150, 128, 96, 66, 34][j], m = k < 0 ? 0.42 : 0.58;
          const [L, R] = k < 0 ? [c.shade, c.lit] : [c.lit, c.shade];
          return (
            <g key={i}>
              <path d={`M${a - 44} ${y + 8}L${a + w * 0.5} ${bot - 40}L${a + w + 44} ${y + 8}Z`} fill={c.talus} />
              <path d={k < 0 ? `M${a - 44} ${y + 8}L${a + w * 0.5} ${bot - 40}L${a + w * 0.36} ${y + 8}Z` : `M${a + w + 44} ${y + 8}L${a + w * 0.5} ${bot - 40}L${a + w * 0.64} ${y + 8}Z`} fill={c.talusD} />
              <path d={`M${a} ${top + 12}L${a + w * m} ${top}L${a + w * m - 4} ${bot}L${a - 2} ${bot + 6}Z`} fill={L} stroke={L} strokeWidth={5} />
              <path d={`M${a + w * m} ${top}L${a + w} ${top + 14}L${a + w + 2} ${bot + 6}L${a + w * m - 4} ${bot}Z`} fill={R} stroke={R} strokeWidth={5} />
              <path d={`M${a + 4} ${top + 74}L${a + w * m} ${top + 60}L${a + w - 4} ${top + 78}M${a + 4} ${top + 126}L${a + w * m} ${top + 112}L${a + w - 4} ${top + 130}`} fill="none" stroke={c.shade} strokeWidth={6} opacity={0.42} />
              <path d={`M${a - 4} ${top + 10}L${a + w * m} ${top - 4}L${a + w + 4} ${top + 12}`} fill="none" stroke={c.hi} strokeWidth={11} />
            </g>
          );
        })}
      </g>
    ))}
  </g>
);

/** Cồn cát: mặt nắng và mặt khuất chia nhau bằng sống lưng chữ S */
export const Dune: React.FC<{ x: number; y: number; w: number; h: number; c: string; d: string; hi?: string; flip?: boolean }> = ({ x, y, w, h, c, d, hi, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    <path d={`M${-w * 1.15} 4Q${-w * 0.5} ${-h * 0.08} ${-w * 0.24} ${-h * 0.62}Q${-w * 0.08} ${-h} 0 ${-h}Q${w * 0.3} ${-h * 0.92} ${w * 0.52} ${-h * 0.42}Q${w * 0.72} 0 ${w * 1.15} 4V1600H${-w * 1.15}Z`} fill={c} />
    <path d={`M0 ${-h}Q${w * 0.3} ${-h * 0.92} ${w * 0.52} ${-h * 0.42}Q${w * 0.72} 0 ${w * 1.15} 4H${w * 0.24}Q${-w * 0.08} ${-h * 0.16} ${w * 0.06} ${-h * 0.42}Q${w * 0.17} ${-h * 0.7} 0 ${-h}Z`} fill={d} />
    {hi ? <path d={`M${-w * 0.62} ${-h * 0.16}Q${-w * 0.36} ${-h * 0.34} ${-w * 0.24} ${-h * 0.62}Q${-w * 0.08} ${-h} 0 ${-h}`} fill="none" stroke={hi} strokeWidth={9} strokeLinecap="round" /> : null}
  </g>
);

/** Kim tự tháp hai mặt, chóp vàng, chân tan vào màu trời */
export const Pyramid: React.FC<{ x: number; y: number; w: number; h: number; c: string; d: string; haze?: string; tip?: string; lit?: 1 | -1 }> = ({ x, y, w, h, c, d, haze, tip, lit = -1 }) => {
  const id = useId();
  return (
    <g transform={`translate(${x} ${y}) scale(${-lit} 1)`}>
      <path d={`M0 ${-h}L${-w} 0H${w * 0.3}Z`} fill={c} /><path d={`M0 ${-h}L${w} 0H${w * 0.3}Z`} fill={d} />
      {range(6).map((i) => { const p = (i + 1) / 7; return <path key={i} d={`M${-w * p + 4} ${-h * (1 - p)}H${w * 0.3 * p}`} stroke={d} strokeWidth={5} opacity={0.35} strokeDasharray={`${36 + i * 12} 10`} />; })}
      {tip ? <path d={`M0 ${-h - 4}L${-w * 0.15} ${-h * 0.85}H${w * 0.15}Z`} fill={tip} /> : null}
      {haze ? <><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0.35" stopColor={haze} stopOpacity={0} /><stop offset="1" stopColor={haze} stopOpacity={0.85} /></linearGradient><path d={`M0 ${-h}L${-w} 0H${w}Z`} fill={`url(#${id})`} /></> : null}
    </g>
  );
};

/** Mặt sông: chuyển sắc, gợn trôi ngang, vệt sáng dài lại ngắn đi dưới mặt trời hoặc mặt trăng */
export const Nile: React.FC<{ t: number; y: number; h: number; top: string; bot: string; glint: string; gx: number; gw?: number; n?: number; seed?: number; o?: number; ripple?: string }> = ({ t, y, h, top, bot, glint, gx, gw = 130, n = 18, seed = 1, o = 0.85, ripple }) => {
  const id = useId();
  return (
    <g>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bot} /></linearGradient>
      <rect x={-1200} y={y} width={3500} height={h} fill={`url(#${id})`} />
      {range(18).map((i) => { const p = ((i + 0.5) / 18) ** 1.4, w = mix(50, 230, p) * (0.6 + 0.6 * rnd(seed + i)); return <rect key={i} x={mod(rnd(i * 3 + seed) * 1700 + t * mix(8, 34, p) * (i % 2 ? 1 : -1), 1700) - 300} y={y + p * h} width={w} height={mix(4, 13, p)} rx={6} fill={ripple ?? glint} opacity={0.32} />; })}
      {range(n).map((i) => { const p = ((i + 0.4) / n) ** 1.35, w = mix(60, 300, p) * (0.45 + 0.55 * Math.abs(wob(t, 0.35 + 0.4 * rnd(i), i * 2.1))); return <rect key={`g${i}`} x={gx - w / 2 + (rnd(i * 5 + seed) - 0.5) * gw * (1 + p)} y={y + p * h} width={w} height={mix(6, 18, p)} rx={9} fill={glint} opacity={o} />; })}
    </g>
  );
};

/** Thuyền buồm tam giác trên sông, bập bềnh */
export const Boat: React.FC<{ x: number; y: number; s?: number; hull: string; hullD: string; sail: string; sailD: string; t: number; seed?: number; flip?: boolean; lamp?: boolean }> = ({ x, y, s = 1, hull, hullD, sail, sailD, t, seed = 0, flip, lamp }) => (
  <g transform={`translate(${x.toFixed(1)} ${(y + 4 * wob(t, 0.36, seed) * s).toFixed(1)}) rotate(${(2 * wob(t, 0.3, seed + 1)).toFixed(2)}) scale(${flip ? -s : s} ${s})`}>
    <path d="M4 -12V-262" stroke={hullD} strokeWidth={9} strokeLinecap="round" />
    <path d="M10 -268Q124 -176 118 -34Q62 -52 10 -36Z" fill={sail} /><path d="M64 -216Q124 -146 118 -34Q92 -44 64 -46Z" fill={sailD} />
    <path d="M-2 -236Q-62 -150 -58 -40L-2 -34Z" fill={sailD} />
    <path d="M-126 -26Q-74 -6 0 -6Q84 -6 142 -44Q112 30 4 32Q-92 32 -126 -26Z" fill={hull} /><path d="M-126 -26Q-74 -6 0 -6Q84 -6 142 -44Q134 -20 118 -4Q60 10 0 10Q-80 10 -114 -6Z" fill={hullD} />
    {lamp ? <><Glow x={-104} y={-52} r={90} color="#FFD27A" o={0.8} /><circle cx={-104} cy={-52} r={11} fill="#FFE9A8" /></> : null}
  </g>
);

/** Sỏi và vết nứt trên mặt đất */
export const Pebbles: React.FC<{ y0: number; y1: number; n?: number; seed?: number; c: string; l: string; dx?: number }> = ({ y0, y1, n = 22, seed = 1, c, l, dx = 0 }) => (
  <>
    {range(n).map((i) => {
      const k = (j: number) => rnd(seed * 41 + i * 6.1 + j), p = (i + 0.5) / n, s = mix(0.55, 1.5, p) * (0.6 + 0.7 * k(1)), x = mod(k(0) * 1700 + dx * mix(0.6, 1.3, p), 1700) - 310;
      return <g key={i} transform={`translate(${x.toFixed(1)} ${mix(y0, y1, p).toFixed(1)}) scale(${s.toFixed(2)})`}><path d="M-30 6Q-34 -14 -12 -20Q14 -26 28 -8Q38 8 26 10H-22Z" fill={c} /><path d="M-24 -8Q-14 -22 6 -20Q18 -18 24 -8Q4 -14 -24 -8Z" fill={l} /></g>;
    })}
  </>
);

/** Bụi sậy, lúa hoặc cỏ khô đung đưa */
export const Reeds: React.FC<{ x: number; y: number; s?: number; c: string; d?: string; t: number; n?: number; seed?: number; ear?: string }> = ({ x, y, s = 1, c, d, t, n = 7, seed = 1, ear }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {range(n).map((i) => {
      const k = rnd(seed * 7 + i), a = (i - (n - 1) / 2) * (56 / n) + (k - 0.5) * 9 + 3.4 * wob(t, 0.27, i * 0.6 + seed), h = 190 + 120 * k;
      return <g key={i} transform={`rotate(${a.toFixed(2)})`}><path d={`M-8 6Q-11 ${-h * 0.5} 0 ${-h}Q11 ${-h * 0.5} 8 6Z`} fill={i % 2 && d ? d : c} />{ear ? range(5).map((j) => <ellipse key={j} cx={(j % 2 ? 1 : -1) * 8} cy={-h + 6 + j * 13} rx={7} ry={12} transform={`rotate(${(j % 2 ? 1 : -1) * 26} ${(j % 2 ? 1 : -1) * 8} ${-h + 6 + j * 13})`} fill={ear} />) : null}</g>;
    })}
  </g>
);

// ───────────────────────── làng thợ ─────────────────────────

export type Mud = { c: string; d: string; l: string; hole: string; cloth: string };
const House: React.FC<{ x: number; y: number; w: number; h: number; m: Mud; lit?: boolean; t: number; k: number }> = ({ x, y, w, h, m, lit, t, k }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M0 0L${w * 0.04} ${-h}H${w * 0.96}L${w} 0Z`} fill={m.c} /><path d={`M${w * 0.7} 0L${w * 0.68} ${-h}H${w * 0.96}L${w} 0Z`} fill={m.d} />
    {range(4).map((i) => <circle key={i} cx={w * (0.16 + i * 0.2)} cy={-h + 24} r={5.5} fill={m.d} />)}
    <rect x={-6} y={-h - 14} width={w + 12} height={24} rx={6} fill={m.l} />
    <path d={`M${w * 0.14} 0V-56Q${w * 0.14} -72 ${w * 0.14 + 20} -72T${w * 0.14 + 40} -56V0Z`} fill={lit && k % 3 === 0 ? "#FFB84A" : m.hole} />
    {[0.56, 0.78].map((p, i) => { const on = lit && (k * 3 + i * 5) % 4 !== 0, f = 0.85 + 0.15 * wob(t, 1.7 + i, k * 2 + i); return h > 90 + i * 40 ? <g key={i}>{on ? <Glow x={w * p + 10} y={-h * 0.62} r={86} color="#FFC65C" o={0.6 * f} /> : null}<rect x={w * p} y={-h * 0.62 - 17} width={22} height={34} rx={5} fill={on ? "#FFD978" : m.hole} /></g> : null; })}
    {k % 3 === 1 ? <g><path d={`M${w * 0.08} -82L${w * 0.08 - 16} -56H${w * 0.14 + 62}L${w * 0.14 + 50} -82Z`} fill={m.cloth} /><path d={`M${w * 0.08 - 16} -56h20l3 12h-22ZM${w * 0.08 + 24} -56h20l3 12h-22Z`} fill={m.l} /></g> : null}
    {k % 3 === 2 ? <g transform={`translate(${w * 0.6} ${-h - 14})`}><path d="M-12 0Q-22 -20 -9 -32H9Q22 -20 12 0Z" fill={m.d} /><path d="M0 -30Q-24 -44 -26 -62Q-8 -56 0 -34Q4 -60 24 -66Q22 -44 0 -30Z" fill={m.cloth} /></g> : null}
  </g>
);
const PLOT = [[-60, -150, 150, 118, 1], [96, -172, 128, 96, 2], [226, -132, 136, 104, 0], [-120, -66, 158, 126, 2], [48, -78, 176, 140, 3], [236, -52, 130, 110, 1], [-70, 8, 190, 128, 4], [134, 18, 150, 104, 5], [292, 14, 120, 84, 3]] as const;
/** Cụm nhà gạch bùn xếp bậc theo sườn núi, đêm thì sáng đèn */
export const Village: React.FC<{ x: number; y: number; s?: number; m: Mud; lit?: boolean; t: number; flip?: boolean }> = ({ x, y, s = 1, m, lit, t, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {PLOT.map(([a, b, w, h, k], i) => <House key={i} x={a} y={b} w={w} h={h} m={m} lit={lit} t={t} k={k} />)}
    {[[20, -290], [300, -250]].map(([a, b], i) => <g key={i} fill={m.l} opacity={0.32}>{range(4).map((j) => { const q = mod(t * 0.22 + j / 4 + i * 0.4); return <circle key={j} cx={a + 26 * Math.sin(q * 5 + i) + q * 46} cy={b - q * 170} r={(9 + 24 * q) * Math.min(1, (1 - q) * 2.4)} />; })}</g>)}
  </g>
);

/** Đoàn người tí hon đi trên đường mòn */
export const Trail: React.FC<{ t: number; d: readonly (readonly [number, number])[]; n?: number; c: string; s?: number; torch?: boolean; v?: number }> = ({ t, d, n = 6, c, s = 1, torch, v = 0.03 }) => (
  <g>
    {range(n).map((i) => {
      const q = mod(i / n + t * v) * (d.length - 1), j = Math.min(d.length - 2, Math.floor(q)), f = q - j, x = mix(d[j][0], d[j + 1][0], f), y = mix(d[j][1], d[j + 1][1], f) - Math.abs(Math.sin(t * 7 + i)) * 3 * s;
      return <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`}>{torch ? <Glow x={9} y={-34} r={46} color="#FFC65C" o={0.75} /> : null}<path d="M-6 0L-5 -17Q0 -23 5 -17L6 0Z" fill={c} /><circle cy={-26} r={6} fill={c} />{torch ? <circle cx={9} cy={-34} r={4.5} fill="#FFE9A8" /> : null}</g>;
    })}
  </g>
);

const DAY_ROCK: Cliffy = { peak: "#F3C08A", peakD: "#DE9A63", lit: "#F8C78C", shade: "#C97B45", hi: "#FFEFC6", talus: "#F0B473", talusD: "#D88F54" };
const NIGHT_ROCK: Cliffy = { peak: "#155A80", peakD: "#104469", lit: "#1E7F96", shade: "#0C3D62", hi: "#6FEBDD", talus: "#13607F", talusD: "#0E4A6C" };
const DAY_MUD: Mud = { c: "#F9DDAA", d: "#DBA56C", l: "#FFF1CF", hole: "#7A3F27", cloth: "#19B3A6" };
const NIGHT_MUD: Mud = { c: "#1C6285", d: "#114667", l: "#2F8AA2", hole: "#072742", cloth: "#2F6BFF" };

/** Thung lũng các Vua. Ngày và đêm chung một địa hình nên đổi giờ mà cảnh không nhảy. y = chân núi */
export const Valley: React.FC<{ t: number; y?: number; dx?: number; night?: boolean; village?: boolean; children?: React.ReactNode }> = ({ t, y = 1010, dx = 0, night, village = true, children }) => (
  <g>
    <P d={0.05}>
      {night ? (
        <>
          <Bg stops={[["#0A1550", 0], ["#0B3F78", 0.26], ["#12829A", 0.52], ["#4FD0B8", 0.66], ["#0A3354", 1]]} />
          <Stars t={t} n={84} h={900} seed={4} c={["#FFFFFF", "#BFF6EE", "#FFE9B0"]} milky="#5FD9D0" />
          <Orb x={820} y={330} r={104} core="#F6FFFB" halo="#8FF5E4" moon="#CDEFEA" t={t} o={0.17} n={5} />
        </>
      ) : (
        <>
          <Bg stops={[["#2FA9E4", 0], ["#79D9EE", 0.24], ["#D9F5DC", 0.44], ["#FFE9A8", 0.56], ["#FFC777", 1]]} />
          <Rays x={820} y={330} n={11} color="#FFFFFF" o={0.13} rot={t * 6} r={1500} />
          <Orb x={820} y={330} r={104} core="#FFFCEB" halo="#FFFBE0" t={t} o={0.34} n={4} />
        </>
      )}
    </P>
    <P d={0.12}>{night ? <Wisps t={t} y={430} h={300} n={5} c="#1E86A0" o={0.45} seed={2} /> : <><Clouds t={t} y={250} h={330} n={4} s={0.74} c="#FFFFFF" d="#CDEBF3" seed={3} o={0.95} /><Birds t={t} x={120} y={300} n={5} s={0.9} c="#3F6E8E" v={18} /></>}</P>
    {children}
    <P d={0.35}>
      <Theban y={y} c={night ? NIGHT_ROCK : DAY_ROCK} dx={dx} />
      <Haze y={y - 30} h={260} c={night ? "#4FD0B8" : "#FFF0C0"} o={night ? 0.34 : 0.5} />
    </P>
    <P d={0.5}>
      <g transform={`translate(${dx * 1.2} 0)`}>
        {village ? <Village x={690} y={y + 34} s={0.62} m={night ? NIGHT_MUD : DAY_MUD} lit={night} t={t} /> : null}
        <Trail t={t} d={[[430, y + 20], [520, y - 16], [470, y - 62], [548, y - 104], [516, y - 150]]} c={night ? "#072742" : "#8A4B2B"} s={0.72} torch={night} n={5} />
      </g>
    </P>
  </g>
);

// ───────────────────────── chữ chạm và cột đền ─────────────────────────

/** Mười hình khắc nét đậm trong ô 100 × 100 */
const GLYPH = [
  "M0 -2Q-22 -22 -14 -38Q0 -54 14 -38Q22 -22 0 -2V46M-26 8H26",
  "M-46 -4Q0 -42 46 -4Q0 26 -46 -4ZM-11 -8A11 11 0 1 0 11 -8A11 11 0 1 0 -11 -8M-8 16L-14 42M8 16Q12 46 40 36",
  "M-46 -14l13 -13l13 13l13 -13l13 13l13 -13l13 13l13 -13M-46 18l13 -13l13 13l13 -13l13 13l13 -13l13 13l13 -13",
  "M-30 0A30 30 0 1 0 30 0A30 30 0 1 0 -30 0M-5 0A5 5 0 1 0 5 0A5 5 0 1 0 -5 0",
  "M-10 46V-30Q-6 -50 14 -44Q28 -34 18 -10L4 42",
  "M-40 6Q-20 -18 10 -10Q18 -38 32 -36Q42 -34 52 -22M32 -36Q36 4 12 14Q-12 22 -40 6M-4 18V44M8 17V44M-12 44H18",
  "M0 44V-4M0 -4Q-34 -10 -36 -38Q-12 -36 0 -4Q-14 -36 0 -48Q14 -36 0 -4Q12 -36 36 -38Q34 -10 0 -4",
  "M0 -34Q26 -30 26 4Q24 34 0 36Q-24 34 -26 4Q-26 -30 0 -34ZM0 -10V36M-24 -8H24M-28 -14L-44 -26M28 -14L44 -26M-28 12H-46M28 12H46M-22 28L-38 42M22 28L38 42",
  "M-46 22Q-32 -8 -14 12T16 12Q28 2 24 -20Q26 -38 44 -34",
  "M-38 -26H38M-30 -26V40M30 -26V40M-38 40H38M0 -26V40",
] as const;
export const Glyph: React.FC<{ k: number; x: number; y: number; s?: number; c: string; o?: number; w?: number }> = ({ k, x, y, s = 1, c, o = 1, w = 8 }) => (
  <path transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`} d={GLYPH[((k % GLYPH.length) + GLYPH.length) % GLYPH.length]} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
);

/** Dải hình khắc chạy ngang tường; một vệt sáng chậm lướt qua làm từng hình ánh lên */
export const Frieze: React.FC<{ t: number; y: number; s?: number; bg: string; line: string; c: string; glow?: string; x0?: number; x1?: number; seed?: number; v?: number }> = ({ t, y, s = 1, bg, line, c, glow, x0 = -500, x1 = 1580, seed = 1, v = 260 }) => {
  const step = 118 * s, n = Math.floor((x1 - x0) / step), sx = mod(t * v, x1 - x0 + 900) + x0 - 450;
  return (
    <g>
      <rect x={x0} y={y - 78 * s} width={x1 - x0} height={156 * s} fill={bg} />
      <rect x={x0} y={y - 78 * s} width={x1 - x0} height={12 * s} fill={line} /><rect x={x0} y={y + 66 * s} width={x1 - x0} height={12 * s} fill={line} />
      {range(n).map((i) => { const x = x0 + (i + 0.5) * step, h = Math.exp(-(((x - sx) / 150) ** 2)); return <React.Fragment key={i}><Glyph k={Math.floor(rnd(seed * 3 + i * 2.7) * 10)} x={x} y={y} s={s * 0.86} c={c} />{glow && h > 0.03 ? <Glyph k={Math.floor(rnd(seed * 3 + i * 2.7) * 10)} x={x} y={y} s={s * 0.86} c={glow} o={h} /> : null}</React.Fragment>; })}
    </g>
  );
};

/** Cột đền đầu hoa cói, thân sơn vằn và chạm chữ; y = chân cột */
export const Column: React.FC<{ x: number; y: number; h: number; w?: number; c: string; d: string; l: string; a?: string; b?: string; carve?: string; lit?: 1 | -1 }> = ({ x, y, h, w = 130, c, d, l, a = K.gold, b = K.tealD, carve, lit = 1 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w * 0.72} y={-34} width={w * 1.44} height={40} rx={10} fill={d} />
    <path d={`M${-w * 0.5} -30Q${-w * 0.56} ${-h * 0.4} ${-w * 0.42} ${-h}H${w * 0.42}Q${w * 0.56} ${-h * 0.4} ${w * 0.5} -30Z`} fill={c} />
    <path d={lit > 0 ? `M${-w * 0.5} -30Q${-w * 0.56} ${-h * 0.4} ${-w * 0.42} ${-h}H${-w * 0.14}Q${-w * 0.24} ${-h * 0.4} ${-w * 0.2} -30Z` : `M${w * 0.5} -30Q${w * 0.56} ${-h * 0.4} ${w * 0.42} ${-h}H${w * 0.14}Q${w * 0.24} ${-h * 0.4} ${w * 0.2} -30Z`} fill={d} />
    <path d={lit > 0 ? `M${w * 0.42} ${-h}Q${w * 0.56} ${-h * 0.4} ${w * 0.5} -30` : `M${-w * 0.42} ${-h}Q${-w * 0.56} ${-h * 0.4} ${-w * 0.5} -30`} fill="none" stroke={l} strokeWidth={9} />
    {carve ? range(Math.floor((h - 260) / 118)).map((i) => <Glyph key={i} k={i * 3 + Math.round(x)} x={0} y={-150 - i * 118} s={(w / 130) * 0.68} c={carve} />) : null}
    {[0.985, 0.955, 0.925, 0.1, 0.07].map((p, i) => <path key={i} d={`M${-w * 0.47} ${-h * p}Q0 ${-h * p + 16} ${w * 0.47} ${-h * p}`} fill="none" stroke={i % 2 ? b : a} strokeWidth={15} />)}
    <path d={`M${-w * 0.42} ${-h}Q${-w * 0.5} ${-h - 70} ${-w * 0.98} ${-h - 128}H${w * 0.98}Q${w * 0.5} ${-h - 70} ${w * 0.42} ${-h}Z`} fill={b} />
    {[-0.62, -0.31, 0, 0.31, 0.62].map((p, i) => <path key={i} d={`M${w * p * 0.5} ${-h - 4}Q${w * p * 0.62} ${-h - 70} ${w * p * 1.2} ${-h - 126}`} fill="none" stroke={i % 2 ? l : a} strokeWidth={9} strokeLinecap="round" />)}
    <rect x={-w * 1.02} y={-h - 144} width={w * 2.04} height={24} rx={7} fill={a} />
  </g>
);

/** Bóng tàu lá cọ đung đưa hắt lên mặt phẳng */
export const LeafShade: React.FC<{ t: number; x: number; y: number; s?: number; r?: number; c: string; o?: number; seed?: number }> = ({ t, x, y, s = 1, r = 0, c, o = 0.12, seed = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r + 4 * wob(t, 0.24, seed)}) scale(${s})`} fill={c} opacity={o}>
    <path d="M-12 0Q200 -60 620 40Q200 -20 -12 14Z" />
    {range(13).map((i) => { const q = i / 12, px = 40 + q * 540, py = -30 + 62 * q * q, a = 3 * wob(t, 0.4, i * 0.5 + seed); return <React.Fragment key={i}><path transform={`translate(${px} ${py}) rotate(${-62 + 30 * q + a})`} d="M0 -9Q110 -26 210 4Q110 14 0 9Z" /><path transform={`translate(${px} ${py}) rotate(${62 - 24 * q + a})`} d="M0 -9Q110 -14 200 4Q110 26 0 9Z" /></React.Fragment>; })}
  </g>
);

/** Đèn treo dây, lắc nhẹ, có quầng */
export const Lantern: React.FC<{ x: number; y: number; len: number; s?: number; t: number; seed?: number; c?: string; d?: string; glow?: string }> = ({ x, y, len, s = 1, t, seed = 0, c = "#FFC65C", d = "#E8893A", glow = "#FFD98A" }) => (
  <g transform={`translate(${x} ${y}) rotate(${(3.4 * wob(t, 0.33, seed)).toFixed(2)})`}>
    <path d={`M0 0V${len}`} stroke={d} strokeWidth={6} />
    <Glow x={0} y={len + 46 * s} r={190 * s} color={glow} o={0.62 + 0.08 * wob(t, 1.9, seed)} />
    <g transform={`translate(0 ${len}) scale(${s})`}><path d="M-26 0H26L42 34L26 88H-26L-42 34Z" fill={c} /><path d="M6 0H26L42 34L26 88H6Z" fill={d} opacity={0.55} /><path d="M-30 -8H30V6H-30ZM-28 82H28V96H-28Z" fill={d} /><ellipse cy={46} rx={13} ry={22 + 3 * wob(t, 3, seed)} fill="#FFF7DC" /></g>
  </g>
);

/** Hàng vò xếp sát tường */
export const JarRow: React.FC<{ x: number; y: number; n: number; gap?: number; s?: number; t: number; seed?: number }> = ({ x, y, n, gap = 120, s = 0.6, t, seed = 1 }) => <>{range(n).map((i) => <Jar key={i} x={x + i * gap} y={y + 8 * rnd(seed + i)} s={s * (0.82 + 0.34 * rnd(seed * 3 + i))} foam={0} band={[K.teal, K.gold, K.blue, "#FFF3D8"][(i + seed) % 4]} t={t} />)}</>;

/** Ngả cả nhóm về một màu, như bị lớp không khí phủ lên: k = 0 giữ nguyên, 1 = chỉ còn bóng một màu */
export const Tint: React.FC<{ c: string; k: number; children: React.ReactNode }> = ({ c, k, children }) => {
  const id = useId(), m = 1 - k, v = [1, 3, 5].map((i) => ((parseInt(c.slice(i, i + 2), 16) / 255) * k).toFixed(4));
  return (
    <>
      <filter id={id} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={`${m} 0 0 0 ${v[0]} 0 ${m} 0 0 ${v[1]} 0 0 ${m} 0 ${v[2]} 0 0 0 1 0`} /></filter>
      <g filter={`url(#${id})`}>{children}</g>
    </>
  );
};

/** Nhân màu cả nhóm để đất và người cũng tối theo trời: n = đêm, g = rạng đông hay hoàng hôn. Đặt ngoài lớp P */
export const Dusk: React.FC<{ n: number; g?: number; children: React.ReactNode }> = ({ n, g = 0, children }) => {
  const id = useId(), m = [mix(mix(1, 0.52, n), 1, g * 0.8), mix(mix(1, 0.52, n), 0.76, g * 0.8), mix(mix(1, 0.98, n), 0.8, g * 0.8)].map((v) => v.toFixed(3));
  return n < 0.004 && g < 0.004 ? <>{children}</> : <><filter id={id} filterUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={`${m[0]} 0 0 0 0 0 ${m[1]} 0 0 0 0 0 ${m[2]} 0 0 0 0 0 1 0`} /></filter><g filter={`url(#${id})`}>{children}</g></>;
};

/** Hành lang vòm lùi sâu dần; trần vẽ sao vàng trên nền lam như trần lăng thật. (x, y) = điểm tụ */
export const Vault: React.FC<{ t: number; x?: number; y?: number; tones: readonly string[]; edge: string; star: string; w?: number; rise?: number; k?: number }> = ({ t, x = 540, y = 980, tones, edge, star, w = 640, rise = 430, k = 0.79 }) => (
  <g>
    {tones.map((c, i) => {
      const s = k ** i, W = w * s, top = y - rise * s, n = 11 - i;
      return (
        <g key={i}>
          <path d={`M${x - W} ${y + 1400}V${top}A${W} ${W} 0 0 1 ${x + W} ${top}V${y + 1400}Z`} fill={c} />
          <path d={`M${x - W} ${y + 1400}V${top}A${W} ${W} 0 0 1 ${x + W} ${top}V${y + 1400}`} fill="none" stroke={edge} strokeWidth={12 * s} opacity={0.75 - i * 0.12} />
          {i < tones.length - 1 ? range(n).map((j) => {
            const a = Math.PI * (1 + (j + 0.5) / n), R = W * (1 + k) * 0.5, cy = y - rise * s * (1 + k) * 0.5, q = 0.62 + 0.38 * wob(t, 0.5, j * 1.7 + i);
            return <Sparkle key={j} x={x + Math.cos(a) * R} y={cy + Math.sin(a) * R} r={24 * s * (0.8 + 0.3 * q)} color={star} o={0.45 + 0.5 * q} />;
          }) : null}
        </g>
      );
    })}
  </g>
);

/** Cụm tinh thể phát sáng */
export const Crystal: React.FC<{ x: number; y: number; s?: number; r?: number; c?: string; d?: string; l?: string; t: number; seed?: number }> = ({ x, y, s = 1, r = 0, c = "#5FD6EE", d = "#2E8FC9", l = "#D3FBFF", t, seed = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <Glow x={0} y={-50} r={170} color={c} o={0.42 + 0.14 * wob(t, 0.4, seed)} />
    {([[-34, 74, 26, -26], [30, 88, 28, 22], [-6, 132, 34, -4], [58, 52, 20, 44], [-62, 46, 18, -48]] as const).map(([px, h, w, a], i) => (
      <g key={i} transform={`translate(${px * 0.5} 0) rotate(${a})`}><path d={`M${-w / 2} 8V${-h * 0.72}L0 ${-h}L${w / 2} ${-h * 0.72}V8Z`} fill={c} /><path d={`M0 8V${-h}L${w / 2} ${-h * 0.72}V8Z`} fill={d} /><path d={`M${-w / 2} ${-h * 0.72}L0 ${-h}L0 ${-h * 0.6}Z`} fill={l} opacity={0.6 + 0.4 * wob(t, 0.6, i + seed)} /></g>
    ))}
  </g>
);

/** Đĩa sao kiểu trần đền Dendera: các vành chạm hình quay ngược chiều nhau. c = màu ba vành từ ngoài vào */
export const Zodiac: React.FC<{ t: number; x?: number; y?: number; r: number; c: readonly [string, string, string]; line: string; ink: string; spin?: number; o?: number }> = ({ t, x = 540, y = 960, r, c, line, ink, spin = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <g transform={`rotate(${(t * 2.4 * spin).toFixed(2)})`}>{range(40).map((i) => <path key={i} transform={`rotate(${i * 9})`} d={`M${-r * 0.056} ${-r}L0 ${-r * 1.1}L${r * 0.056} ${-r}Z`} fill={i % 2 ? c[1] : line} />)}</g>
    <circle r={r} fill={c[0]} stroke={line} strokeWidth={r * 0.013} />
    <g transform={`rotate(${(-t * 3.2 * spin).toFixed(2)})`}>{range(24).map((i) => <g key={i} transform={`rotate(${i * 15})`}><path d={`M0 ${-r * 0.8}V${-r * 0.97}`} stroke={line} strokeWidth={r * 0.006} opacity={0.55} /><g transform={`rotate(7.5) translate(0 ${-r * 0.885})`}><Glyph k={i * 7 + 2} x={0} y={0} s={r * 0.00118} c={ink} /></g></g>)}</g>
    <circle r={r * 0.78} fill={c[1]} stroke={line} strokeWidth={r * 0.009} />
    <g transform={`rotate(${(t * 4.4 * spin).toFixed(2)})`}>{range(16).map((i) => <g key={i} transform={`rotate(${i * 22.5}) translate(0 ${-r * 0.67})`}><Glyph k={i * 3 + 1} x={0} y={0} s={r * 0.00142} c={ink} /></g>)}</g>
    <circle r={r * 0.55} fill={c[2]} stroke={line} strokeWidth={r * 0.009} /><circle r={r * 0.52} fill="none" stroke={line} strokeWidth={r * 0.005} strokeDasharray={`${r * 0.03} ${r * 0.022}`} />
  </g>
);

/** Con vi khuẩn tròn có mắt, phập phồng và lượn lờ */
export const Germ: React.FC<{ x: number; y: number; s?: number; c: string; d: string; l: string; t: number; seed?: number; look?: readonly [number, number] }> = ({ x, y, s = 1, c, d, l, t, seed = 0, look = [0, 0] }) => {
  const q = 0.06 * wob(t, 0.95, seed * 2);
  return (
    <g transform={`translate(${(x + 13 * wob(t, 0.41, seed)).toFixed(1)} ${(y + 17 * wob(t, 0.33, seed * 1.7)).toFixed(1)}) rotate(${(9 * wob(t, 0.27, seed)).toFixed(1)}) scale(${(s * (1 + q)).toFixed(3)} ${(s * (1 - q)).toFixed(3)})`}>
      {range(9).map((i) => <g key={i} transform={`rotate(${i * 40 + 5 * wob(t, 0.8, i + seed)})`}><path d="M-10 -56L-7 -92H7L10 -56Z" fill={d} /><circle cy={-94} r={15 + 2 * wob(t, 1.1, i)} fill={d} /></g>)}
      <circle r={70} fill={c} /><path d="M20 -67A70 70 0 0 1 -28 64A84 84 0 0 0 20 -67Z" fill={d} opacity={0.45} /><ellipse cx={-32} cy={-36} rx={17} ry={10} fill={l} transform="rotate(-38 -32 -36)" />
      <Eyes y={-6} gap={46} rx={19} ry={22} look={look} open={blink(t, seed + 2)} brow={16} browY={2} browColor={d} /><Mouth y={32} s={0.7} kind="evil" line={d} />
    </g>
  );
};

/** Mặt trời có cánh trên cửa đền: ba lớp lông, vỗ rất nhẹ. open 0..1 = xoè dần */
export const Wings: React.FC<{ x: number; y: number; s?: number; t: number; open?: number; c?: readonly [string, string, string] }> = ({ x, y, s = 1, t, open = 1, c = [K.blue, K.teal, "#FFF3D8"] }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {([-1, 1] as const).map((k) => (
      <g key={k} transform={`scale(${k} 1)`}>
        {range(10).map((i) => { const a = mix(78, -13 + i * 9.2, open) + (2 + i * 0.35) * wob(t, 0.5, i * 0.12), L = 660 - i * 40; return <g key={i} transform={`rotate(${a.toFixed(2)})`}><rect x={70} y={-29} width={L * mix(0.5, 1, open)} height={58} rx={29} fill={i % 2 ? c[0] : K.blueD} /><rect x={L * mix(0.5, 1, open) - 26} y={-29} width={96} height={58} rx={29} fill={K.gold} /></g>; })}
        {range(8).map((i) => { const a = mix(78, -10 + i * 10.4, open) + (2 + i * 0.35) * wob(t, 0.5, i * 0.12 + 0.3), L = 400 - i * 24; return <g key={i} transform={`rotate(${a.toFixed(2)})`}><rect x={60} y={-27} width={L * mix(0.5, 1, open)} height={54} rx={27} fill={i % 2 ? c[1] : K.tealD} /></g>; })}
        {range(6).map((i) => <g key={i} transform={`rotate(${(mix(78, -6 + i * 12, open) + 2 * wob(t, 0.5, i * 0.12 + 0.6)).toFixed(2)})`}><rect x={40} y={-25} width={190 - i * 8} height={50} rx={25} fill={i % 2 ? c[2] : "#FFDD8C"} /></g>)}
      </g>
    ))}
  </g>
);

/** Màn nhung vén sang bên, buộc dây vàng. side −1 = bên trái; open 1 = vén hẳn */
export const Curtain: React.FC<{ t: number; side: 1 | -1; c: readonly [string, string, string]; open?: number }> = ({ t, side, c, open = 1 }) => {
  const n = 7, w = [mix(590, 330, open), mix(590, 104, open), mix(590, 216, open)], X = (k: number, j: 0 | 1 | 2) => (w[j] * (k / n) + (k ? wob(t, 0.2, k * 0.8 + j) * [2, 3, 8][j] : -40)).toFixed(1);
  return (
    <g transform={side < 0 ? "translate(-24 0)" : "translate(1104 0) scale(-1 1)"}>
      {range(n).map((k) => <path key={k} d={`M${X(k, 0)} -90C${X(k, 0)} 460 ${X(k, 1)} 620 ${X(k, 1)} 880C${X(k, 1)} 1080 ${X(k, 2)} 1200 ${X(k, 2)} 1600V2100H${X(k + 1, 2)}V1600C${X(k + 1, 2)} 1200 ${X(k + 1, 1)} 1080 ${X(k + 1, 1)} 880C${X(k + 1, 1)} 620 ${X(k + 1, 0)} 460 ${X(k + 1, 0)} -90Z`} fill={c[k % 3]} />)}
      {open < 0.5 ? null : <g opacity={clamp(open * 4 - 2)}><rect x={-40} y={858} width={w[1] + 62} height={42} rx={18} fill={K.gold} /><rect x={-40} y={882} width={w[1] + 62} height={18} rx={9} fill={K.goldD} /></g>}
      <g opacity={clamp(open * 4 - 2)} transform={`translate(${w[1] - 6} 890) rotate(${5 * wob(t, 0.33, side)})`}><path d="M0 0V52" stroke={K.goldD} strokeWidth={9} /><circle cy={56} r={17} fill={K.gold} /><path d="M-15 62L-22 132H22L15 62Z" fill={K.gold} /><path d="M4 62L6 132H22L15 62Z" fill={K.goldD} /></g>
    </g>
  );
};

/** Khán giả ngồi dưới, chỉ thấy gáy; nhún theo nhịp, cheer 0..1 = giơ tay reo */
export const Audience: React.FC<{ t: number; y?: number; c: string; rim: string; n?: number; cheer?: number; beat?: number }> = ({ t, y = 1830, c, rim, n = 8, cheer = 0, beat = 1 }) => (
  <g>
    {range(n).map((i) => {
      const k = (j: number) => rnd(i * 5.3 + j), x = -50 + (i * 1180) / (n - 1) + (k(1) - 0.5) * 40, b = Math.abs(wob(t, 0.95 * beat, i * 1.9)) * (10 + 34 * cheer), s = 0.86 + 0.34 * k(2);
      return (
        <g key={i} transform={`translate(${x.toFixed(1)} ${(y - b + 40 * k(3)).toFixed(1)}) scale(${s.toFixed(3)})`}>
          {cheer > 0.02 && i % 2 ? [-1, 1].map((q) => <path key={q} d={`M${q * 84} 40Q${q * 150} ${-60 * cheer} ${q * (120 + 12 * wob(t, 2, i))} ${40 - 250 * cheer}`} fill="none" stroke={c} strokeWidth={36} strokeLinecap="round" />) : null}
          <path d="M-150 260Q-150 40 -60 22H60Q150 40 150 260Z" fill={c} /><path d="M-150 260Q-150 40 -60 22H60Q150 40 150 260" fill="none" stroke={rim} strokeWidth={6} opacity={0.5} />
          {i % 3 === 1 ? <path d="M-84 -40Q-84 -128 0 -128Q84 -128 84 -40L96 46H-96Z" fill={c} stroke={rim} strokeWidth={6} strokeOpacity={0.5} /> : <ellipse cy={-46} rx={70} ry={82} fill={c} stroke={rim} strokeWidth={6} strokeOpacity={0.5} />}
          {i % 4 === 2 ? <circle cy={-138} r={32} fill={c} /> : null}
        </g>
      );
    })}
  </g>
);

export { clamp, Palm };
