// Đoạn 2b: đếm lại chữ đỏ, hơn trăm lần ốm, bí mật hạng nhì, ông sếp (26 → 33 giây)
import React from "react";
import { at, CUT } from "../beats";
import { E, go, kf, kv, ring, rot, V2, zoom } from "../anim";
import { Act, FolkProps, FreeArm, Hand, Jar, K, Red, Slab, toLocal } from "../kit";
import { Cam, Clip, P, Spray } from "../stage";
import { blink, clamp, mix, range, rnd, wob } from "../../sumer/motion";
import { Bg, Dust, Glow, Puff, Rays, Sparkle, Txt } from "../../sumer/primitives";
import { Audience, Beam, Column, Curtain, Frieze, Germ, Glyph, Tint, Wings, Zodiac } from "../world";
import { S } from "./A";

// ───────────────────────── KHOAN! Đếm lại ─────────────────────────
const RED = range(28).map((i) => (["ỐM", "ỐM", "BIA", "ỐM", "SẾP", "ỐM", "ỐM", "BỌ CẠP"] as const)[(i * 5 + 1 + Math.floor(i / 4) * 3) % 8]);
const SLAM = CUT.wait + 0.04, D = at("s10", "Đếm") - 0.08;
/** Ba chữ ỐM mà kính lúp dừng lại đếm: [chữ thứ mấy, lúc dừng, tâm kính] */
const STOPS = [[1, 26.72, [435, 440]], [11, 27.0, [855, 704]], [13, 27.25, [435, 836]]] as const;
const TO_SICK = CUT.sick - 0.28;
/** Kính lúp: tâm và bán kính. Cuối cảnh kính phóng to nuốt cả khung hình */
export const lens = (t: number) => {
  const [x, y] = kv(t, [D + 0.12, [1560, 420]], [26.7, [435, 440], E.b, 70], [26.84, [446, 446]], [27.0, [855, 704], E.io, -60], [27.1, [848, 712]], [27.25, [435, 836], E.io, 80], [TO_SICK, [444, 842]], [CUT.sick + 0.1, [540, 900], E.i]);
  return { x, y, r: mix(230, 1560, go(t, TO_SICK, 0.5, E.I)), z: 1 + 0.09 * STOPS.reduce((s, [, a]) => s + ring(t, a, 1, 3.4, 9), 0) };
};

const Words: React.FC<{ t: number; big?: boolean }> = ({ t, big }) => (
  <>
    {range(28).map((i) => {
      const p = go(t, D + 0.16 + ((i % 4) + Math.floor(i / 4)) * 0.022, 0.34, E.b), st = STOPS.find((k) => k[0] === i), hit = st ? go(t, st[1] - 0.04, 0.34, E.s) - 0.55 * go(t, st[1] + 0.2, 0.3) : 0;
      return (
        <g key={i} transform={`translate(${-315 + (i % 4) * 210} ${-388 + Math.floor(i / 4) * 132}) scale(${(p * (1 + (big ? 0.34 : 0.1) * hit)).toFixed(3)})`}>
          <Txt x={0} y={18} size={56} fill={K.red}>{RED[i]}</Txt>
          {st && !big ? <path d="M-82 -6Q-78 -46 4 -44Q88 -42 84 2Q78 44 -6 42Q-90 40 -76 -18" fill="none" stroke={K.red} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={`${go(t, st[1] + 0.02, 0.22)} 2`} /> : null}
        </g>
      );
    })}
  </>
);
/** Phiến đá treo hai dây, rơi từ trên xuống rồi đung đưa */
const Tally: React.FC<{ t: number; big?: boolean }> = ({ t, big }) => (
  <g transform={`translate(0 ${(-1750 * (1 - go(t, D - 0.06, 0.5, E.b))).toFixed(1)}) rotate(${(ring(t, D + 0.12, 3.6, 1.25, 2.4) + 0.5 * wob(t, 0.3)).toFixed(2)} 540 -520)`}>
    {[196, 884].map((x) => <React.Fragment key={x}><path d={`M${x} 380L${x + (540 - x) * 0.14} -900`} stroke="#8A5A2B" strokeWidth={20} /><path d={`M${x} 380L${x + (540 - x) * 0.14} -900`} stroke="#FFD98A" strokeWidth={7} strokeDasharray="20 16" /></React.Fragment>)}
    <Slab x={540} y={830} w={900} h={1000} r={-1.5} th={34}><Words t={t} big={big} /></Slab>
  </g>
);

/** Bàn tay to áp vào ống kính; sp = độ xoè ngón */
const BigPalm: React.FC<{ sp: number }> = ({ sp }) => {
  const [c, d, l] = ["#D0834F", "#9E5233", "#E9A570"];
  return (
    <g>
      <path d="M-158 210Q-140 720 -230 1700H300Q190 720 168 210Z" fill={d} /><path d="M-158 210Q-140 720 -230 1700H90Q52 720 70 210Z" fill={c} />
      <path d="M-160 470Q0 540 178 470L186 600Q0 672 -164 600Z" fill={K.gold} /><path d="M70 512Q130 500 178 470L186 600Q140 622 84 638Z" fill={K.goldD} /><path d="M-150 536Q0 606 180 536" fill="none" stroke={K.teal} strokeWidth={26} strokeDasharray="34 20" />
      <g transform={`translate(-158 120) rotate(${-30 - 26 * sp})`}><rect x={-56} y={-262} width={112} height={330} rx={56} fill={c} /><path d="M-40 -96Q0 -80 40 -96" fill="none" stroke={d} strokeWidth={9} strokeLinecap="round" /></g>
      {([[-150, -322, -15], [-50, -392, -5], [54, -378, 5.5], [152, -304, 16]] as const).map(([x, h, a], i) => (
        <g key={i} transform={`translate(${x} -70) rotate(${a * sp})`}>
          <rect x={-49} y={h} width={98} height={-h + 90} rx={49} fill={c} /><path d={`M18 ${h + 6}Q49 ${h + 18} 49 ${h + 60}V80H22Q30 ${h * 0.4} 18 ${h + 6}Z`} fill={d} opacity={0.5} />
          <path d={`M-34 ${h * 0.62}Q0 ${h * 0.62 + 14} 34 ${h * 0.62}M-36 ${h * 0.26}Q0 ${h * 0.26 + 14} 36 ${h * 0.26}`} fill="none" stroke={d} strokeWidth={9} strokeLinecap="round" /><path d={`M-28 ${h + 40}Q-24 ${h + 18} -4 ${h + 16}`} fill="none" stroke={l} strokeWidth={13} strokeLinecap="round" />
        </g>
      ))}
      <path d="M-208 -40Q-214 -130 -120 -132H120Q214 -130 208 -40L196 160Q180 300 40 306H-60Q-196 300 -204 150Z" fill={c} /><path d="M120 -132Q214 -130 208 -40L196 160Q180 300 40 306Q170 180 120 -132Z" fill={d} opacity={0.5} />
      <path d="M-196 40Q-110 30 -92 280M-170 -58Q0 -10 176 -80" fill="none" stroke={d} strokeWidth={11} strokeLinecap="round" />
    </g>
  );
};

