// Đoạn 2c: gọi cửa, tảng đá của thư ký, thư phòng đêm, chồng đá quá tay (33 → 41 giây)
import React, { useId } from "react";
import { at, CUT, L } from "../beats";
import { E, follow, go, kf, kv, lip, mod, ring, zoom } from "../anim";
import { Act, Door, FolkProps, Fore, K, Lamp, Red, Rock, Scrawl, Slab } from "../kit";
import { Cam, Clip, P, Spray } from "../stage";
import { clamp, lerpColor, mix, range, rnd, wob } from "../../sumer/motion";
import { Bg, Dust, Glow, Puff, Rays, Txt } from "../../sumer/primitives";
import { Beam, Birds, Boat, Cliffy, Clouds, Dune, Dusk, Frieze, Glyph, Haze, Lantern, Nile, Orb, Palm, Pebbles, Pyramid, Reeds, Stars, Theban, Village, Wisps } from "../world";
import { BOSS, Day, Office, S } from "./A";

// ───────────────────────── quản đốc gọi cửa ─────────────────────────
const OPEN = at("s12", "lăng") + 0.02, MINI = 0.2865, DZ = 1 / MINI;
/** Cửa rung theo từng chữ quản đốc hét */
const rattle = (t: number) => L.s12.words.reduce((s, w) => s + ring(t, w[1] + 0.03, 1, 11, 13), 0) + ring(t, OPEN - 0.1, 0.7, 13, 12);
const yell = (t: number): FolkProps => {
  const e = follow((x) => lip(x, "s12"), t), inh = go(t, CUT.shout - 0.16, 0.2) - go(t, at("s12", "Sao") - 0.02, 0.07, E.i), sh = go(t, OPEN + 0.04, 0.18, E.b);
  return {
    x: 326 - 60 * sh, y: 1600, s: 2.15, lean: 4 - 9 * inh + 9 * e - 12 * sh, headR: 6 - 9 * inh + 8 * e - 4 * sh, headX: 14 * e, headY: 4 * e - 6 * inh, look: sh > 0.4 ? [0.85, -0.25] : [0.95, 0.05],
    brow: sh > 0.4 ? -14 : 20, browY: -2 - 14 * sh, lips: sh > 0.35 ? undefined : Math.min(1, lip(t, "s12") * 1.15), mouth: "o", mouthS: sh > 0.35 ? 1.2 : 1.35, sq: 1 + 0.04 * inh - 0.035 * e,
    toL: [-118, -182], toR: [mix(150, 168, sh), mix(-306 - 10 * e, -330, sh)], openR: true, handR: mix(-6, 20, sh), reachR: 210, bendR: mix(0.75, 1.1, sh),
  };
};

const Leaf: React.FC<{ k: 1 | -1; p: number; t: number }> = ({ k, p, t }) => {
  const c = Math.cos(p * 1.42);
  return (
    <g transform={`translate(${880 + k * 193.2} 1290) scale(${(-k * 2.1 * c).toFixed(4)} 2.1) skewY(${(k * -13 * p).toFixed(2)})`}>
      <rect x={0} y={-262} width={92.6} height={262} fill={lerpColor("#A9632F", "#5B2D1E", p)} />
      {range(4).map((i) => <rect key={i} x={2 + i * 23} y={-262} width={17} height={262} fill={lerpColor("#C97A3E", "#6E3A22", p)} opacity={0.75} />)}
      {[-214, -60].map((y) => <rect key={y} x={0} y={y} width={92.6} height={20} fill="#FFC23C" opacity={1 - 0.5 * p} />)}
      <circle cx={76} cy={-128 + 1.4 * rattle(t)} r={12} fill="none" stroke="#FFE08A" strokeWidth={5} />
    </g>
  );
};
/** Mặt tiền nhà thợ ban đêm: tường gạch bùn, mái phơi đồ, con mèo ngồi ngó xuống */
const Facade: React.FC<{ t: number; r: number }> = ({ t, r }) => (
  <g transform={`translate(${r * 3} 0)`}>
    <Palm x={52} y={1310} s={2.5} t={t} flat="#0B3D62" seed={5} />
    <path d="M488 1316V470Q490 440 520 440H2400V1316Z" fill="#1A5C82" /><path d="M488 1316V470Q490 440 520 440H566V1316Z" fill="#2F8CA6" />
    {range(9).map((y) => range(7).map((x) => (rnd(y * 5 + x * 3) > 0.52 ? <rect key={`${y}${x}`} x={586 + x * 118 + (y % 2) * 52} y={474 + y * 92} width={100} height={66} rx={12} fill={rnd(y + x * 7) > 0.5 ? "#2A7A9A" : "#134868"} opacity={0.55} /> : null)))}
    <rect x={462} y={404} width={1900} height={52} rx={16} fill="#3FA3B4" /><rect x={462} y={438} width={1900} height={20} rx={10} fill="#134868" />
    {range(6).map((i) => <circle key={i} cx={620 + i * 120} cy={486} r={17} fill="#0E3A5A" />)}
    <path d="M640 330Q850 392 1130 318" fill="none" stroke="#8FF5E4" strokeWidth={6} opacity={0.7} />{[[700, "#F2A23A"], [806, "#FFF3D8"], [1010, "#7B8CF0"]].map(([x, c], i) => <path key={x} d={`M${x} ${352 + i * 4}q${40} 14 78 6l${6 * wob(t, 0.7, i)} 78q-42 ${10 + 8 * wob(t, 0.7, i + 1)} -80 -4Z`} fill={c as string} />)}{[640, 1130].map((x) => <rect key={x} x={x - 7} y={306} width={14} height={104} fill="#0E3A5A" />)}
    <g transform="translate(560 406)" fill="#0A2A48"><path d="M-34 0Q-40 -58 -14 -84Q-30 -112 -18 -134L-6 -118H10L22 -134Q32 -110 18 -84Q44 -54 38 0Z" /><path d={`M34 -6Q${84 + 10 * wob(t, 0.5)} 4 ${80 + 12 * wob(t, 0.5, 1)} -44`} fill="none" stroke="#0A2A48" strokeWidth={13} strokeLinecap="round" /><circle cx={-6} cy={-102} r={5} fill="#FFD98A" /><circle cx={12} cy={-102} r={5} fill="#FFD98A" /></g>
  </g>
);

