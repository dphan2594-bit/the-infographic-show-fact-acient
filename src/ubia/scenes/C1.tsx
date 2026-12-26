// Đoạn 3: bức lịch 280 ngày, nhà vua ngồi chờ, ngày lễ trong đền (41 → 51,7 giây)
import React from "react";
import { at, CUT, TOTAL } from "../beats";
import { BEAT, E, go, HIT, hop, kf, kv, mod, ring, rot, V2, zoom } from "../anim";
import { Act, Door, FolkProps, Fore, FreeArm, Jar, K, Red, Slab } from "../kit";
import { Cam, P, Spray } from "../stage";
import { clamp, lerpColor, mix, range, rnd, wob } from "../../sumer/motion";
import { Bg, Dust, Glow, Puff, Rays, Sparkle, Txt } from "../../sumer/primitives";
import { Modern } from "../../sumer/characters";
import { Audience, Beam, Column, Dusk, Frieze, Orb, Palm, Pebbles, Wings } from "../world";
import { S } from "./A";
import { fling, Flung, Vista } from "./B3";

// ───────────────────────── bầu trời chung của bức lịch và cảnh nhà vua ─────────────────────────
const UP = -1660, FALL = CUT.king - 0.3, HZ = 1.28;
/** Máy từ trên trời hạ xuống chỗ nhà vua */
const pan = (t: number) => UP * (1 - go(t, FALL, 0.7));
const run = (t: number) => go(t, FALL + 0.02, 0.44);
/** Góc của mặt trời khi tua nhanh; 0 = đỉnh đầu, đứng lại đúng lúc sang cảnh đền */
const TOP = CUT.feast - 0.15, BRAKE = 0.5;
const solar = (t: number) => 2 * Math.PI * HZ * (t < TOP - BRAKE ? t - TOP + (BRAKE * 2) / 3 : -(BRAKE / 3) * (1 - E.o(clamp((t - TOP + BRAKE) / BRAKE))));
const SUN: readonly [number, number, number] = [540, 346, 288];
export const sun = (t: number) => {
  const k = run(t), a = solar(t), up = go(t, HIT - 0.05, 0.4, E.b);
  return { x: mix(SUN[0], 540 + 620 * Math.sin(a), k), y: mix(mix(1050, SUN[1], up), 900 - 660 * Math.cos(a), k), r: mix(SUN[2] * clamp(up * 1.4) * (1 + 0.1 * ring(t, HIT + 0.3, 1, 2, 4)), 100, k), k, up };
};
const smooth = (a: number, b: number, x: number) => { const p = clamp((x - a) / (b - a)); return p * p * (3 - 2 * p); };
/** n = đêm, g = rạng đông hay hoàng hôn */
const hour = (t: number) => {
  const h = Math.cos(solar(t)), k = run(t);
  return { n: mix(1, 1 - smooth(-0.3, 0.42, h), k), g: mix(go(t, HIT, 0.55, E.o), 0.8 * Math.exp(-(((h - 0.02) / 0.3) ** 2)), k) };
};
const Heaven: React.FC<{ t: number }> = ({ t }) => {
  const s = sun(t), { n, g } = hour(t), a = solar(t);
  return (
    <Cam y={pan(t)}>
      <Vista t={t} n={n} g={g} orb={false} v={560}>
        {[0, 1, 2].map((i) => { const u = (t - CUT.days - 0.5 - i * 1.05) / 0.5; return u <= 0 || u >= 1 || t > HIT ? null : <g key={i} transform={`translate(${mix([1100, -60, 900][i], [420, 520, 200][i], u)} ${mix([60, 120, 30][i], [330, 420, 300][i], u)}) rotate(${[158, 27, 159][i]})`} opacity={Math.sin(Math.PI * u)}><path d="M0 0L-260 -7V7Z" fill="#FFFFFF" opacity={0.7} /><circle r={9} fill="#FFFFFF" /></g>; })}
        {s.up > 0 ? (
          <g>
            <Rays x={s.x} y={s.y} n={18} color="#FFE9A8" o={0.3 * clamp(s.up) * (1 - 0.55 * s.k) * mix(1, 1 - n, s.k)} rot={t * 10} />
            {range(3).map((i) => <circle key={i} cx={s.x} cy={s.y} r={s.r * (1 + (3 - i) * mix(0.17, 0.5, s.k) + 0.03 * wob(t, 0.8, i))} fill="#FFE08A" opacity={0.2} />)}
            <circle cx={s.x} cy={s.y} r={s.r} fill={lerpColor("#FFB52E", "#FFF3B8", s.k)} /><circle cx={s.x} cy={s.y - s.r * 0.02} r={s.r * 0.86} fill={lerpColor("#FFC94A", "#FFFFFF", s.k)} />
          </g>
        ) : null}
        {s.k > 0.02 ? <g opacity={s.k}><Orb x={540 - 620 * Math.sin(a)} y={900 + 660 * Math.cos(a)} r={78} core="#FFFFFF" halo="#C9B8FF" moon="#DCD6F6" t={t} n={3} o={0.2} /></g> : null}
      </Vista>
    </Cam>
  );
};