/** Vành kính, cán và bàn tay cầm */
export const LensRim: React.FC<{ x: number; y: number; r: number; z?: number; fly?: number }> = ({ x, y, r, z = 1, fly = 0 }) => {
  const k = r / 230, w = 34 * Math.min(k, 3.4);
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${z.toFixed(3)})`}>
      <g transform={`translate(${fly * 900} ${fly * 1200}) scale(${k.toFixed(3)})`}>
        <path d="M172 172L392 392" stroke="#5B2D1E" strokeWidth={74} strokeLinecap="round" transform="translate(0 12)" opacity={0.35} /><path d="M172 172L400 400" stroke="#8A4B2B" strokeWidth={66} strokeLinecap="round" /><path d="M186 158L410 382" stroke="#C97A3E" strokeWidth={20} strokeLinecap="round" /><path d="M168 168L206 206" stroke={K.gold} strokeWidth={78} />
        <path d="M400 404Q620 560 1300 1300" fill="none" stroke="#87432C" strokeWidth={170} strokeLinecap="round" /><path d="M392 388Q620 520 1300 1240" fill="none" stroke="#B4653D" strokeWidth={128} strokeLinecap="round" />
        <Hand x={362} y={366} s={3} r={-48} c="#B4653D" d="#87432C" />
      </g>
      <circle r={r + 6} fill="none" stroke={K.goldD} strokeWidth={w} transform="translate(0 7)" /><circle r={r + 6} fill="none" stroke={K.gold} strokeWidth={w} /><circle r={r + 6 + w * 0.28} fill="none" stroke="#FFE9A8" strokeWidth={w * 0.2} />
      <path d={`M${-r * 0.66} ${-r * 0.38}Q${-r * 0.48} ${-r * 0.7} ${-r * 0.12} ${-r * 0.76}`} stroke="#FFFFFF" strokeWidth={20 * k} fill="none" strokeLinecap="round" opacity={0.9} /><circle cx={r * 0.12} cy={-r * 0.78} r={10 * k} fill="#FFFFFF" opacity={0.9} />
    </g>
  );
};
/** Mặt kính: chữ phóng to 1,3 lần quanh tâm */
export const LensGlass: React.FC<{ t: number }> = ({ t }) => {
  const L = lens(t);
  return <><rect x={-40} y={-40} width={1160} height={2000} fill="#FFFBF0" /><g transform={`translate(${L.x} ${L.y}) scale(1.32) translate(${-L.x} ${-L.y})`}><Tally t={t} big /></g></>;
};
const disc = (x: number, y: number, r: number) => `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z`;
export { disc };

export const Wait: React.FC<S> = ({ t, part }) => {
  const a = CUT.wait, L = lens(t), away = go(t, D - 0.12, 0.34, E.a), grow = zoom(t, [a - 0.1, 0.2], [SLAM, 1.14, E.i], [SLAM + 0.12, 0.98, E.io], [SLAM + 0.24, 1], [D, 1.04, E.l]);
  // đĩa sao đang quay thì khựng lại vì tiếng "Khoan!", rồi quay ngược khi đếm lại
  const spin = t < SLAM ? a + (t - a) * 9 : a + 0.36 + ring(t, SLAM, 0.35, 3, 7) - 2.6 * Math.max(0, t - D) - 1.4 * go(t, D, 0.6);
  return (
    <Cam x={ring(t, SLAM, 16, 9, 9)} y={ring(t, SLAM, 26, 8, 9)} z={zoom(t, [SLAM, 1.05], [D, 1.02, E.l], [CUT.sick, 1.08, E.l])}>
      {part !== "hero" ? (
        <>
          <P d={0.1}><Bg stops={[["#0A2F66", 0], ["#0F6F8C", 0.42], ["#16A39C", 0.72], ["#0A3A62", 1]]} /><Rays x={540} y={860} n={18} color="#7CF0E0" o={0.16} rot={t * 6} /></P>
          <P d={0.25}><Zodiac t={spin} y={860} r={800} c={["#0E5878", "#0F6B86", "#128298"]} line="#38B9B4" ink="#4FCFC6" /><Glow x={540} y={860} r={720} color="#A8FFE9" o={0.42} /></P>
          <P d={0.4}>{range(8).map((i) => <Glyph key={i} k={i * 3 + 1} x={[70, 1010, 120, 960, 60, 1020, 250, 830][i]} y={[180, 260, 1240, 1330, 700, 780, 60, 110][i] + 16 * wob(t, 0.3, i)} s={0.9} c="#8FF5E4" o={0.4} />)}</P>
          <Dust t={t} n={30} colors={["#FFFFFF", "#FFE3A0", "#7CF0E0"]} o={0.75} seed={21} />
          {t > D - 0.1 ? <P><Tally t={t} /></P> : null}
          {[0, 1].map((i) => <Puff key={i} x={540} y={880} p={clamp((t - SLAM - i * 0.05) / 0.5)} color={i ? "#7CF0E0" : "#FFFFFF"} n={14} r={620 + i * 120} size={30} seed={i + 3} />)}
        </>
      ) : null}
      {part !== "hero" && t > D + 0.1 && t < TO_SICK ? <P><Clip d={disc(L.x, L.y, L.r * L.z)}><LensGlass t={t} /></Clip><LensRim x={L.x} y={L.y} r={L.r} z={L.z} />{STOPS.map(([i, at0, [x, y]]) => <Spray key={i} x={x} y={y - 20} t={t - at0} n={8} v={620} a0={-180} a1={180} g={600} r={11} c={["#FFFFFF", K.gold]} life={0.42} shape="star" seed={i} />)}</P> : null}
      {part !== "back" && away < 1 ? (
        <P>
          {t > SLAM ? range(14).map((i) => { const p = go(t, SLAM, 0.36, E.O), an = (i / 14) * Math.PI * 2 + 0.2, r0 = mix(420, 900, p), r1 = mix(520, 1240, p); return p >= 1 ? null : <path key={i} d={`M${540 + Math.cos(an) * r0} ${900 + Math.sin(an) * r0}L${540 + Math.cos(an) * r1} ${900 + Math.sin(an) * r1}`} stroke="#FFFFFF" strokeWidth={26 * (1 - p)} strokeLinecap="round" />; }) : null}
          <g transform={`translate(${540 + 40 * away} ${930 + 2100 * away}) rotate(${(ring(t, SLAM, 5, 5.5, 7) + 8 * away).toFixed(2)}) scale(${grow.toFixed(4)} ${(grow * (1 - 0.09 * Math.exp(-Math.max(0, t - SLAM) * 16) * (t > SLAM ? 1 : 0))).toFixed(4)})`}>
            <BigPalm sp={kf(t, [a - 0.06, 0.1], [SLAM + 0.04, 1.5, E.o], [SLAM + 0.2, 0.9], [D - 0.1, 1.05], [D + 0.12, 0.2])} />
            <g transform={`translate(4 96) scale(${(1 + 0.16 * ring(t, SLAM + 0.02, 1, 4, 7)).toFixed(3)})`}><Txt x={0} y={52} size={148} fill={K.cream} stroke="#6B2C1C" sw={30}>KHOAN!</Txt></g>
          </g>
        </P>
      ) : null}
    </Cam>
  );
};

// ───────────────────────── hơn trăm lần ốm ─────────────────────────
const G = at("s10", "ốm") - 0.04, SEC = CUT.second, LANDED = SEC + 0.3;
const COUNT0 = at("s10", "Hơn") - 0.02, COUNT = 0.58;
const letter = (i: number, t: number) => {
  const x0 = 96 + (i % 8) * 127, y0 = 262 + Math.floor(i / 8) * 92, dx = x0 - 540 + (rnd(i) - 0.5) * 40, dy = y0 - 980, d = Math.hypot(dx, dy) || 1;
  const blow = go(t, G + d / 5200, 0.72, E.O) * mix(640, 300, clamp(d / 1100));
  return { x: x0 + (dx / d) * blow, y: y0 + (dy / d) * blow, r: (rnd(i + 5) - 0.5) * 0.42 * blow, s: go(t, CUT.sick - 0.18 + d / 4200, 0.28, E.b) * (1 + 0.36 * Math.sin(Math.PI * clamp((t - COUNT0 - (i / 104) * COUNT) / 0.2))) };
};
/** Những chữ sẽ gom lại thành tấm biển hạng nhất */
const PICK = range(104).filter((i) => i % 4 === (Math.floor(i / 8) % 2 ? 1 : 2));
const Om: React.FC<{ x: number; y: number; r: number; s: number }> = ({ x, y, r, s }) => (s <= 0.01 ? null : <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${s.toFixed(3)})`}><Txt x={0} y={24} size={66} fill={K.red}>ỐM</Txt></g>);