export const Shout: React.FC<S> = ({ t }) => {
  const a = CUT.shout, r = rattle(t), op = go(t, OPEN, 0.3, E.b), z = zoom(t, [a, 1.02], [OPEN + 0.04, 1.06, E.l], [CUT.stone + 0.23, DZ, E.io]), k = 1 - 1 / z, light = go(t, OPEN, 0.2);
  return (
    <Cam x={476.5 * k} y={77 * k} z={z}>
      <Office t={t} dx={-(t - a) * 12} />
      <P>
        <path d="M-1400 1300Q540 1276 2480 1300V3400H-1400Z" fill="#0A3052" /><path d="M-1400 1300Q540 1276 2480 1300" fill="none" stroke="#3FB9B4" strokeWidth={10} opacity={0.7} /><Pebbles y0={1350} y1={1880} n={18} seed={13} c="#0E4468" l="#1C7088" />
        <Facade t={t} r={r} />
        <Glow x={880} y={1010} r={760} color="#FFE08A" o={0.75 * light} />
        <Door x={880 + r * 4} y={1290} s={2.1} frame="#2A95AD" frameD="#17688A" />
        {op > 0 ? <Clip d="M687 739.8H1073.2V1290.2H687Z"><g transform={`translate(880 1015) scale(${MINI}) translate(-540 -960)`}><Boulder t={t} /></g></Clip> : null}
        {t < CUT.stone + 0.1 ? <g transform={`translate(${r * 5} 0)`}><Leaf k={-1} p={op} t={t} /><Leaf k={1} p={op} t={t} /></g> : null}
        <path d={`M560 1290H1200L1420 1920H340Z`} fill="#FFE9A8" opacity={0.3 * light} />
        {L.s12.words.map((w, i) => { const p = (t - w[1]) / 0.4; if (p <= 0 || p >= 1) return null; const R = 150 + 470 * E.o(p), an = 0.62 - 0.2 * p; return <path key={i} d={`M${440 + Math.cos(-an) * R} ${838 + Math.sin(-an) * R}A${R} ${R} 0 0 1 ${440 + Math.cos(an) * R} ${838 + Math.sin(an) * R}`} fill="none" stroke="#FFE9B0" strokeWidth={26 * (1 - p) + 5} strokeLinecap="round" opacity={1 - p ** 3} />; })}
        <Act t={t} {...BOSS} legs pose={yell} holdL={<Slab x={-34} y={46} w={150} h={190} r={8} th={13}><Scrawl x={-56} y={-40} w={112} s={0.6} seed={3} /><Scrawl x={-56} y={0} w={112} s={0.6} seed={7} /><path d="M-52 44H40" stroke={K.red} strokeWidth={9} strokeLinecap="round" /></Slab>} />
        {range(6).map((i) => <Puff key={i} x={i % 2 ? 700 : 1070} y={1290} p={clamp((t - OPEN - i * 0.03) / 0.5)} color="#CFF7F0" n={6} r={170} size={30} seed={i} flat={0.4} />)}
      </P>
      <P d={1.7}><Fore t={t} c="#051D33" kind="rock" /></P>
    </Cam>
  );
};

/** Cột tối lướt sát ống kính, che chỗ giáp giữa hai cảnh khi máy lia ngang */
export const Pillar: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x.toFixed(1)} 0)`}>
    <rect x={-190} y={-40} width={380} height={2000} fill="#0C1C52" /><rect x={-190} y={-40} width={96} height={2000} fill="#1C3A8C" /><rect x={-190} y={-40} width={20} height={2000} fill="#FFC96B" /><rect x={172} y={-40} width={18} height={2000} fill="#3FB9B4" />
    {range(12).map((i) => <Glyph key={i} k={i * 3 + 2} x={24} y={60 + i * 168} s={1.5} c="#24479E" />)}
  </g>
);

// ───────────────────────── khiêng đá cho thư ký ─────────────────────────
const V0 = 232, STRIDE = 233, STOP = at("s13", "ký") + 0.1, HURL = STOP + 0.25;
const way = (t: number) => V0 * (Math.min(t, STOP) - CUT.stone) + V0 * 0.1 * (1 - Math.exp(-Math.max(0, t - STOP) / 0.1));
const porter = (t: number): FolkProps => {
  const q = way(t) / STRIDE, s = Math.sin(q * 2 * Math.PI), st = Math.abs(s), dn = go(t, STOP, 0.2) - go(t, HURL - 0.03, 0.08, E.i), up = go(t, HURL - 0.03, 0.12, E.o), o = lip(t, "s13");
  return {
    x: 540, y: 1520, s: 1.62, walk: t < STOP + 0.08 ? q : undefined, sq: 1 - 0.045 * (1 - st) - 0.22 * dn + 0.13 * up, lean: 4 + 2.6 * s - 5 * up, headY: 12 + 8 * (1 - st) + 10 * dn - 14 * up, headR: 5 * s, headX: 3 * s,
    look: kv(t, [CUT.stone, [0.6, -0.2]], [at("s13", "đá"), [0.4, -0.5]], [at("s13", "cho"), [0.1, 0.1]], [STOP, [0, -0.7]], [HURL, [0, -0.9]]), brow: -22, browY: -6 - 8 * dn, lips: o > 0.05 ? o : undefined, mouth: "grin", mouthS: 1.1, sweat: 1.3, shut: dn > 0.6 ? "tight" : null,
    toL: [-172, -556 - 60 * up], toR: [172, -556 - 60 * up], reachL: 326, reachR: 326, openL: true, openR: true,
  };
};
const Bird: React.FC<{ t: number; x: number; y: number; s: number; fly: number }> = ({ t, x, y, s, fly }) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`}>
    <path d="M-10 0V22M12 0V22" stroke={K.goldD} strokeWidth={6} strokeLinecap="round" /><path d="M-62 -34L-112 -58L-104 -30Z" fill="#1B3FB8" /><path d="M-66 -30Q-40 8 16 2Q62 -6 56 -52Q50 -92 14 -88Q-10 -84 -14 -58Q-40 -56 -66 -30Z" fill="#3F7BFF" /><path d="M-20 -6Q20 6 44 -20Q48 -4 16 2Q-6 4 -20 -6Z" fill="#FFF3D8" />
    <path d="M52 -66L88 -56L52 -46Z" fill={K.gold} /><circle cx={28} cy={-62} r={13} fill="#FFFFFF" /><circle cx={32} cy={-62} r={7} fill={K.ink} />
    <path transform={`rotate(${(fly > 0 ? 50 * Math.sin(t * 40) : 6 * wob(t, 0.8)).toFixed(1)} 0 -44)`} d="M8 -50Q-30 -58 -66 -28Q-34 -10 4 -22Z" fill="#1B3FB8" />
  </g>
);

