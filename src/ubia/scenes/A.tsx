// Đoạn 1: ba lý do nghỉ đầu tiên (0 → 13 giây). Mỗi cảnh tự vào và tự ra: vật cuối cảnh này là vật đầu cảnh sau.
import React from "react";
import { at, CUT, TOTAL } from "../beats";
import { BEAT, drift, dangle, E, go, hop, jelly, kf, kv, mod, ring, rot, V2, whip, zoom } from "../anim";
import { Act, Brush, Bubbles, Cup, Door, Flood, Folk, FolkProps, Fore, FreeArm, Hand, HEAD, Hoe, Jar, K, KILT, Red, Scorpion, Scrawl, Slab, TORSO, toWorld } from "../kit";
import { Cam, Clip, P, Spray, Streaks } from "../stage";
import { clamp, lerpColor, mix, range, rnd, wob } from "../../sumer/motion";
import { Bg, Dust, Glow, Puff, Rays, Sparkle, Txt } from "../../sumer/primitives";
import { Beam, Birds, Boat, Clouds, Column, Dune, Frieze, Glyph, JarRow, Lantern, LeafShade, Nile, Orb, Palm, Pebbles, Pyramid, Reeds, Stars, Tint, Valley, Wisps } from "../world";

/** part: "back" = mọi thứ trừ vật nối, "hero" = riêng vật nối để giữ nó nổi trên chỗ chuyển cảnh */
export type S = { t: number; part?: "back" | "hero" };

// ───────────────────────── gian nhà ủ bia ─────────────────────────
const ARCH = "M140 1340V560A400 400 0 0 1 940 560V1340Z";
/** Gian bếp nhìn qua cửa vòm ra sông Nile buổi sáng; mặt trời nằm đúng sau đầu cô ủ bia */
export const Room: React.FC<{ t: number; o?: number }> = ({ t }) => {
  const id = React.useId();
  return (
    <g>
      <P d={0.05}>
        <Bg stops={[["#2FB0E6", 0], ["#7FDDEA", 0.22], ["#E9F7C8", 0.4], ["#FFE59A", 0.5], ["#FFD27A", 1]]} />
        <Rays x={540} y={560} n={14} color="#FFFFFF" o={0.2} rot={t * 7} r={1300} />
        <Orb x={540} y={560} r={210} core="#FFFBE4" halo="#FFF8CF" t={t} n={4} o={0.42} step={0.42} />
      </P>
      <P d={0.1}><Clouds t={t} y={330} h={330} n={4} s={0.62} c="#FFFFFF" d="#CBEDF2" v={12} seed={7} /><Birds t={t} x={150} y={330} n={5} s={0.85} c="#2F7893" v={14} /></P>
      <P d={0.15}>
        <Pyramid x={262} y={960} w={196} h={214} c="#FFD795" d="#EFA763" haze="#FFE9A8" tip="#FFF6D2" />
        <Pyramid x={420} y={960} w={120} h={130} c="#FFDDA2" d="#F2B273" haze="#FFE9A8" />
        <Pyramid x={846} y={960} w={150} h={164} c="#FFD795" d="#EFA763" haze="#FFE9A8" />
        <path d="M-600 962Q300 936 1700 962V1010H-600Z" fill="#6CC58E" />
        {[196, 330, 744, 812, 900].map((x, i) => <Palm key={x} x={x} y={966} s={0.34 + 0.08 * (i % 3)} t={t} seed={i} flat={i % 2 ? "#3F9E7A" : "#57B384"} />)}
      </P>
      <P d={0.2}>
        <Nile t={t} y={968} h={300} top="#8FE7E4" bot="#1FA6B8" glint="#FFFBE0" gx={540} gw={260} ripple="#FFFFFF" />
        <Boat x={236 + t * 9} y={1040} s={0.62} hull="#B5563A" hullD="#7E3230" sail="#FFFFFF" sailD="#FFE2B0" t={t} seed={1} />
        <Boat x={860 - t * 6} y={1012} s={0.42} hull="#B5563A" hullD="#7E3230" sail="#FFF6E0" sailD="#FFD9A0" t={t} seed={3} flip />
      </P>
      <P d={0.32}>{[[176, 1], [262, 0.8], [828, 0.86], [912, 1.06]].map(([x, s], i) => <Reeds key={i} x={x} y={1330} s={s * 1.05} c="#2F9E6E" d="#1E7F64" t={t} seed={i + 2} n={8} ear="#F6C766" />)}</P>
      {/* tường gạch bùn có cửa vòm */}
      <P d={0.45}>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7A2650" /><stop offset="0.32" stopColor="#C6483F" /><stop offset="0.72" stopColor="#E97B3A" /><stop offset="1" stopColor="#C6483F" /></linearGradient>
        <path d={`M-900 -900H1980V2800H-900Z${ARCH}`} fillRule="evenodd" fill={`url(#${id}w)`} />
        <clipPath id={`${id}c`}><path d={`M-900 -900H1980V2800H-900Z${ARCH}`} clipRule="evenodd" /></clipPath>
        <g clipPath={`url(#${id}c)`}>
          {range(15).map((r) => range(9).map((i) => rnd(r * 7 + i * 3) > 0.48 ? <rect key={`${r}${i}`} x={i * 172 - 250 + (r % 2) * 84} y={-60 + r * 98} width={150} height={74} rx={16} fill={rnd(r + i * 5) > 0.5 ? "#FFB45E" : "#5E1C48"} opacity={0.17} /> : null))}
          <Glow x={540} y={720} r={760} color="#FFD27A" o={0.55} />
        </g>
        <path d="M140 1340V560A400 400 0 0 1 940 560V1340" fill="none" stroke="#8C2F45" strokeWidth={74} /><path d="M140 1340V560A400 400 0 0 1 940 560V1340" fill="none" stroke="#FFC65C" strokeWidth={54} />
        <path d="M140 1340V560A400 400 0 0 1 940 560V1340" fill="none" stroke="#128E93" strokeWidth={34} strokeDasharray="46 22" /><path d="M140 1340V560A400 400 0 0 1 940 560V1340" fill="none" stroke="#FFF3D8" strokeWidth={9} strokeDasharray="18 50" strokeDashoffset={-14} />
        <Beam soft x={540} y={900} w0={760} w1={1500} h={900} c="#FFE9A8" o={0.3 + 0.03 * wob(t, 0.3)} />
      </P>
      {/* xà nhà, bó lúa, đèn treo */}
      <P d={0.62}>
        <rect x={-700} y={36} width={2500} height={58} rx={29} fill="#6A2142" /><rect x={-700} y={36} width={2500} height={18} rx={9} fill="#B4484A" />
        {[60, 1018].map((x, i) => <g key={x} transform={`translate(${x} 80) rotate(${(3 * wob(t, 0.27, i * 2)).toFixed(2)})`}><path d="M0 0V60" stroke="#6A2142" strokeWidth={8} /><g transform="translate(0 60) rotate(180)"><Reeds x={0} y={0} s={0.62} c="#F2B04A" d="#D98A2F" t={t} n={9} seed={i + 5} ear="#FFDF8A" /></g><rect x={-26} y={46} width={52} height={26} rx={9} fill={K.teal} /></g>)}
        <Lantern x={214} y={84} len={96} s={0.72} t={t} seed={1} /><Lantern x={866} y={84} len={130} s={0.72} t={t} seed={2.4} />
        <rect x={-420} y={742} width={528} height={28} rx={14} fill="#6A2142" /><rect x={-420} y={742} width={528} height={9} rx={4} fill="#FF9F5A" /><Jar x={40} y={742} s={0.62} foam={0} band="#F2B84B" t={t} />
        <rect x={978} y={816} width={528} height={28} rx={14} fill="#6A2142" /><rect x={978} y={816} width={528} height={9} rx={4} fill="#FF9F5A" /><Jar x={1046} y={816} s={0.56} foam={0} band={K.teal} t={t} />
      </P>
      <P d={0.8}>
        <path d="M-700 1330H1780V2900H-700Z" fill="#9E3A3A" />
        {range(5).map((r) => { const y0 = 1330 + 92 * r + 18 * r * r, y1 = 1330 + 92 * (r + 1) + 18 * (r + 1) ** 2; return range(16).map((i) => { const f = (k: number, y: number) => 540 + (k - 8) * (150 + (y - 1330) * 0.2); return (i + r) % 2 ? <path key={`${r}${i}`} d={`M${f(i, y0)} ${y0}H${f(i + 1, y0)}L${f(i + 1, y1)} ${y1}H${f(i, y1)}Z`} fill="#B64B40" /> : null; }); })}
        <path d="M200 1330H880L1100 2100H-20Z" fill="#FFD27A" opacity={0.24} /><rect x={-700} y={1318} width={2480} height={22} rx={8} fill="#FFC873" />
        <JarRow x={-40} y={1420} n={2} gap={128} s={0.86} t={t} seed={2} /><JarRow x={992} y={1424} n={2} gap={128} s={0.9} t={t} seed={5} />
      </P>
      <Dust t={t} n={34} colors={["#FFFFFF", "#FFF2C0"]} o={0.85} seed={4} />
    </g>
  );
};

/** Viền nắng của cô ủ bia: ấm và đậm hơn trời ngoài cửa sổ để vai và má không chìm vào nền */
const SUN = "#FFC27D";
/** Bọt khí bay sau lưng, toả ra hai bên đầu để không đè lên mặt */
const FIZZ = { n: 26, w: 780, h: 660, s: 1.35, c: "#FFB52E" };

