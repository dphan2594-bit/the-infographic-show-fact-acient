// Đoạn 2a: phiến đá, bốn mươi thợ, đường hầm, mực đỏ, chiếc võng (13 → 26 giây)
import React from "react";
import { at, CUT } from "../beats";
import { along, BEAT, drift, E, go, hop, kf, kv, mod, ring, rot, V2, whip, zoom } from "../anim";
import { Act, Brush, Bubbles, Cup, Folk, FolkProps, Hand, Hoe, Jar, K, Lamp, Red, Scrawl, Slab } from "../kit";
import { Cam, P, Spray } from "../stage";
import { clamp, lerpColor, mix, range, rnd, rr, wob } from "../../sumer/motion";
import { Bg, Dust, Glow, Puff, Rays, Txt } from "../../sumer/primitives";
import { Beam, Birds, Boat, Clouds, Column, Crystal, Glyph, LeafShade, Nile, Orb, Palm, Pebbles, Pyramid, Reeds, Stars, Theban, Vault, Village, Wisps } from "../world";
import { lift, S } from "./A";

// ───────────────────────── viện bảo tàng ─────────────────────────
const REASONS = ["Ủ BIA", "UỐNG", "BỌ CẠP", "ĐAU MẮT", "ỐM", "ỐM", "VỚI SẾP", "ỐM"];
/** Tám lý do trên mặt phiến đá; vệt sáng chạy tới đâu chữ nẩy tới đó */
const Reasons: React.FC<{ t: number; a: number }> = ({ t, a }) => (
  <>
    {range(8).map((i) => {
      const x = i % 2 ? 24 : -320, y = -300 + Math.floor(i / 2) * 190, k = 1 + 0.2 * Math.sin(Math.PI * clamp((t - a - Math.floor(i / 2) * 0.07 - (i % 2) * 0.1) / 0.26));
      return (
        <g key={i}>
          <g transform={`translate(${x} ${y}) scale(${k.toFixed(3)})`}><Txt x={0} y={0} size={56} fill={K.red} anchor="start">{REASONS[i]}</Txt></g>
          <Scrawl x={x} y={y + 38} w={290} s={1.1} seed={i + 20} /><Scrawl x={x} y={y + 78} w={250} s={0.9} seed={i + 40} c="#6B5A78" />
        </g>
      );
    })}
  </>
);

/** Người xem bảo tàng, chỉ thấy bóng lưng */
const Visitor: React.FC<{ x: number; s: number; t: number; seed: number; bun?: boolean }> = ({ x, s, t, seed, bun }) => (
  <g transform={`translate(${x + wob(t, 0.16, seed) * 5} ${1990 + wob(t, 0.21, seed) * 6}) scale(${s})`} fill="#0D0630">
    <path d="M-210 200Q-214 -36 -92 -66H92Q214 -36 210 200Z" /><rect x={-40} y={-120} width={80} height={90} /><ellipse cx={0} cy={-196} rx={92} ry={108} />{bun ? <circle cx={0} cy={-318} r={46} /> : null}
  </g>
);

const LAND = at("s06", "đá") - 0.02;
/** Máy dùng chung cho bảo tàng và công trường để phiến đá không nhảy lúc đổi cảnh */
const near = (t: number) => zoom(t, [CUT.slab, 1.12], [CUT.slab + 0.7, 1, E.o], [CUT.crew - 0.1, 1.05, E.l], [CUT.crew + 0.7, 1]);
/** Phiến đá sống qua ba cảnh: rời tay quản đốc, đặt lên bệ, rồi được đám thợ công kênh làm bảng số */
const board = (t: number) => {
  const F = lift(t), ex = CUT.crew;
  if (F.p < 1) return { x: F.x, y: F.y, r: F.r, s: F.s, sx: -Math.cos(F.p * Math.PI) };
  const q = go(t, ex - 0.3, 0.62), f1 = go(t, ex - 0.26, 0.5), f2 = go(t, at("s07", "hai") - 0.16, 0.42);
  const bob = hop(t, BEAT).h * 12 * q;
  return {
    x: 540 + 10 * Math.sin((t / BEAT) * Math.PI) * q,
    y: kf(t, [CUT.slab + 0.38, 780], [LAND - 0.4, 768], [LAND - 0.13, 672, E.o], [LAND, 780, E.I]) + mix(0, -455, q) - 120 * Math.sin(q * Math.PI) - bob,
    r: kf(t, [CUT.slab + 0.38, -3], [LAND - 0.13, 2.6], [LAND, 0, E.i]) + ring(t, LAND, 1.4, 5, 8) + 2.2 * Math.sin((t / BEAT) * Math.PI) * q,
    s: mix(1, 0.6, q), sx: Math.cos((f1 + f2) * Math.PI),
  };
};