// ───────────────────────── bức lịch 280 ngày ─────────────────────────
const C0 = at("s16", "hai") - 0.08, SPAN = 1.0, OFF0 = at("s16", "chỉ") - 0.05, SORT = at("s16", "làm") - 0.06, VY = 900;
const cell = (c: number, r: number): V2 => [72 + c * 48 + (c > 9 ? 24 : 0), 676 + r * 48];
/** 70 ô đủ công trong 280 ô, rải cố định */
const GOLD = new Set(range(280).map((i) => [rnd(i * 3.7 + 2), i] as const).sort((p, q) => p[0] - q[0]).slice(0, 70).map((p) => p[1]));
/** Chỗ của từng ô sau khi dồn: 70 ô vàng vừa khít năm cột đầu, đúng một phần tư bức lịch */
const PACK: readonly V2[] = (() => {
  const by = (p: number, q: number) => (p % 20) - (q % 20) || p - q, g = range(280).filter((i) => GOLD.has(i)).sort(by), o = range(280).filter((i) => !GOLD.has(i)).sort(by), out: V2[] = [];
  g.forEach((i, k) => { out[i] = cell(Math.floor(k / 14), k % 14); });
  o.forEach((i, k) => { out[i] = cell(5 + Math.floor(k / 14), k % 14); });
  return out;
})();
const boom = (k: number) => CUT.days + 0.1 + k * 0.045;
const landAt = (i: number) => C0 + (i / 280) * SPAN + 0.03, offAt = (i: number) => OFF0 + rnd(i * 4.1 + 1) * 0.8;
/** Một ô lịch: vỡ ra từ tảng đá, cuộn trong lốc rồi xếp vào tường theo thứ tự ngày */
const tile = (i: number, t: number) => {
  const k = i % 5, j = Math.floor(i / 5), b = boom(k), u = t - b;
  if (u <= 0) return null;
  const F = fling(k, b), [qx, qy] = rot((((j % 14) - 6.5) * F.w) / 14, ((Math.floor(j / 14) - 1.5) * F.h) / 4, F.r);
  const sx = F.x + qx - 540, sy = F.y + qy - VY, R = 130 + 370 * Math.sqrt(rnd(i * 2.3 + 1)), p = go(t, b, 0.55, E.O);
  const th = Math.atan2(sy, sx) + u * (4.4 - R / 170) + p * (rnd(i + 7) - 0.5) * 1.6, rr = mix(Math.hypot(sx, sy), R, p) + 12 * Math.sin(t * 5 + i);
  const L = landAt(i), q = go(t, L - 0.38, 0.38, E.io), [gx, gy] = cell(i % 20, Math.floor(i / 20)), so = go(t, SORT + rnd(i * 1.9) * 0.14, 0.42, E.io), [hx, hy] = PACK[i];
  const lift = Math.sin(Math.PI * so), x = mix(mix(540 + rr * Math.cos(th), gx, q), hx, so), y = mix(mix(VY + rr * 0.92 * Math.sin(th), gy, q), hy, so) - 26 * lift * (GOLD.has(i) ? 1 : -0.3);
  return { x, y, r: (1 - q) * (F.r + u * 420 * (rnd(i * 5.7) - 0.5)), s: mix(0.92, 1, q) * (1 + 0.42 * ring(t, L, 1, 3.2, 9)) * (1 + 0.16 * lift), q };
};
const Moonlet: React.FC<{ x: number; y: number; r: number; f: number; c: string; d: string }> = ({ x, y, r, f, c, d }) => {
  const k = Math.cos(2 * Math.PI * f), wax = f < 0.5;
  return <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}><circle r={r} fill={d} /><path d={`M0 ${-r}A${r} ${r} 0 0 ${wax ? 1 : 0} 0 ${r}A${(Math.abs(k) * r).toFixed(2)} ${r} 0 0 ${k > 0 === wax ? 0 : 1} 0 ${-r}Z`} fill={c} /></g>;
};