export const Boulder: React.FC<S> = ({ t }) => {
  const w = way(t), q = w / STRIDE, s = Math.sin(q * 2 * Math.PI), p = porter(t), k = go(t, HURL, 0.215, E.I), fly = go(t, HURL - 0.02, 0.4, E.o), pale = go(t, HURL + 0.08, 0.12);
  const base = 1520 - 545 * 1.62 * (p.sq ?? 1) - 7 * Math.abs(s) - 60 * go(t, HURL - 0.03, 0.1, E.o), rk = 1 + 4.9 * k, tw = follow((x) => 2.6 * Math.sin((way(x) / STRIDE) * 2 * Math.PI), t) + 8 * k;
  return (
    <Cam x={30 * wob(t, 0.2)} y={-10} z={zoom(t, [CUT.stone, 1], [HURL, 1.04, E.l])}>
      <Day t={t} dx={-w * 0.3} village>
        <P d={0.2}><Pyramid x={250 - w * 0.08} y={1016} w={250} h={270} c="#FFDFA6" d="#F0B67A" haze="#FFF0C0" tip="#FFF6D2" /><Pyramid x={900 - w * 0.08} y={1016} w={170} h={184} c="#FFE3B0" d="#F4C088" haze="#FFF0C0" /></P>
      </Day>
      <P d={0.6}>
        <Dune x={820 - w * 0.4} y={1120} w={620} h={130} c="#F6C27A" d="#E59C55" hi="#FFF0C4" /><Dune x={-60 - w * 0.4} y={1130} w={560} h={110} c="#F6C27A" d="#E59C55" hi="#FFF0C4" flip />
        {range(6).map((i) => { const x = mod(i * 330 + 120 - w * 0.55, 1980) - 440; return i % 2 ? <Palm key={i} x={x} y={1156} s={1.05 + 0.2 * rnd(i)} t={t} seed={i} flat="#2F9E7A" /> : <Reeds key={i} x={x} y={1150} s={0.72} c="#57B384" d="#2F8E6E" t={t} seed={i} n={8} ear="#FFE08A" />; })}
      </P>
      <P>
        <path d="M-900 1180Q540 1146 2000 1180V3300H-900Z" fill="#EDA960" /><path d="M-900 1180Q540 1146 2000 1180" fill="none" stroke="#FFF0C4" strokeWidth={13} />
        <path d="M-900 1330Q540 1296 2000 1330V1690Q540 1650 -900 1690Z" fill="#F9C987" />{range(12).map((i) => <rect key={i} x={mod(i * 190 - w, 2280) - 560} y={1396 + (i % 3) * 92} width={90 + 60 * rnd(i)} height={11} rx={5} fill="#E59C55" opacity={0.7} />)}
        <Pebbles y0={1230} y1={1310} n={12} seed={4} c="#C97B45" l="#FFDFA0" dx={-w} /><Pebbles y0={1720} y1={1900} n={12} seed={8} c="#B9683A" l="#FFCB88" dx={-w} />
        {range(7).map((i) => { const tn = CUT.stone + ((i - 1) / 2) * (STRIDE / V0), u = (t - tn) / 0.6; return tn > STOP ? null : <Puff key={i} x={594 - V0 * (t - tn) * 0.9} y={1520} p={clamp(u)} color="#FFF0CF" n={8} r={150} size={36} seed={i} flat={0.35} />; })}
        <Act t={t} seed={40} skin={0} hair="bob" collar="#F2A23A" light={{ side: 1, rim: "#FFF4C2" }} pose={porter} />
        <Bird t={t} x={690 + 900 * fly} y={base - 402 - Math.abs(s) * 16 - 760 * fly} s={1.15} fly={fly} />
        <g transform={`translate(${mix(540, 540, k)} ${mix(base - 205, 940, k).toFixed(1)}) rotate(${tw.toFixed(2)}) scale(${rk.toFixed(3)})`}>
          <Rock x={0} y={205} w={850} h={410} c={lerpColor("#F2D9AE", K.stone, pale)} d={lerpColor("#C79C6C", K.stone, pale)} l={lerpColor("#FFF0CF", K.stone, pale)}>
            <g transform="translate(-40 -150)" opacity={1 - pale}><rect x={-270} y={-100} width={540} height={196} rx={26} fill="#A8764A" opacity={0.5} transform="translate(0 9)" /><rect x={-270} y={-100} width={540} height={196} rx={26} fill={K.cream} stroke={K.teal} strokeWidth={10} /><Txt x={0} y={-18} size={66} fill={K.ink}>GIAO TỚI:</Txt><Txt x={0} y={68} size={96} fill={K.tealD}>THƯ KÝ</Txt></g>
          </Rock>
        </g>
      </P>
      <P d={1.7}><g transform={`translate(${mod(-w * 1.6, 1500) - 700} 0)`}><Fore t={t} c="#B8683A" kind="reed" /></g></P>
    </Cam>
  );
};