export const TheSlab: React.FC<S> = ({ t, part }) => {
  const a = CUT.slab, B = board(t), rise = go(t, a + 0.12, 0.5, E.b), thud = ring(t, LAND, 15, 7, 9), kick = go(t, a - 0.02, 0.7, E.o);
  const plaque = go(t, LAND + 0.05, 0.42, E.b);
  return (
    <Cam x={drift(t, 0.7, 2)[0]} y={ring(t, LAND, 16, 9, 9)} z={near(t)}>
      {part !== "hero" ? (
        <>
          <P d={0.1}><Bg stops={[["#120845", 0], ["#2A1690", 1]]} /></P>
          <P d={0.3}>
            <Vault t={t} y={1010} tones={["#241585", "#3420A6", "#4A2CC4", "#6B3FD8", "#9B56DE"]} edge="#FFC65C" star="#FFD978" w={660} rise={470} />
            <Glow x={540} y={820} r={760} color="#FF9FD0" o={0.55 * kick} /><Rays x={540} y={780} n={13} color="#FFE3A0" o={0.2 * kick} rot={t * 5} />
          </P>
          <P d={0.5}>
            {[-1, 1].map((k) => <Column key={k} x={540 + k * 545} y={1296} h={860} w={150} c="#5A3AD0" d="#371FA0" l="#C9A8FF" a={K.gold} b="#17A79E" carve="#4427B4" lit={k < 0 ? 1 : -1} />)}
            {[[74, 0], [1006, 1]].map(([x, i]) => (
              <g key={x} transform={`translate(${x} 1300)`}>
                <Beam x={0} y={-560} w0={40} w1={230} h={560} c="#FFE9B0" o={0.55 * kick} /><path d="M-70 0V-190H70V0Z" fill="#2B178A" /><path d="M20 0V-190H70V0Z" fill="#1E0F6C" /><rect x={-82} y={-206} width={164} height={24} rx={7} fill="#7A5AE8" />
                {i ? <g fill="#FFC23C"><path d="M-40 -206Q-54 -300 -26 -338H26Q54 -300 40 -206Z" /><path d="M-30 -338Q-40 -402 0 -408Q40 -402 30 -338Z" /><path d="M-28 -390L-34 -430L-10 -404M28 -390L34 -430L10 -404" stroke="#FFC23C" strokeWidth={9} strokeLinejoin="round" /><path d="M8 -206Q26 -300 14 -338H26Q54 -300 40 -206Z" fill="#E08A1E" /><path d="M-14 -372h8M8 -372h8M-6 -356Q0 -350 6 -356" stroke="#7A4A10" strokeWidth={5} strokeLinecap="round" fill="none" /></g>
                  : <g><path d="M-38 -206Q-22 -258 -46 -306Q-60 -350 -26 -372Q-40 -420 -20 -452L-6 -424H10L24 -452Q42 -420 28 -384Q22 -366 26 -340Q56 -280 46 -206Z" fill="#19B3A6" /><path d="M8 -206Q30 -300 6 -372L28 -384Q22 -366 26 -340Q56 -280 46 -206Z" fill="#0F8A86" /><circle cx={-12} cy={-398} r={5} fill={K.gold} /><circle cx={12} cy={-398} r={5} fill={K.gold} /><path d="M-32 -360Q-4 -344 26 -358" stroke={K.gold} strokeWidth={9} fill="none" /></g>}
              </g>
            ))}
          </P>
          <P d={0.7}>
            <path d="M-900 1290H2000V3200H-900Z" fill="#1C0F64" /><path d="M-900 1290H2000" stroke="#8E6BF2" strokeWidth={10} opacity={0.8} />
            {range(15).map((i) => <path key={i} d={`M${540 + (i - 7) * 118} 1296L${540 + (i - 7) * 420} 2300`} stroke="#3A24A4" strokeWidth={6} opacity={0.6} />)}
            {[1360, 1460, 1610, 1830].map((y) => <path key={y} d={`M-900 ${y}H2000`} stroke="#3A24A4" strokeWidth={6} opacity={0.6} />)}
            <ellipse cx={540} cy={1420} rx={620} ry={120} fill="#FFD98A" opacity={0.16 * kick} /><ellipse cx={540} cy={1420} rx={400} ry={76} fill="#FFE9B0" opacity={0.16 * kick} />
          </P>
          <P d={0.6}><Beam x={540} y={-200} w0={250} w1={1180} h={1560} c="#FFF0C0" o={0.42 * kick} />{[-1, 1].map((k) => <Beam key={k} x={540 + k * 520} y={-160} w0={60} w1={420} h={1350} a={k * (20 + 4 * wob(t, 0.2, k))} c={k < 0 ? "#8FB8FF" : "#FF9FD0"} o={0.42 * kick} />)}</P>
          <P><Glow x={540} y={780} r={760} color="#FFD98A" o={0.55 * kick} /></P>
          <Dust t={t} n={46} colors={["#FFFFFF", "#FFE3A0", "#9C8BFF"]} o={0.8} seed={12} />
          <P>
            <g transform={`translate(0 ${mix(1000, 0, rise) + thud})`}>
              <path d="M170 1262H910L960 2300H120Z" fill="#3A22A8" /><path d="M690 1262H910L960 2300H760Z" fill="#2B178A" />
              <rect x={128} y={1218} width={824} height={58} rx={14} fill="#6B4BE0" /><rect x={128} y={1218} width={824} height={16} rx={8} fill="#A38BFF" />
              <g transform={`translate(540 1312) scale(${plaque.toFixed(3)} ${(2 * plaque - plaque * plaque).toFixed(3)})`}>
                <rect x={-352} y={-56} width={704} height={120} rx={26} fill="#1A0E5C" /><rect x={-352} y={-64} width={704} height={120} rx={26} fill={K.gold} />
                <Txt x={0} y={-8} size={54} fill={K.ink}>NĂM 40 ĐỜI RAMSES II</Txt><Txt x={0} y={42} size={42} fill="#7A4A10" w={700}>khoảng 1250 TCN</Txt>
              </g>
            </g>
          </P>
        </>
      ) : null}
      {part !== "back" && lift(t).p >= 0.5 ? (
        <P>
          <Board t={t} b={B} />
          {[-1, 1].map((k) => <Puff key={k} x={540 + k * 370} y={1214} p={clamp((t - LAND) / 0.6)} color="#C9B8FF" n={9} r={230} size={44} seed={k + 4} flat={0.3} />)}
        </P>
      ) : null}
      {part === "hero" ? null : <P d={1.25}><path d="M286 1660Q540 1836 794 1660" fill="none" stroke="#C04BD8" strokeWidth={24} strokeLinecap="round" /><path d="M286 1654Q540 1828 794 1654" fill="none" stroke="#F08BF0" strokeWidth={7} strokeLinecap="round" />{[286, 794].map((x) => <g key={x}><rect x={x - 11} y={1640} width={22} height={420} fill={K.gold} /><rect x={x + 1} y={1640} width={10} height={420} fill={K.goldD} /><circle cx={x} cy={1630} r={25} fill={K.gold} /><circle cx={x - 7} cy={1622} r={8} fill="#FFF3C0" /></g>)}</P>}
      {part === "hero" ? null : <P d={1.6}><Visitor x={150} s={0.95} t={t} seed={1} bun /><Visitor x={960} s={1.12} t={t} seed={2} /></P>}
    </Cam>
  );
};

/** Vẽ phiến đá theo mặt đang quay ra ngoài: chữ khắc → 40 NGƯỜI → 280 NGÀY */
const Board: React.FC<{ t: number; b: ReturnType<typeof board> }> = ({ t, b }) => {
  const d = at("s07", "hai") - 0.05, f2 = t > d - 0.11 + 0.21, big = t > CUT.crew - 0.26 + 0.25, n = Math.round(280 * go(t, d, 0.95));
  const hit = 1 + 0.16 * Math.sin(Math.PI * clamp((t - d - 0.92) / 0.24));
  return (
    <g transform={`translate(${b.x} ${b.y}) rotate(${b.r}) scale(${(b.s * Math.abs(b.sx)).toFixed(4)} ${b.s.toFixed(4)})`}>
      <Slab x={0} y={0} w={720} h={830} glint={clamp((t - CUT.slab - 0.42) / 0.55) + (t > LAND + 0.03 ? clamp((t - LAND - 0.03) / 0.4) - 1 + 1e-3 : 0)}>
        {!big ? <Reasons t={t} a={CUT.slab + 0.5} /> : (
          <g transform={`scale(${hit.toFixed(3)})`}><Txt x={0} y={90} size={f2 ? 390 : 450} fill={f2 ? K.tealD : K.ink}>{f2 ? n : 40}</Txt><Txt x={0} y={270} size={172} fill={f2 ? K.tealD : K.ink}>{f2 ? "NGÀY" : "NGƯỜI"}</Txt></g>
        )}
      </Slab>
    </g>
  );
};