const Wall: React.FC<{ t: number }> = ({ t }) => {
  const a = CUT.days, g = go(t, HIT, 0.5), by = 1 - kf(t, [a + 0.28, 1], [a + 0.58, -0.012, E.o], [a + 0.74, 0]), hit = t >= HIT, away = 1660 * go(t, FALL, 0.7);
  const shown = t < C0 ? 0 : t < OFF0 ? Math.min(280, range(280).filter((i) => landAt(i) <= t).length) : hit ? 70 : 280 - range(280).filter((i) => !GOLD.has(i) && offAt(i) + 0.1 <= t).length;
  const num = hit ? kf(t, [HIT, 2.1], [HIT + 0.075, 0.93, E.i], [HIT + 0.17, 1.05], [HIT + 0.3, 1]) * (1 + 0.02 * hop(t - HIT).h) : go(t, C0 - 0.14, 0.34, E.b) * (1 + 0.05 * ring(t, C0 + SPAN + 0.04, 1, 3, 6)) * (1 - 0.12 * go(t, HIT - 0.12, 0.12, E.a));
  const dim = lerpColor("#19126A", "#43145F", g), deep = lerpColor("#100B4A", "#2A0B47", g), swirl = go(t, a + 0.16, 0.3) * (1 - go(t, C0 + 0.7, 0.4));
  return (
    <Cam x={ring(t, HIT + 0.07, 13, 9, 9)} y={away + ring(t, HIT + 0.07, 20, 8, 9)} z={zoom(t, [a, 1], [HIT, 1.025, E.l], [HIT + 0.1, 1.075, E.o], [SORT, 1.045], [FALL, 1.06, E.l], [FALL + 0.5, 1])}>
      {/* vòng 24 tuần trăng quanh con số, tan đi khi mặt trời mọc */}
      <P>
        <circle cx={540} cy={372} r={352} fill="none" stroke="#8E86FF" strokeWidth={5} strokeDasharray="4 18" strokeLinecap="round" opacity={0.6 * go(t, a + 0.4, 0.4) * (1 - g)} />
        {range(24).map((i) => { const an = (i / 24) * 2 * Math.PI - Math.PI / 2 + (t - a) * 0.16, s = go(t, a + 0.4 + i * 0.02, 0.32, E.b) * (1 - go(t, HIT - 0.06 + rnd(i) * 0.1, 0.2, E.a)); return s <= 0.01 ? null : <Moonlet key={i} x={540 + 352 * Math.cos(an)} y={372 + 352 * Math.sin(an)} r={28 * s} f={i / 24} c="#FFF6D8" d="#3A34A8" />; })}
      </P>
      {/* tường lịch có gờ mái kiểu đền */}
      {t > a + 0.28 ? (
        <P>
          <g transform={`translate(0 ${(1500 * (1 - by)).toFixed(1)})`}>
            <rect x={14} y={632} width={1052} height={730} rx={36} fill="#070430" opacity={0.45} /><rect x={20} y={622} width={1040} height={722} rx={34} fill={lerpColor("#3A2FB8", "#8A2E86", g)} /><rect x={20} y={618} width={1040} height={710} rx={34} fill={dim} /><rect x={40} y={640} width={1000} height={668} rx={22} fill={deep} />
            <path d="M30 632Q18 606 4 588H1076Q1062 606 1050 632Z" fill="#12998F" />{range(27).map((i) => <path key={i} d={`M${20 + i * 40} 592h20l-3 38h-14Z`} fill={[K.gold, "#2F6BFF", "#FFF3D8"][i % 3]} />)}<rect x={4} y={580} width={1072} height={14} rx={7} fill={K.gold} /><rect x={22} y={626} width={1036} height={14} rx={7} fill={K.goldD} />
            {range(10).map((i) => { const x = 72 + i * 96 + (i > 4 ? 24 : 0); return <rect key={i} x={x - 24} y={652} width={96} height={644} rx={14} fill={lerpColor("#1D1674", "#3A1058", g)} opacity={i % 2 ? 0 : 0.8} />; })}
          </g>
        </P>
      ) : null}
      <P>
        {swirl > 0 ? range(7).map((i) => { const r = 150 + i * 62, q = t * (5.4 - i * 0.45) + i * 1.9, w = 1.1 + 0.5 * rnd(i); return <path key={i} d={`M${540 + r * Math.cos(q)} ${VY + r * 0.92 * Math.sin(q)}A${r} ${r * 0.92} 0 0 1 ${540 + r * Math.cos(q + w)} ${VY + r * 0.92 * Math.sin(q + w)}`} fill="none" stroke="#B9B0FF" strokeWidth={9 - i * 0.7} strokeLinecap="round" opacity={0.42 * swirl} />; }) : null}
        {range(280).map((i) => {
          const T = tile(i, t);
          if (!T) return null;
          const gold = GOLD.has(i), f = gold ? go(t, HIT + 0.02 + Math.hypot(T.x - 540, T.y - 640) / 3600, 0.2, E.sine) : go(t, offAt(i), 0.2, E.sine), back = f > 0.5, sx = Math.max(0.06, Math.abs(Math.cos(Math.PI * f)));
          const beat = gold && back ? 1.1 + 0.42 * ring(t, HIT + 0.1 + Math.hypot(T.x - 540, T.y - 640) / 3600, 1, 2.6, 7) + 0.07 * Math.sin(t * 9 - T.x / 90 - T.y / 130) : 1, out = !gold && back ? 1 - 0.12 * go(t, offAt(i) + 0.1, 0.2) - 0.06 * g : 1;
          // vài ô rơi lả tả khi tường lịch trôi lên
          const u = t - FALL - rnd(i * 6.1) * 0.12, loose = u > 0 && rnd(i * 8.3) > 0.62, fx = loose ? u * 420 * (rnd(i * 2.9) - 0.5) : 0, fy = loose ? 1660 * go(t, FALL, 0.7) * 0.9 - 260 * u + 2300 * u * u : 0;
          const [c, d] = !back ? ["#FFF3D8", "#C9B48E"] : gold ? ["#FFC93C", "#D98312"] : [lerpColor("#C4243C", "#8E1B3E", g), "#5E0F2A"];
          return <g key={i} transform={`translate(${(T.x + fx).toFixed(1)} ${(T.y + fy).toFixed(1)}) rotate(${(T.r + (loose ? u * 500 * (rnd(i) - 0.5) : 0)).toFixed(1)}) scale(${(T.s * beat * out * sx).toFixed(3)} ${(T.s * beat * out).toFixed(3)})`}><rect x={-19} y={-19} width={38} height={39} rx={9} fill={d} /><rect x={-19} y={-19} width={38} height={33} rx={8} fill={c} /></g>;
        })}
        {range(5).map((k) => { const F = fling(k, boom(k)); return <React.Fragment key={k}><Puff x={F.x} y={F.y} p={clamp((t - boom(k)) / 0.3)} color="#FFFFFF" n={8} r={210} size={24} seed={k + 2} flat={0.8} /><Spray x={F.x} y={F.y} t={t - boom(k)} n={7} v={1300} a0={-180} a1={180} g={1200} r={13} c={["#FFFFFF", "#F2D9AE"]} shape="chip" life={0.45} seed={k} /></React.Fragment>; })}
      </P>
      <P>
        {hit ? [0, 1].map((i) => { const p = clamp((t - HIT - 0.06 - i * 0.08) / 0.6); return p <= 0 || p >= 1 ? null : <circle key={i} cx={540} cy={346} r={260 + 900 * E.o(p)} fill="none" stroke={i ? "#FFE08A" : "#FFFFFF"} strokeWidth={(70 - 26 * i) * (1 - p)} opacity={0.9} />; }) : null}
        <Spray x={540} y={380} t={t - HIT - 0.06} n={30} v={1900} a0={-178} a1={-2} g={1700} r={22} c={[K.gold, "#FFFFFF", "#FFE08A"]} shape="star" life={0.85} spread={240} seed={7} />
        {num > 0.01 ? <g transform={`translate(540 ${hit ? 356 : 392}) scale(${num.toFixed(4)})`}><Txt x={0} y={hit ? 124 : 82} size={hit ? 372 : 262} fill={hit ? "#FFFFFF" : K.cream} stroke={hit ? "#4A1063" : "#0E0B45"} sw={hit ? 40 : 28}>{shown}</Txt></g> : null}
        {t > C0 ? <g transform={`translate(540 552) scale(${((hit ? go(t, HIT + 0.12, 0.3, E.b) : go(t, C0 + 0.02, 0.32, E.b)) || 0.001).toFixed(3)})`}><Txt x={0} y={8} size={hit ? 78 : 74} fill={hit ? "#FFF3D8" : K.cream} stroke={hit ? "#4A1063" : "#0E0B45"} sw={22}>{hit ? "ngày làm đủ công" : "ngày trong sổ"}</Txt></g> : null}
      </P>
    </Cam>
  );
};
export const Days: React.FC<S> = ({ t, part }) => (
  <>
    {part === "hero" ? null : <Heaven t={t} />}
    {part === "hero" || t > HIT ? null : <Dust t={t} n={20} colors={["#FFFFFF", "#9C8BFF"]} o={0.6} seed={6} />}
    {part === "back" ? null : <>{t < boom(4) ? <Flung t={t} upTo={boom} /> : null}<Wall t={t} /></>}
  </>
);