// ───────────────────────── thư phòng ban đêm ─────────────────────────
const HOME = CUT.scribe, THUD = HOME + 0.27, NAME = at("s14", "nằm") - 0.06, SHOCK = at("s14", "Mực") - 0.05, LEAVE = CUT.stack - 0.1;
const DROPS = [CUT.stack + 0.26, CUT.stack + 0.34, CUT.stack + 0.74, at("s15", "miễn") + 0.12, at("s15", "quá")] as const;
/** Lúc anh thợ bật cả chồng đá lên trời */
export const LAUNCH = at("s15", "tay") + 0.26;
/** Ông thư ký sống qua hai cảnh: ngồi bàn, rồi ra sân chỉ tay đòi thêm đá */
const clerk = (t: number): FolkProps => {
  const J = go(t, LEAVE, 0.5), out = J > 0.5, sh = go(t, SHOCK, 0.16, E.b) * (1 - go(t, LEAVE - 0.08, 0.2)), up = 1 - go(t, THUD, 0.08), hopp = Math.max(0, Math.sin(Math.PI * clamp((t - THUD) / 0.26)));
  // mỗi tảng đá là một lần giơ tay lên rồi phẩy xuống
  const wave = DROPS.slice(1).reduce((s, d) => s + go(t, d - 0.3, 0.16) - go(t, d - 0.1, 0.1, E.i), 0), gone = go(t, LAUNCH - 0.02, 0.2, E.b);
  return {
    x: mix(560, 850, J), y: mix(1500, 1440, J) - 34 * hopp - 150 * Math.sin(Math.PI * J), s: mix(2, 1.22, J), shadow: out, lean: -7 * up + 1.4 * wob(t, 0.5) - 3 * sh + (out ? 5 * wave - 8 * gone : 0), headR: -5 * up + 3 * wob(t, 0.55) * (1 - sh) - 6 * wave * J, headY: -16 * sh + 5 * hopp,
    sq: kf(t, [THUD, 1], [THUD + 0.08, 1.08, E.o], [THUD + 0.26, 1], [THUD + 0.32, 0.92, E.o], [THUD + 0.46, 1], [LEAVE + 0.44, 1.06], [LEAVE + 0.52, 0.86, E.o], [LEAVE + 0.7, 1.03], [LEAVE + 0.84, 1]),
    look: out ? kv(t, [LEAVE + 0.5, [-0.8, -0.5]], [LAUNCH - 0.1, [-0.7, -0.6]], [LAUNCH + 0.1, [-0.3, -1]]) : kv(t, [HOME, [0, -1]], [THUD, [-0.1, 0.6], E.i], [THUD + 0.3, [-0.1, 0.8]], [THUD + 0.5, [0.3, -0.1]], [NAME - 0.22, [0.2, 0]], [NAME - 0.06, [-0.2, 0.9]], [SHOCK - 0.12, [0.2, 0.9]], [SHOCK + 0.2, [0, 0.95]]),
    mouth: out ? (gone > 0.3 ? "o" : "smirk") : up > 0.5 ? "o" : sh > 0.3 ? "o" : t > NAME + 0.24 ? "wobble" : "smirk", mouthS: sh > 0.3 ? 1.5 : 1.15, open: up > 0.5 || sh > 0.3 || gone > 0.3 ? 1.12 : undefined, lid: sh > 0.2 || up > 0.5 || t > NAME ? 0 : 0.34,
    brow: up > 0.5 || sh > 0.3 || gone > 0.3 ? -24 : out ? 12 : t > NAME ? -14 : -4, browY: -18 * Math.max(up, sh, gone) - 8 * go(t, NAME, 0.16) * (out ? 0 : 1), sweat: sh > 0.2 ? 1.2 : 0,
    toL: out ? [mix(-104, -150, wave), mix(-176, -452, wave) - 60 * gone] : [mix(mix(-112, -150, up), -96, sh), mix(mix(-132, -330, up), -362, sh)], toR: out ? [mix(104, 150, gone), mix(-176, -380, gone)] : [mix(mix(112, 150, up), 96, sh), mix(mix(-132, -330, up), -362, sh)], openL: up > 0.4 || sh > 0.3 || out, openR: up > 0.4 || sh > 0.3 || gone > 0.3,
  };
};
/** Bút gài tai; giật mình thì rơi mất */
const Quill: React.FC<{ r?: number }> = ({ r = 0 }) => <g transform={`translate(96 -470) rotate(${48 + r})`}><rect x={-7} y={-88} width={14} height={120} rx={6} fill="#E9A552" /><rect x={0} y={-88} width={7} height={120} rx={3} fill="#B66E2C" /><path d="M-9 -88Q-12 -112 0 -126Q12 -112 9 -88Z" fill={K.ink} /></g>;
const Clerk: React.FC<{ t: number }> = ({ t }) => <Act t={t} seed={90} skin={2} hair="short" collar={K.teal} band light={t < LEAVE + 0.2 ? { side: -1, rim: "#FFC46B", shade: 0.6 } : { side: 1, rim: "#FFF4C2" }} pose={clerk} hat={t < SHOCK + 0.06 ? <Quill r={ring(t, THUD, 16, 4, 6)} /> : t > LEAVE + 0.3 ? <Quill /> : null} />;

