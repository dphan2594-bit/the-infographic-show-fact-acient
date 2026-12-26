import React from "react";
import { CUT, TOTAL, at } from "../beats";
import { Grain, Modern, SaltCube } from "../characters";
import { cam, clamp, inn, io, keys, lin, mix, out, pop, range, rnd, rr, tr, wob } from "../motion";
import { Bg, Cloud, Dust, Pill, Rays, Shadow, Source, Sparkle, ribbon, smooth } from "../primitives";
import { Coconut } from "../props";
import { C } from "../theme";
import { Wall } from "./Hook";

// ───────────── Cảnh 14: đồng bằng sông Cửu Long ─────────────
// Sơ đồ dựng theo toạ độ thật (kinh độ, vĩ độ) đã làm mượt; bề rộng sông phóng to cho dễ nhìn.

const K = 335;
const P = (lon: number, lat: number) => [(lon - 103.95) * K, (10.98 - lat) * K * 1.015 + 236] as const;
type Way = ReadonlyArray<readonly [number, number, number]>;
const way = (p: Way): Way => p.map(([lo, la, w]) => [...P(lo, la), w] as const);

const COAST = [
  [103.2, 10.62], [103.8, 10.58], [104.1, 10.52], [104.3, 10.45], [104.48, 10.36], [104.62, 10.22], [104.8, 10.17], [105.0, 10.04], [105.0, 9.9],
  [104.87, 9.72], [104.83, 9.5], [104.82, 9.25], [104.8, 9.0], [104.74, 8.78], [104.72, 8.61], [104.88, 8.56], [105.12, 8.64], [105.3, 8.82], [105.42, 9.0],
  [105.62, 9.14], [105.82, 9.23], [106.04, 9.33], [106.22, 9.42], [106.4, 9.54], [106.56, 9.66], [106.64, 9.8], [106.72, 9.94], [106.79, 10.08], [106.82, 10.22],
  [106.82, 10.34], [106.95, 10.42], [107.07, 10.32], [107.2, 10.41], [107.7, 10.52],
].map(([lo, la]) => P(lo, la));
const LAND = `${smooth(COAST)}L1500 -900L-500 -900Z`;

// mọi nhánh ghi từ CỬA BIỂN ngược lên nguồn — đúng chiều nước mặn đi vào
const RIVERS = {
  hau: way([[106.5, 9.46, 46], [106.25, 9.6, 36], [106.1, 9.72, 32], [105.95, 9.86, 29], [105.79, 10.03, 27], [105.62, 10.18, 25], [105.45, 10.36, 23], [105.3, 10.5, 22], [105.12, 10.72, 20], [105.02, 11.0, 20], [104.96, 11.6, 20]]),
  coChien: way([[106.76, 9.72, 44], [106.5, 9.84, 32], [106.38, 9.93, 28], [106.2, 10.03, 25], [106.05, 10.16, 23], [105.92, 10.27, 22]]),
  hamLuong: way([[106.86, 9.88, 42], [106.55, 9.99, 30], [106.42, 10.08, 27], [106.28, 10.18, 24], [106.1, 10.28, 21]]),
  tieu: way([[106.98, 10.22, 40], [106.65, 10.26, 28], [106.5, 10.31, 25], [106.3, 10.34, 23], [106.1, 10.28, 22], [105.92, 10.27, 23], [105.75, 10.34, 24], [105.55, 10.47, 23], [105.35, 10.66, 22], [105.22, 10.87, 21], [105.14, 11.6, 21]]),
  vamCo: way([[106.98, 10.4, 30], [106.76, 10.46, 20], [106.62, 10.56, 15], [106.45, 10.7, 13], [106.2, 10.86, 11], [106.0, 11.1, 10]]),
  myThanh: way([[106.24, 9.38, 22], [106.0, 9.47, 14], [105.8, 9.52, 11], [105.55, 9.55, 9]]),
  gheHao: way([[105.44, 8.94, 22], [105.3, 9.06, 14], [105.16, 9.18, 11], [105.0, 9.26, 9]]),
} as const;
type RiverId = keyof typeof RIVERS;