/** Cô ủ bia đứng sau vò, hai tay giơ phiến đá. T chạy liền từ cảnh cuối sang cảnh đầu nên video lặp không thấy vết nối */
export const Hostess: React.FC<{ T: number; pose: (T: number) => FolkProps; foam?: number; sq?: number; jar?: { x: number; y: number; s: number; r?: number }; slab: { x: number; y: number; r: number; sx: number; h?: number }; children: React.ReactNode }> = ({
  T, pose, foam = 0.62, sq = 1, jar = { x: 540, y: 1500, s: 2.5 }, slab, children,
}) => {
  const fix: FolkProps = { t: T, seed: 3, skin: 0, hair: "bob", legs: false, sit: true, collar: K.teal, armL: null, armR: null, light: { side: 1, rim: SUN } };
  const p = { ...fix, ...pose(T) };
  const hand = (k: 1 | -1): V2 => { const [x, y] = rot(k * (286 * Math.abs(slab.sx) + 18), 88, slab.r); return [slab.x + x, slab.y + y]; };
  return (
    <g>
      <Glow x={540} y={760} r={640} color="#FFF3B8" o={0.6} />
      <Bubbles x={540} y={900} {...FIZZ} t={T + 3} />
      <Act {...fix} pose={pose} />
      <Jar {...jar} sq={sq} t={T} foam={foam} />
      <g transform={`translate(${slab.x} ${slab.y}) rotate(${slab.r}) scale(${slab.sx.toFixed(4)} 1)`}><Slab x={0} y={0} w={600} h={slab.h ?? 320}>{children}</Slab></g>
      <FreeArm p={p} side={-1} to={hand(-1)} reach={300} bend={1.15} hand={64} />
      <FreeArm p={p} side={1} to={hand(1)} reach={300} bend={1.15} hand={-64} />
    </g>
  );
};

/** Cú lật phiến đá nối cuối video với đầu video */
export const FLIP = TOTAL - 0.4;
export const flip = (T: number) => go(T, FLIP, 0.62, E.b);
export const Hook: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <>
    <Txt x={0} y={-58} size={86} fill={K.ink}>NGHỈ LÀM:</Txt>
    <g transform={`translate(0 58) scale(${k})`}><Red x={0} y={54} size={164}>Ủ BIA</Red></g>
  </>
);

export const Brew: React.FC<S> = ({ t }) => {
  const b = at("s01", "ủ") - 0.04, ex = CUT.boss;
  const pose = (T: number): FolkProps => {
    const up = kf(T, [b - 0.24, 0], [b - 0.06, -1, E.o], [b + 0.12, 1.25, E.o], [b + 0.3, 0.85], [b + 0.5, 1]);
    const h = hop(T, BEAT);
    return {
      x: 540, y: 1410 - 16 * h.h - 18 * up, s: 1.92, sq: 1 + 0.025 * up + (h.sq - 1) * 0.22, lean: Math.sin((T / BEAT) * Math.PI) * 1.6,
      headR: Math.sin((T / BEAT) * Math.PI + 0.5) * 3.4 + 3 * up, browY: -4 - 9 * Math.max(0, up), brow: -8, mouth: T < b ? "smile" : "grin", mouthS: 1.15 + 0.1 * Math.max(0, up),
      look: kv(T, [0.16, [0, 0.1]], [0.4, [0.05, 0.85]], [b - 0.3, [0.05, 0.85]], [b - 0.1, [0, 0.95]], [b + 0.1, [0, 0]]), shut: T > ex - 0.42 ? "joy" : null, open: T > b && T < b + 0.5 ? 1.06 : undefined,
    };
  };
  const th = flip(t + TOTAL) * Math.PI;
  const word = 1 + 0.2 * (go(t, b, 0.5, E.s) - go(t, b + 0.12, 0.4, E.io));
  const [dx, dy] = drift(t, 0.6, 1);
  return (
    <Cam x={dx} y={-60 + dy} z={zoom(t, [0, 1.0], [b, 1.04, E.l], [b + 0.18, 1.075, E.b], [ex, 1.12, E.i])}>
      <Room t={t} />
      <P>
        <Hostess
          T={t} pose={pose} sq={kf(t, [b - 0.2, 1], [b - 0.04, 0.95, E.o], [b + 0.1, 1.05, E.o], [b + 0.26, 0.98], [b + 0.42, 1])}
          foam={kf(t, [b - 0.16, 0.62], [b, 0.4, E.o], [b + 0.2, 1.0, E.b], [ex - 0.5, 0.92])}
          slab={{ x: 540, y: 1210 - 6 * hop(t - 0.05, BEAT).h, r: -2 + ring(t, b, 3.4, 4, 5), sx: Math.abs(Math.cos(th)) }}
        >
          <Hook k={word} />
        </Hostess>
        <Spray x={540} y={930} t={t - b} n={26} v={1500} a0={-172} a1={-8} g={3000} r={26} c={["#FFFFFF", "#FFF0CE"]} life={0.75} spread={260} />
        <Spray x={540} y={940} t={t - b - 0.26} n={14} v={1050} a0={-165} a1={-15} g={2800} r={20} c={["#FFFFFF", "#FFE7B5"]} life={0.7} spread={300} seed={5} />
      </P>
      <P d={1.7}><Fore t={t} c="#8E3A24" kind="jar" /></P>
      <Flood t={t} a={ex - 0.52} d={0.5} y={930} colors={["#FFE3A6", "#FFFFFF", K.stone]} />
    </Cam>
  );
};

// ───────────────────────── quản đốc ─────────────────────────
/** Thung lũng ban đêm nhìn từ chỗ quản đốc; up = nâng đường chân trời cho khớp với cảnh ban ngày */
export const Office: React.FC<{ t: number; dx?: number; up?: number; rot?: number }> = ({ t, dx = 0, up = 0 }) => {
  const y = 1150 - 140 * up;
  return (
    <g>
      <Valley t={t} y={y} dx={dx} night />
      <P d={0.8}>
        <path d={`M-1400 ${y - 10}Q540 ${y - 70} 2480 ${y - 10}V3400H-1400Z`} fill="#0A3558" /><path d={`M-1400 ${y - 10}Q540 ${y - 70} 2480 ${y - 10}`} fill="none" stroke="#3FB9B4" strokeWidth={9} opacity={0.7} />
        <path d={`M-1400 ${y + 150}Q300 ${y + 60} 2480 ${y + 190}V3400H-1400Z`} fill="#072745" /><Pebbles y0={y + 60} y1={y + 560} n={20} seed={3} c="#0E4468" l="#1C7088" />
      </P>
      <Dust t={t} n={30} colors={["#7CF0E0", "#FFE3A0"]} o={0.7} seed={9} rise={26} />
    </g>
  );
};
export const BOSS: FolkProps = { seed: 11, skin: 1, hair: "short", collar: "#F2A23A", legs: false, light: { side: 1, rim: "#8FF5E4" } };

/** Sổ đá của quản đốc: mỗi dòng một người, đỏ là lý do. show = nét mực đen hiện dần */
const Book: React.FC<{ rows: readonly [string, number][]; show?: number }> = ({ rows, show = 1 }) => (
  <g>
    {rows.map(([w, p], i) => {
      const q = clamp(show * 1.5 - i * 0.25);
      return (
        <g key={i} transform={`translate(0 ${-205 + i * 172})`}>
          <Red x={-212} y={20} size={82} p={p} anchor="start" w={w.length * 47}>{w}</Red>
          <Scrawl x={-212} y={62} w={420} s={1.15} seed={i + 2} p={q} />
          <path d={`M-215 96H${mix(-215, 215, q)}`} stroke={K.stoneD} strokeWidth={6 * Math.min(1, q * 5)} strokeLinecap="round" />
        </g>
      );
    })}
  </g>
);

const Book3: React.FC<{ p: number }> = ({ p }) => (
  <g transform="translate(0 139)"><Red x={-212} y={20} size={82} p={p} anchor="start" w={330}>BỌ CẠP</Red><Scrawl x={-212} y={62} w={420} s={1.15} seed={4} /><path d="M-215 96H215" stroke={K.stoneD} strokeWidth={6} strokeLinecap="round" /></g>
);

export const Boss: React.FC<S> = ({ t, part }) => {
  const a = CUT.boss, ex = CUT.cliff, n = at("s02", "gật") - 0.02, w0 = at("s02", "ghi") - 0.1, w1 = at("s02", "sổ") + 0.12;
  const pose = (T: number): FolkProps => {
    const nod = kf(T, [n - 0.2, 0], [n - 0.03, -0.55, E.o], [n + 0.13, 1], [n + 0.27, -0.25], [n + 0.4, 0.7], [n + 0.56, 0]);
    const w = go(T, w0 - 0.14, 0.2) - go(T, w1 + 0.04, 0.24);
    return {
      x: 310, y: 1530, s: 2.05, headY: nod * 20, headR: 3 + nod * 3 + w * 6, nod: nod * 0.9 + w * 0.45, lean: -1.5 + 4.5 * w + wob(T, 0.5) * 0.8, look: kv(T, [a, [0.95, 0.35]], [n - 0.2, [0.2, 0.1]], [w0 - 0.2, [0.2, 0.2]], [w0 - 0.04, [1, 0.75]], [w1 + 0.06, [1, 0.6]], [w1 + 0.2, [0.1, 0]]),
      brow: -3, browY: -8 * go(T, w1 + 0.08, 0.2, E.b), mouth: T > w1 ? "smirk" : "smile", lid: 0.22, shut: nod > 0.35 ? "joy" : null, armL: null, armR: null,
    };
  };
  const p = { ...BOSS, ...pose(t) };
  const w = go(t, w0, w1 - w0, E.sine);
  const [sx, sy, sr] = [740, 1090 + wob(t, 0.5) * 4, 3 + ring(t, w1, 2.4, 3.4, 5) + wob(t, 0.33) * 0.6];
  const on = (x: number, y: number): V2 => { const [u, v] = rot(x, y, sr); return [sx + u, sy + v]; };
  const s0 = on(-205, -200), s1 = on(24, -200);
  const tip = t < w0 ? kv(t, [w0 - 0.3, [s0[0] + 120, s0[1] - 90]], [w0, s0, E.io, 40])
    : t < w1 ? (on(-205 + 229 * w, -200 + Math.sin(w * Math.PI * 11) * 24) as V2)
    : kv(t, [w1, s1], [w1 + 0.26, [628, 806], E.io, 90]);
  const tuck = go(t, w1 + 0.02, 0.24), lie = mix(28, -14, tuck);
  const [hx, hy] = rot(0, -178, lie);
  const z = zoom(t, [a, 4.3], [a + 0.66, 1, E.O], [ex - 0.3, 1.035, E.l]), k = Math.log(z) / Math.log(4.3);
  const fly = go(t, ex - 0.34, 0.5, E.i), up = go(t, ex - 0.4, 0.8);
  const back = (
    <><Office t={t} dx={(t - ex) * -10} up={up} /><P d={0.9}><Glow x={700} y={900} r={620} color="#FFE9B0" o={0.5 * (1 - up)} /></P></>
  );
  const front = fly >= 1 ? null : (
    <g transform={`translate(540 960) translate(${-1250 * fly} ${900 * fly}) rotate(${-16 * fly}) scale(${1 + 0.9 * fly}) translate(-540 -960)`}>
      <P>
        <Act {...BOSS} t={t} pose={pose} />
        <Slab x={sx} y={sy} w={570} h={600} r={sr}><Book rows={[["Ủ BIA", w], ["", 0], ["", 0]]} show={go(t, a + 0.12, 0.5, E.l)} /></Slab>
        <FreeArm p={p} side={-1} to={on(-258, 190)} reach={215} bend={-0.4} hand={-10} />
        <FreeArm p={p} side={1} to={[tip[0] + hx, tip[1] + hy]} reach={260} bend={mix(0.8, -0.2, tuck)} hand={mix(-36, -10, tuck)} hs={0.86} hold={<Brush x={-hx} y={-hy} r={lie} s={1.05} />} />
        <Spray x={s1[0]} y={s1[1]} t={t - w1} n={7} v={620} a0={-100} a1={10} g={1800} r={11} c={[K.red]} life={0.5} />
      </P>
      <P d={1.7}><Fore t={t} c="#051D33" kind="rock" /></P>
    </g>
  );
  return <Cam x={200 * k} y={130 * k} z={z}>{part !== "hero" ? back : null}{part !== "back" ? front : null}</Cam>;
};