const ScrollEnd: React.FC<{ x: number; y: number; r: number; k: number }> = ({ x, y, r, k }) => <g><circle cx={x} cy={y} r={r} fill={["#F2C987", "#E0A65E", "#FFDDA0"][k % 3]} /><path d={`M${x + r * 0.5} ${y}A${r * 0.5} ${r * 0.5} 0 1 0 ${x} ${y + r * 0.5}A${r * 0.26} ${r * 0.26} 0 1 0 ${x - r * 0.06} ${y}`} fill="none" stroke="#9A5B2C" strokeWidth={r * 0.13} strokeLinecap="round" /></g>;
/** Tường thư phòng: cửa sổ vòm nhìn ra trăng, kệ cuộn giấy, tượng cò Thoth và con mèo */
export const Study: React.FC<{ t: number }> = ({ t }) => {
  const id = useId(), shake = ring(t, THUD, 5, 12, 9), arch = "M246 1000V620A314 314 0 0 1 874 620V1000Z";
  return (
    <g>
      <P d={0.1}><Bg stops={[["#0C1660", 0], ["#1D3FA8", 0.34], ["#2F8AC9", 0.5], ["#0C1660", 1]]} /><Stars t={t} n={50} h={900} seed={12} /><Orb x={650} y={520} r={150} core="#FFF8DC" halo="#A8D8FF" moon="#E9D9A8" t={t} n={4} o={0.24} step={0.4} /><Wisps t={t} y={640} h={200} n={4} c="#6FC4F2" o={0.45} seed={5} v={16} /></P>
      <P d={0.2}><Pyramid x={330} y={960} w={150} h={164} c="#16419A" d="#0F2C74" /><Pyramid x={760} y={960} w={200} h={216} c="#16419A" d="#0F2C74" /><path d="M-400 956H1600V1100H-400Z" fill="#0E2566" />{[300, 420, 700, 830].map((x, i) => <Palm key={x} x={x} y={966} s={0.5 + 0.1 * (i % 2)} t={t} seed={i} flat="#0A1C52" />)}</P>
      <P d={0.35}>
        <path d={`M-900 -900H1980V2800H-900Z${arch}`} fillRule="evenodd" fill="#3B1F8C" />
        {range(12).map((r) => range(9).map((i) => (rnd(r * 7 + i * 3) > 0.55 && !(i > 1 && i < 6 && r > 2 && r < 10) ? <rect key={`${r}${i}`} x={i * 160 - 180 + (r % 2) * 80} y={-20 + r * 112} width={140} height={86} rx={16} fill={rnd(r + i * 5) > 0.5 ? "#5530B4" : "#2C1570"} opacity={0.6} /> : null)))}
        <clipPath id={`${id}w`}><path d={`M-900 -900H1980V2800H-900Z${arch}`} clipRule="evenodd" /></clipPath>
        <g clipPath={`url(#${id}w)`}><Glow x={140} y={1080} r={860} color="#FF9A3C" o={0.72} /></g>
        <path d="M246 1000V620A314 314 0 0 1 874 620V1000" fill="none" stroke="#231060" strokeWidth={70} /><path d="M246 1000V620A314 314 0 0 1 874 620V1000" fill="none" stroke="#F0A04B" strokeWidth={46} /><path d="M246 1000V620A314 314 0 0 1 874 620V1000" fill="none" stroke="#17A79E" strokeWidth={24} strokeDasharray="40 20" />
        <Beam soft x={650} y={560} w0={260} w1={760} h={900} a={12} c="#CFE8FF" o={0.4} />
        <Frieze t={t} y={150} s={0.94} bg="#2C1570" line="#F0A04B" c="#8A5BE0" glow="#FFE08A" seed={15} />
      </P>
      <P d={0.5}>
        <g transform={`translate(0 ${shake})`}>
          {[[-60, 256], [884, 1200]].map(([x0, x1], k) => (
            <g key={k}>
              {[470, 700, 930].map((y, r) => (
                <g key={y}>
                  {r === 0 && !k ? <g transform="translate(120 446)"><path d="M-36 22Q-50 -30 -18 -56Q-2 -70 0 -104Q-34 -112 -72 -84Q-46 -134 6 -132Q36 -128 32 -92Q30 -58 48 -30Q60 0 52 22Z" fill="#17A79E" /><circle cx={4} cy={-108} r={6} fill={K.gold} /><path d="M-30 -146A34 34 0 0 0 38 -146Q4 -128 -30 -146Z" fill={K.gold} /><circle cx={4} cy={-160} r={18} fill={K.gold} /></g>
                    : r === 0 ? <g transform={`translate(1000 448)`} fill={K.gold}><path d="M-34 22Q-44 -40 -16 -66Q-34 -98 -20 -122L-6 -104H12L26 -122Q38 -96 20 -66Q46 -40 38 22Z" /><circle cx={-4} cy={-84} r={5} fill={K.ink} /><circle cx={14} cy={-84} r={5} fill={K.ink} /><path d={`M34 14Q${86 + 8 * wob(t, 0.5)} 18 ${80 + 10 * wob(t, 0.5, 1)} -36`} fill="none" stroke={K.gold} strokeWidth={12} strokeLinecap="round" /></g>
                    : range(3).map((i) => range(i === 2 ? 2 : 3).map((j) => <ScrollEnd key={`${i}${j}`} x={(k ? 926 : -20) + j * 82 + (i === 1 ? 40 : 0)} y={y - 40 - i * 62} r={36} k={i + j + r} />))}
                  <rect x={x0} y={y} width={x1 - x0} height={26} rx={9} fill="#6E3A22" /><rect x={x0} y={y} width={x1 - x0} height={9} rx={4} fill="#F0A04B" />
                </g>
              ))}
            </g>
          ))}
        </g>
      </P>
      <P d={0.7}><Lantern x={300} y={-20} len={190} s={0.8} t={t + shake * 0.02} seed={1} /><Lantern x={806} y={-20} len={150} s={0.8} t={t} seed={3} /></P>
      <Dust t={t} n={26} colors={["#FFE3A0", "#9CC8FF"]} o={0.7} seed={17} rise={20} />
    </g>
  );
};
export const Table: React.FC<{ t: number }> = ({ t }) => {
  const j = ring(t, THUD, 9, 9, 9), f = 1 + 0.5 * ring(t, THUD, 1, 5, 5);
  return (
    <g transform={`translate(0 ${j.toFixed(1)})`}>
      <path d="M-900 1330H2000V3300H-900Z" fill="#6A2F22" /><path d="M-900 1330H2000V1382H-900Z" fill="#A5552F" /><path d="M-900 1330H2000" stroke="#FFC46B" strokeWidth={14} />
      {range(14).map((i) => <path key={i} d={`M${-560 + i * 170 + 40 * rnd(i)} ${1440 + 130 * rnd(i + 3)}h${90 + 120 * rnd(i + 7)}`} stroke="#4E2018" strokeWidth={9} strokeLinecap="round" opacity={0.6} />)}
      <Frieze t={t} y={1760} s={1.1} bg="#4E2018" line="#A5552F" c="#8A4128" glow="#FFC46B" seed={19} />
      <Glow x={132} y={1240} r={420} color="#FFB24A" o={0.62 + 0.06 * wob(t, 2.3)} /><g transform={`translate(132 1302) scale(1 ${f.toFixed(3)})`}><Lamp x={0} y={0} s={1.7} t={t} /></g>
      <g transform="translate(1000 1326)"><path d="M-46 0Q-58 -64 -34 -84H34Q58 -64 46 0Z" fill="#17A79E" /><path d="M10 0Q34 -40 14 -84H34Q58 -64 46 0Z" fill="#0F7F7C" /><rect x={-42} y={-94} width={84} height={18} rx={9} fill="#7CF0E0" />{[-16, 6, 26].map((r, i) => <g key={i} transform={`translate(${-10 + i * 10} -90) rotate(${r})`}><rect x={-5} y={-110} width={10} height={116} rx={4} fill={["#E9A552", "#B66E2C", "#F2C987"][i]} /></g>)}</g>
    </g>
  );
};
/** Phiến đá rơi xuống bàn, rồi bay ra thành tảng đầu tiên của chồng đá */
const ledger = (t: number) => {
  const s = zoom(t, [HOME, 7.2], [THUD, 1, E.i]), p = go(t, LEAVE + 0.02, DROPS[0] - LEAVE - 0.02, E.io);
  const H = pileTop(t);
  return { x: mix(540, 390 + H.x, p), y: mix(mix(960, 1180, go(t, HOME, THUD - HOME, E.i)), H.y - 70, p) - 330 * Math.sin(Math.PI * p), r: mix(mix(7, -1.5, go(t, HOME, THUD - HOME)) + ring(t, THUD, 2.4, 6, 7) + ring(t, SHOCK, 2, 6, 6), H.r + 360, p), s: s * mix(1, 0.52, p) };
};
const Ledger: React.FC<{ t: number }> = ({ t }) => {
  const b = ledger(t);
  return (
    <Slab x={b.x} y={b.y} w={860} h={310} r={b.r} s={b.s} th={30}>
      <Scrawl x={-380} y={-94} w={760} s={1.25} seed={4} /><Scrawl x={-380} y={112} w={760} s={1.25} seed={8} />
      <Red x={0} y={50} size={132} p={go(t, NAME, 0.42, E.sine)} w={790}>CHO THƯ KÝ</Red>
      {t > SHOCK ? <path d="M-396 -50Q0 -120 400 -44Q430 40 380 74Q0 110 -390 74Q-430 10 -380 -66" fill="none" stroke={K.red} strokeWidth={15} strokeLinecap="round" pathLength={1} strokeDasharray={`${go(t, SHOCK, 0.36, E.sine)} 2`} /> : null}
    </Slab>
  );
};