// ───────────────────────── nhà vua ngồi chờ ─────────────────────────
const YAWN = at("s17", "vẫn") - 0.08, WAITING = at("s17", "chờ") - 0.02, SIGH = at("s17", "lăng") - 0.05;
const KX = 300, KY = 1560, KS = 1.56;
const king = (t: number): FolkProps => {
  const y = go(t, YAWN, 0.24) - go(t, WAITING, 0.22), s = go(t, SIGH, 0.26), up = go(t, CUT.king + 0.02, 0.4, E.b);
  return {
    x: KX, y: KY, s: KS, sq: 1 + 0.045 * y - 0.05 * s + 0.05 * (up - 1), lean: -5 - 3 * y + 1.6 * wob(t, 0.5) + 4 * s, headR: -10 + 14 * y + 2 * wob(t, 0.6) + 9 * s, headY: -14 * y + 16 * s, headX: -6,
    armL: [[-198, -196 + 8 * s], [-90, -340 - 14 * y + 16 * s]], handL: 18, toR: [172, -212 - 12 * Math.max(0, Math.sin(t * 24)) * (1 - y)], openR: true, handR: 76, reachR: 200, bendR: 0.6,
    mouth: y > 0.25 ? "o" : s > 0.4 ? "sad" : "flat", mouthS: 1 + 0.75 * y, shut: y > 0.5 ? "tight" : null, lid: 0.46 + 0.16 * s, brow: 8 - 18 * y - 14 * s, browY: 4 - 16 * y,
    look: kv(t, [CUT.king, [0.9, 0.1]], [YAWN - 0.05, [0.9, 0.1]], [YAWN + 0.1, [0, 0]], [WAITING + 0.12, [0, 0]], [WAITING + 0.24, [0.95, -0.1]], [SIGH, [0.95, 0.05]], [SIGH + 0.18, [0.3, 0.75]]),
  };
};
const Throne: React.FC<{ front?: boolean }> = ({ front }) => (
  <g transform={`translate(${KX} ${KY}) scale(${KS})`}>
    {front ? (
      <>
        {[-1, 1].map((k) => (
          <g key={k} transform={`scale(${k} 1)`}>
            <path d="M118 -190H214V14H118Z" fill={K.gold} /><path d={k < 0 ? "M118 -190H150V14H118Z" : "M182 -190H214V14H182Z"} fill={K.goldD} /><rect x={108} y={-206} width={118} height={30} rx={15} fill="#FFDD7A" />
            <circle cx={166} cy={-120} r={38} fill="#FFDD7A" /><circle cx={166} cy={-120} r={26} fill={K.gold} /><circle cx={156} cy={-126} r={5} fill={K.ink} /><circle cx={176} cy={-126} r={5} fill={K.ink} /><path d="M158 -110Q166 -102 174 -110" fill="none" stroke={K.ink} strokeWidth={4} strokeLinecap="round" />
            <path d="M126 -60H206M126 -34H206M126 -8H206" stroke={K.teal} strokeWidth={9} strokeLinecap="round" />
          </g>
        ))}
        <rect x={-112} y={2} width={224} height={46} rx={14} fill="#12998F" /><rect x={-112} y={2} width={224} height={16} rx={8} fill="#7CF0E0" /><path d="M-90 34H90" stroke={K.gold} strokeWidth={7} strokeDasharray="14 10" />
      </>
    ) : (
      <>
        <path d="M-158 -60V-560Q-158 -640 0 -640Q158 -640 158 -560V-60Z" fill={K.gold} /><path d="M70 -632Q158 -620 158 -560V-60H100V-540Q100 -600 70 -632Z" fill={K.goldD} /><path d="M-128 -80V-548Q-128 -606 0 -606Q128 -606 128 -548V-80Z" fill="#1B3FB8" /><path d="M-128 -80V-548Q-128 -606 0 -606Q128 -606 128 -548V-80Z" fill="none" stroke="#7CF0E0" strokeWidth={9} strokeDasharray="22 14" />
        <path d="M-190 -604Q-150 -700 0 -676Q150 -700 190 -604Q100 -640 0 -636Q-100 -640 -190 -604Z" fill={K.teal} /><path d="M-190 -604Q-150 -700 0 -676Q150 -700 190 -604" fill="none" stroke="#7CF0E0" strokeWidth={9} strokeLinecap="round" /><circle cx={0} cy={-684} r={44} fill={K.goldD} /><circle cx={0} cy={-690} r={44} fill="#FFDD7A" />
        <rect x={-180} y={-160} width={360} height={150} rx={16} fill={K.goldD} />
      </>
    )}
  </g>
);
export const King: React.FC<S> = ({ t }) => {
  const a = CUT.king, { n, g } = hour(t), day = clamp((t - a - 0.05) / 1.75), N = Math.round(mix(1, 280, E.sine(day))), sway = ring(t, a + 0.36, 9, 1.4, 2.4) + 1.6 * wob(t, 0.5) + ring(t, SIGH, 5, 2, 3);
  const grow = [46.74, 47.52, 48.3].reduce((s, d, i) => s + [0.34, 0.42, 0.34][i] * go(t, d, 0.4, E.s), 0), web = (i: number) => `${go(t, a + 0.3 + i * 0.13, 0.4)} 2`;
  return (
    <>
      <Heaven t={t} />
      <Cam y={pan(t) * 1.4} z={zoom(t, [a + 0.3, 1], [CUT.feast, 1.055, E.l])}>
        <Dusk n={n} g={g}>
          <P d={0.8}>
            {/* sườn đá, cửa lăng dở dang, giàn giáo bỏ không */}
            <path d="M430 1330Q548 1306 578 1196L622 1036L676 990L704 858L772 806L826 716L944 690L1040 610L1500 560V1500H430Z" fill="#E9AC6C" /><path d="M826 716L944 690L1040 610L1500 560V1500H900L936 1130L870 1010L890 846Z" fill="#CF8A52" /><path d="M430 1330Q548 1306 578 1196L622 1036L676 990L704 858L772 806L826 716L944 690L1040 610L1500 560" fill="none" stroke="#FFE7B8" strokeWidth={12} strokeLinejoin="round" />
            {[[640, 1100, 120], [700, 960, 90], [956, 800, 150], [980, 940, 130]].map(([x, y, w]) => <path key={x} d={`M${x} ${y}h${w}m-${w * 0.7} 34h${w * 0.5}`} stroke="#B9713E" strokeWidth={9} strokeLinecap="round" opacity={0.7} />)}
            <Door x={868} y={1300} s={1.22}>
              <g fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.85}>
                {[[-92, -262, 92, -40], [-92, -262, 20, 0], [-92, -262, 92, -170], [-92, -262, -50, 0]].map(([x0, y0, x1, y1], i) => <path key={i} d={`M${x0} ${y0}L${x1} ${y1}`} pathLength={1} strokeDasharray={web(i)} />)}
                {[62, 116, 172, 226].map((r, i) => <path key={r} d={`M${-92 + r} ${-262 + r * 0.1}Q${-92 + r * 0.72} ${-262 + r * 0.42} ${-92 + r * 0.56} ${-262 + r * 0.72}T${-92 + r * 0.1} ${-262 + r}`} pathLength={1} strokeDasharray={web(i + 3)} />)}
              </g>
            </Door>
            <path d={`M560 1500V1316Q700 ${1300 - 50 * day} 800 ${1290 - 70 * day}Q900 ${1270 - 36 * day} 1200 1300V1500Z`} fill="#F6CB8A" />
            {[664, 1066].map((x) => <g key={x}><path d={`M${x} 1380V430`} stroke="#8A4B2B" strokeWidth={24} strokeLinecap="round" /><path d={`M${x - 6} 1380V430`} stroke="#C97A3E" strokeWidth={9} strokeLinecap="round" /></g>)}
            <path d="M616 462H1140" stroke="#8A4B2B" strokeWidth={28} strokeLinecap="round" /><path d="M616 456H1140" stroke="#C97A3E" strokeWidth={11} strokeLinecap="round" />
            {[664, 1066].map((x) => <path key={x} d={`M${x - 26} 440L${x + 26} 486M${x + 26} 440L${x - 26} 486`} stroke="#FFE0A0" strokeWidth={8} strokeLinecap="round" />)}
          </P>
          <P>
            <path d="M-900 1392Q300 1340 2000 1400V3400H-900Z" fill="#F0B469" /><path d="M-900 1392Q300 1340 2000 1400" fill="none" stroke="#FFF0C4" strokeWidth={12} /><Pebbles y0={1440} y1={1890} n={16} seed={9} c="#C27A40" l="#FFD592" />
            {/* cây cọ mọc chắn luôn trước cửa lăng */}
            <Palm x={952} y={1452} s={0.02 + 1.02 * grow} t={t} seed={4} /><ellipse cx={952} cy={1454} rx={20 + 60 * grow} ry={14} fill="#D9974A" />
            <ellipse cx={KX} cy={KY + 88} rx={392} ry={92} fill="#0D7F7C" /><ellipse cx={KX} cy={KY + 78} rx={392} ry={92} fill="#17A79E" /><ellipse cx={KX} cy={KY + 78} rx={352} ry={78} fill="none" stroke={K.gold} strokeWidth={13} strokeDasharray="40 22" />
            <Throne />
            <Act t={t} seed={5} skin={2} hair="nemes" beard collar={K.gold} shadow={false} light={{ side: 1, rim: "#FFF4C2" }} pose={king} />
            <Throne front />
          </P>
          <P d={1.7}><Fore t={t} c="#8A4B2B" kind="rock" /></P>
        </Dusk>
        <P d={0.8}>
          <g transform={`translate(716 ${(842 + 34 * Math.sin((t - a) * 2.6) + 96 * go(t, SIGH, 0.4, E.s)).toFixed(1)})`}><path d="M0 -240V-20" stroke="#FFFFFF" strokeWidth={4} /><path d="M-46 -22L-16 0L-50 20M46 -22L16 0L50 20M-38 -42L-12 -8M38 -42L12 -8" stroke={K.ink} strokeWidth={7} fill="none" strokeLinecap="round" /><circle r={27} fill={K.ink} /><circle cx={-9} cy={-2} r={8} fill="#FFFFFF" /><circle cx={9} cy={-2} r={8} fill="#FFFFFF" /><circle cx={-10} cy={0} r={4} fill={K.ink} /><circle cx={8} cy={0} r={4} fill={K.ink} /></g>
          <g transform={`rotate(${sway.toFixed(2)} 850 462)`}>
            {[736, 964].map((x) => <path key={x} d={`M${x} 462V560`} stroke={K.goldD} strokeWidth={10} strokeDasharray="16 9" />)}
            <Slab x={850} y={622} w={372} h={196} r={2}><Txt x={0} y={-4} size={65} fill={K.ink}>XONG CHƯA?</Txt><g transform={`scale(${(1 + 0.06 * ring(t, a + 1.82, 1, 3, 5)).toFixed(3)})`}><Txt x={0} y={64} size={54} fill={K.tealD}>{`ngày thứ ${N}`}</Txt></g></Slab>
          </g>
        </P>
      </Cam>
    </>
  );
};