// ───────────────────────── vách đá ban ngày ─────────────────────────
export const Day: React.FC<{ t: number; dx?: number; village?: boolean; children?: React.ReactNode }> = ({ t, dx = 0, village, children }) => (
  <g>
    <Valley t={t} y={1010} dx={dx} village={village}>{children}</Valley>
    <Dust t={t} n={16} colors={["#FFFFFF"]} o={0.55} seed={2} h={900} />
  </g>
);

const MOON = CUT.moon, C0 = at("s03", "Khon") - 0.02;
/** Máy lia từ ban ngày sang ban đêm: 0 → 1 */
export const truck = (t: number) => go(t, MOON - 0.44, 0.92);

/** Anh thợ thứ hai, toạ độ màn hình: bước ra khỏi cửa lăng, ném cuốc, nhảy vọt từ ngày sang đêm rồi đáp xuống quầy bia */
const tramp = (t: number): FolkProps => {
  const a = CUT.cliff, thr = at("s03", "bỏ") - 0.02, j0 = MOON - 0.4, j1 = MOON + 0.36;
  const s = kf(t, [a, 0.86], [a + 0.6, 1.18, E.o], [j0, 1.22], [j1, 1.42]);
  const x = kf(t, [a - 0.1, 330], [a + 0.86, 610, E.sine], [thr + 0.24, 614], [j0, 690, E.i], [j1, 300]);
  const q = clamp((t - j0) / (j1 - j0)), air = q > 0 && q < 1;
  const fly = 330 * 4 * q * (1 - q), y = kf(t, [a, 1270], [a + 0.7, 1440, E.io], [j0, 1440], [j1, 1430]) - fly;
  const sq = kf(t, [j0 - 0.16, 1], [j0 - 0.03, 0.86, E.o], [j0 + 0.1, 1.13, E.o], [j1 - 0.04, 1.06], [j1 + 0.05, 0.84, E.o], [j1 + 0.22, 1.05], [j1 + 0.36, 1]);
  const drink = go(t, C0 + 0.24, 0.16) - go(t, C0 + 0.66, 0.2);
  return {
    x, y, s, sq, air: fly,
    walk: air ? 0.98 + 0.04 * q : t > a + 0.86 && t < thr + 0.24 ? undefined : (x + 0) / (144 * s),
    lean: kf(t, [a, 3], [a + 0.86, 0], [thr - 0.22, 0], [thr - 0.08, 11, E.o], [thr + 0.06, -12, E.o], [thr + 0.3, 0, E.b], [j0 - 0.03, 9], [j0 + 0.14, -7], [j1, 5], [j1 + 0.2, 0], [C0 - 0.24, -7], [C0, 9, E.i], [C0 + 0.16, 0]) - 7 * drink,
    headR: 4 * wob(t, 0.9) - 12 * drink, skin: 3,
    look: kv(t, [a, [0.9, 0]], [a + 0.8, [0.9, 0]], [a + 0.9, [-1, 0], E.O], [thr - 0.34, [-1, 0]], [thr - 0.2, [1, -0.1], E.O], [thr, [-0.7, -0.8]], [thr + 0.3, [0.9, -0.2]], [j0 + 0.2, [0.9, -0.7]], [j1, [0.9, 0]]),
    mouth: t > thr - 0.1 || t < a + 0.8 ? "grin" : "flat", mouthS: t > thr ? 1.12 : 1, brow: -9, browY: t > a + 0.9 && t < thr ? -9 : -2, shut: (air && q > 0.25 && q < 0.8) || t > C0 + 0.02 ? "joy" : null,
    toL: kv(t, [a, [-110, -176]], [thr - 0.1, [-124, -196]], [thr + 0.1, [-180, -260], E.o], [thr + 0.34, [-128, -170]], [j0, [-120, -150]], [j0 + 0.16, [-190, -330], E.o], [j1, [-160, -280]], [j1 + 0.2, [-96, -150]]),
    toR: kv(t, [thr - 0.26, [112, -292]], [thr - 0.08, [176, -196], E.o], [thr + 0.05, [30, -492], E.i, -40], [thr + 0.24, [104, -190], E.io, 30], [thr + 0.44, [134, -372], E.b], [j0, [130, -300]], [j0 + 0.18, [138, -440], E.o], [j1, [140, -390]], [j1 + 0.16, [128, -300]], [C0 - 0.2, [92, -226]], [C0, [170, -374], E.i], [C0 + 0.1, [146, -350], E.o], [C0 + 0.3, [72, -356]], [C0 + 0.66, [72, -366]], [C0 + 0.86, [130, -290]]),
    reachR: 196,
  };
};

const Tramp: React.FC<{ t: number; night?: boolean }> = ({ t, night }) => {
  const thr = at("s03", "bỏ") - 0.02, cup = go(t, thr + 0.3, 0.4, E.s), drink = go(t, C0 + 0.24, 0.16) - go(t, C0 + 0.66, 0.2), j0 = MOON - 0.4;
  return (
    <>
      <Act
        t={t} seed={8} hair="bob" collar="#F2A23A" pose={tramp} light={night ? { side: 1, rim: "#FFE9A8", shade: 0.6 } : { side: 1, rim: "#FFF4C2" }}
        holdR={t < thr + 0.05 ? <g transform={`rotate(${kf(t, [thr - 0.26, 22], [thr - 0.08, 74, E.o], [thr + 0.05, -34, E.i])})`}><Hoe s={1.12} /></g> : <g transform={`rotate(${-46 * drink + 6 * wob(t, 1.4)})`}><Cup s={1.25 * cup} y={-14} /></g>}
      />
      <Spray x={mix(690, 440, clamp((t - j0) / 0.5))} y={860} t={t - j0 - 0.14} n={9} v={700} a0={-120} a1={-20} g={2600} r={13} c={["#FFFFFF", "#FFF0CE"]} life={0.6} />
    </>
  );
};