export const Scribe: React.FC<S> = ({ t, part }) => {
  const plate = go(t, THUD + 0.06, 0.5, E.b), punch = go(t, SHOCK - 0.04, 0.24, E.b), pen = clamp((t - SHOCK - 0.06) / 0.62);
  return (
    <Cam x={10 * punch} y={ring(t, THUD, 22, 8, 8) + 26 * punch * 0} z={zoom(t, [HOME, 1.04], [THUD, 1], [SHOCK - 0.04, 1.03, E.l], [SHOCK + 0.2, 1.14, E.b], [LEAVE, 1.15, E.l], [LEAVE + 0.4, 1])}>
      {part === "hero" ? null : <Study t={t} />}
      <P>
        {part === "back" ? null : (
          <>
            <Clerk t={t} />
            {part ? null : <Table t={t} />}
            {t < SHOCK + 0.06 || pen >= 1 ? null : <g transform={`translate(${mix(752, 900, pen)} ${kf(pen, [0, 560], [0.18, 480, E.o], [1, 2050, E.i])}) rotate(${pen * 720}) scale(2)`}><rect x={-7} y={-60} width={14} height={120} rx={6} fill="#E9A552" /><path d="M-9 -60Q-12 -84 0 -98Q12 -84 9 -60Z" fill={K.ink} /></g>}
            {[-1, 1].map((k) => <Puff key={k} x={540 + k * 380} y={1326} p={clamp((t - THUD) / 0.55)} color="#FFE3B0" n={10} r={240} size={46} seed={k + 5} flat={0.35} />)}
            <Ledger t={t} />
            {part ? null : <g transform={`translate(0 ${(-520 * (1 - plate)).toFixed(1)}) rotate(${(ring(t, THUD + 0.24, 7, 1.7, 3) + 1.2 * wob(t, 0.4) + ring(t, SHOCK, 5, 3, 4)).toFixed(2)} 540 -40)`}>{[330, 750].map((x) => <path key={x} d={`M${x} 300V-200`} stroke={K.goldD} strokeWidth={10} strokeDasharray="16 9" />)}<rect x={246} y={282} width={588} height={96} rx={24} fill="#7A3F10" /><rect x={246} y={270} width={588} height={96} rx={24} fill={K.gold} /><rect x={258} y={281} width={564} height={74} rx={17} fill="none" stroke="#FFF0B8" strokeWidth={5} /><Txt x={540} y={336} size={54} fill={K.ink}>QENHERKHEPSHEF</Txt></g>}
          </>
        )}
      </P>
    </Cam>
  );
};