// ───────────────────────── ngày lễ trong đền ─────────────────────────
const FE = CUT.feast, RAISE = at("s18", "anh") - 0.1, EXPERT = at("s18", "Giới") - 0.08, GUESS = at("s18", "đoán") - 0.06, LEVEL = at("s18", "ngày") - 0.06, JAR = [672, 1.57] as const;
/** Đĩa mặt trời rời bầu trời, đậu lên tường đền và xoè cánh */
const Disc: React.FC<{ t: number }> = ({ t }) => {
  const k = go(t, FE + 0.02, 0.44), y = mix(240, 332, k), r = mix(100, 176, k) * (1 + 0.12 * ring(t, FE + 0.46, 1, 3, 5) + 0.05 * hop(t - TOTAL, BEAT).h);
  return <g><circle cx={540} cy={y} r={r * 1.34} fill="#FFE08A" opacity={0.24} /><circle cx={540} cy={y} r={r * 1.17} fill="#FFE08A" opacity={0.3} /><circle cx={540} cy={y + 5} r={r} fill={K.goldD} /><circle cx={540} cy={y} r={r} fill={lerpColor("#FFF6D2", K.gold, k)} /><circle cx={540} cy={y} r={r * 0.84} fill="none" stroke="#FFF3C0" strokeWidth={9} strokeDasharray="5 15" strokeLinecap="round" opacity={k} /></g>;
};
const Smoke: React.FC<{ x: number; y: number; t: number; seed: number }> = ({ x, y, t, seed }) => (
  <g fill="none" strokeLinecap="round">{range(3).map((k) => { const pt = (i: number) => `${(x + (i * 7 + 8) * Math.sin(i * 0.8 - t * 2.2 + k * 2 + seed)).toFixed(1)} ${(y - i * 62).toFixed(1)}`; return <path key={k} d={`M${x} ${y}${range(9).map((i) => `L${pt(i + 1)}`).join("")}`} stroke="#FFF3D8" strokeWidth={22 - 6 * k} strokeLinejoin="round" opacity={0.12} />; })}</g>
);
const host = (t: number): FolkProps => {
  const x = t - TOTAL, h = hop(x, BEAT), up = go(t, RAISE, 0.34, E.b), inn = go(t, FE + 0.02, 0.46, E.b), joy = go(t, LEVEL, 0.2, E.b) * (1 - go(t, CUT.you - 0.4, 0.14));
  return {
    x: 540, y: 1450 + 1500 * (1 - inn) - 16 * h.h - 30 * joy * h.h, s: 1.4, sq: kf(t, [RAISE - 0.16, 1], [RAISE - 0.02, 0.88, E.o], [RAISE + 0.16, 1.08], [RAISE + 0.36, 1], [CUT.you - 0.3, 1], [CUT.you - 0.2, 0.93]) + (h.sq - 1) * 0.22, lean: Math.sin((x / BEAT) * Math.PI) * 1.6,
    headR: Math.sin((x / BEAT) * Math.PI + 0.5) * 3.4 + 6 * (go(t, EXPERT + 0.1, 0.2) - go(t, GUESS, 0.2)), brow: -8 - 6 * up, browY: -4 - 6 * up, mouth: t < RAISE ? "smile" : t < EXPERT ? "grin" : joy > 0.4 ? "grin" : "smile", mouthS: 1.15,
    look: kv(t, [RAISE - 0.1, [0, 0.4]], [RAISE + 0.1, [0, -0.9]], [EXPERT, [0, -0.7]], [EXPERT + 0.18, [0.95, 0.1]], [GUESS, [0.95, 0.1]], [GUESS + 0.16, [0.2, 0.8]], [LEVEL + 0.1, [0.2, 0.8]], [LEVEL + 0.28, [0, 0]], [CUT.you, [0, 0.4]]),
  };
};
const LOOK: FolkProps = { seed: 3, skin: 0, hair: "bob", collar: K.teal, armL: null, armR: null, light: { side: 1, rim: "#FFF4C2" } };