export const Cliff: React.FC<S> = ({ t }) => {
  const a = CUT.cliff, u = t - a, thr = at("s03", "bỏ") + 0.03, land = thr + 0.52, T = truck(t);
  const king = (x: number): FolkProps => {
    const shock = go(x, thr + 0.02, 0.16, E.b), h = clamp((x - land) / 0.34);
    return {
      x: 142, y: 1400 - 90 * 4 * h * (1 - h), air: 90 * 4 * h * (1 - h), s: 1.18, sq: kf(x, [land - 0.02, 1], [land + 0.08, 1.12, E.o], [land + 0.32, 0.95], [land + 0.38, 0.86, E.o], [land + 0.56, 1]),
      headR: 2 + 3 * wob(x, 0.8) * (1 - shock) - 6 * shock, headY: -7 * Math.max(0, Math.sin(x * 15)) * (1 - shock), look: kv(x, [a + 0.3, [0.4, 0.3]], [a + 0.6, [0.9, 0]], [thr - 0.02, [0.95, 0]], [thr + 0.18, [0.8, -1]], [land, [0.5, 0.9], E.i], [land + 0.3, [0.4, 0.9]], [land + 0.5, [1, 0]]),
      mouth: x > thr + 0.04 ? "o" : "sad", mouthS: 1 + 0.6 * shock, brow: mix(24, -24, shock), browY: mix(6, -14, shock), open: x > thr ? 1.1 : undefined,
      toL: kv(x, [thr, [-74, -196]], [thr + 0.18, [-190, -330], E.b]), toR: kv(x, [thr, [74, -196]], [thr + 0.18, [180, -340], E.b]), openL: x > thr + 0.06, openR: x > thr + 0.06,
    };
  };
  const q = clamp((t - thr) / 0.52), hoe: V2 = [mix(650, 356, q), mix(870, 1418, q) - 520 * 4 * q * (1 - q) * 0.66];
  const toss = <P><g transform={`translate(${hoe[0]} ${hoe[1]}) rotate(${q < 1 ? -34 - q * 594 : -628 + ring(t, land, 9, 6, 8)})`}><Hoe s={1.3} /></g></P>;
  const [dx, dy] = drift(t, 0.8, 3);
  const pop = go(t, a - 0.05, 0.5, E.b);
  return (
    <Cam x={1080 * T + dx * (1 - T)} y={dy} z={zoom(t, [a, 1.0], [MOON - 0.44, 1.03, E.l])}>
      <Day t={t} dx={u * -10} />
      <P d={0.8}><path d="M-1300 1000Q540 950 3400 1000V3300H-1300Z" fill="#F6BD73" /><path d="M-1300 1000Q540 950 3400 1000" fill="none" stroke="#FFF0C4" strokeWidth={14} /><Pebbles y0={1030} y1={1170} n={16} seed={8} c="#D99350" l="#FFDFA6" /></P>
      <P d={0.94}>
        <Door x={330} y={1084} s={1.45} glow="#FFD27A">{[-1, 1].map((k) => range(5).map((i) => <Glyph key={`${k}${i}`} k={i * 3 + k + 1} x={k * 121} y={-236 + i * 52} s={0.4} c={k < 0 ? "#D08C4C" : "#8F5230"} />))}</Door>
        <path d="M-1300 1190Q400 1130 3400 1210V3300H-1300Z" fill="#EBA35A" /><path d="M-1300 1190Q400 1130 3400 1210" fill="none" stroke="#FFD594" strokeWidth={10} />
        <path d="M236 1160Q420 1250 250 1450Q120 1640 420 2300H1240Q640 1700 640 1450Q650 1270 430 1158Z" fill="#F8C27A" opacity={0.75} />
        <path d="M-1300 1560Q200 1470 900 1620T3400 1560V3300H-1300Z" fill="#D98A46" opacity={0.75} />
        <Pebbles y0={1230} y1={1880} n={30} seed={2} c="#C67D40" l="#FBD08E" />
        <JarRow x={952} y={1300} n={2} gap={104} s={0.62} t={t} seed={3} />
        <g transform="translate(560 1236)"><path d="M-62 0Q-74 -52 -46 -60H46Q74 -52 62 0Z" fill="#B9703A" /><path d="M-60 -20H62M-62 -40H62" stroke="#8A4B2B" strokeWidth={7} /><path d="M-44 -58Q-30 -92 -4 -84Q24 -104 44 -58Z" fill="#FFE3AC" /></g>
        {/* biển công trình treo trên khung gỗ, vừa hạ xuống nên còn văng */}
        <g transform={`translate(772 ${mix(1150, 0, pop)})`}>
          <path d="M-190 1130V500M190 1130V500" stroke="#8A4B2B" strokeWidth={26} strokeLinecap="round" /><path d="M-240 508H240" stroke="#B26A3C" strokeWidth={26} strokeLinecap="round" />
          <g transform={`translate(0 510) rotate(${dangle(t, a + 0.12, 13, 2)})`}>
            <path d="M-150 0V96M150 0V96" stroke="#FFF0C9" strokeWidth={9} />
            <rect x={-250} y={84} width={500} height={226} rx={26} fill="#8A4B2B" /><rect x={-234} y={98} width={468} height={196} rx={18} fill="#FFF0C9" />
            <Txt x={0} y={180} size={62} fill={K.ink}>LĂNG NHÀ VUA</Txt><Txt x={0} y={260} size={52} fill={K.tealD}>đang thi công</Txt>
          </g>
        </g>
      </P>
      <P><Act t={t} seed={5} skin={2} hair="nemes" beard collar={K.gold} kilt="#FFFFFF" pose={king} light={{ side: 1, rim: "#FFF4C2" }} /></P>
      {t > thr && q < 0.55 ? toss : null}
      <Tramp t={t} />
      {q >= 0.55 ? toss : null}
      {t > land ? <P><Puff x={356} y={1440} p={clamp((t - land) / 0.5)} color="#FFE3B0" n={11} r={190} size={36} flat={0.35} /></P> : null}
      {[0, 1, 2].map((i) => { const m = clamp((t - thr - 0.42 - i * 0.2) / 0.9); return m <= 0 || m >= 1 ? null : <Txt key={i} x={720 + i * 40 + Math.sin(m * 7 + i) * 26} y={930 - m * 300} size={70 + 24 * m} fill="#FFFFFF" o={Math.sin(m * Math.PI)}>{i % 2 ? "♫" : "♪"}</Txt>; })}
      <P d={1.7}><Fore t={t} c="#B8683A" kind="reed" /></P>
    </Cam>
  );
};

// ───────────────────────── quầy bia ban đêm ─────────────────────────
export const Moon: React.FC<S> = ({ t }) => {
  const ex = CUT.gap, T = truck(t), pin = go(t, ex - 0.44, 0.45, E.i), up0 = MOON + 0.42;
  const khon = (x: number): FolkProps => {
    const r = go(x, up0, 0.42, E.b), drink = go(x, C0 + 0.24, 0.16) - go(x, C0 + 0.66, 0.2);
    return {
      x: 790, y: mix(2060, 1430, r), s: 1.42, sq: kf(x, [up0, 1.18], [up0 + 0.2, 1.1], [up0 + 0.32, 0.92, E.o], [up0 + 0.5, 1.03], [up0 + 0.62, 1]), lean: kf(x, [C0 - 0.24, -7], [C0, 9, E.i], [C0 + 0.16, 0]) - 7 * drink, headR: 4 * wob(x, 0.9, 2) - 12 * drink,
      look: [0.9, kf(x, [up0 + 0.2, -0.7], [up0 + 0.5, 0])], mouth: "grin", mouthS: 1.12, brow: -10, browY: -6, shut: x > C0 + 0.02 ? "joy" : null,
      toL: kv(x, [up0 + 0.1, [-190, -330]], [up0 + 0.5, [-96, -150]]),
      toR: kv(x, [up0 + 0.16, [150, -420]], [C0 - 0.2, [92, -226]], [C0, [170, -374], E.i], [C0 + 0.1, [146, -350], E.o], [C0 + 0.3, [72, -356]], [C0 + 0.66, [72, -366]], [C0 + 0.86, [130, -290]]), reachR: 196,
    };
  };
  const drink = go(t, C0 + 0.24, 0.16) - go(t, C0 + 0.66, 0.2), hit = t - C0, rise = go(t, MOON - 0.36, 1.05, E.o);
  const R = 290 * zoom(t, [ex - 0.44, 1], [ex + 0.01, 4.5, E.i]) * (1 + 0.012 * wob(t, 0.5));
  const mx = mix(1000, 540, rise), my = mix(mix(1500, 520, rise), 960, pin);
  const [dx, dy] = drift(t, 0.7, 5);
  const bump = ring(t, C0, 10, 7, 9);
  return (
    <Cam x={-1080 * (1 - T) + dx * T} y={dy - 420 * pin + bump} z={zoom(t, [MOON, 1], [ex - 0.44, 1.04, E.l], [ex, 3.4, E.i])}>
      <Bg stops={[["#160A58", 0], ["#3A1FA4", 0.28], ["#8C3CCB", 0.46], ["#F27BAE", 0.56], ["#FFB98A", 0.61], ["#3A1D7A", 1]]} />
      <P d={0.12}><Stars t={t} n={90} h={960} seed={3} milky="#B07BFF" /></P>
      <Glow x={mx} y={my} r={R * 2.3} color="#FFE9A8" o={0.5} />
      {[3, 2, 1].map((k) => <circle key={k} cx={mx} cy={my} r={R * (1 + k * 0.24 + 0.02 * wob(t, 0.4, k))} fill="#FFE9A8" opacity={0.13 * (1 - pin)} />)}
      <circle cx={mx} cy={my} r={R} fill="#FFF0B8" />
      <P d={0.2}><g opacity={1 - pin}><Wisps t={t} y={560} h={330} n={6} c="#D86BC4" o={0.5} seed={4} v={16} /></g></P>
      {pin < 1 ? <g transform={`translate(${mx} ${my}) scale(${R / 290})`} fill="#F2D58C" opacity={(1 - pin) * 0.65}><circle cx={80} cy={-50} r={34} /><circle cx={-100} cy={-120} r={50} /><circle cx={-70} cy={100} r={28} /></g> : null}
      {pin >= 1 ? null : (
        <>
          <P d={0.3}>
            <Pyramid x={150} y={1086} w={230} h={250} c="#7A3CC0" d="#4F2399" haze="#F27BAE" lit={1} /><Pyramid x={360} y={1086} w={130} h={142} c="#8546C6" d="#5A2AA6" haze="#F27BAE" lit={1} /><Pyramid x={1010} y={1086} w={170} h={186} c="#7A3CC0" d="#4F2399" haze="#F27BAE" />
            <path d="M-900 1088Q540 1064 2200 1088V1130H-900Z" fill="#3E1C8A" />{[40, 470, 640, 700, 880, 1080, 1260].map((x, i) => <Palm key={x} x={x} y={1092} s={0.46 + 0.14 * (i % 3)} t={t} seed={i} flat="#3E1C8A" />)}
          </P>
          <P d={0.4}>
            <Nile t={t} y={1090} h={330} top="#E070B8" bot="#3A1D8C" glint="#FFF0B8" gx={540 + (mx - 540) / 0.4 * 0.4} gw={240} ripple="#FFD0E0" n={14} />
            <Boat x={196 + t * 7} y={1150} s={0.62} hull="#2A1168" hullD="#1D0A4E" sail="#C77BE0" sailD="#8E45C0" t={t} seed={1} lamp /><Boat x={980 - t * 6} y={1128} s={0.44} hull="#2A1168" hullD="#1D0A4E" sail="#D98BE6" sailD="#9C50C8" t={t} seed={4} flip lamp />
          </P>
          <P><Act t={t} seed={14} skin={2} hair="side" collar={K.teal} flip legs={false} pose={khon} light={{ side: 1, rim: "#FFE9A8", shade: 0.6 }} holdR={<g transform={`rotate(${-46 * drink + 6 * wob(t, 1.4, 2)})`}><Cup s={1.3} y={-14} /></g>} /></P>
        </>
      )}
      {pin < 0.02 ? <Tramp t={t} night /> : pin < 1 ? <P><g transform={`translate(${-dx} ${-dy})`}><Tramp t={t} night /></g></P> : null}
      {pin >= 1 ? null : (
        <P>
          {hit > 0 && hit < 0.6 ? range(9).map((i) => { const g = (i / 9) * Math.PI * 2 + 0.3, o = go(t, C0, 0.5, E.O); return <Sparkle key={i} x={546 + Math.cos(g) * 230 * o} y={860 + Math.sin(g) * 190 * o} r={44 * (1 - hit / 0.6)} rot={hit * 200} color="#FFF6CF" />; }) : null}
          <Spray x={546} y={850} t={hit} n={20} v={1050} a0={-165} a1={-15} g={2700} r={18} c={["#FFFFFF", "#FFF0CE"]} life={0.7} spread={70} />
          <g transform={`translate(0 ${ring(t, C0, 7, 6, 8)})`}>
            <rect x={-700} y={1250} width={2900} height={70} rx={24} fill="#A85A34" /><rect x={-700} y={1250} width={2900} height={20} rx={10} fill="#E99A5B" />
            <path d="M-700 1310H2200V2900H-700Z" fill="#3A1D7A" />
            {range(17).map((i) => { const bx = -640 + i * 180; return (
              <g key={i} transform={`translate(${bx} 0)`}>
                <rect x={10} y={1352} width={160} height={232} rx={18} fill={i % 2 ? "#4A2594" : "#431F88"} /><rect x={10} y={1352} width={160} height={10} rx={5} fill="#6E3FC0" />
                <g transform="translate(90 1560)" fill="none" strokeLinecap="round"><path d="M0 0V-70M0 -70Q-46 -76 -50 -128Q-14 -122 0 -70Q-18 -128 0 -150Q18 -128 0 -70Q14 -122 50 -128Q46 -76 0 -70" stroke="#8E55D8" strokeWidth={9} strokeLinejoin="round" /><path d="M-50 -8Q-24 -34 0 0Q24 -34 50 -8" stroke="#6E3FC0" strokeWidth={8} /></g>
              </g>
            ); })}
            <Frieze t={t} y={1682} s={1} bg="#2F1670" line="#7A45CC" c="#8E55D8" glow="#FFD98A" x0={-700} x1={2300} seed={5} v={700} />
            {[116, 924, -950, -100].map((x, i) => <Glow key={x} x={x} y={1330} r={330} ry={200} color="#FFB86B" o={0.3 + 0.05 * wob(t, 1.7, i)} />)}
            <Jar x={545} y={1256} s={0.92} t={t} sq={1 + ring(t, C0, 0.07, 5, 7)} />
            {t > up0 ? <g transform={`translate(806 1284) rotate(${dangle(t, up0 + 0.18, 9)}) scale(1 ${go(t, up0 + 0.1, 0.3, E.b).toFixed(3)})`}><path d="M-120 0V26M120 0V26" stroke="#FFE3A0" strokeWidth={8} /><rect x={-164} y={20} width={328} height={82} rx={20} fill={K.gold} /><Txt x={0} y={82} size={62} fill={K.ink}>KHONSU</Txt></g> : null}
          </g>
        </P>
      )}
      {pin >= 1 ? null : (
        <P d={1.18}>
          <rect x={-900} y={22} width={3200} height={64} rx={30} fill="#2A1168" /><rect x={-900} y={22} width={3200} height={18} rx={9} fill="#7A3CC0" />
          {[-60, 116, 924, 1090].map((x, i) => <Lantern key={x} x={x} y={80} len={[130, 60, 84, 170][i]} s={[1.05, 0.8, 0.86, 1.1][i]} t={t} seed={i * 1.7} />)}
          {range(17).map((i) => { const x = -520 + i * 128, h = 60 + 60 * rnd(i * 3); return <g key={i} transform={`translate(${x} 84) rotate(${(4 * wob(t, 0.3, i)).toFixed(1)})`} fill={i % 2 ? "#3B7A5E" : "#2C5F58"}><path d={`M0 -6V${h}`} stroke="#2C5F58" strokeWidth={6} />{range(3).map((j) => <path key={j} transform={`translate(0 ${10 + (j * h) / 3}) rotate(${j % 2 ? 24 : -24})`} d="M0 0Q26 6 24 34Q0 30 0 0Z" />)}</g>; })}
        </P>
      )}
      <P d={1.7}><Fore t={t} c="#1F0F52" kind="jar" /></P>
    </Cam>
  );
};