// ───────────────────────── công trường: đám thợ đứng trên, máy hạ xuống đường hầm bên dưới ─────────────────────────
const TOP = 1400, OFF = TOP - 540;
const PATH: readonly V2[] = [[170, 540], [240, 800], [880, 800], [880, 1130], [230, 1130], [230, 1460], [860, 1460]].map(([x, y]) => [x, y + OFF] as const);
const D0 = CUT.tomb - 0.02, D1 = at("s07", "vua") - 0.12, HITS = 10;
/** Đào theo từng nhát cuốc: mỗi nhát vọt lên một đoạn rồi khựng */
export const dig = (t: number) => { const q = clamp((t - D0) / (D1 - D0)) * HITS, k = Math.floor(q); return clamp((k + E.o(clamp((q - k) * 1.5))) / HITS); };
const crane = (t: number) => 1060 * go(t, CUT.tomb - 0.34, 1.5);

export const Site: React.FC<S> = ({ t, part }) => {
  const a = CUT.crew, vua = at("s07", "vua") - 0.08, p = dig(t), [hx, hy, seg] = along(PATH, p), down = crane(t), ex = CUT.ink;
  const w = 1, tunnel = "M170 1400L240 1660H880V1990H230V2320H860";
  const open = go(t, vua, 0.4, E.b), peek = go(t, at("s07", "Ai") - 0.02, 0.18, E.b), turn = kf(t, [vua + 0.6, 0], [vua + 0.72, -0.8, E.O], [vua + 0.92, -0.8], [vua + 1.02, 0.8, E.O]);
  const strike = mod(clamp((t - D0) / (D1 - D0)) * HITS), left = seg === 3, digging = t > D0 && p < 1;
  const dust = range(HITS).map((i) => ({ s: D0 + ((i + 0.05) / HITS) * (D1 - D0), at: along(PATH, (i + 0.8) / HITS) }));
  return (
    <Cam y={down} x={drift(t, 0.7, 2)[0] * (1 - go(t, a, 0.8)) + mix(0, 60, go(t, vua - 0.1, 0.9))} z={t < a + 0.7 ? near(t) : zoom(t, [vua - 0.1, 1], [ex, 1.07, E.sine])}>
      {part === "hero" ? null : <>
      <P d={0.1}>
        <Bg stops={[["#F0609E", 0], ["#FF9A86", 0.16], ["#FFCF86", 0.3], ["#FFEFB0", 0.4], ["#F09A48", 1]]} />
        <Rays x={540} y={420} n={14} color="#FFFFFF" o={0.24} rot={t * 16 + 40 * go(t, at("s07", "hai") - 0.1, 1.1)} /><Orb x={540} y={400} r={290} core="#FFF6D0" halo="#FFF0B8" t={t} n={5} o={0.34} step={0.34} />
      </P>
      <P d={0.2}><Clouds t={t} y={150} h={330} n={5} s={0.72} c="#FFE9DC" d="#FFB3A6" v={18} seed={11} /><Birds t={t - a} x={60} y={250} n={5} c="#B23F6E" v={56} /></P>
      <P d={0.5}><Theban y={760} dx={-18} c={{ peak: "#FFB38C", peakD: "#F08C80", lit: "#FFC08A", shade: "#D9666E", hi: "#FFF0C4", talus: "#F7A070", talusD: "#DE7A66" }} /><Village x={-10} y={764} s={0.5} t={t} m={{ c: "#FFD9A0", d: "#E89A66", l: "#FFF1CF", hole: "#8A3550", cloth: "#19B3A6" }} /></P>
      {range(5).map((r) => <P key={r} d={0.88 + r * 0.03}><path d={`M-900 ${742 + r * 152}Q540 ${702 + r * 152} 2000 ${742 + r * 152}V2400H-900Z`} fill={["#F2AE58", "#EDA24D", "#E89744", "#E28D3C", "#DB8335"][r]} /></P>)}
      </>}
      {part === "back" ? null : <>
      {down < 700 ? <P><Board t={t} b={board(t)} /></P> : null}
      {range(5).map((r) => 760 + r * 152 < down ? null : (
        <P key={r} d={0.88 + r * 0.03}>
          {range(8).map((c) => {
            const i = r * 8 + c, q = go(t, a + 0.02 + Math.hypot(c - 3.5, r * 0.9) * 0.05, 0.42, E.b), h = hop(t, BEAT, rnd(i) * 0.5), lift1 = r === 0 && c > 1 && c < 6, cheer = Math.sin(Math.PI * clamp((t - at("s07", "hai") - c * 0.05 - r * 0.03) / 0.5));
            return q <= 0 ? null : <Folk key={i} x={104 + c * 125} y={728 + r * 152 + 190 * (1 - q) - h.h * (16 + 46 * cheer)} air={h.h * (16 + 46 * cheer)} s={0.29} sq={h.sq * (1 + 0.1 * (1 - q))} t={t} seed={i} skin={i * 7} hair={(["bob", "short", "bald", "side", "short"] as const)[(i * 3) % 5]} collar={[K.teal, "#F2A23A", K.blue, null][i % 4]} mouth={(["smile", "flat", "grin", "smirk"] as const)[i % 4]} look={t > CUT.tomb - 0.35 ? [0, 0.9] : [clamp((3.5 - c) * 0.25, -1, 1), -0.7]} lean={wob(t, 0.94, i) * 4} light={{ side: 1, rim: "#FFF4C2" }} {...(lift1 || cheer > 0.2 ? { toL: [-120, -470] as V2, toR: [120, -470] as V2, openL: true, openR: true } : {})} />;
          })}
        </P>
      ))}
      </>}
      {part === "hero" ? null : <P>
        <Under t={t} />
        {range(34).map((i) => <path key={i} transform={`translate(${rr(i, -80, 1160)} ${rr(i + 40, TOP + 60, 3100)}) rotate(${rr(i + 9, -20, 20)}) scale(${rr(i + 70, 0.7, 1.4)})`} d="M-46 0Q-30 -26 6 -24Q44 -20 48 2Q20 22 -20 20Q-44 16 -46 0Z" fill={i % 2 ? "#6E3682" : "#4B2160"} />)}
        {/* xương khủng long và vò cổ chôn trong đất cho vui mắt */}
        <g transform="translate(560 1860)" stroke="#8E5AA6" strokeWidth={17} strokeLinecap="round" fill="none"><path d="M-70 0H64" /><path d="M-78 -14A14 14 0 1 0 -80 12M72 -14A14 14 0 1 1 74 12" /></g>
        <g transform="translate(560 2216) rotate(-24)" opacity={0.55}><Jar s={0.6} foam={0} band="#7B3F94" t={0} /></g>
        <path d={`M-900 ${TOP}H2000`} stroke="#FFD58E" strokeWidth={24} />
        <clipPath id="duoidat"><rect x={-900} y={TOP - 10} width={2900} height={3200} /></clipPath>
        {p > 0 ? (
          <g fill="none" strokeLinejoin="round" strokeLinecap="round" clipPath="url(#duoidat)">
            {([["#33124A", 252], ["#F0A04B", 222]] as const).map(([c, sw]) => <path key={c} d={tunnel} stroke={c} strokeWidth={sw} pathLength={w} strokeDasharray={`${p.toFixed(4)} 2`} />)}
            <path d={tunnel} stroke="#FFCF7E" strokeWidth={150} opacity={0.6} pathLength={w} strokeDasharray={`${p.toFixed(4)} 2`} />
          </g>
        ) : null}
        {range(9).map((i) => { const x = 430 + (i % 3) * 170, r = Math.floor(i / 3), q = go(t, D0 + (D1 - D0) * ([0.2, 0.55, 0.87][r] + ((r === 1 ? 2 - (i % 3) : i % 3) - 1) * 0.06), 0.2, E.b); return q <= 0 ? null : <g key={i} transform={`translate(${x} ${775 + OFF + r * 330}) scale(${q.toFixed(3)})`}><Scrawl x={-60} y={0} w={110} s={1} seed={i + 3} c="#A8612C" /></g>; })}
        {([[600, 890, 0.24], [480, 1220, 0.6], [560, 1550, 0.9]] as const).map(([x, y, at0], i) => { const q = go(t, D0 + (D1 - D0) * at0, 0.3, E.b); return q <= 0 ? null : <g key={i}><Glow x={x} y={y + OFF - 40} r={250 * q} color="#FFF3B0" o={0.7 + 0.08 * wob(t, 3, i)} /><Lamp x={x} y={y + OFF} s={0.9 * q} t={t + i} /></g>; })}
        {/* phòng mộ mở ra ở cuối hầm */}
        {open > 0 ? (
          <g>
            <circle cx={860} cy={1430 + OFF} r={208 * open} fill="#33124A" /><circle cx={860} cy={1430 + OFF} r={192 * open} fill="#FFCF7E" />
            <clipPath id="phongmo"><circle cx={860} cy={1430 + OFF} r={192 * open} /></clipPath><g clipPath="url(#phongmo)"><Rays x={860} y={1430 + OFF} n={10} r={260} color="#FFFFFF" o={0.45} rot={t * 40} /></g>
            <Glow x={860} y={1430 + OFF} r={420 * open} color="#FFE08A" o={0.6} />
            <g transform={`translate(860 ${1500 + OFF}) scale(${go(t, vua + 0.05, 0.42, E.s).toFixed(3)}) rotate(${ring(t, vua + 0.1, 7, 3, 5)})`}>
              <path d="M-116 62V-90Q-116 -196 0 -196Q116 -196 116 -90V62Z" fill={K.blueD} /><path d="M-102 50V-90Q-102 -180 0 -180Q102 -180 102 -90V50Z" fill={K.gold} /><path d="M20 -178Q102 -172 102 -90V50H40Z" fill={K.goldD} />
              <path d="M-64 -44H64M-64 -10H64M-64 24H64" stroke={K.blue} strokeWidth={13} /><circle cx={0} cy={-114} r={40} fill="#C97A4A" />
              {peek < 0.1 ? <path d="M-22 -118H-8M8 -118H22" stroke={K.ink} strokeWidth={6} strokeLinecap="round" /> : [-1, 1].map((k) => <g key={k}><ellipse cx={k * 15} cy={-118} rx={12} ry={13 * peek} fill="#FFFFFF" /><circle cx={k * 15 + turn * 5} cy={-117} r={5.5 * Math.min(1, peek)} fill={K.ink} /></g>)}
              <path d={peek < 0.1 ? "M-9 -96H9" : "M-8 -94Q0 -100 8 -94"} fill="none" stroke={K.ink} strokeWidth={6} strokeLinecap="round" />
            </g>
          </g>
        ) : null}
        {/* thợ đào dẫn đầu mũi hầm, hai người theo sau */}
        {p > 0.02 ? [0.02, 0.36, 0.66].map((lag, i) => {
          const q = i ? Math.min(p - 0.1 - i * 0.03, lag) : Math.max(0.01, p - lag);
          if (q <= 0.02 && i) return null;
          const [x, y, sg] = along(PATH, q), h = i ? Math.abs(Math.sin(t * 7 + i)) : 1 - strike, lf = sg === 3, still = i > 0 && p - 0.1 - i * 0.03 > lag;
          return p >= 1 && i === 0 ? null : (
            <Folk key={i} x={x - (lf ? -1 : 1) * (i ? 0 : 60)} y={y + 98} s={0.36} flip={lf} t={t} seed={50 + i} skin={i + 1} hair={(["bob", "bald", "short"] as const)[i]} collar={null} mouth={i ? "flat" : "grin"} look={[0.9, 0]} brow={8} shadow={false} lean={i ? 0 : -6 + 20 * strike}
              walk={i && !still ? q * 26 : undefined} toR={[mix(60, 150, 1 - h), mix(-440, -240, 1 - h)]} reachR={200} holdR={<g transform={`rotate(${mix(-40, 62, 1 - h)})`}><Hoe s={0.95} /></g>} light={{ side: 1, rim: "#FFF3B0" }} />
          );
        }) : null}
        {dust.map(({ s, at: [x, y] }, i) => <React.Fragment key={i}><Puff x={x} y={y} p={clamp((t - s) / 0.42)} color="#FFE3B0" n={8} r={150} size={34} seed={i} /><Spray x={x} y={y} t={t - s} n={6} v={620} a0={left ? 180 : -120} a1={left ? 300 : 20} g={1700} r={16} c={["#B7763F", "#8E5AA6"]} life={0.5} shape="chip" seed={i + 3} /></React.Fragment>)}
        {digging ? <Glow x={hx} y={hy} r={230} color="#FFF3B0" o={0.7 * (1 - strike)} /> : null}
      </P>}
    </Cam>
  );
};