/** Anh thợ cảm lạnh: run cầm cập, hắt hơi, rồi bị nhấc lên bục hạng nhất */
const patient = (t: number): FolkProps => {
  const f = go(t, SEC - 0.1, LANDED - SEC + 0.1, E.io), up = go(t, CUT.sick + 0.02, 0.46, E.b), on = t > LANDED;
  const inh = go(t, G - 0.38, 0.3) - go(t, G - 0.02, 0.05, E.i), ach = go(t, G - 0.02, 0.05, E.i) - go(t, G + 0.12, 0.3), cold = (1 - f) * (1 - ach) * go(t, CUT.sick + 0.4, 0.2);
  const pr = go(t, at("s11", "do"), 0.34);
  return {
    x: mix(540, 290, f) + 3.4 * Math.sin(t * 66) * cold, y: mix(mix(2560, 1596, up), 1024, f) - 330 * Math.sin(Math.PI * f), s: mix(1.62, 0.98, f), shadow: f < 0.03 || on, r: 10 * Math.sin(Math.PI * f * 2) * (f > 0 && f < 1 ? 1 : 0),
    lean: -8 * inh + 13 * ach + 1.4 * wob(t, 0.5) + 3 * pr, headR: 5 + 3 * wob(t, 0.6) - 17 * inh + 18 * ach + 4 * pr, headY: -10 * inh + 18 * ach, headX: 10 * ach,
    sq: kf(t, [SEC - 0.22, 1], [SEC - 0.1, 0.86, E.o], [SEC + 0.04, 1.12], [LANDED, 1.06], [LANDED + 0.06, 0.82, E.o], [LANDED + 0.24, 1.05], [LANDED + 0.4, 1]) * (1 + 0.06 * inh - 0.08 * ach),
    mouth: inh > 0.25 || ach > 0.08 ? "o" : "wobble", mouthS: 1 + 0.5 * inh + 0.95 * ach, shut: inh > 0.6 || ach > 0.05 ? "tight" : null, lid: 0.42 - 0.2 * pr, brow: -22, browY: -6 - 10 * inh, sweat: 0.9,
    look: t < SEC ? [0, 0.35] : kv(t, [LANDED, [0, 0.1]], [at("s11", "do"), [0, 0.1]], [at("s11", "do") + 0.2, [0.95, 0.35]]),
    toL: [mix(-52, -150, Math.max(ach, Math.sin(Math.PI * f))), mix(-214 + 5 * Math.sin(t * 60) * cold, -330, ach) - 90 * inh], toR: [mix(mix(88, 150, ach), 60, f), mix(-352 - 10 * inh, -300, ach) + mix(0, 134, f)], openL: ach > 0.3, openR: true, handR: mix(-26, 0, f),
  };
};
const Cloth: React.FC<{ r: number }> = ({ r }) => (
  <g><path d="M-105 -470Q0 -514 105 -470L104 -420Q0 -462 -104 -420Z" fill="#FFFFFF" /><path d="M-104 -436Q0 -478 104 -436" fill="none" stroke="#C9DCEA" strokeWidth={7} /><g transform={`rotate(${r.toFixed(1)} 98 -450)`}><path d="M92 -466L160 -500L154 -434Z" fill="#FFFFFF" /><path d="M92 -448L150 -408L114 -384Z" fill="#DCE8F1" /></g></g>
);
const Patient: React.FC<{ t: number }> = ({ t }) => <Act t={t} seed={70} skin={0} hair="short" collar={null} light={{ side: t < SEC ? -1 : 1, rim: t < SEC ? "#FFF6E0" : "#FFF3C0" }} pose={patient} hat={<Cloth r={ring(t, G, 40, 2.4, 4) + ring(t, LANDED, 26, 2.4, 4) + 5 * wob(t, 0.7)} />} />;