// ───────────────────────── chỗ trống của Khonsu ─────────────────────────
export const Gap: React.FC<S> = ({ t }) => {
  const a = CUT.gap, ex = CUT.party, w = at("s04", "đâu") - 0.05, gone = go(t, ex - 0.2, 0.2, E.i);
  const pal = (k: 1 | -1, d: number) => (x: number): FolkProps => {
    const r = go(x, a + d, 0.36, E.b), sh = go(x, w, 0.2, E.b);
    return {
      x: k > 0 ? 176 : 904, y: mix(2050, 1400, r), s: 1.3, flip: k < 0, sq: kf(x, [a + d, 1.15], [a + d + 0.24, 1.05], [a + d + 0.32, 0.9, E.o], [a + d + 0.5, 1], [w - 0.06, 1], [w + 0.02, 0.94, E.o], [w + 0.14, 1.05, E.o], [w + 0.3, 1]),
      lean: 5 + 3 * sh, headR: 5 + 7 * sh * (k > 0 ? 1 : -0.6), look: kv(x, [a + d + 0.2, [0.9, -0.2]], [w - 0.04, [0.95, -0.15]], [w + 0.1, [k > 0 ? 0.95 : 0.7, 0]]), mouth: sh > 0.4 ? "wobble" : "o", brow: -14 - 8 * sh, browY: -6 - 6 * sh,
      toL: kv(x, [w - 0.08, [-104, -170]], [w + 0.12, [-186, -262], E.b]), toR: kv(x, [w - 0.08, [96, -330]], [w + 0.12, [176, -290], E.b]), openL: sh > 0.4, openR: sh > 0.4,
    };
  };
  const [jx, jy] = [ring(t, w, 14, 7, 6), 0];
  const kick = go(t, a - 0.02, 0.5, E.O);
  return (
    <Cam z={zoom(t, [a, 0.86], [a + 0.5, 1, E.O], [ex, 1.05, E.l])} y={20}>
      <P d={0.1}><Bg stops={[["#FFE9B0", 0], ["#FFD07C", 0.55], ["#EFA052", 1]]} /></P>
      <rect x={-20} y={-20} width={1120} height={1960} fill="#FFF0B8" opacity={1 - go(t, a, 0.3, E.o)} />
      <P d={0.1}><Rays x={540} y={800} n={12} color="#FFFFFF" o={0.26 * kick} rot={t * 14} /><Orb x={540} y={330} r={150} core="#FFFDF0" halo="#FFF6C8" t={t} o={0.4 * kick} /></P>
      <P d={0.2}><g opacity={kick}><Clouds t={t} y={250} h={250} n={4} s={0.7} c="#FFFFFF" d="#FFE3B4" seed={5} v={22} /><Birds t={t - a} x={120} y={250} n={5} c="#B9703A" v={60} /></g></P>
      <P d={0.6}>
        {range(6).map((r) => range(9).map((i) => { const q = go(t, a + 0.02 + (Math.abs(i - 4) + Math.abs(r - 2)) * 0.022, 0.34, E.b), [cx, cy] = [(i - 2) * 246 + 53 + (r % 2) * 120, 551 + r * 122]; return q <= 0 ? null : (
          <g key={`${r}${i}`} transform={`translate(${cx} ${cy}) scale(${q.toFixed(3)})`}>
            <rect x={-116} y={-54} width={232} height={110} rx={16} fill="#D98F4B" /><rect x={-116} y={-54} width={226} height={102} rx={16} fill={rnd(r * 5 + i) > 0.5 ? "#F4B96B" : "#F9CB86"} /><path d="M-100 -46H96" stroke="#FFE9B8" strokeWidth={9} strokeLinecap="round" />
            {rnd(r * 11 + i * 3) > 0.62 ? <Glyph k={r * 3 + i} x={0} y={4} s={0.66} c="#D3873F" /> : null}
          </g>
        ); }))}
        <LeafShade t={t} x={1180} y={420} s={1.3} r={156} c="#8A3F2B" o={0.2 * kick} /><LeafShade t={t} x={-120} y={760} s={1.1} r={18} c="#8A3F2B" o={0.16 * kick} seed={3} />
      </P>
      <P d={0.9}><path d={`M-1200 ${mix(1900, 1234, kick)}H2300V3400H-1200Z`} fill="#C9773D" /><rect x={-1200} y={mix(1900, 1224, kick)} width={3500} height={18} fill="#FFE2A0" /><ellipse cx={540} cy={1548} rx={420 * kick} ry={92 * kick} fill="#E89A55" /><Pebbles y0={1290} y1={1880} n={26} seed={6} c="#A65B2E" l="#E9A866" /></P>
      <P>
        {/* chỗ đứng còn trống: đúng dáng Khonsu, cảnh sau anh ta nhảy vào khớp nét đứt này */}
        <g transform={`translate(${540 + jx} ${1530 + jy}) scale(${1.72 * mix(1, 1.06, gone)})`} fill="none" stroke="#7B3F27" strokeWidth={9} strokeLinecap="round" strokeDasharray="22 17" strokeDashoffset={-t * 90} opacity={go(t, a + 0.04, 0.2) * (1 - 0.6 * gone)}>
          <path d={HEAD} fill="#FFFFFF" fillOpacity={0.24} /><path d={TORSO} fill="#FFFFFF" fillOpacity={0.24} /><path d={KILT} fill="#FFFFFF" fillOpacity={0.24} />
        </g>
        <g transform={`translate(${540 + jx} 806) scale(${(go(t, a + 0.1, 0.45, E.s) * (1 + 0.35 * (go(t, w, 0.4, E.s) - go(t, w + 0.12, 0.3)))).toFixed(3)}) rotate(${ring(t, w, 16, 5, 6)})`}><Txt x={0} y={66} size={190} fill="#7B3F27">?</Txt></g>
        <g transform={`translate(540 ${mix(-300, 0, go(t, a + 0.06, 0.4, E.b))}) rotate(${dangle(t, a + 0.22, 9, 1)})`}>
          <path d="M-130 -300V480M130 -300V480" stroke="#7B3F27" strokeWidth={9} /><Slab x={0} y={520} w={400} h={116}><Txt x={0} y={32} size={88} fill={K.ink}>KHONSU</Txt></Slab>
        </g>
        <Act t={t} seed={21} skin={1} hair="bald" collar={null} pose={pal(1, 0.1)} light={{ side: 1, rim: "#FFF6D0" }} />
        <Act t={t} seed={22} skin={0} hair="bob" collar={null} pose={pal(-1, 0.18)} light={{ side: -1, rim: "#FFF6D0" }} />
      </P>
      <P d={1.7}><Fore t={t} c="#96502C" kind="rock" /></P>
    </Cam>
  );
};