// ───────────────────────── chồng đá quá tay ─────────────────────────
const DAYSKY = ["#2C9FE0", "#86DAEA", "#DDF4D2", "#FFE9A2", "#FFD482"], NIGHTSKY = ["#080A3A", "#171876", "#3A2AA2", "#8440B4", "#2A1350"], DAWNSKY = ["#33209A", "#A043B4", "#FF7F6B", "#FFC54F", "#FF9A45"], AT = [0, 0.26, 0.46, 0.62, 1];
const FAR: Record<"day" | "night" | "dawn", Cliffy> = {
  day: { peak: "#F5C996", peakD: "#E3A574", lit: "#F6C690", shade: "#D38F5E", hi: "#FFF0CC", talus: "#EFBA82", talusD: "#DB9C66" },
  night: { peak: "#3F2A98", peakD: "#2C1C78", lit: "#4C33AA", shade: "#22165E", hi: "#B58CF0", talus: "#33218A", talusD: "#271969" },
  dawn: { peak: "#C2508E", peakD: "#8E3684", lit: "#E8688A", shade: "#6E2A78", hi: "#FFE08A", talus: "#A84088", talusD: "#7E3080" },
};
/** Trời và núi dùng chung cho cảnh chồng đá (chiều) và cảnh 280 ô (đêm rồi rạng đông): n = đêm, g = rạng đông, y = chân núi */
export const Vista: React.FC<{ t: number; n: number; g?: number; y?: number; orb?: boolean; v?: number; children?: React.ReactNode }> = ({ t, n, g = 0, y = 1240, orb = true, v = 18, children }) => {
  const m = (a: string, b: string, c: string) => lerpColor(lerpColor(a, b, n), c, g), rock = Object.fromEntries(Object.keys(FAR.day).map((k) => [k, m(FAR.day[k as keyof Cliffy], FAR.night[k as keyof Cliffy], FAR.dawn[k as keyof Cliffy])])) as Cliffy;
  return (
    <g>
      <P d={0.05}><Bg stops={AT.map((p, i) => [m(DAYSKY[i], NIGHTSKY[i], DAWNSKY[i]), p] as const)} />{n > 0.02 ? <Stars t={t} n={96} h={1300} seed={3} o={n * (1 - 0.65 * g)} milky="#8E7BFF" tilt={-40} /> : null}{orb && n < 0.98 ? <g opacity={1 - n}><Rays x={830} y={250} n={12} color="#FFFFFF" o={0.16} rot={t * 6} r={1600} /><Orb x={830} y={250} r={96} core="#FFFCEB" halo="#FFFBE0" t={t} o={0.34} /></g> : null}</P>
      {n < 0.98 ? <P d={0.12}><g opacity={1 - n}><Clouds t={t} y={300} h={480} n={5} s={0.86} c="#FFFFFF" d="#CDEBF3" seed={11} v={v} /><Birds t={t - CUT.stack} x={500} y={380} n={6} s={0.95} c="#3F7FA0" v={40} /></g></P> : null}
      {children}
      <P d={0.3}>
        <Pyramid x={236} y={y + 8} w={224} h={242} c={m("#FFDDA6", "#4C33AA", "#FF9A6B")} d={m("#EDB47C", "#2C1C78", "#8E3684")} haze={m("#FFF0C0", "#8440B4", "#FFC54F")} /><Pyramid x={446} y={y + 8} w={140} h={150} c={m("#FFE3B4", "#5538B4", "#FFA673")} d={m("#F1BE8A", "#34228A", "#A03E88")} haze={m("#FFF0C0", "#8440B4", "#FFC54F")} />
        <g transform={`translate(330 0)`}><Theban y={y} c={rock} /></g><Haze y={y - 20} h={230} c={m("#FFF3C8", "#B05AC8", "#FFE08A")} o={0.5} /><path d={`M-900 ${y - 4}Q540 ${y - 22} 2200 ${y - 4}V${y + 1600}H-900Z`} fill={m("#8CCB86", "#22165E", "#6E2A78")} />
        {[[720, 0.5, 0], [70, 0.42, 1]].map(([x, s, f]) => <Village key={x} x={x} y={y + 34} s={s} flip={!!f} lit={n > 0.5 && g < 0.6} t={t} m={{ c: m("#F9DDAA", "#4A35AE", "#F08A72"), d: m("#DBA56C", "#33238A", "#B4507A"), l: m("#FFF1CF", "#7A62DE", "#FFD08A"), hole: m("#7A3F27", "#120B45", "#5A1F5E"), cloth: m("#19B3A6", "#8B5CE0", "#FF9A6B") }} />)}
        {[-60, 330, 420, 590, 960, 1080].map((x, i) => <Palm key={x} x={x} y={y + 46} s={0.5 + 0.14 * (i % 3)} t={t} seed={i + 3} flat={m("#3FB083", "#150D4A", "#54205F")} />)}
        <Nile t={t} y={y + 42} h={640} top={m("#A6ECE4", "#5B45CE", "#FFB067")} bot={m("#2FB3C4", "#1A1262", "#8E2F78")} glint={m("#FFFFFF", "#C9B8FF", "#FFE9A8")} gx={540} gw={420} o={0.7} ripple={m("#FFFFFF", "#8E7BFF", "#FFD98A")} />
      </P>
    </g>
  );
};

const load = (t: number) => DROPS.filter((d) => t > d + 0.02).length;
/** Anh thợ còng dần dưới chồng đá rồi bật như lò xo */
const mule = (t: number): FolkProps => {
  const J = go(t, CUT.stack - 0.12, 0.34, E.io), n = load(t), hit = DROPS.reduce((s, d) => s - ring(t, d + 0.01, 0.07, 4.4, 8), 0), sink = 0.045 * DROPS.reduce((s, d) => s + go(t, d, 0.12), 0), press = go(t, LAUNCH - 0.26, 0.24, E.io) - go(t, LAUNCH - 0.02, 0.07, E.i), pop = go(t, LAUNCH - 0.02, 0.07, E.i);
  return {
    x: mix(-320, 390, J) + 2.6 * Math.sin(t * 58) * clamp(n - 2, 0, 3) * (1 - pop), y: 1436 - 230 * Math.sin(Math.PI * J) - 70 * ring(t, LAUNCH, 1, 1.4, 5), s: 1.28, sq: 1 - sink * (1 - pop) + hit - 0.16 * press + 0.14 * pop * (1 - go(t, LAUNCH + 0.05, 0.3)),
    lean: 2 * wob(t, 0.62) * (1 + 0.3 * n) * (1 - pop), headY: 10 + n * 3 - 16 * pop, headR: 4 * wob(t, 0.62), look: pop > 0.5 ? [0, -1] : [0.4, -0.8], brow: -24, browY: -8 - 2 * n, mouth: n > 3 || pop > 0.5 ? "o" : "wobble", mouthS: 1.25, open: n > 3 ? 1.14 : undefined, shut: press > 0.5 ? "tight" : null, sweat: 0.5 + n * 0.22,
    toL: [-150, -556 - 40 * pop], toR: [150, -556 - 40 * pop], reachL: 320, reachR: 320, openL: true, openR: true,
  };
};
const W = [447, 372, 332, 292, 252], TILT = [0, -3, 3, -2, 5];
const sway = (t: number) => follow((x) => 3.2 * Math.sin((x - CUT.stack) * 3.9) * (1 + 0.34 * load(x)), t) + DROPS.reduce((s, d, i) => s + ring(t, d, i % 2 ? 2.2 : -2.2, 1.6, 3), 0);
/** Mặt trên bàn tay anh thợ, chỗ tảng đầu tiên nằm */
function pileTop(t: number) { const p = mule(t), k = sway(t); return { x: k * 2, y: (p.y ?? 0) - 546 * 1.28 * (p.sq ?? 1), r: k * 0.5 }; }
/** Tảng thứ i trong toạ độ cảnh: tâm, góc, cỡ */
const rock = (i: number, t: number) => {
  const H = pileTop(t), k = sway(t), f = i ? go(t, DROPS[i] - 0.24, 0.24, E.i) : 1;
  return { x: 390 + H.x + k * 2.4 * i ** 1.25, y: H.y - 70 - i * 131 - (1 - f) * 1150, r: H.r + k * 0.35 * i + TILT[i] + (1 - f) * 40 * (i % 2 ? 1 : -1), w: W[i], h: 136 };
};
/** Sau cú bật: năm tảng bay lên trời, máy đuổi theo nên trên màn hình chúng lơ lửng quanh giữa khung */
export const fling = (i: number, t: number) => {
  const a = rock(i, LAUNCH), u = t - LAUNCH, p = go(t, LAUNCH, 0.46, E.o), an = i * 1.257 + 0.6 + u * 1.7;
  return { x: mix(a.x, 540 + Math.cos(an) * 250, p), y: mix(a.y, 880 + Math.sin(an) * 330, p) - 240 * Math.sin(Math.PI * p) * (1 - 0.15 * i), r: a.r + u * (i % 2 ? 260 : -220), w: a.w * (1 + 0.12 * p), h: 136 * (1 + 0.12 * p) };
};
const tilt = (t: number) => go(t, LAUNCH - 0.02, 0.66, E.io);