export const Sick: React.FC<S> = ({ t, part }) => {
  const a = CUT.sick, n = Math.round(100 * go(t, COUNT0, COUNT, E.sine)), sway = ring(t, a + 0.3, 9, 1.4, 2.6) + 1.2 * wob(t, 0.35) + ring(t, G + 0.08, 12, 2.2, 3), done = COUNT0 + COUNT, ach = go(t, G, 0.5, E.O);
  const germs: readonly (readonly [number, number, number, number])[] = [[120, 700, 1.05, 0], [968, 640, 0.92, 1], [936, 1240, 1.3, 2], [96, 1196, 0.8, 1], [300, 250, 0.62, 2], [806, 218, 0.7, 0]];
  const G3 = [["#7ED0A0", "#3F9E7A", "#D8FFE4"], ["#A98BF0", "#6B46C8", "#E6DBFF"], ["#6FC4F2", "#2F86C9", "#DDF4FF"]] as const;
  const bug = (i: number) => { const [x, y, s, c] = germs[i], dx = x - 540, dy = y - 980, d = Math.hypot(dx, dy), k = go(t, a + 0.12 + i * 0.05, 0.4, E.b), b = 900 * ach; return <Germ key={i} x={x + (dx / d) * b} y={y + (dy / d) * b} s={s * k} c={G3[c][0]} d={G3[c][1]} l={G3[c][2]} t={t} seed={i + 1} look={[-dx / d, -dy / d]} />; };
  return (
    <Cam x={ring(t, G, 14, 9, 8)} y={ring(t, G, 12, 8, 8)} z={zoom(t, [a, 1], [G - 0.36, 1.03, E.l], [G - 0.02, 1.09], [G + 0.06, 0.98, E.o], [G + 0.4, 1.02])}>
      {part !== "hero" ? (
        <>
          <P d={0.2}>
            <Bg stops={[["#FFE9C8", 0], ["#FFF6E4", 0.4], ["#FFDCC2", 0.76], ["#FFC1A8", 1]]} />
            {range(8).map((c) => <rect key={c} x={36 + c * 127} y={170} width={118} height={1220} rx={18} fill={c % 2 ? "#FFF9EC" : "#FFF1DA"} opacity={0.8} />)}
            <Rays x={540} y={960} n={16} color="#FFFFFF" o={0.4} rot={t * 8} /><Glow x={540} y={1010} r={700} color="#FFFFFF" o={0.85} />
          </P>
          <P d={0.3}><Frieze t={t} y={86} s={1.05} bg="#F7A583" line="#FFE0B0" c="#D9734E" glow="#FFF3C0" seed={6} /><path d="M-900 1420Q540 1396 2000 1420V3200H-900Z" fill="#F08F70" /><path d="M-900 1420Q540 1396 2000 1420" fill="none" stroke="#FFE0B0" strokeWidth={13} />{range(11).map((i) => <path key={i} d={`M${540 + (i - 5) * 170} 1424L${540 + (i - 5) * 520} 2300`} stroke="#E07F60" strokeWidth={8} />)}{[1500, 1620, 1800].map((y) => <path key={y} d={`M-900 ${y}H2000`} stroke="#E07F60" strokeWidth={8} />)}<ellipse cx={540} cy={1606} rx={470} ry={92} fill="#12998F" /><ellipse cx={540} cy={1600} rx={470} ry={92} fill="#17B3A6" /><ellipse cx={540} cy={1600} rx={420} ry={76} fill="none" stroke="#FFE0B0" strokeWidth={11} strokeDasharray="34 20" /><ellipse cx={540} cy={1600} rx={350} ry={58} fill="#12998F" /></P>
          <P d={0.9}>{[[70, 1690, 1.15, K.teal], [214, 1742, 0.8, K.gold], [1016, 1712, 1.2, K.blue], [880, 1764, 0.74, "#FFF3D8"]].map(([x, y, s, b]) => <Jar key={x} x={x as number} y={y as number} s={s as number} foam={0} band={b as string} t={t} />)}</P>
          <P d={0.7}>{[3, 4, 5].map(bug)}</P>
          <P>{range(104).map((i) => (t > SEC - 0.2 && PICK.includes(i) ? null : <Om key={i} {...letter(i, t)} />))}</P>
          <P d={1.1}>{[0, 1, 2].map(bug)}</P>
          {/* biển đếm treo dây */}
          <P d={1.05}>
            <g transform={`translate(0 ${-760 * (1 - go(t, a + 0.04, 0.44, E.b))}) rotate(${sway.toFixed(2)} 540 -260)`}>
              {[260, 820].map((x) => <path key={x} d={`M${x} 330V-400`} stroke="#8A4B2B" strokeWidth={13} />)}
              <g transform={`translate(540 432) scale(${(1 + 0.12 * ring(t, done, 1, 3, 6)).toFixed(3)})`}><rect x={-396} y={-112} width={792} height={232} rx={50} fill="#7A2B3E" opacity={0.3} /><rect x={-396} y={-132} width={792} height={232} rx={50} fill="#160C33" /><rect x={-396} y={-142} width={792} height={232} rx={50} fill={K.ink} /><rect x={-374} y={-122} width={748} height={192} rx={38} fill="none" stroke={K.gold} strokeWidth={8} strokeDasharray="4 22" strokeLinecap="round" /><Txt x={0} y={16} size={118} fill={K.cream}>{`HƠN ${n} LẦN`}</Txt></g>
            </g>
          </P>
          {t > G ? [0, 1, 2].map((i) => { const p = clamp((t - G - i * 0.06) / 0.5); return p <= 0 || p >= 1 ? null : <circle key={i} cx={540} cy={968} r={160 + 900 * E.o(p)} fill="none" stroke="#FFFFFF" strokeWidth={(90 - i * 22) * (1 - p)} opacity={0.9} />; }) : null}
          <Spray x={540} y={960} t={t - G} n={34} v={2300} a0={-172} a1={-8} g={1500} r={17} c={["#8FE6FF", "#FFFFFF", "#CFF4FF"]} life={0.6} spread={60} seed={9} />
        </>
      ) : null}
      {part ? null : <P><Patient t={t} /></P>}
    </Cam>
  );
};