// ───────────────────────── tiệc ─────────────────────────
export const Party: React.FC<S> = ({ t, part }) => {
  const a = CUT.party, u = t - a, w = [at("s04", "Nhà") - 0.03, at("s04", "có") - 0.03, at("s04", "tiệc") - 0.03];
  const beat = Math.exp(-mod(t / BEAT) * 4), sway = Math.sin((t / BEAT) * Math.PI);
  const star = (x: number): FolkProps => {
    const h = hop(x, BEAT), k = Math.sin((x / BEAT) * Math.PI), p = go(x, a - 0.08, 0.5, E.s);
    return {
      x: 540 + 34 * k * clamp((x - a) * 3), y: 1530 - h.h * 74 * clamp((x - a) * 5), air: h.h * 74 * clamp((x - a) * 5), s: 1.72 * mix(0.55, 1, p), sq: h.sq * kf(x, [a - 0.08, 1.35], [a + 0.05, 0.84, E.io], [a + 0.18, 1.06], [a + 0.3, 1]), lean: k * 8, headR: k * 7, look: [k * 0.5, -0.2], mouth: "grin", mouthS: 1.2, brow: -14, browY: -8 - 6 * h.h,
      shut: h.h > 0.55 ? "joy" : null, toL: [-158 - 14 * k, -400 - 70 * k], toR: [158 - 14 * k, -400 + 70 * k], reachL: 200, reachR: 200,
    };
  };
  const back = (
    <>
      <P d={0.05}><Bg stops={[["#1B0B5E", 0], ["#5A22B8", 0.36], ["#C23FB0", 0.6], ["#FF8E6B", 0.7], ["#3A1688", 1]]} /><Stars t={t} n={60} h={620} seed={9} milky="#C77BFF" /><Rays x={540} y={900} n={14} color="#FFD36B" o={0.16 + 0.16 * beat} rot={t * 26} /><Glow x={540} y={820} r={640 + 90 * beat} color="#FFC65C" o={0.6} /></P>
      <P d={0.32}>
        <path d="M-900 420H2000V1400H-900Z" fill="#571FA6" /><path d="M-900 420H2000V1400H-900Z" fill="#FF9F5A" opacity={0.16 + 0.1 * beat} />
        {[-170, 90, 350, 730, 990, 1250].map((x, i) => <g key={x}><path d={`M${x - 92} 1400V720A92 92 0 0 1 ${x + 92} 720V1400Z`} fill={i % 2 ? "#FF9A54" : "#FFB85A"} /><path d={`M${x - 92} 1400V720A92 92 0 0 1 ${x + 92} 720V1400Z`} fill="none" stroke="#FFE3A0" strokeWidth={12} /><Glow x={x} y={940} r={230} color="#FFF0B8" o={0.55 + 0.2 * beat} /></g>)}
        <Frieze t={t} y={508} s={0.92} bg="#3E128A" line={K.gold} c="#8E4FD8" glow="#FFE3A0" x0={-700} x1={1800} seed={2} v={520} />
      </P>
      <P d={0.42}>{[-1, 1].map((k) => <Beam key={k} x={540 + k * 420} y={-60} w0={70} w1={560} h={1500} a={k * (24 + 15 * Math.sin((t / BEAT) * Math.PI * 0.5 + k))} c={k < 0 ? "#7CF0E0" : "#FFE08A"} o={0.4 + 0.16 * beat} />)}</P>
      <P d={0.5}>
        {[-36, 226, 854, 1116].map((x, i) => <Column key={x} x={x} y={1350} h={790 - 0 * i} w={118} c="#8A45D0" d="#5A22A6" l="#FFC98A" a={K.gold} b="#12938F" carve="#6B2FB4" lit={x < 540 ? 1 : -1} />)}
        {range(3).map((r) => { const q = go(t, a + r * 0.06, 0.6, E.s); return <path key={r} d={`M-260 ${200 + r * 90}Q540 ${mix(60, 470 + r * 100, q) + 14 * sway} 1340 ${200 + r * 90}`} fill="none" stroke="#FFD98A" strokeWidth={7} />; })}
        {range(15).map((i) => { const q = go(t, a, 0.6, E.s), x = -160 + i * 100, k = (x + 260) / 1600, y = 200 + 2 * k * (1 - k) * (mix(60, 470, q) + 14 * sway - 200); return <path key={i} d="M-30 -4H30L0 66Z" fill={[K.gold, K.teal, "#6FB7FF", "#FFF3D8"][i % 4]} transform={`translate(${x} ${y}) rotate(${sway * 14 + wob(t, 1.4, i) * 9}) scale(${go(t, a + 0.04 + i * 0.015, 0.4, E.s)})`} />; })}
        {[70, 300, 780, 1010].map((x, i) => <Lantern key={x} x={x} y={-40} len={[250, 170, 190, 270][i] * go(t, a + 0.05 * i, 0.5, E.b)} s={0.8} t={t * 1.6} seed={i} />)}
      </P>
      <P d={0.7}><Tint c="#5A1FB4" k={0.42}>
        {range(6).map((i) => { const h = hop(t, BEAT, i * 0.21), q = go(t, a + 0.06 + i * 0.03, 0.4, E.b); return <Folk key={i} x={20 + i * 208} y={mix(1900, 1335, q) - h.h * 60} air={h.h * 60} s={0.98} sq={h.sq} t={t} seed={30 + i} skin={i} hair={(["bob", "side", "short", "bob", "short", "bob"] as const)[i]} mouth="grin" shadow={false} lean={wob(t, 0.94, i) * 7} toL={[-140, -400 + 50 * wob(t, 0.94, i)]} toR={[140, -400 - 50 * wob(t, 0.94, i)]} light={{ side: i < 3 ? 1 : -1, rim: "#FFE08A" }} />; })}
      </Tint></P>
      <P d={0.9}><path d="M-1200 1330H2300V3400H-1200Z" fill="#2C1072" /><rect x={-1200} y={1322} width={3500} height={16} fill="#FFB05A" opacity={0.8} />{[4, 3, 2, 1].map((k) => <ellipse key={k} cx={540} cy={1540} rx={k * 190 + 40 * beat} ry={k * 58 + 12 * beat} fill={k % 2 ? "#4A1D9C" : "#371482"} />)}<ellipse cx={540} cy={1540} rx={300 + 60 * beat} ry={66} fill="#FFD36B" opacity={0.2 + 0.14 * beat} /></P>
      {range(44).map((i) => { const q = mod(u * (0.42 + rnd(i) * 0.34) + rnd(i + 5)), x = rnd(i * 3) * 1160 - 40 + Math.sin(q * 9 + i) * 44; return <rect key={i} x={-10} y={-16} width={20} height={32} rx={6} fill={[K.gold, "#7CF0E0", "#FFF3D8", "#8FB8FF"][i % 4]} transform={`translate(${x} ${-60 + q * 1800}) rotate(${q * 500 + i * 40}) scale(1 ${Math.cos(q * 16 + i).toFixed(2)})`} />; })}
    </>
  );
  const cup = (k: 1 | -1) => <g transform={`rotate(${k * 10 + 12 * sway})`}><Cup s={1.35} y={-12} /></g>;
  const hero = (
    <P>
      <Act t={t} seed={14} skin={2} hair="side" band collar={K.teal} pose={star} holdL={cup(-1)} holdR={cup(1)} light={{ side: 1, rim: "#FFD36B" }} />
      {range(4).map((i) => { const b0 = Math.ceil(a / BEAT) * BEAT + i * BEAT, [x, y] = toWorld(star(b0), [i % 2 ? 158 : -158, -470]); return <Spray key={i} x={x} y={y - 40} t={t - b0} n={8} v={760} a0={-140} a1={-40} g={2600} r={14} c={["#FFFFFF", "#FFF0CE"]} life={0.6} seed={i + 3} spread={50} />; })}
      {t > w[0] - 0.1 ? (
        <g transform={`translate(540 ${1266 - 6 * hop(t - 0.05, BEAT).h}) rotate(${-2 + ring(t, w[0], 5, 3, 5) + ring(t, w[2], 4, 4, 5)}) scale(${jelly(t, w[0] - 0.1, 0.5).map((v) => v.toFixed(3)).join(" ")})`}>
          <Slab x={0} y={0} w={700} h={176}>
            {(["NHÀ", "CÓ", "TIỆC"] as const).map((s, i) => { const k = i ? go(t, w[i] - 0.04, 0.34, E.s) : 1; return k <= 0 ? null : <g key={s} transform={`translate(${[-206, 0, 196][i]} 4) scale(${k.toFixed(3)})`}><Txt x={0} y={38} size={106} fill={K.red}>{s}</Txt></g>; })}
          </Slab>
        </g>
      ) : null}
    </P>
  );
  return (
    <Cam x={sway * 10} y={-20} z={zoom(t, [a, 1.12], [a + 0.5, 1, E.o], [CUT.scorpion, 1.04, E.l]) * (1 + 0.012 * beat)} r={sway * 0.7}>
      {part !== "hero" ? back : null}
      {part !== "back" ? hero : null}
      {part ? null : <P d={1.7}><Fore t={t} c="#170742" kind="jar" /></P>}
    </Cam>
  );
};

// ───────────────────────── bọ cạp ─────────────────────────
const STING = at("s05", "chích") - 0.02, WAVE = CUT.wave;
/** Máy hất ngược lên trời theo anh thợ bị chích: 0 → 1 là lên đúng một khung hình */
export const whipUp = (t: number) => whip(t, WAVE, 0.3, 0.42);

/** Anh thợ bị chích, toạ độ màn hình: vừa làm vừa huýt sáo → giật bắn → vọt lên trời sau lưng quản đốc */
const victim = (t: number): FolkProps => {
  const h = STING, hit = t > h, far = go(t, WAVE - 0.06, 0.5, E.io), dig = Math.sin((t / BEAT) * Math.PI);
  const y = kf(t, [h + 0.1, 1400], [h + 0.38, 1090, E.o], [WAVE + 0.04, 1040], [WAVE + 0.42, -120, E.i]);
  return {
    x: mix(712, 796, far), y, s: 1.72 * mix(1, 0.66, far), r: hit ? -9 * go(t, h + 0.1, 0.2) + 26 * far : 0, skin: 1, air: Math.max(0, 1400 - y), shadow: t < WAVE - 0.2,
    sq: kf(t, [h - 0.02, 1], [h + 0.05, 0.78, E.o], [h + 0.11, 0.78], [h + 0.2, 1.24, E.o], [h + 0.44, 1.08]), walk: hit ? t * 5.2 : undefined,
    mouth: hit ? "o" : "smile", mouthS: hit ? 1.9 : 0.75 + 0.12 * dig, open: hit ? 1.14 : undefined, look: hit ? [-0.6, 0.9] : kv(t, [h - 0.9, [0.8, -0.5]], [h - 0.5, [0.5, -0.7]]), brow: hit ? -26 : -5, browY: hit ? -24 : -4 - 3 * dig,
    headR: hit ? 8 : 7 * dig, headX: hit ? 0 : 5 * dig, lean: hit ? -6 : 3.2 * dig, sweat: hit ? 1.3 : 0,
    toL: hit ? [-170 + 24 * Math.sin(t * 34), -420] : [-112, -164], toR: hit ? [170 + 24 * Math.sin(t * 34 + 2), -430] : [112, -290 + 8 * dig], openL: hit, openR: hit, bendL: hit ? 0.6 : 1,
  };
};
const Victim: React.FC<{ t: number }> = ({ t }) => <Act t={t} seed={40} hair="bald" collar={null} pose={victim} light={{ side: 1, rim: "#FFF7CF" }} holdR={t < STING ? <g transform="rotate(20)"><Hoe s={1.02} /></g> : undefined} />;