export const Feast: React.FC<S> = ({ t, part }) => {
  const a = FE, up = go(t, RAISE, 0.36, E.b), jy = mix(1384, JAR[0], up) + 1500 * (1 - go(t, a + 0.02, 0.46, E.b)) + (up < 1 ? 0 : -10 * Math.abs(ring(t, LEVEL, 1, 3, 5))), js = mix(1.36, JAR[1], up), slide = (i: number) => 760 * (1 - go(t, a - 0.02 + i * 0.06, 0.5, E.o));
  const come = go(t, EXPERT, 0.4, E.b), leave = go(t, CUT.you - 0.26, 0.3, E.a), turn = go(t, LEVEL - 0.05, 0.3, E.sine), sc = Math.max(0.03, Math.abs(Math.cos(Math.PI * turn))), q = go(t, GUESS, 0.3, E.b) * (1 - go(t, LEVEL, 0.12)), glad = go(t, LEVEL, 0.24, E.b);
  const pose = host(t), hand = (k: 1 | -1): V2 => [540 + k * 124 * js * 0.892, jy + 20], sx = 1500 * (1 - come);
  return (
    <Cam z={zoom(t, [a, 1.05], [a + 0.5, 1, E.o], [EXPERT, 1.015, E.l], [CUT.you - 0.2, 1.035, E.l], [CUT.you + 0.3, 1])} y={ring(t, RAISE + 0.2, 8, 5, 8)}>
      {part !== "hero" ? (
        <>
          <P d={0.15}>
            <Bg stops={[["#083048", 0], ["#0E6E78", 0.3], ["#23B39B", 0.52], ["#0F7D7C", 0.66], ["#0A3F56", 1]]} /><Glow x={540} y={640} r={820} color="#FFD98A" o={0.62} /><Rays x={540} y={332} n={16} color="#FFE9A8" o={0.24} rot={t * 6} />
            {/* cổng thờ sáng ở cuối đền */}
            <path d="M330 1180V520Q330 470 380 470H700Q750 470 750 520V1180Z" fill="#17948F" /><path d="M364 1180V540Q364 508 396 508H684Q716 508 716 540V1180Z" fill="#FFE3A0" /><path d="M400 1180V566Q400 544 422 544H658Q680 544 680 566V1180Z" fill="#FFF6D8" /><path d="M306 500Q300 452 282 428H798Q780 452 774 500Z" fill={K.gold} /><path d="M282 428H798L790 446H290Z" fill="#FFE9A8" />
          </P>
          <P d={0.3}>{[-1, 1].map((k) => <Column key={k} x={540 + k * (296 + slide(0) * 0.5)} y={1190} h={690} w={92} c="#2FAE9F" d="#22958F" l="#9BE8CE" a="#6FD3B4" b="#1C8786" carve="#22958F" lit={k < 0 ? 1 : -1} />)}<Frieze t={t} y={306} s={0.72} bg="#137C80" line="#6FD3B4" c="#2FAE9F" glow="#FFF3C0" seed={8} v={320} /></P>
          <P d={0.42}><Wings x={540} y={332} s={0.68 * mix(0.4, 1, go(t, a + 0.24, 0.4, E.b))} t={t} open={go(t, a + 0.24, 0.5, E.b)} c={["#2F6BFF", "#19B3A6", "#FFF3D8"]} />{t > a + 0.6 ? <Disc t={t} /> : null}</P>
          <P d={0.5}>
            <Beam x={-60} y={-60} w0={120} w1={520} h={1700} a={-30} c="#FFF0B8" o={0.36} /><Beam x={1140} y={-60} w0={120} w1={520} h={1700} a={30} c="#FFF0B8" o={0.3} />
          </P>
          <P d={0.8}>
            {[-1, 1].map((k) => <Column key={k} x={540 + k * (524 + slide(1))} y={1290} h={1080} w={158} c="#0F6676" d="#0A4A5E" l="#FFD98A" a="#FFB52E" b="#0A3A4E" carve="#17808A" lit={k < 0 ? 1 : -1} />)}
            <Frieze t={t} y={64} s={1.12} bg="#0A3F56" line="#FFB52E" c="#1C8F92" glow="#FFF3C0" seed={3} v={360} />
          </P>
          <P d={0.9}>
            <path d="M-900 1262H2000V3300H-900Z" fill="#0B4A5C" /><path d="M-900 1262H2000" stroke="#FFC23C" strokeWidth={12} />{range(15).map((i) => <path key={i} d={`M${540 + (i - 7) * 120} 1268L${540 + (i - 7) * 420} 2300`} stroke="#12667A" strokeWidth={7} />)}{[1330, 1440, 1610, 1860].map((y) => <path key={y} d={`M-900 ${y}H2000`} stroke="#12667A" strokeWidth={7} />)}
            <Glow x={540} y={1440} r={640} ry={190} color="#FFD98A" o={0.5} />
          </P>
          <P>
            {/* bệ tròn hai bậc, đồ cúng, khói trầm */}
            <ellipse cx={540} cy={1520} rx={392} ry={84} fill="#0A3A4E" /><ellipse cx={540} cy={1500} rx={392} ry={84} fill="#17808A" /><ellipse cx={540} cy={1500} rx={352} ry={70} fill="none" stroke={K.gold} strokeWidth={10} strokeDasharray="30 18" /><ellipse cx={540} cy={1470} rx={262} ry={52} fill="#0F6676" /><ellipse cx={540} cy={1452} rx={262} ry={52} fill="#23B39B" />
            {[[196, 1], [886, 2]].map(([x, s]) => <Smoke key={x} x={x} y={1210} t={t} seed={s} />)}
            {([[196, 1], [886, -1]] as const).map(([x, f]) => (
              <g key={x} transform={`translate(${x} 1392) scale(${f * 1.1} 1.1)`}>
                <path d="M-14 0L-26 -130H26L14 0Z" fill={K.goldD} /><path d="M-14 0L-26 -130H-4L-2 0Z" fill={K.gold} /><rect x={-116} y={-152} width={232} height={28} rx={12} fill={K.gold} /><rect x={-116} y={-136} width={232} height={12} rx={6} fill={K.goldD} /><ellipse cy={2} rx={56} ry={13} fill={K.goldD} />
                <path d="M-96 -152L-66 -232L-36 -152Z" fill="#E9A552" /><path d="M-66 -232L-36 -152H-62Z" fill="#B66E2C" /><path d="M-52 -152L-24 -218L6 -152Z" fill="#F2C987" /><path d="M-24 -218L6 -152H-20Z" fill="#D9974A" />
                {range(9).map((i) => <circle key={i} cx={34 + (i % 4) * 17 + (Math.floor(i / 4) % 2) * 8} cy={-164 - Math.floor(i / 4) * 15} r={11} fill={i % 2 ? "#8B4BE0" : "#6B2FC4"} />)}
              </g>
            ))}
          </P>
          <Dust t={t} n={30} colors={["#FFF3C0", "#FFFFFF", "#7CF0E0"]} o={0.85} seed={26} rise={26} kinds={["dot", "star", "plus"]} />
          {/* cánh sen rơi */}
          <P d={1.1}>{range(16).map((i) => { const k = (j: number) => rnd(i * 4.3 + j), y = mod(k(0) * 2100 + t * (150 + 120 * k(1)), 2100) - 90; return <path key={i} transform={`translate(${(k(2) * 1160 - 40 + 46 * wob(t, 0.45, i)).toFixed(1)} ${y.toFixed(1)}) rotate(${(t * 90 * (k(3) - 0.5) * 2 + i * 50).toFixed(1)}) scale(${(0.8 + 0.5 * k(4)).toFixed(2)})`} d="M0 -20Q-18 0 0 22Q18 0 0 -20Z" fill={["#FF9ECF", "#FFC7E2", "#FFF3D8"][i % 3]} opacity={0.9 * go(t, a + 0.3, 0.3)} />; })}</P>
          {/* người nghiên cứu ló vào: đây là phỏng đoán */}
          <P>
            <g transform={`translate(${(520 * (1 - come) + 640 * leave).toFixed(1)} ${(-10 * hop(t - TOTAL, BEAT).h - 26 * ring(t, LEVEL, 1, 2.4, 4)).toFixed(1)})`}>
              <Modern x={926} y={1500} s={1.3} r={4 * (1 - come) - 3 * q} flip t={t} seed={95} kind="grey" hair="#E9E3F5" glasses shirt="#F4E6C8" shirtD="#D9BE8F" mouth={glad > 0.5 ? "grin" : q > 0.4 ? "flat" : "smile"} look={kv(t, [EXPERT + 0.4, [0.9, 0.2]], [GUESS, [0.9, 0.2]], [GUESS + 0.16, [0.1, -0.9]], [LEVEL, [0.1, -0.9]], [LEVEL + 0.16, [0.8, 0.2]])} brow={-14 - 6 * q} browY={-6 - 10 * Math.max(q, glad)} headR={7 * q - 4 * glad}
                armL={[[mix(-132, -150, q), mix(-240, -250, q)], [mix(-92, -66, q), mix(-168, -352, q)]]} armR={[[158, -250], [128, -206 - 8 * glad]]} shadow={false} />
            </g>
            {q > 0.01 ? <g transform={`translate(984 ${(716 - 12 * wob(t, 0.8)).toFixed(1)}) rotate(${8 * wob(t, 0.7)}) scale(${q.toFixed(3)})`}><circle r={70} fill="#FFFFFF" /><circle cx={-22} cy={92} r={16} fill="#FFFFFF" /><circle cx={-36} cy={122} r={9} fill="#FFFFFF" /><Txt x={0} y={40} size={112} fill={K.tealD}>?</Txt></g> : null}
          </P>
        </>
      ) : null}
      {part !== "back" ? (
        <>
          {t > a + 0.6 ? null : <P d={0.42}><Disc t={t} /></P>}
          <P>
            <Act t={t} {...LOOK} pose={host} />
            <Glow x={540} y={jy - 100} r={330} color="#FFF3B8" o={0.5 * up} />
            <Jar x={540} y={jy} s={js} t={t - TOTAL} foam={mix(0.7, 1, up)} sq={kf(t, [RAISE, 1], [RAISE + 0.12, 1.12], [RAISE + 0.26, 0.9], [RAISE + 0.42, 1.04], [RAISE + 0.56, 1])} />
            <Spray x={540} y={jy - 340} t={t - RAISE - 0.2} n={20} v={1000} a0={-160} a1={-20} g={2400} r={21} c={["#FFFFFF", "#FFF0CE"]} life={0.75} spread={190} seed={8} />
            <Spray x={540} y={jy - 300} t={t - LEVEL - 0.02} n={26} v={1500} a0={-172} a1={-8} g={1300} r={21} c={[K.gold, "#FF9ECF", "#7CF0E0", "#FFFFFF"]} shape="star" life={1} spread={260} seed={12} />
            {range(8).map((i) => <Sparkle key={i} x={540 + Math.cos(i * 0.785 + t * 1.3) * 320} y={jy - 60 + Math.sin(i * 0.785 + t * 1.3) * 210} r={(15 + 10 * wob(t, 1, i)) * up} color="#FFF3C0" />)}
            <FreeArm p={{ ...LOOK, ...pose }} side={-1} to={hand(-1)} reach={300} bend={0} hand={64} /><FreeArm p={{ ...LOOK, ...pose }} side={1} to={hand(1)} reach={300} bend={0} hand={-64} />
            {come > 0 ? (
              <g transform={`translate(${(420 + sx).toFixed(1)} ${(1225 - 10 * hop(t - TOTAL, BEAT).h * (1 - go(t, CUT.you - 0.4, 0.14))).toFixed(1)}) rotate(${(-2 + ring(t, EXPERT + 0.3, 3.4, 2.4, 4)).toFixed(2)}) scale(1 ${sc.toFixed(4)})`}>
                <Slab x={0} y={0} w={700} h={190}>{turn < 0.5 ? <Txt x={0} y={44} size={104} fill={K.ink}>Ủ ĐỂ LÀM GÌ?</Txt> : <Red x={0} y={44} size={104} p={go(t, LEVEL + 0.08, 0.32, E.sine)} w={620}>CHO NGÀY LỄ?</Red>}</Slab>
              </g>
            ) : null}
          </P>
        </>
      ) : null}
      {part === "hero" ? null : <P d={1.35}><g transform={`translate(0 ${(320 * (1 - go(t, a + 0.1, 0.5, E.o))).toFixed(1)})`}><Audience t={t} y={1806} c="#062536" rim="#1FA5A0" cheer={0.35 * go(t, RAISE + 0.2, 0.3) + 0.65 * go(t, LEVEL, 0.3)} /></g></P>}
    </Cam>
  );
};