/** Phần sông từ cửa biển vào sâu p (0..1) chiều dài */
const reach = (pts: Way, p: number): Way => {
  const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  let left = seg.reduce((a, b) => a + b, 0) * Math.max(0.002, p);
  const got: (readonly [number, number, number])[] = [pts[0]];
  for (let i = 0; i < seg.length; i++) {
    const u = Math.min(1, left / seg[i]);
    got.push([mix(pts[i][0], pts[i + 1][0], u), mix(pts[i][1], pts[i + 1][1], u), mix(pts[i][2], pts[i + 1][2], u)]);
    left -= seg[i];
    if (left <= 0) break;
  }
  return got;
};

const TONGUES: readonly { id: RiverId; p: number; d: number; s: number }[] = [
  { id: "hau", p: 0.34, d: 0, s: 0.36 },
  { id: "coChien", p: 0.66, d: 0.14, s: 0.34 },
  { id: "hamLuong", p: 0.8, d: 0.26, s: 0.36 },
  { id: "tieu", p: 0.3, d: 0.36, s: 0.33 },
  { id: "vamCo", p: 0.56, d: 0.44, s: 0.26 },
  { id: "myThanh", p: 0.8, d: 0.2, s: 0.24 },
  { id: "gheHao", p: 0.9, d: 0.3, s: 0.26 },
];

const Sampan: React.FC<{ x: number; y: number; s: number; t: number; flip?: boolean; seed: number }> = ({ x, y, s, t, flip, seed }) => (
  <g transform={`translate(${x} ${y + wob(t, 0.5, seed) * 3}) scale(${flip ? -s : s} ${s}) rotate(${wob(t, 0.4, seed) * 2})`}>
    <Modern x={-20} y={16} s={0.52} t={t} seed={seed} kind="nonla" shirt="#7A3FC4" shirtD="#5A2A9E" shadow={false} look={[0.6, 0.4]} mouth="o" brow={-14} armR={[[130, -250], [150, -190]]} />
    <path d="M58 -112L128 60" stroke="#7E3B2A" strokeWidth={12} strokeLinecap="round" />
    <path d="M-160 -34Q0 26 170 -44Q140 44 70 52H-70Q-136 44 -160 -34Z" fill="#A85A38" />
    <path d="M-160 -34Q0 26 170 -44Q160 -6 146 14Q0 44 -140 10Q-152 -10 -160 -34Z" fill="#C9774A" />
  </g>
);

const PADDIES: readonly (readonly [number, number, number])[] = [
  [105.12, 10.28, 0], [105.3, 10.14, 1], [105.48, 9.98, 0], [105.28, 9.86, 1], [105.6, 9.8, 1], [105.44, 9.66, 0], [105.76, 9.68, 0], [105.12, 9.6, 1], [105.02, 9.42, 0],
  [105.26, 9.4, 1], [105.44, 9.34, 0], [105.66, 9.4, 1], [105.02, 8.86, 0], [105.8, 10.52, 1], [106.02, 10.46, 0], [106.24, 10.5, 1], [105.72, 10.7, 0], [105.98, 10.68, 1], [106.44, 10.5, 0],
];