export const Sting: React.FC<S> = ({ t }) => {
  const a = CUT.scorpion, h = STING, hit = t > h, f = clamp((t - h) / 0.34), W = whipUp(t);
  // rón rén: chạy, đứng hình, chạy tiếp, co đuôi lấy đà rồi quất
  const dist = kf(t, [a - 0.1, -620], [a + 0.24, -210, E.o], [a + 0.42, -210], [h - 0.42, 0, E.io]);
  const strike = kf(t, [a + 0.24, 0], [a + 0.34, 0.5, E.o], [h - 0.44, 0], [h - 0.1, -1.35, E.io], [h - 0.05, -1.35], [h, 3.6, E.I], [h + 0.12, 2.8], [h + 0.4, 0.4]);
  const sc: V2 = [330 + dist + 70 * go(t, h - 0.05, 0.05, E.i) - 70 * go(t, h + 0.1, 0.24) - 26 * go(t, h - 0.42, 0.3), 1300];
  return (
    <Cam x={ring(t, h, 24, 9, 8)} y={-1920 * W + ring(t, h, 16, 11, 8) - 20} z={zoom(t, [a, 1], [h - 0.1, 1.05, E.l], [h, 1.13, E.I], [h + 0.3, 1.02])}>
      <P>
        <Bg stops={[["#FF8E5A", 0], ["#FFB85A", 0.24], ["#FFE48E", 0.46], ["#FFF0B8", 0.55], ["#F2953F", 1]]} />
        <Rays x={hit ? 680 : 300} y={hit ? 860 : 470} n={14} color="#FFFFFF" o={hit ? 0.46 : 0.16} rot={t * 14} />
        <Orb x={300} y={470} r={132} core="#FFFCE8" halo="#FFF3B8" t={t} n={5} o={0.3} step={0.46} />
        <Wisps t={t} y={250} h={420} n={6} c="#FFF6D8" o={0.6} seed={6} v={20} /><Birds t={t - a} x={640} y={330} n={5} s={0.9} c="#B9562E" v={40} />
        <Pyramid x={862} y={1050} w={190} h={204} c="#FFCB78" d="#EE9A4C" haze="#FFE9A8" lit={-1} /><Pyramid x={1010} y={1050} w={110} h={120} c="#FFD088" d="#F0A356" haze="#FFE9A8" />
        <Dune x={820} y={1080} w={620} h={150} c="#FBC36A" d="#EFA04A" hi="#FFF0BC" /><Dune x={170} y={1150} w={640} h={236} c="#F6B055" d="#DF8636" hi="#FFE7A8" flip />
        <path d="M-1300 1180Q540 1120 2400 1180V3300H-1300Z" fill="#E58D40" /><path d="M-1300 1180Q540 1120 2400 1180" fill="none" stroke="#FFEBB0" strokeWidth={13} />
        {range(9).map((i) => <path key={i} d={`M${-160 + rnd(i) * 200} ${1256 + i * 66}q${70 + i * 8} ${-22 - i * 2} ${150 + i * 14} 0t${160 + i * 14} 0t${170 + i * 14} 0t${170 + i * 14} 0t${170 + i * 14} 0t${170 + i * 14} 0`} fill="none" stroke={i % 2 ? "#CF7430" : "#F3A557"} strokeWidth={8 + i} strokeLinecap="round" opacity={0.55} />)}
        <Pebbles y0={1230} y1={1880} n={24} seed={5} c="#B9632B" l="#F6B266" /><Reeds x={1010} y={1240} s={0.62} c="#B9682E" d="#8F4A26" t={t} n={7} seed={3} /><Reeds x={60} y={1212} s={0.46} c="#B9682E" d="#8F4A26" t={t} n={6} seed={8} />
        <g transform="translate(900 1610) rotate(-14)" stroke="#FFF0CF" strokeLinecap="round" fill="none"><path d="M-90 20Q0 -30 96 10" strokeWidth={16} />{range(5).map((i) => <path key={i} d={`M${-54 + i * 30} ${4 - 12 * Math.sin((i + 1) * 0.6)}q-16 44 6 74`} strokeWidth={11} />)}</g>
        <Scorpion x={sc[0]} y={sc[1]} s={1.5} t={t} strike={strike} run={t < h - 0.42 && !(t > a + 0.24 && t < a + 0.42) ? dist / 90 : undefined} sq={kf(t, [h - 0.44, 1], [h - 0.1, 0.84], [h, 1.1, E.i], [h + 0.3, 1])} r={ring(t, h, 5, 4, 6)} look={kv(t, [a + 0.26, [0.9, -0.5]], [a + 0.31, [-0.2, -0.1]], [a + 0.4, [0.9, -0.7]])} />
        {range(5).map((i) => <Puff key={i} x={mix(-160, 210, i / 4)} y={1410} p={clamp((t - a - [0.02, 0.1, 0.18, 0.5, 0.62][i]) / 0.5)} color="#FFE6B0" n={6} r={80} size={24} seed={i} flat={0.4} />)}
      </P>
      {t < WAVE - 0.3 ? <g transform={`translate(${ring(t, h, -18, 9, 8)} 0)`}><Victim t={t} /></g> : null}
      {hit ? null : [0, 1, 2].map((i) => { const m = clamp((t - a - 0.08 - i * 0.36) / 0.9); return m <= 0 || m >= 1 ? null : <Txt key={i} x={560 - m * 90 + i * 14 + Math.sin(m * 7 + i) * 26} y={770 - m * 320} size={70 + 30 * m} fill="#B35E2B" o={Math.sin(m * Math.PI)}>{i % 2 ? "♫" : "♪"}</Txt>; })}
      {hit && f < 1 ? <P><g opacity={1 - f}><Sparkle x={560} y={1120} r={300 * E.O(f)} color="#FFFFFF" /><Sparkle x={560} y={1120} r={220 * E.O(f)} color="#FFFFFF" rot={45} /><circle cx={560} cy={1120} r={360 * E.O(f)} fill="none" stroke="#FFFFFF" strokeWidth={40 * (1 - f)} /></g></P> : null}
      <P d={1.7}><Fore t={t} c="#B35E2B" kind="rock" /></P>
    </Cam>
  );
};

/** Sổ của quản đốc lúc rời tay, bay lên thành phiến đá trong viện bảo tàng */
export const lift = (t: number) => {
  const p = go(t, CUT.slab - 0.24, 0.62);
  return { x: mix(782, 540, p), y: mix(1076, 780, p) - 150 * Math.sin(p * Math.PI), r: mix(4, -3, p), s: mix(0.74, 1, p) * (1 + 0.16 * Math.sin(p * Math.PI)), p };
};

/** Dải mây ở chỗ giáp đất của cảnh trên và trời của cảnh dưới: máy lao xuyên qua */
const Seam: React.FC<{ y: number; t: number }> = ({ y, t }) => (
  <g transform={`translate(0 ${y.toFixed(1)})`}>
    {(["#FFE3A6", "#FFF6E0", "#FFFFFF"] as const).map((c, k) => <g key={c} fill={c}><rect x={-40} y={-150 + k * 62} width={1160} height={300 - k * 124} />{range(9).map((i) => <React.Fragment key={i}><circle cx={i * 138 - 10 + wob(t, 0.4, i + k) * 10} cy={-150 + k * 62} r={(70 + 60 * rnd(i * 3 + k)) * (1 - k * 0.14)} /><circle cx={i * 138 + 40} cy={150 - k * 62} r={(66 + 62 * rnd(i * 5 + k + 2)) * (1 - k * 0.14)} /></React.Fragment>)}</g>)}
  </g>
);