export const Stack: React.FC<S> = ({ t, part }) => {
  const up = tilt(t), dk = go(t, LAUNCH + 0.02, 0.5, E.sine), thud = DROPS.reduce((s, d) => s + ring(t, d, 9, 9, 10), 0), free = t > LAUNCH;
  return (
    <Cam y={-1660 * up + thud} z={zoom(t, [CUT.stack, 1], [LAUNCH, 1.045, E.l], [LAUNCH + 0.5, 1])}>
      {part !== "hero" ? (
        <>
          <Vista t={t} n={dk} />
          <Dusk n={dk}><P d={0.55}>
            <Nile t={t} y={1256} h={170} top="#A6ECE4" bot="#2FB3C4" glint="#FFFFFF" gx={830} gw={210} ripple="#FFFFFF" /><Boat x={620 + (t - CUT.stack) * 22} y={1312} s={0.72} hull="#B5563A" hullD="#7E3230" sail="#FFFFFF" sailD="#FFE2B0" t={t} seed={2} />
            {[-40, 120, 300, 730, 900, 1090].map((x, i) => <Palm key={x} x={x} y={1266} s={0.66 + 0.2 * (i % 3)} t={t} seed={i} flat={i % 2 ? "#2F9E7A" : "#3FB083"} />)}
          </P>
          <P d={0.8}><path d="M-900 1386Q300 1340 2200 1396V3300H-900Z" fill="#6DBE7E" /><path d="M-900 1386Q300 1340 2200 1396" fill="none" stroke="#D9F5B8" strokeWidth={11} />{range(9).map((i) => <Reeds key={i} x={-60 + i * 152} y={1410 + 14 * (i % 2)} s={0.42 + 0.1 * (i % 3)} c="#3FA06C" d="#2C8259" t={t} seed={i} n={7} ear="#FFE08A" />)}</P>
          <P><path d="M-900 1430Q540 1396 2000 1430V3300H-900Z" fill="#F0B469" /><path d="M-900 1430Q540 1396 2000 1430" fill="none" stroke="#FFF0C4" strokeWidth={12} /><path d="M-900 1640Q400 1590 2000 1670V3300H-900Z" fill="#E09A50" /><Pebbles y0={1490} y1={1880} n={20} seed={6} c="#C27A40" l="#FFD592" /></P></Dusk>
        </>
      ) : null}
      {part === "back" ? null : (
        <Dusk n={dk}><P>
          <Act t={t} seed={40} skin={0} hair="bob" collar="#F2A23A" light={{ side: 1, rim: "#FFF4C2" }} pose={mule} />
          {t < LEAVE + 0.3 ? null : <Clerk t={t} />}
          {free ? null : range(5).map((i) => { if (!i || t < DROPS[i] - 0.24) return null; const R = rock(i, t); return <g key={i}><g transform={`translate(${R.x.toFixed(1)} ${R.y.toFixed(1)}) rotate(${R.r.toFixed(2)})`}><Rock x={0} y={68} w={R.w} h={136} c={["#F2D9AE", "#EFCB95", "#F6E2BD", "#EBC48C"][i - 1]} /></g>{[-1, 1].map((k) => <Puff key={k} x={R.x + k * R.w * 0.4} y={rock(i, t).y + 66} p={clamp((t - DROPS[i]) / 0.42)} color="#FFF3D8" n={6} r={120} size={26} seed={i + k} flat={0.4} />)}</g>; })}
          {free || t < DROPS[0] ? null : <Ledger t={t} />}
          {[-1, 1].map((k) => <Puff key={k} x={390 + k * 110} y={1440} p={clamp((t - LAUNCH + 0.02) / 0.6)} color="#FFF0CF" n={11} r={280} size={56} seed={k + 8} flat={0.35} />)}
          <Spray x={390} y={880} t={t - LAUNCH} n={16} v={1700} a0={-130} a1={-50} g={1400} r={16} c={["#F2D9AE", "#FFFFFF"]} shape="chip" life={0.7} spread={300} seed={5} />
        </P></Dusk>
      )}
      {part ? null : <Dusk n={dk}><P d={1.7}><Fore t={t} c="#A5602F" kind="reed" /></P></Dusk>}
    </Cam>
  );
};
/** Năm tảng đá đang bay trên màn hình, vẽ ngoài máy quay */
export const Flung: React.FC<{ t: number; s?: number; upTo?: (i: number) => number }> = ({ t, s = 1, upTo }) => (
  <>{range(5).map((i) => { if (upTo && t > upTo(i)) return null; const F = fling(i, t); return <g key={i} transform={`translate(${F.x.toFixed(1)} ${F.y.toFixed(1)}) rotate(${F.r.toFixed(1)}) scale(${s})`}>{i ? <Rock x={0} y={F.h / 2} w={F.w} h={F.h} c={["#F2D9AE", "#EFCB95", "#F6E2BD", "#EBC48C"][i - 1]} /> : <Slab x={0} y={0} w={860} h={310} s={0.56} th={30}><Scrawl x={-380} y={-94} w={760} s={1.25} seed={4} /><Txt x={0} y={50} size={132} fill={K.red}>CHO THƯ KÝ</Txt></Slab>}</g>; })}</>
);
export { Ledger, Clerk, LEAVE };