// ───────────────────────── sân khấu hạng nhì ─────────────────────────
const H2 = at("s11", "đứng") - 0.03;
/** Máy ở cảnh sân khấu: đứng giữa rồi lia sang bục số hai */
const stage2 = (t: number) => { const p = go(t, H2 - 0.2, 0.5); return { x: 134 * p, y: 26 * p, z: zoom(t, [SEC, 1], [H2 - 0.2, 1.02, E.l], [H2 + 0.3, 1.17], [CUT.chief, 1.2, E.l]) }; };
const clack = (t: number, a: number) => kf(t, [a, 0], [a + 0.03, 1, E.l], [a + 0.07, 0.3, E.l], [a + 0.1, 1, E.l]);
const RISE2 = SEC + 0.14;
const RIM = { side: -1 as const, rim: "#FFFBE0", shade: 0.35 };
const LOOKS = { seed: 80, skin: 2, hair: "bob" as const, band: true, collar: K.blue };
/** Ông sếp còn giấu mặt trên bục số hai */
const hidden = (t: number): FolkProps => {
  const tap = Math.abs(Math.sin((t - SEC) * 9)), duck = go(t, CUT.chief - 0.3, 0.17);
  return { x: 790, y: 1164 + 1100 * (1 - go(t, RISE2, 0.46, E.b)), s: 0.98, lean: 2.4 * wob(t, 0.7) + 3 * duck, headR: 4 * wob(t, 0.7, 0.5), sq: 1 - 0.022 * tap - 0.2 * duck, toL: [-118, -186], toR: [118, -186], bendL: 1.1, bendR: 1.1, reachL: 210, reachR: 210, look: [0, 0] };
};