export const Wave: React.FC<S> = ({ t, part }) => {
  const a = WAVE, n = at("s05", "Thôi"), W = whipUp(t), ex = CUT.slab, wr = at("s05", "cho") - 0.06;
  const pose = (x: number): FolkProps => {
    const w = go(x, n - 0.02, 0.26, E.b) - go(x, wr - 0.12, 0.22), L = go(x, ex - 0.3, 0.24, E.b);
    return {
      x: 400, y: 1560, s: 2.1, lean: -3 - 3 * w + 1.5 * wob(x, 0.9) + kf(x, [ex - 0.42, 0], [ex - 0.3, 3], [ex - 0.12, -5, E.o]), headR: kf(x, [a, 10], [a + 0.3, -8], [a + 0.6, -3]) + 5 * wob(x, 1.5) * w,
      look: kv(x, [a, [0.3, 0.6]], [a + 0.2, [0.75, -0.1], E.o], [a + 0.36, [0.6, -1]], [a + 0.5, [0.5, -1]], [a + 0.66, [0, 0.1]], [wr - 0.1, [0, 0.1]], [wr, [0.95, 0.5]], [ex - 0.44, [0.95, 0.5]], [ex - 0.24, [0.9, -0.5]]),
      brow: -22, browY: -10 - 8 * go(x, a + 0.12, 0.16, E.b) + 8 * go(x, a + 0.56, 0.2) - 8 * L, mouth: x < a + 0.54 ? "o" : x > ex - 0.32 ? "o" : "wobble", mouthS: 1.25 + 0.2 * go(x, a + 0.1, 0.14, E.b) - 0.2 * go(x, a + 0.5, 0.2), lid: 0.12, sweat: 0.9 * go(x, a + 0.3, 0.3),
      toL: [mix(-120, -152 + 40 * Math.sin((x - n) * 15), w), mix(-170, -398, w)], openL: w > 0.3, handL: mix(0, 20 * Math.sin((x - n) * 15 - 0.6), w), reachL: 200, armR: null,
    };
  };
  const F = lift(t), p = { ...BOSS, ...pose(t) }, cut = `M-20 -4000H1100V${(1920 * W + 4).toFixed(1)}H-20Z`, tile = W > 0.995 ? null : cut;
  const grip = go(t, ex - 0.24, 0.16), hx: V2 = kv(t, [ex - 0.24, [512, 1262]], [ex - 0.02, [700, 700], E.o, -40], [ex + 0.4, [690, 720]]);
  const stamp = 1 + 0.26 * (go(t, wr, 0.4, E.s) - go(t, wr + 0.1, 0.3, E.io));
  const back = (
    <>
      <Clip d={tile}>
        {W > 0.995 ? <Office t={t} dx={(t - a) * -8} /> : <P><Cam><Office t={t} dx={(t - a) * -8} /></Cam></P>}
        <P><Glow x={540} y={800} r={700} color="#FFE9B0" o={0.3} /></P>
      </Clip>
      {t < a + 0.44 ? <Victim t={t} /> : null}
      <Clip d={tile}><P><Act {...BOSS} t={t} pose={pose} /><FreeArm p={p} side={1} to={hx} reach={215} bend={mix(0.9, 0.5, grip)} hand={mix(-14, 10, grip)} open={grip > 0.5} /></P></Clip>
    </>
  );
  const front = F.p > 0.5 ? null : (
    <P>
      <g transform={`translate(${F.x} ${F.y + 8 * wob(t, 0.8) * (1 - F.p)}) rotate(${F.r + ring(t, wr, 2.4, 4, 6)}) scale(${(F.s * Math.cos(F.p * Math.PI)).toFixed(4)} ${F.s.toFixed(4)})`}>
        <Slab x={0} y={0} w={720} h={830}><g transform="translate(26 0) scale(1.26)"><Book rows={[["Ủ BIA", 1], ["UỐNG", 1]]} /><g transform={`translate(-60 139) scale(${stamp.toFixed(3)}) translate(60 -139)`}><Book3 p={go(t, wr - 0.06, 0.34, E.sine)} /></g></g></Slab>
      </g>
      {grip < 0.05 ? <Hand x={hx[0]} y={hx[1]} s={2.0} r={-14} c="#B4653D" d="#87432C" /> : null}
      <Spray x={890} y={1190} t={t - wr - 0.26} n={8} v={620} a0={-110} a1={20} g={1800} r={12} c={[K.red]} life={0.5} />
    </P>
  );
  return (
    <Cam y={1920 * (1 - W) - 20} z={zoom(t, [a + 0.3, 1], [ex, 1.03, E.l])}>
      {part !== "hero" ? back : null}
      {part === "back" ? null : <Clip d={tile}>{front}</Clip>}
      {part ? null : <Clip d={tile}><P d={W > 0.995 ? 1.7 : 1}><Fore t={t} c="#051D33" kind="rock" /></P></Clip>}
      {part === "hero" || W > 0.995 ? null : <Seam y={1920 * W} t={t} />}
    </Cam>
  );
};

/** Gió vù theo hướng máy lia */
export const Rush: React.FC<{ t: number; at: number; w?: number; c?: string; vertical?: boolean; back?: boolean }> = ({ t, at: k, w = 0.2, c = "#FFFFFF", vertical, back }) => <Streaks t={t} o={0.55 * Math.max(0, 1 - Math.abs(t - k) / w)} c={c} vertical={vertical} v={back ? -6200 : 6200} />;

// ───────────────────────── câu hỏi cuối, lật về đầu video ─────────────────────────
/** Đường đi của vò, phiến đá và cô ủ bia từ lễ hội (0) về gian nhà (1) */
export const home = (t: number) => ({ body: go(t, CUT.you - 0.2, 0.56), jar: go(t, CUT.you - 0.24, 0.5, E.i), slab: go(t, CUT.you - 0.16, 0.6) });

export const You: React.FC<S> = ({ t, part }) => {
  const a = CUT.you, T = t - TOTAL, v = at("s19", "vô") - 0.04, H = home(t), out = FLIP - 0.26;
  const jar = { x: 540, y: mix(672, 1500, H.jar), s: mix(1.57, 2.5, H.body), r: 0 }, land = a + 0.26;
  const pose = (x: number): FolkProps => {
    const k = home(x + TOTAL), h = hop(x, BEAT), q = go(x + TOTAL, v, 0.2, E.b) - go(x + TOTAL, v + 0.7, 0.3);
    return {
      x: 540, y: mix(1450, 1410, k.body) - 16 * h.h, s: mix(1.4, 1.92, k.body), sq: kf(x + TOTAL, [a - 0.3, 1], [a - 0.2, 0.93], [land - 0.1, 1.05], [land + 0.04, 0.94, E.o], [land + 0.24, 1]) + (h.sq - 1) * 0.22, lean: Math.sin((x / BEAT) * Math.PI) * 1.6,
      headR: Math.sin((x / BEAT) * Math.PI + 0.5) * 3.4 - 5 * q, brow: -8, browY: -4 - 12 * q, mouth: q > 0.4 ? "smirk" : "smile", mouthS: 1.15, look: kv(x + TOTAL, [a, [0, 0.4]], [a + 0.4, [0, 0]], [out + 0.1, [0, 0]], [out + 0.36, [0, 0.1]]), shut: null,
    };
  };
  const p: FolkProps = { t: T, seed: 3, skin: 0, hair: "bob", collar: K.teal, armL: null, armR: null, light: { side: 1, rim: lerpColor("#FFF4C2", SUN, H.body) }, ...pose(T) };
  const th = flip(t) * Math.PI, c = Math.cos(th), turn = Math.cos(H.slab * Math.PI);
  const S1 = { x: mix(420, 540, H.slab), y: mix(1225, 1210, H.slab) - 90 * Math.sin(H.slab * Math.PI) - 6 * hop(T - 0.05, BEAT).h, w: mix(700, 600, H.slab), h: mix(190, 320, H.slab), sx: H.slab < 1 ? Math.abs(turn) : Math.abs(c) };
  const hand = (k: 1 | -1): V2 => {
    const [x, y] = rot(k * (286 * S1.sx + 18), 88, -2), g = go(t, a - 0.02, 0.36);
    return [mix(540 + k * 124 * mix(1.4, 1.92, H.body), S1.x + x, g), mix(jar.y + 20, S1.y + y, g)];
  };
  /** bàn tay kẻ dòng để trống, rồi nhấp nhổm chờ ở cuối dòng */
  const line = go(t, a + 0.5, 0.34);
  const tip = kv(t, [a + 0.16, [1300, 1180]], [a + 0.5, [470, 1304], E.o, -60], [a + 0.84, [756, 1296]], [v + 0.06, [768, 1290]], [v + 0.22, [750, 1258]], [v + 0.4, [764, 1294]], [out - 0.1, [758, 1284]], [out + 0.02, [730, 1272]], [out + 0.3, [1500, 1240], E.i]);
  const [hx, hy] = rot(0, -196, 32);
  const back = <><Room t={T} /><P><Glow x={540} y={760} r={640} color="#FFF3B8" o={0.6} /></P></>;
  const front = (
    <P>
      <g opacity={H.body}><Bubbles x={540} y={jar.y - 600 * H.body - 300 * (1 - H.body)} {...FIZZ} t={T + 3} /></g>
      <Act t={T} seed={3} skin={0} hair="bob" collar={K.teal} armL={null} armR={null} legs={H.body < 0.9} sit={H.body >= 0.9} shadow={H.body < 0.5} light={p.light} pose={pose} />
      <Jar {...jar} t={T} foam={mix(1, 0.62, H.jar)} sq={kf(t, [land - 0.02, 1], [land + 0.05, 0.9, E.o], [land + 0.18, 1.05], [land + 0.32, 1])} />
      <Spray x={540} y={960} t={t - land} n={18} v={1000} a0={-165} a1={-15} g={2800} r={20} c={["#FFFFFF", "#FFF0CE"]} life={0.65} spread={260} seed={4} />
      <g transform={`translate(${S1.x} ${S1.y}) rotate(-2) scale(${S1.sx.toFixed(4)} 1)`}>
        <Slab x={0} y={0} w={S1.w} h={S1.h}>
          {H.slab < 0.5 ? <Red x={0} y={44} size={104}>CHO NGÀY LỄ?</Red> : c < 0 ? <Hook /> : (
            <><Txt x={-232} y={-34} size={106} fill={K.ink} anchor="start">BẠN NGHỈ</Txt><Txt x={-232} y={98} size={106} fill={K.ink} anchor="start">VÌ</Txt><path d={`M-74 96H${mix(-74, 214, line)}`} stroke={line > 0 ? K.red : "none"} strokeWidth={13} strokeDasharray="30 22" strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(T * 9)} /></>
          )}
        </Slab>
      </g>
      <FreeArm p={p} side={-1} to={hand(-1)} reach={300} bend={1.15 * go(t, a, 0.34)} hand={64} />
      <FreeArm p={p} side={1} to={hand(1)} reach={300} bend={1.15 * go(t, a, 0.34)} hand={-64} />
      {/* bàn tay người xem được mời cầm cọ */}
      {t > a + 0.16 && t < out + 0.34 ? (
        <g>
          <Brush x={tip[0]} y={tip[1]} r={32} s={1.16} />
          <path d={`M${tip[0] + hx + 24} ${tip[1] + hy - 6}Q${tip[0] + hx + 220} ${tip[1] + hy - 90} ${tip[0] + hx + 620} ${tip[1] + hy + 30}`} fill="none" stroke="#B4653D" strokeWidth={84} strokeLinecap="round" />
          <Hand x={tip[0] + hx} y={tip[1] + hy} s={1.9} r={-50} c="#B4653D" d="#87432C" />
        </g>
      ) : null}
    </P>
  );
  return (
    <Cam y={mix(0, -60, H.body)}>
      {part !== "hero" ? back : null}
      {part !== "back" ? front : null}
      {part === "hero" ? null : <P d={1.7}><Fore t={T} c="#8E3A24" kind="jar" /></P>}
    </Cam>
  );
};
export { lerpColor };