/** Lòng đất: các tầng màu đậm dần, rễ cây, hoá thạch, tinh thể, kho báu chôn quên */
const LAYER = [["#85307E", 0, "#B4529C"], ["#6E2976", 300, "#98448F"], ["#59226C", 690, "#80397F"], ["#451B60", 1090, "#6A2E76"], ["#341452", 1500, "#57266A"]] as const;
const Under: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {LAYER.map(([c, y, l], i) => {
      const d = i ? `M-900 ${TOP + y}${range(8).map((j) => `q${180 + 20 * ((j + i) % 3)} ${(j % 2 ? 1 : -1) * (44 + 10 * i)} ${360 + 20 * (j % 2)} 0`).join("")}` : `M-900 ${TOP}H2060`;
      return <g key={i}><path d={`${d}V4600H-900Z`} fill={c} />{i ? <path d={d} fill="none" stroke={l} strokeWidth={10} opacity={0.65} /> : null}</g>;
    })}
    {range(44).map((i) => <path key={i} transform={`translate(${rr(i, -80, 1160)} ${rr(i + 40, TOP + 60, 3100)}) rotate(${rr(i + 9, -20, 20)}) scale(${rr(i + 70, 0.5, 1.3)})`} d="M-46 0Q-30 -26 6 -24Q44 -20 48 2Q20 22 -20 20Q-44 16 -46 0Z" fill={i % 3 ? "#FFFFFF" : "#1D0B3A"} opacity={i % 3 ? 0.07 : 0.2} />)}
    {[[-60, 90], [330, 60], [560, 96], [760, 64], [1010, 110]].map(([x, h], i) => <path key={i} d={`M${x} ${TOP}q${10 + i * 3} ${h * 0.6} ${-6} ${h}M${x + 14} ${TOP}q26 ${h * 0.4} 34 ${h * 0.8}M${x - 10} ${TOP}q-22 ${h * 0.3} -30 ${h * 0.6}`} fill="none" stroke="#C77B5A" strokeWidth={9} strokeLinecap="round" />)}
    {/* ốc đá và cá voi hoá thạch: sa mạc Ai Cập từng là đáy biển */}
    {[[700, 1466, 1], [70, 2030, 1.15], [1010, 2210, 0.9]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${i * 70}) scale(${s})`} fill="none" stroke="#F0B6D0" strokeLinecap="round" opacity={0.7}><path d="M0 0a10 10 0 0 1 20 0a22 22 0 0 1 -44 0a34 34 0 0 1 68 0a46 46 0 0 1 -88 18" strokeWidth={11} /><path d="M34 -14L46 -20M20 -30L26 -42M-4 -34L-6 -47M-26 -20L-38 -26" strokeWidth={6} /></g>)}
    <g transform="translate(150 2760)" fill="none" stroke="#F0B6D0" strokeLinecap="round" strokeLinejoin="round" opacity={0.62}>
      <path d="M150 30Q420 -40 820 -30Q900 -30 960 -90M820 -30Q900 -20 950 40" strokeWidth={24} />{range(13).map((i) => { const x = 210 + i * 44, y = 18 - i * 4.2, h = 118 * Math.sin(((i + 2) / 16) * Math.PI) + 14; return <path key={i} d={`M${x} ${y}q-34 ${h * 0.5} 6 ${h}`} strokeWidth={13} />; })}
      <path d="M150 30Q60 -50 -90 24Q-20 40 20 62Q90 96 150 30Z" fill="#F0B6D0" fillOpacity={0.35} strokeWidth={15} /><circle cx={84} cy={26} r={12} strokeWidth={9} />
    </g>
    <Crystal x={1000} y={1500} s={0.8} r={-24} t={t} seed={1} /><Crystal x={64} y={2520} s={1.25} r={18} t={t} seed={2} c="#FF8FD0" d="#C24BB4" l="#FFE0F4" /><Crystal x={1030} y={2610} s={1.35} r={-16} t={t} seed={3} /><Crystal x={470} y={2560} s={0.8} r={6} t={t} seed={4} c="#FFC65C" d="#E8893A" l="#FFF6D0" />
    {/* bọ hung lăn viên ngọc dọc khe đất giữa hai tầng hầm */}
    <g transform={`translate(${mix(120, 720, mod((t - CUT.crew) * 0.16))} 1826)`}><circle cx={44} cy={-16 + 2 * wob(t, 3)} r={30} fill={K.gold} /><circle cx={36} cy={-26} r={9} fill="#FFF3C0" /><path d="M-52 8Q-56 -34 -16 -36Q20 -34 18 6Z" fill="#17A79E" /><path d="M-16 -36V6" stroke="#0B6E72" strokeWidth={5} /><circle cx={22} cy={-10} r={13} fill="#0B6E72" />{range(3).map((i) => <path key={i} d={`M${-40 + i * 22} 4l${-8 + 7 * Math.sin(t * 16 + i * 2)} 16`} stroke="#0B6E72" strokeWidth={7} strokeLinecap="round" />)}</g>
  </g>
);

/** Bàn của thư ký nhìn từ trên xuống: chiếu cói xanh, phiến đá, khay mực, cuộn giấy; bóng lá cọ đung đưa lướt qua */
const STONE = "M66 196L300 160L620 178L900 150L1022 210L1046 520L1030 860L1050 1180L960 1322L700 1344L420 1326L150 1350L40 1262L52 900L30 560Z";
const Desk: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Bg stops={[["#0F8C94", 0], ["#0A5F78", 1]]} />
    {range(22).map((r) => range(13).map((c) => <rect key={`${r}${c}`} x={c * 96 - 60 + (r % 2) * 48} y={r * 96 - 90} width={88} height={40} rx={14} fill={(r + c) % 3 ? "#13A0A2" : "#0C7486"} opacity={0.55} />))}
    <Beam x={1240} y={-260} w0={360} w1={900} h={2500} a={30} c="#FFF3B8" o={0.42 + 0.04 * wob(t, 0.3)} />
    {/* khay gỗ có hai ô mực đen và đỏ */}
    <g transform="translate(330 1700) rotate(-7)"><rect x={-300} y={-86} width={600} height={196} rx={30} fill="#083F52" opacity={0.5} /><rect x={-300} y={-104} width={600} height={196} rx={30} fill="#C97A3E" /><rect x={-300} y={-104} width={600} height={34} rx={17} fill="#EFA45C" /><circle cx={-196} cy={4} r={58} fill="#8A4B2B" /><circle cx={-196} cy={8} r={46} fill={K.ink} /><ellipse cx={-208} cy={-8} rx={16} ry={8} fill="#5B4A86" /><circle cx={-54} cy={4} r={58} fill="#8A4B2B" /><circle cx={-54} cy={8} r={46} fill={K.red} /><ellipse cx={-66} cy={-8} rx={16} ry={8} fill="#FF9AA0" /><path d="M36 -34H262M36 6H262M36 46H262" stroke="#8A4B2B" strokeWidth={11} strokeLinecap="round" /></g>
    {/* cuộn giấy cói buộc dây */}
    <g transform="translate(872 1748) rotate(12)"><rect x={-190} y={-62} width={390} height={150} rx={66} fill="#083F52" opacity={0.5} /><rect x={-190} y={-80} width={390} height={150} rx={70} fill="#F6D28E" /><rect x={-190} y={14} width={390} height={56} rx={28} fill="#DDA75C" /><ellipse cx={186} cy={-5} rx={32} ry={74} fill="#FFE9B8" /><path d="M186 -44Q206 -10 186 18Q170 0 184 -16" fill="none" stroke="#C98A44" strokeWidth={8} strokeLinecap="round" /><rect x={-40} y={-84} width={34} height={158} rx={10} fill={K.gold} /></g>
    <g transform={`translate(${mix(1120, 560, mod((t - CUT.ink) * 0.13))} ${84 + 8 * wob(t, 0.8)}) rotate(-88)`}><ellipse rx={26} ry={36} fill="#1B3FB8" /><path d="M0 -34V34M-24 -8H24" stroke="#0E2470" strokeWidth={6} /><circle cy={-38} r={15} fill="#0E2470" />{[-1, 1].map((k) => range(3).map((i) => <path key={`${k}${i}`} d={`M${k * 22} ${-18 + i * 18}l${k * 18} ${-8 + i * 8 + 6 * Math.sin(t * 15 + i * 2 + k)}`} stroke="#0E2470" strokeWidth={6} strokeLinecap="round" />))}</g>
    <path d={STONE} transform="translate(16 44)" fill="#063A4C" opacity={0.5} /><path d={STONE} transform="translate(0 24)" fill="#C9A878" stroke="#C9A878" strokeWidth={26} strokeLinejoin="round" />
    <path d={STONE} fill="#FFF8E8" stroke="#FFF8E8" strokeWidth={26} strokeLinejoin="round" />
    {range(20).map((i) => <circle key={i} cx={rr(i, 70, 1010)} cy={rr(i + 30, 210, 1300)} r={rr(i + 60, 8, 26)} fill="#EBD7B2" opacity={0.6} />)}
    <path d="M40 1262L240 1290L330 1240M1046 520L960 560L980 640M66 196L160 250" fill="none" stroke="#DDC193" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
    {range(8).map((i) => <Glyph key={i} k={i * 3 + 1} x={138 + i * 115} y={248} s={0.5} c="#D9B47C" w={11} />)}
    <LeafShade t={t} x={1180} y={-40} s={1.5} r={138} c="#7A4A2A" o={0.13} /><LeafShade t={t} x={-140} y={1500} s={1.2} r={-22} c="#063A4C" o={0.2} seed={4} />
  </g>
);

// ───────────────────────── mực đỏ ─────────────────────────
const ITEMS = [["NGÀY 1", "ĐAU MẮT", 610], ["NGÀY 2", "Ủ BIA", 400], ["NGÀY 3", "BỌ CẠP", 500]] as const;
const W0 = at("s08", "lý") + 0.02, WD = 0.34, WG = 0.5;
/** Đường vẽ võng: nét mực cuối cùng rạch đôi trang giấy */
export const SWEEP = CUT.lazy - 0.26;
export const ARC = "M-60 770Q540 1190 1140 770";
const onArc = (p: number): V2 => [mix(-60, 1140, p), (1 - p) ** 2 * 770 + 2 * p * (1 - p) * 1190 + p * p * 770];
/** Đầu cọ, toạ độ màn hình (máy ở cảnh này đứng yên theo trục chữ) */
export const nib = (t: number): V2 => {
  const y = (i: number) => 408 + i * 300, hold: V2 = [250, 420 + 10 * wob(t, 1.3)];
  if (t < W0) return kv(t, [CUT.ink - 0.3, [1300, -260]], [CUT.ink - 0.02, hold, E.o, -90], [CUT.ink + 0.1, hold], [W0 - 0.16, [230, 352], E.o], [W0, [128, y(0)], E.i]);
  for (let i = 0; i < 3; i++) {
    const s = W0 + i * WG, x1 = 128 + ITEMS[i][2];
    if (t < s + WD) { const p = E.sine((t - s) / WD); return [mix(128, x1, p), y(i) + Math.sin(p * Math.PI * 9) * 34]; }
    if (i < 2 && t < s + WG) return kv(t, [s + WD, [x1, y(i)]], [s + WG, [128, y(i + 1)], E.io, -170]);
  }
  const e = W0 + 2 * WG + WD;
  if (t < SWEEP) return kv(t, [e, [128 + ITEMS[2][2], y(2)]], [e + 0.3, [860, 880], E.o, 40], [SWEEP - 0.16, [120, 690], E.io, 60], [SWEEP, onArc(0)]);
  return t < CUT.lazy ? onArc(E.io((t - SWEEP) / (CUT.lazy - SWEEP))) : kv(t, [CUT.lazy, onArc(1)], [CUT.lazy + 0.3, [1900, 200], E.o]);
};

export const Ink: React.FC<S> = ({ t, part }) => {
  const a = CUT.ink, [nx, ny] = nib(t), [ox] = nib(t - 0.05);
  const lagX = clamp((ox - nx) * 0.12, -26, 26), tilt = 40 + lagX * 0.8, [hx, hy] = rot(0, -262, tilt);
  const [px, py] = [nx + hx, ny + hy];
  return (
    <Cam x={0} y={0} z={zoom(t, [a, 1.05], [a + 0.6, 1, E.o])}>
      {part !== "hero" ? (
        <P>
          <Desk t={t} />
          {ITEMS.map(([d, w, len], i) => {
            const q = go(t, at("s08", "nghỉ") - 0.12 + i * 0.12, 0.4, E.b), s = W0 + i * WG, p = E.sine(clamp((t - s) / WD)), nod = ring(t, s + WD * 0.8, 9, 3.4, 7);
            return (
              <g key={i} transform={`translate(${mix(-900, 0, q)} ${450 + i * 300})`}>
                <Red x={120} y={0} size={142} anchor="start" p={p} w={len + 20}>{w}</Red>
                <g transform={`translate(120 ${112 + nod})`}><Txt x={0} y={0} size={92} fill={K.ink} anchor="start">{d}</Txt></g>
                <Scrawl x={520} y={84} w={430} s={1.6} seed={i + 5} p={go(t, a + 0.3 + i * 0.12, 0.6, E.l) * 1.05} />
                <path d={`M110 150H${mix(110, 970, go(t, a + 0.2 + i * 0.12, 0.5))}`} stroke="#DDC193" strokeWidth={8} strokeLinecap="round" />
                <Spray x={128 + len} y={-40} t={t - s - WD} n={7} v={560} a0={-120} a1={10} g={1800} r={13} c={[K.red]} life={0.5} seed={i + 2} />
              </g>
            );
          })}
        </P>
      ) : null}
      {part !== "back" && nx < 1700 ? (
        <P>
          <path d={`M${px + 30} ${py - 10}Q${(px + 1180) / 2 + 120} ${py + 40} 1240 ${Math.max(py + 420, 900)}`} fill="none" stroke="#87432C" strokeWidth={150} strokeLinecap="round" transform="translate(0 22)" />
          <Brush x={nx} y={ny} r={tilt} s={1.5} />
          <path d={`M${px + 30} ${py - 10}Q${(px + 1180) / 2 + 120} ${py + 40} 1240 ${Math.max(py + 420, 900)}`} fill="none" stroke="#B4653D" strokeWidth={126} strokeLinecap="round" />
          <Hand x={px} y={py} s={3} r={-34 + lagX} c="#B4653D" d="#87432C" />
        </P>
      ) : null}
    </Cam>
  );
};

// ───────────────────────── chiếc võng ─────────────────────────
export const Lazy: React.FC<S> = ({ t }) => {
  const a = CUT.lazy, w = at("s09", "lười") - 0.05, ex = CUT.wait, plop = a + 0.5, jolt = t > ex - 0.06;
  const net = go(t, a + 0.06, 0.34, E.b), sag = 74 * go(t, plop, 0.12, E.o) - ring(t, plop + 0.1, 40, 1.9, 4) * 0.8, swing = 4.6 * wob(t - a, 0.42) + ring(t, plop, 5, 1.1, 1.6);
  // hai đầu dây co từ mép giấy về hai thân cọ
  const k = go(t, a + 0.02, 0.42), L: V2 = [mix(-60, 130, k), mix(770, 850, k)], R: V2 = [mix(1140, 960, k), mix(770, 850, k)], cy = 1190 + sag;
  const man = (x: number): FolkProps => {
    const f = go(x, a + 0.16, plop - a - 0.16, E.i), z = jolt && x > ex - 0.06;
    return { x: 806, y: mix(-240, 996, f) + (x > plop ? 0.5 * (74 * go(x, plop, 0.12, E.o) - ring(x, plop + 0.1, 40, 1.9, 4) * 0.8) : 0) - 70 * Math.sin(Math.PI * clamp((x - ex + 0.06) / 0.2)), r: mix(-40, -88, f), s: 0.98, headR: -10 + 5 * wob(x, 0.45), mouth: z ? "o" : "smile", open: z ? 1.15 : 0.08, browY: z ? -14 : 0 };
  };
  const nap = (sd: number, d: number): number => go(t, a + d, 0.5, E.b);
  const zs = (x: number, y: number, s: number) => range(3).map((i) => { const q = mod(t * 0.6 + i / 3 + s * 0.2), on = go(t, a + 0.9, 0.3); return jolt ? null : <Txt key={i} x={x + q * 90 + Math.sin(q * 6) * 14} y={y - q * 190} size={40 + q * 56} fill="#FFFFFF" o={Math.sin(q * Math.PI) * on}>z</Txt>; });
  const think = at("s09", "nghĩ") - 0.1, punch = 1 + 0.24 * (go(t, w, 0.34, E.s) - go(t, w + 0.14, 0.34));
  const [dx, dy] = drift(t, 1, 4);
  return (
    <Cam x={dx} y={dy + mix(-60, 0, go(t, a, 0.8, E.o))} z={zoom(t, [a, 1.07], [a + 0.8, 1, E.o], [ex, 1.05, E.l])}>
      <P d={0.05}><Bg stops={[["#2A1C96", 0], ["#7A35C0", 0.24], ["#E0529E", 0.42], ["#FF9468", 0.54], ["#FFD27A", 0.62], ["#FFA36B", 1]]} /><Stars t={t} n={46} h={520} seed={7} /><Rays x={540} y={960} n={12} color="#FFE08A" o={0.17} rot={t * 6} r={1500} /></P>
      <P d={0.12}><Orb x={540} y={mix(1180, 960, go(t, a, 1.2, E.o))} r={176} core="#FFF3C0" halo="#FFD27A" t={t} n={5} o={0.26} step={0.5} /><Wisps t={t} y={640} h={420} n={7} c="#FF7FA8" o={0.75} seed={3} v={20} s={1.1} /><Birds t={t - a} x={736} y={676} n={5} s={0.86} c="#7A2F9E" v={-26} seed={2} /></P>
      <P d={0.3}>
        <Pyramid x={196} y={1066} w={210} h={228} c="#B0449C" d="#6E2C98" haze="#FF9468" lit={1} /><Pyramid x={372} y={1066} w={120} h={130} c="#BC4C9C" d="#7A319C" haze="#FF9468" lit={1} /><Pyramid x={880} y={1066} w={164} h={178} c="#B0449C" d="#6E2C98" haze="#FF9468" />
        <path d="M-900 1068Q540 1046 2200 1068V1100H-900Z" fill="#5A2290" />{[60, 300, 700, 760, 960, 1080].map((x, i) => <Palm key={x} x={x} y={1072} s={0.42 + 0.12 * (i % 3)} t={t} seed={i} flat="#5A2290" />)}
        <Nile t={t} y={1070} h={300} top="#FF9A78" bot="#6A2BA0" glint="#FFF0B0" gx={540} gw={190} ripple="#FFC0A8" />
        <Boat x={236 + (t - a) * 16} y={1128} s={0.7} hull="#3A1770" hullD="#28104F" sail="#FFC7A0" sailD="#F08A90" t={t} seed={1} /><Boat x={862 - (t - a) * 13} y={1104} s={0.5} hull="#3A1770" hullD="#28104F" sail="#FFD2A8" sailD="#F08A90" t={t} seed={4} flip />
      </P>
      <P d={0.95}><g transform={`rotate(${-1.6 * Math.max(0, swing) / 4} 110 1260)`}><Palm x={110} y={1260} s={1.65} t={t} flat="#35196E" seed={3} /></g><g transform={`rotate(${1.6 * Math.max(0, -swing) / 4} 985 1260)`}><Palm x={985} y={1260} s={1.75} t={t} flat="#35196E" seed={6} /></g></P>
      <P><path d="M-900 1250Q540 1236 2000 1250V3300H-900Z" fill="#43207F" /><path d="M-900 1250Q540 1236 2000 1250" fill="none" stroke="#FFB27A" strokeWidth={12} /><path d="M-900 1560Q300 1490 2000 1600V3300H-900Z" fill="#381A6E" /><Pebbles y0={1300} y1={1800} n={22} seed={9} c="#331663" l="#7A3FA8" />{[-20, 214, 700, 1090].map((x, i) => <Reeds key={x} x={x} y={1262} s={0.5 + 0.12 * (i % 2)} c="#5A2A98" d="#3A1770" t={t} seed={i + 4} n={7} ear="#FFB27A" />)}</P>
      <P>
        <g transform={`rotate(${swing.toFixed(2)} 540 560)`}>
          <path d={`M${L[0]} ${L[1]}Q540 ${cy} ${R[0]} ${R[1]}`} fill="none" stroke={lerpColor(K.red, "#FFF0CF", go(t, a + 0.16, 0.3))} strokeWidth={mix(30, 20, k)} strokeLinecap="round" />
          {t > a + 0.14 ? <Act t={t} seed={60} skin={0} hair="bob" legs shadow={false} toL={[-128, -330]} toR={[112, -226]} light={{ side: 1, rim: "#FFD38A" }} pose={man} holdR={<g transform={`rotate(${88 - swing})`}><Cup s={1.1} /></g>} /> : null}
          {net > 0 ? (
            <g transform={`translate(540 850) scale(${mix(0.86, 1, net)} ${net.toFixed(3)}) translate(-540 -850)`}>
              <path d={`M130 850Q300 ${1130 + sag} 540 ${1130 + sag}Q800 ${1130 + sag} 960 850Q800 ${1050 + sag * 0.9} 540 ${1056 + sag * 0.9}Q280 ${1050 + sag * 0.9} 130 850Z`} fill={K.teal} /><path d={`M160 890Q320 ${1090 + sag} 540 ${1092 + sag}Q770 ${1090 + sag} 930 890`} fill="none" stroke="#7CF0E0" strokeWidth={10} strokeDasharray="22 18" />
            </g>
          ) : null}
        </g>
        <Folk x={250} y={mix(2050, 1400, nap(0, 0.34))} s={0.96} r={-14 + ring(t, a + 0.7, 5, 2, 5)} t={t} seed={61} skin={3} hair="bald" mouth="o" open={jolt ? 1.15 : 0.08} browY={jolt ? -14 : 0} mouthS={jolt ? 1.3 : 0.8 + 0.3 * wob(t, 0.5)} headR={-14 + 4 * wob(t, 0.5)} toL={[-104, -160]} toR={[92, -160]} light={{ side: 1, rim: "#FFD38A" }} />
        <Jar x={470} y={mix(2000, 1396, nap(1, 0.42))} s={0.8} t={t} r={wob(t, 0.3) * 2 + ring(t, a + 0.8, 6, 3, 6)} />
        <Folk x={830} y={mix(2060, 1400, nap(2, 0.5))} s={0.96} r={12 + 3 * wob(t, 0.31)} t={t} seed={62} skin={2} hair="short" mouth={jolt ? "o" : "smile"} lid={jolt ? 0 : 0.55} open={jolt ? 1.15 : 0.6} browY={jolt ? -14 : 0} headR={10} toL={[-112, -404]} toR={[112, -404]} light={{ side: -1, rim: "#FFD38A" }} />
        {zs(330, 880, 0)}{zs(620, 720, 1)}
        <Bubbles x={470} y={1060} t={t} n={7} w={110} h={260} s={0.9} />
      </P>
      <P d={1.06}>
        <circle cx={290} cy={680} r={24 * go(t, think - 0.24, 0.3, E.b)} fill="#FFFFFF" /><circle cx={344} cy={620} r={40 * go(t, think - 0.14, 0.3, E.b)} fill="#FFFFFF" />
        <g transform={`translate(540 ${430 + 8 * wob(t, 0.4)}) scale(${go(t, think - 0.02, 0.5, E.s).toFixed(3)} ${go(t, think - 0.05, 0.5, E.s).toFixed(3)}) rotate(${ring(t, w, 4, 5, 6)})`}>
          {([[-250, -30, 118], [-110, -110, 132], [70, -118, 140], [230, -40, 122], [-150, 40, 110], [40, 46, 118], [190, 40, 104]] as const).map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r * (1 + 0.025 * wob(t, 0.6, i * 1.7))} fill="#FFFFFF" />)}
          <g transform={`scale(${punch.toFixed(3)})`}><Txt x={0} y={26} size={160} fill={K.ink}>{t < w ? "LƯỜI?" : "LƯỜI!"}</Txt></g>
        </g>
      </P>
      <P d={1.7}><Fore2 t={t} /></P>
    </Cam>
  );
};
const Fore2: React.FC<{ t: number }> = ({ t }) => <g fill="#280F55"><path d="M-900 1862Q-300 1810 0 1850T480 1862T1160 1840T2000 1850V2600H-900Z" />{[60, 1020].map((x, j) => <g key={x} transform={`translate(${x} 1940) scale(${j ? 1.25 : 1.05})`}>{range(7).map((k) => <path key={k} transform={`rotate(${(k - 3) * 15 + wob(t, 0.25, k + j * 4) * 4})`} d="M-13 20Q-20 -170 0 -330Q20 -170 13 20Z" />)}</g>)}</g>;
export { whip };