const Podium: React.FC<{ x: number; y: number; w: number; n: string; c: readonly [string, string, string, string]; size: number; lit: number }> = ({ x, y, w, n, c, size, lit }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M${-w / 2} 0H${w / 2}V1400H${-w / 2}Z`} fill={c[0]} /><path d={`M${w / 2 - 104} 0H${w / 2}V1400H${w / 2 - 104}Z`} fill={c[1]} />
    <rect x={-w / 2 - 22} y={-20} width={w + 44} height={56} rx={16} fill={c[2]} /><rect x={-w / 2 - 22} y={14} width={w + 44} height={24} rx={12} fill={c[1]} />
    <ellipse cx={0} cy={-2} rx={w * 0.44} ry={15} fill="#FFFFFF" opacity={0.25 + 0.5 * lit} />
    <circle cx={-10} cy={178} r={118} fill={c[1]} /><circle cx={-10} cy={170} r={118} fill={c[2]} /><circle cx={-10} cy={170} r={96} fill="none" stroke={c[3]} strokeWidth={7} strokeDasharray="3 20" strokeLinecap="round" />
    <Txt x={-10} y={170 + size * 0.35} size={size} fill={K.ink}>{n}</Txt>
    {[-1, 1].map((k) => <Glyph key={k} k={k < 0 ? 0 : 7} x={-10 + k * (w * 0.36 + 8)} y={440} s={0.8} c={c[3]} />)}<path d={`M${-w / 2 + 34} 500H${w / 2 - 34}`} stroke={c[3]} strokeWidth={10} strokeLinecap="round" />
  </g>
);

export const Drapes: React.FC<{ t: number }> = ({ t }) => {
  const k = go(t, SEC - 0.2, 0.19, E.o), op = go(t, SEC + 0.04, 0.5, E.io), c = ["#6B2FC4", "#51209F", "#8B4BE0"] as const;
  return <>{([-1, 1] as const).map((s) => <g key={s} transform={`translate(${s * 700 * (1 - k)} 0)`}><Curtain t={t} side={s} c={c} open={op} /></g>)}</>;
};

export const Second: React.FC<S> = ({ t, part }) => {
  const a = SEC, c = stage2(t), l1 = clack(t, a + 0.24), l2 = clack(t, H2), up1 = go(t, a - 0.02, 0.4, E.b), up2 = go(t, RISE2, 0.46, E.b), got = go(t, a + 0.16, 0.42, E.l), q = go(t, H2 + 0.02, 0.4, E.s), sil = hidden(t);
  return (
    <Cam {...c}>
      {part !== "hero" ? (
        <>
          <P d={0.1}><Bg stops={[["#070C3E", 0], ["#1B2B9E", 0.5], ["#2C46C4", 0.66], ["#0B1150", 1]]} /></P>
          <P d={0.3}>
            <Rays x={540} y={700} n={20} color="#6F8BFF" o={0.2} rot={t * 5} />
            {/* phông sân khấu: mặt trời có cánh chạm nổi, hai hàng cột */}
            <circle cx={540} cy={640} r={330} fill="#2F4AD0" /><circle cx={540} cy={640} r={270} fill="#3D5BE4" /><Tint c="#4C6BF0" k={0.8}><Wings x={540} y={640} s={0.86} t={t} /></Tint><circle cx={540} cy={640} r={132} fill="#6F8BFF" /><circle cx={540} cy={640} r={100} fill="#8FA6FF" />
            {[-1, 1].map((k) => <Column key={k} x={540 + k * 372} y={1330} h={870} w={104} c="#2B41BE" d="#1C2C94" l="#6F8BFF" a="#4C6BF0" b="#2536A8" carve="#1C2C94" lit={k < 0 ? 1 : -1} />)}
            <Frieze t={t} y={250} s={0.92} bg="#1A2788" line={K.goldD} c="#4C6BF0" glow={K.gold} seed={11} />
          </P>
          <P d={0.7}><path d="M-900 1330H2000V3200H-900Z" fill="#141F78" /><path d="M-900 1330H2000" stroke="#6F8BFF" strokeWidth={10} opacity={0.7} />{range(15).map((i) => <path key={i} d={`M${540 + (i - 7) * 130} 1336L${540 + (i - 7) * 430} 2300`} stroke="#24339E" strokeWidth={7} />)}</P>
          <P d={0.8}>
            <Beam x={150} y={-240} w0={70} w1={560} h={1480} a={-6} c="#FFF3C0" o={0.62 * l1} /><Beam x={1010} y={-240} w0={70} w1={560} h={1560} a={10} c="#FFF3C0" o={0.62 * l2} />
            <Beam x={540} y={-300} w0={60} w1={420} h={1500} a={22 * Math.sin(t * 1.9)} c="#8FA6FF" o={0.3} /><Beam x={540} y={-300} w0={60} w1={420} h={1500} a={-26 * Math.sin(t * 1.6 + 1)} c="#C98BFF" o={0.3} />
          </P>
          <P>
            <Podium x={290} y={mix(2400, 1014, up1)} w={452} n="1" c={[K.gold, K.goldD, "#FFE08A", "#B4641A"]} size={180} lit={l1} />
            <Podium x={790} y={mix(2400, 1154, up2)} w={452} n="2" c={["#C9D4F2", "#8E9ED6", "#F1F5FF", "#5F70B8"]} size={172} lit={l2} />
            <ellipse cx={790} cy={1156} rx={190} ry={20} fill="#0A0D3A" opacity={0.45 * up2} /><Glow x={790} y={800} r={420} color="#FFE9A0" o={0.5 * l2} />
            {t < CUT.chief - 0.12 ? <Tint c="#0B0F45" k={0.93}><Act t={t} {...LOOKS} shadow={false} pose={hidden} /></Tint> : null}
            {/* mắt vàng loé trong bóng tối và dấu hỏi trên ngực */}
            <g opacity={t < CUT.chief - 0.12 ? 1 : 0} transform={`translate(${sil.x} ${sil.y}) scale(0.98 ${0.98 * (sil.sq ?? 1)}) rotate(${(sil.lean ?? 0).toFixed(2)} 0 -196)`}>
              <g transform="translate(0 -424)">{[-39, 39].map((k) => <ellipse key={k} cx={k} rx={24} ry={27 * blink(t + 0.7, 4, 1.3)} fill={K.gold} />)}<path d="M-26 62Q4 84 34 56" fill="none" stroke={K.gold} strokeWidth={10} strokeLinecap="round" /></g>
              <g transform={`translate(0 -232) scale(${(0.5 + 0.5 * q).toFixed(3)}) rotate(${6 * wob(t, 0.9)})`}><Txt x={0} y={54} size={170} fill={K.gold}>?</Txt></g>
            </g>
            {range(3).map((i) => <g key={i} transform={`translate(${[606, 936, 986][i]} ${[720, 560, 770][i] + 14 * wob(t, 0.6, i)}) rotate(${[-14, 12, 20][i] + 8 * wob(t, 0.5, i)}) scale(${go(t, H2 + 0.06 + i * 0.08, 0.36, E.b).toFixed(3)})`}><Txt x={0} y={30} size={[96, 116, 76][i]} fill={["#7CF0E0", K.gold, "#FFFFFF"][i]}>?</Txt></g>)}
          </P>
          <Dust t={t} n={34} colors={["#FFE3A0", "#8FA0FF"]} o={0.7} seed={8} />
          {t < SEC ? null : <Drapes t={t} />}
        </>
      ) : null}
      {part !== "back" ? (
        <P>
          <g transform={`rotate(${(ring(t, a + 0.58, 7, 1.5, 2.6) + 1.4 * wob(t, 0.4)).toFixed(2)} 290 -200)`} opacity={got > 0 ? 1 : 0}>
            {[-70, 70].map((k) => <path key={k} d={`M${290 + k} 380V-600`} stroke={K.goldD} strokeWidth={9} />)}
            <Slab x={290} y={392} w={270} h={144} s={0.2 + 0.8 * E.o(got) + 0.09 * ring(t, a + 0.58, 1, 3, 5)}><Txt x={0} y={40} size={112} fill={K.red}>ỐM</Txt></Slab>
          </g>
          {t > a + 0.66 ? null : PICK.map((i, k) => { const T0 = SEC - 0.16 + k * 0.012, p = go(t, T0, 0.4, E.i), w = letter(i, t); if (p >= 1) return null; const bend = (k % 2 ? 1 : -1) * 170 * Math.sin(Math.PI * p); return <Om key={i} x={mix(w.x, 290, p) + bend * 0.6} y={mix(w.y, 392, p) - Math.abs(bend)} r={w.r * (1 - p) + 220 * p * (k % 2 ? 1 : -1)} s={w.s * mix(1, 0.6, p)} />; })}
          <Patient t={t} />
          <Spray x={290} y={980} t={t - LANDED} n={12} v={620} a0={-170} a1={-10} g={2200} r={14} c={["#FFF3C0", K.gold]} life={0.5} spread={150} seed={3} />
          {range(26).map((i) => { const u = t - LANDED - 0.04 * rnd(i) * 10, k = (j: number) => rnd(i * 3.3 + j); return u < 0 ? null : <rect key={i} x={-9} y={-6} width={18} height={12} rx={3} fill={[K.gold, "#7CF0E0", "#C98BFF", "#FFFFFF"][i % 4]} opacity={clamp(1.8 - u)} transform={`translate(${(40 + k(0) * 500 + 24 * Math.sin(u * 5 + i)).toFixed(1)} ${(-60 + u * (420 + 260 * k(1))).toFixed(1)}) rotate(${(u * 300 * (k(2) - 0.5) + i * 40).toFixed(0)}) scale(1 ${Math.cos(u * 9 + i).toFixed(2)})`} />; })}
        </P>
      ) : null}
      {part === "hero" ? null : <P d={1.35}><g transform={`translate(0 ${300 * (1 - go(t, a, 0.5, E.o))})`}><Audience t={t} y={1800} c="#080C3A" rim="#4C6BF0" cheer={go(t, H2, 0.3) - go(t, H2 + 0.7, 0.4)} /></g></P>}
    </Cam>
  );
};

// ───────────────────────── ông sếp lộ mặt ─────────────────────────
const CH = CUT.chief, DOWN = CH + 0.2, SEP = at("s11", "sếp") - 0.05;
/** Toạ độ màn hình: từ bục số hai nhảy thẳng ra trước ống kính */
const chief = (t: number): FolkProps => {
  const v = stage2(t), h = hidden(t), f = go(t, CH - 0.12, 0.32, E.io), p = go(t, SEP, 0.26, E.b), wig = Math.max(0, Math.sin((t - SEP - 0.16) * 26)) * go(t, SEP + 0.16, 0.05) * (1 - go(t, SEP + 0.5, 0.1));
  return {
    x: mix(540 + v.z * ((h.x ?? 0) - 540 - v.x), 540, f), y: mix(960 + v.z * ((h.y ?? 0) - 960 - v.y), 1610, f) - 420 * Math.sin(Math.PI * f), s: mix(0.98 * v.z, 2.2, f),
    sq: f <= 0 ? h.sq : kf(t, [CH - 0.12, 0.8], [CH + 0.02, 1.16, E.o], [DOWN, 1.08], [DOWN + 0.06, 0.8, E.o], [DOWN + 0.24, 1.05], [DOWN + 0.42, 1]), shadow: f > 0.98,
    lean: f <= 0 ? h.lean : 1.2 * wob(t, 0.6) - 3 * p, headR: (f <= 0 ? h.headR ?? 0 : 0) + 3 * wob(t, 0.7) * f - 5 * p, headY: -6 * p, mouth: t > SEP ? "grin" : "smirk", mouthS: 1.2, lid: 0.32 - 0.24 * p, brow: -10 - 6 * p, browY: -16 * p - 12 * wig,
    look: f < 1 ? [0, 0] : kv(t, [DOWN + 0.1, [0, 0.1]], [CH + 0.5, [0, 0.1]], [CH + 0.62, [0, 0.75]], [SEP - 0.16, [0, 0.75]], [SEP, [0, 0]], [CUT.shout - 0.16, [0, 0]], [CUT.shout - 0.02, [0.95, 0]]),
    toL: f < 0.9 ? [-118 - 40 * Math.sin(Math.PI * f), -186 - 200 * Math.sin(Math.PI * f)] : undefined, toR: f < 0.9 ? [118 + 40 * Math.sin(Math.PI * f), -186 - 200 * Math.sin(Math.PI * f)] : undefined, reachL: 210, reachR: 210, openL: true, openR: true, armL: null, armR: null,
  };
};

export const Chief: React.FC<S> = ({ t, part }) => {
  const a = CH, up = go(t, a + 0.24, 0.46, E.b), p = go(t, SEP - 0.1, 0.3, E.b), B: { x: number; y: number; r: number } = { x: 540, y: mix(2360, 1176, up), r: -2 + ring(t, a + 0.6, 2.2, 2.6, 4) + ring(t, SEP + 0.1, 2.6, 5, 6) };
  const pose = chief(t), hold = go(t, a + 0.36, 0.2, E.b), f = go(t, CH - 0.12, 0.32), tint = 0.93 * (1 - go(t, CH - 0.02, 0.16)), halo = go(t, a + 0.02, 0.5, E.b);
  const grab = (k: 1 | -1): V2 => { const [x, y] = rot(k * 452, -34, B.r); return [mix(540 + k * 118 * 2.2, B.x + x, hold), mix(1610 - 186 * 2.2, B.y + y, hold)]; };
  const R: V2 = p > 0 ? kv(t, [SEP - 0.1, grab(1)], [SEP + 0.12, [664, 972], E.b, -70], [SEP + 0.3, [650, 980]]) : grab(1);
  const arms = (x: number): FolkProps => { const q = chief(x); return f < 0.9 ? q : { ...q, toL: toLocal(q, grab(-1)), toR: p > 0 ? undefined : toLocal(q, grab(1)), reachL: 235, reachR: 235, armR: null }; };
  return (
    <Cam y={ring(t, DOWN, 24, 8, 9)} z={zoom(t, [DOWN, 1], [SEP - 0.06, 1.03, E.l], [SEP + 0.14, 1.09, E.b], [CUT.shout, 1.11, E.l])}>
      {part !== "hero" ? (
        <>
          <P d={0.1}><Bg stops={[["#FF9A3C", 0], ["#FFC043", 0.3], ["#FFE27A", 0.52], ["#FFB53B", 0.72], ["#E8782A", 1]]} /><Rays x={540} y={640} n={18} color="#FFFFFF" o={0.3} rot={t * 11} /></P>
          <P d={0.25}>{range(5).map((i) => { const r = 330 + ((((t - a) * 190 + i * 230) % 1150) + 1150) % 1150; return <circle key={i} cx={540} cy={640} r={r} fill="none" stroke="#FFF6CF" strokeWidth={24 * (1 - (r - 330) / 1150)} opacity={0.55 * (1 - (r - 330) / 1150)} />; })}<Glow x={540} y={640} r={760} color="#FFFBE0" o={0.85} /></P>
          <P d={0.4}>
            {[-1, 1].map((k) => <Column key={k} x={540 + k * 498} y={1500} h={1060} w={140} c="#F59A35" d="#DB7324" l="#FFE7A0" a="#FFD25E" b="#C65B1E" carve="#DB7324" lit={k < 0 ? 1 : -1} />)}
            <Wings x={540} y={620} s={1.02 * mix(0.6, 1, halo)} t={t} open={halo} /><circle cx={540} cy={640} r={302 * halo} fill="#FF9A2E" /><circle cx={540} cy={632} r={302 * halo} fill={K.gold} /><circle cx={540} cy={632} r={252 * halo} fill="none" stroke="#FFF3C0" strokeWidth={11} strokeDasharray="5 26" strokeLinecap="round" />
          </P>
          <P d={0.8}><path d="M-900 1500Q540 1440 2000 1500V3300H-900Z" fill="#D9652A" /><path d="M-900 1500Q540 1440 2000 1500" fill="none" stroke="#FFE9A8" strokeWidth={13} /><ellipse cx={540} cy={1640} rx={560} ry={104} fill="#F0893A" /><ellipse cx={540} cy={1630} rx={430} ry={76} fill="#FFA94A" />{range(24).map((i) => { const q = (i / 24) * Math.PI * 2 + t * 0.12; return <path key={i} d={`M${540 + Math.cos(q) * 300} ${1630 + Math.sin(q) * 52}L${540 + Math.cos(q) * 400} ${1630 + Math.sin(q) * 70}`} stroke="#F0893A" strokeWidth={12} strokeLinecap="round" />; })}<Frieze t={t} y={1816} s={1} bg="#C4561F" line="#F0893A" c="#E8782A" glow="#FFD98A" seed={4} /></P>
          <Dust t={t} n={30} colors={["#FFFFFF", "#FFF3C0"]} o={0.85} seed={14} rise={60} kinds={["star", "dot", "plus"]} />
        </>
      ) : null}
      {part !== "back" ? (
        <P>
          {[-1, 1].map((k) => <Puff key={k} x={540 + k * 230} y={1604} p={clamp((t - DOWN) / 0.6)} color="#FFE9B0" n={10} r={260} size={52} seed={k + 3} flat={0.35} />)}
          {tint > 0.01 ? <Tint c="#0B0F45" k={tint}><Act t={t} {...LOOKS} light={RIM} pose={chief} /></Tint> : <Act t={t} {...LOOKS} light={{ side: 1, rim: "#FFFBE0", shade: 0.35 }} pose={arms} />}
          {up > 0 ? (
            <Slab x={B.x} y={B.y} w={910} h={300} r={B.r} th={30} glint={(t - SEP - 0.12) / 0.5}>
              <Txt x={0} y={-30} size={102} fill={K.red}>LÀM VIỆC RIÊNG</Txt><Red x={0} y={92} size={118} p={go(t, at("s11", "cho") - 0.06, 0.34, E.sine)} w={430}>CHO SẾP</Red>
            </Slab>
          ) : null}
          {f >= 0.9 ? <Hand x={grab(-1)[0]} y={grab(-1)[1]} s={2.1} r={72 * hold} c="#B2653D" d="#DB9159" flip /> : null}
          {f < 0.9 ? null : p > 0 ? <FreeArm p={{ skin: 2, ...pose }} side={1} to={R} reach={230} bend={1.05} hand={mix(-6, 14, p)} /> : <Hand x={grab(1)[0]} y={grab(1)[1]} s={2.1} r={-72 * hold} c="#DB9159" d="#B2653D" />}
          {t > SEP + 0.14 ? <Sparkle x={612} y={812} r={74 * Math.sin(Math.PI * clamp((t - SEP - 0.14) / 0.42))} rot={t * 90} color="#FFFFFF" /> : null}
        </P>
      ) : null}
    </Cam>
  );
};