export const Delta: React.FC<{ t: number }> = ({ t }) => {
  const a = CUT.delta;
  const flow = at("s14", "tràn") - 0.12;
  const sea = at("s14", "bằng", 2) - 0.08;
  const back = out(t, a - 0.12, a + 0.56);
  const zoom = io(t, sea - 0.2, sea + 0.5);
  const z = 1.0 + 0.05 * lin(t, a, sea) + 0.3 * zoom;
  const prog = (d: number, p: number) => p * (0.72 * io(t, flow + d, flow + d + 1.5) + 0.28 * io(t, sea + 0.1, CUT.eyes));
  const flood = inn(t, CUT.eyes - 0.5, CUT.eyes + 0.1);
  const coastW = 30 * io(t, flow - 0.1, flow + 0.7);
  return (
    <g>
      <Bg stops={[["#7FE0DC", 0], ["#36BFD8", 0.4], ["#1A93CF", 0.72], ["#0F66AE", 1]]} />
      <g transform={cam(mix(540, 706, zoom), mix(960, 780, zoom), z, 540, 960)}>
        {/* gợn sóng */}
        {range(34).map((i) => {
          const x = rr(i + 3, -60, 1160) + wob(t, 0.22, i) * 22;
          const y = rr(i + 43, 560, 1900);
          return <path key={i} d={`M${x} ${y}q22 -16 44 0t44 0`} fill="none" stroke="#9BEBFF" strokeWidth={6} strokeLinecap="round" opacity={0.55} />;
        })}
        {/* vùng nước nông */}
        <path d={LAND} fill="none" stroke="#7FE6EE" strokeWidth={96} strokeLinejoin="round" opacity={0.35} />
        {/* đất liền: bệ dày + mặt */}
        <path transform="translate(0 26)" d={LAND} fill="#2F8F5A" stroke="#2F8F5A" strokeWidth={14} strokeLinejoin="round" />
        <path d={LAND} fill="#74D36B" stroke="#FFE7A8" strokeWidth={16} strokeLinejoin="round" />
        <clipPath id="landClip">
          <path d={LAND} />
        </clipPath>
        <g clipPath="url(#landClip)">
          <path d="M-200 -400H1400V420Q900 300 560 380T-200 470Z" fill="#5BC263" />
          {PADDIES.map(([lo, la, k], i) => {
            const [x, y] = P(lo, la);
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(-32)`}>
                <rect x={-42} y={-25} width={84} height={50} rx={9} fill={k ? "#A6E063" : "#FFD45E"} />
                <path d="M-28 -10H28M-28 4H28M-28 17H28" stroke={k ? "#74BF45" : "#F0AE3C"} strokeWidth={5} strokeLinecap="round" strokeDasharray="10 9" />
              </g>
            );
          })}
        </g>
        {/* sông */}
        <g fill="#1A93CF">
          <path d={ribbon(way([[105.35, 10.66, 15], [105.31, 10.58, 14], [105.3, 10.5, 15]]))} />
          {(Object.keys(RIVERS) as RiverId[]).map((id) => (
            <path key={id} d={ribbon(RIVERS[id])} />
          ))}
        </g>
        {/* đảo */}
        <g>
          <path transform="translate(0 16)" d="M8 412Q44 396 50 452Q58 520 34 560Q14 570 6 520Q-8 440 8 412Z" fill="#2F8F5A" />
          <path d="M8 412Q44 396 50 452Q58 520 34 560Q14 570 6 520Q-8 440 8 412Z" fill="#74D36B" stroke="#FFE7A8" strokeWidth={9} />
          {[[868, 1012, 1], [902, 1034, 0.5], [842, 1040, 0.4]].map(([x, y, s], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
              <ellipse cy={9} rx={28} ry={18} fill="#2F8F5A" />
              <ellipse rx={28} ry={18} fill="#74D36B" stroke="#FFE7A8" strokeWidth={7} />
            </g>
          ))}
        </g>
        {/* muối men theo bờ rồi chui vào từng cửa sông */}
        <path d={smooth(COAST.slice(10, 31))} fill="none" stroke={C.salt} strokeWidth={coastW} strokeLinecap="round" strokeLinejoin="round" />
        {TONGUES.map(({ id, p, d }) => {
          const q = prog(d, p);
          if (q <= 0.01) return null;
          const r = reach(RIVERS[id], q).map(([x, y, w]) => [x, y, w + 13] as const);
          const e = r[r.length - 1];
          return (
            <g key={id} fill={C.salt}>
              <path d={ribbon(r)} />
              <circle cx={e[0]} cy={e[1]} r={e[2] / 2} />
              {range(8).map((i) => {
                const m = reach(RIVERS[id], (q * (i + 0.5)) / 8);
                const h = m[m.length - 1];
                return <ellipse key={i} cx={h[0] + rr(i + 5, -30, 30)} cy={h[1] + rr(i + 15, -24, 24)} rx={rr(i + 25, 16, 46) * clamp(q * 3 - i * 0.12)} ry={rr(i + 35, 12, 30) * clamp(q * 3 - i * 0.12)} />;
              })}
            </g>
          );
        })}
        {/* dừa và người trên đồng */}
        {(
          [
            [106.47, 10.2, 0.36, 0],
            [106.58, 10.13, 0.32, 1],
            [106.36, 10.02, 0.34, 2],
            [106.2, 9.86, 0.34, 3],
            [105.9, 9.62, 0.32, 4],
            [105.16, 9.02, 0.34, 5],
          ] as const
        ).map(([lo, la, s, i]) => {
          const [x, y] = P(lo, la);
          return <Coconut key={i} x={x} y={y} s={s * pop(t, a + 0.2 + i * 0.06, 0.4)} t={t} seed={i} flip={i % 2 === 1} dead={io(t, flow + 0.8 + i * 0.12, flow + 1.8 + i * 0.12)} />;
        })}
        <Modern
          x={P(105.24, 9.42)[0]}
          y={P(105.24, 9.42)[1]}
          s={0.52 * pop(t, a + 0.3, 0.4)}
          t={t}
          seed={4}
          kind="nonla"
          scarf
          shirt="#7A3FC4"
          shirtD="#5A2A9E"
          look={[t > flow ? 1 : 0.2, t > flow ? 0.4 : 0]}
          mouth={t > flow + 0.5 ? "o" : "smile"}
          brow={t > flow + 0.3 ? -18 : -4}
          armR={t > flow + 0.4 ? [[150, -290], [104, -362]] : undefined}
          armL={t > flow + 0.4 ? [[-150, -290], [-104, -362]] : undefined}
        />
        <Sampan x={P(105.6, 10.24)[0] + 14 * wob(t, 0.12)} y={P(105.6, 10.24)[1] - 6} s={0.5 * pop(t, a + 0.36, 0.4)} t={t} seed={7} />
        {/* khối muối cưỡi trên từng lưỡi mặn */}
        {TONGUES.map(({ id, p, d, s }, i) => {
          const q = prog(d, p);
          const r = reach(RIVERS[id], q);
          const e = r[r.length - 1];
          return (
            <SaltCube
              key={id}
              x={e[0]}
              y={e[1] - 96 * s - Math.abs(wob(t, 1.7, i)) * 20}
              s={s * pop(t, flow + d - 0.1, 0.36, 2.2)}
              t={t}
              seed={i}
              mood="evil"
              look={[-0.8, -0.3]}
              r={wob(t, 1.7, i) * 7}
              armL={[-150, -46]}
              armR={[166, -60]}
            />
          );
        })}
        {/* mũi tên từ biển vào */}
        {[
          "M1070 1016Q1010 900 906 812",
          "M1236 884Q1140 790 1010 716",
          "M1270 720Q1180 650 1072 622",
        ].map((d, i) => {
          const p = out(t, sea + 0.06 + i * 0.1, sea + 0.46 + i * 0.1);
          return p > 0 ? (
            <g key={i}>
              <path d={d} pathLength={1} fill="none" stroke="#0A4C8F" strokeWidth={40} strokeLinecap="round" strokeDasharray={`${p} 2`} opacity={0.28} transform="translate(4 12)" />
              <path d={d} pathLength={1} fill="none" stroke="#FFC44A" strokeWidth={30} strokeLinecap="round" strokeDasharray={`${p} 2`} />
            </g>
          ) : null;
        })}
        {(
          [
            [892, 800, -139, 0],
            [994, 706, -151, 1],
            [1056, 617, -165, 2],
          ] as const
        ).map(([x, y, r, i]) => (
          <path key={i} transform={tr(x, y, pop(t, sea + 0.34 + i * 0.1, 0.3, 2.4), r)} d="M-18 -42L52 0L-18 42Z" fill="#FFC44A" stroke="#FFC44A" strokeWidth={18} strokeLinejoin="round" />
        ))}
      </g>
      {/* mây che mép trên bản đồ */}
      {[
        [120, 120, 1.5, 0.03],
        [470, 60, 1.7, -0.02],
        [860, 110, 1.6, 0.025],
        [1080, 220, 1.0, -0.03],
      ].map(([x, y, s, v], i) => (
        <Cloud key={i} x={x + (t - a) * v * 700} y={y - zoom * 160} s={s} color="#F3FBE4" shade="#CFEFD9" />
      ))}
      <Pill x={216} y={262} s={pop(t, a + 0.24, 0.36)} text="HÔM NAY" size={60} bg="#0A4C8F" width={312} />
      <Pill x={392} y={1292} s={pop(t, sea + 0.34, 0.4, 2.2)} text="TỪ BIỂN VÀO" size={70} bg="#FFC44A" fg="#5B1F2E" width={520} />
      <Source p={out(t, flow + 0.3, flow + 0.65) * (1 - inn(t, CUT.eyes - 0.3, CUT.eyes - 0.1))} text="Mùa khô 2019–2020: 10/13 tỉnh nhiễm mặn" bg="#083C78" />
      {/* trắng rút về phía biển */}
      {back < 1 ? (
        <g>
          <path
            d={smooth(
              range(22).map((i) => {
                const g = (i / 22) * Math.PI * 2;
                const r = mix(1900, 0, back) * (0.84 + 0.3 * rnd(i * 3 + 1));
                return [mix(540, 1060, back) + Math.cos(g) * r, mix(960, 1420, back) + Math.sin(g) * r] as const;
              }),
              true,
            )}
            fill={C.salt}
          />
          {range(46).map((i) => {
            const g = -Math.PI * rr(i + 9, 0.42, 1.12);
            const r = mix(1900, 0, back) * rr(i + 4, 0.86, 1.22) + 60 * back;
            return <Grain key={i} x={mix(540, 1060, back) + Math.cos(g) * r} y={mix(960, 1420, back) + Math.sin(g) * r} s={rr(i + 5, 1, 3.6) * (1 - back * 0.4)} r={t * 260 + i * 30} />;
          })}
        </g>
      ) : null}
      {/* rồi trắng tràn kín khung */}
      {flood > 0
        ? [
            [640, 940, 1],
            [740, 820, 0.9],
            [800, 730, 0.84],
            [840, 590, 0.92],
            [306, 1060, 0.8],
            [1000, 1240, 0.96],
          ].map(([x, y, k], i) => <circle key={i} cx={x} cy={y} r={1650 * flood * k} fill={C.salt} />)
        : null}
    </g>
  );
};

// ───────────── Cảnh 15: nó mở mắt ─────────────

const EYE = { x: 540, y: 496, gap: 330, rx: 128, ry: 158 };
const LOOP_Z = 26;

export const TheEyes: React.FC<{ t: number }> = ({ t }) => {
  const a = CUT.eyes;
  const wake = a + 0.16;
  const down = at("s15", "kịp") - 0.1;
  const viewer = at("s15", "nó") - 0.02;
  const wink = at("s15", "không") + 0.62;
  const grin = wink + 0.3;
  const open = keys(t, [
    [wake, 0.035],
    [wake + 0.3, 1],
    [wink, 1],
    [wink + 0.09, 0.05],
    [wink + 0.2, 1],
    [grin, 1],
    [grin + 0.24, 0.8],
    [TOTAL - 0.7, 0.8],
    [TOTAL - 0.4, 1],
  ]);
  const lx = keys(t, [[wake, 0], [wake + 0.36, -0.7], [down - 0.12, 0.7], [down + 0.1, 0], [TOTAL, 0]]);
  const ly = keys(t, [[wake, 0], [down - 0.08, 0.1], [down + 0.12, 1], [viewer, 1], [viewer + 0.18, 0.05], [TOTAL, 0]]);
  const dive = Math.pow(lin(t, TOTAL - 0.8, TOTAL - 1 / 30), 2.6);
  const near = 1 + 0.05 * lin(t, a, TOTAL - 0.8) + 0.05 * io(t, viewer - 0.04, viewer + 0.2);
  const z = near * Math.exp(Math.log(LOOP_Z / 1.1) * dive);
  // tâm lao vào: đồng tử mắt phải
  const px = EYE.x + EYE.gap / 2;
  const py = EYE.y + 14;
  const shrink = 1 - 0.34 * io(t, a + 0.3, TOTAL - 0.6);
  const [ix, iy] = [540, 1296];
  return (
    <g transform={cam(mix(540, px, clamp(dive * 2.2)), mix(960, py, clamp(dive * 2.2)), z)}>
      <rect x={-900} y={-900} width={2880} height={3800} fill={C.salt} />
      {/* vài mặt vát để đọc ra: cả khung hình là MẶT một khối muối */}
      <path d="M-900 1560L1980 1330V2900H-900Z" fill="#EAF3FC" />
      <path d="M-900 1770L1980 1590V2900H-900Z" fill="#DCEAF9" />
      <path d="M86 236l74 -26 28 74 -74 28Z" fill="#E3EFFB" />
      <path d="M892 1010l62 -20 20 62 -62 20Z" fill="#DCEAF9" />
      <path d="M150 960l46 -14 14 46 -46 14Z" fill="#E3EFFB" />
      <path d="M934 178l44 -14 14 44 -44 14Z" fill="#DCEAF9" />
      {range(26).map((i) => (
        <Sparkle key={i} x={rr(i + 2, 30, 1050)} y={rr(i + 32, 60, 1880)} r={rr(i + 62, 8, 20) * (0.5 + 0.5 * wob(t, 0.7, i))} color="#BFD9F2" />
      ))}

      {/* mắt */}
      {[-1, 1].map((k) => (
        <g key={k} transform={`translate(${EYE.x + (k * EYE.gap) / 2} ${EYE.y}) scale(1 ${open.toFixed(3)})`}>
          <ellipse rx={EYE.rx} ry={EYE.ry} fill="#2B1259" />
          {open > 0.2 ? (
            <g transform={`translate(${lx * 34} ${ly * 42})`}>
              <ellipse cy={18} rx={76} ry={92} fill="#9A5BFF" />
              <path d="M-76 18A76 92 0 0 0 76 18A76 60 0 0 1 -76 18Z" fill="#C79BFF" />
              <ellipse cy={14} rx={46} ry={60} fill="#12083C" />
              <circle cx={-36} cy={-48} r={33} fill="#FFFFFF" />
              <circle cx={38} cy={56} r={16} fill="#FFFFFF" />
            </g>
          ) : null}
        </g>
      ))}
      {[-1, 1].map((k) => (
        <rect
          key={k}
          x={-158}
          y={-34}
          width={316}
          height={74}
          rx={37}
          fill="#3A1C6E"
          transform={`translate(${EYE.x + (k * EYE.gap) / 2} ${mix(EYE.y - 96, EYE.y - 208, clamp(open * 1.2)) + 26 * io(t, grin, grin + 0.2)}) rotate(${-k * mix(4, 17, io(t, down, down + 0.2))})`}
          opacity={clamp((t - a - 0.05) * 8)}
        />
      ))}
      {t > grin - 0.02 ? (
        <path d={`M${540 - 104} 762Q560 ${762 + 74 * pop(t, grin, 0.34)} ${540 + 132} ${762 - 44 * pop(t, grin, 0.34)}`} fill="none" stroke="#3A1C6E" strokeWidth={30} strokeLinecap="round" />
      ) : null}

      {/* vạt xanh cuối cùng */}
      <g transform={tr(ix, iy, pop(t, a - 0.06, 0.42, 1.4))}>
        <ellipse cy={30} rx={318 * shrink} ry={70 * shrink} fill="#CFE3F7" />
        <ellipse cy={14} rx={286 * shrink} ry={62 * shrink} fill="#2F8F5A" />
        <ellipse rx={286 * shrink} ry={58 * shrink} fill="#74D36B" />
        {range(14).map((i) => {
          const g = (i / 14) * Math.PI * 2;
          return <Grain key={i} x={Math.cos(g) * 294 * shrink} y={Math.sin(g) * 60 * shrink + 6} s={rr(i + 3, 1.4, 2.6)} r={rr(i + 13, -40, 40)} />;
        })}
        <Shadow x={-150 * shrink} y={4} rx={60} ry={12} color="#2F8F5A" o={0.7} />
        <Coconut x={-160 * shrink} y={6} s={0.66} t={t} seed={3} dead={0.25 + 0.5 * io(t, a + 0.4, TOTAL - 0.8)} />
        <Modern
          x={64 * shrink}
          y={10}
          s={0.72}
          t={t}
          seed={4}
          kind="nonla"
          scarf
          shirt="#7A3FC4"
          shirtD="#5A2A9E"
          look={t < wake + 0.4 ? [wob(t, 1.4), 0.5] : [0, -1]}
          mouth={t < wake + 0.4 ? "wobble" : "o"}
          brow={-20}
          headR={t < wake + 0.4 ? 0 : -5}
          armL={t < wake + 0.4 ? [[-120, -220], [-84, -160]] : [[-140, -240], [-60, -250]]}
          armR={t < wake + 0.4 ? [[120, -220], [84, -160]] : [[140, -240], [60, -250]]}
        />
      </g>

      {/* trong đồng tử là bức tường thành ở giây đầu tiên → vòng lặp khép kín */}
      {dive > 0.05 ? (
        <g opacity={clamp((dive - 0.12) * 3)}>
          <clipPath id="pupil">
            <ellipse cx={px} cy={py} rx={46} ry={60} />
          </clipPath>
          <g clipPath="url(#pupil)">
            <g transform={`translate(${px} ${py}) scale(${1.1 / LOOP_Z / 1.1}) translate(-540 -960)`}>
              <Wall t={0} />
            </g>
          </g>
        </g>
      ) : null}
      <Rays x={540} y={560} n={12} color="#9FC0E6" o={0.06 * (1 - clamp(dive * 4))} rot={t * 5} />
      <Dust t={t} n={14} seed={81} colors={["#9FC0E6"]} o={0.5 * (1 - clamp(dive * 4))} />
    </g>
  );
};
