import React from "react";
import { CUT, at } from "../beats";
import { Eyes, Mouth, Sumerian, WaterDrop } from "../characters";
import { cam, clamp, inn, io, keys, lerpColor, mix, out, pop, range, rnd, rr, shake, tr, wob } from "../motion";
import { Bg, Cloud, Dust, Glow, Pill, Puff, Rays, Ridge, Shadow, Sparkle, ribbon, smooth, waterPath } from "../primitives";
import { House, Palm, Wheat, Ziggurat } from "../props";
import { C } from "../theme";
import { LAMP } from "./Hook";

// ───────────── Cảnh 3: tua ngược 5.000 năm, vùng đất thiếu mưa ─────────────

const SKY_DAY = ["#FF8E53", "#FFB65C", "#FFE08E", "#FFF1BC"] as const;
const SKY_NIGHT = ["#1B0B4B", "#4A1C8C", "#A8418F", "#F0785E"] as const;

/** Cuốc đất: cán gỗ, lưỡi đồng. Gốc toạ độ là bàn tay cầm. */
export const Hoe: React.FC<{ r?: number }> = ({ r = 0 }) => (
  <g transform={`rotate(${r})`}>
    <path d="M0 90V-230" stroke="#7A3B2B" strokeWidth={16} strokeLinecap="round" />
    <path d="M-10 -236H22Q84 -226 104 -150Q60 -176 8 -188Z" fill="#F7B267" />
    <path d="M22 -236Q84 -226 104 -150Q70 -172 40 -180Z" fill="#C9773F" />
  </g>
);

export const Desert: React.FC<{ t: number }> = ({ t }) => {
  const a = CUT.desert;
  // đúng MỘT đêm trôi qua: tua nhanh hơn thì trời chớp sáng tối gắt mắt
  const spin = io(t, a + 0.1, a + 1.34);
  const ang = ((-90 - 342 * spin) * Math.PI) / 180;
  const cx = 540;
  const cy = 1230;
  const R = 850;
  const sx = cx + R * Math.cos(ang);
  const sy = cy + R * Math.sin(ang);
  const day = clamp((-Math.sin(ang) + 0.3) / 0.75);
  const sunR = mix(1750, 118, out(t, a, a + 0.42));
  const year = Math.round(mix(2026, -3000, io(t, a + 0.1, a + 1.12)));
  const sky = SKY_DAY.map((c, i) => lerpColor(SKY_NIGHT[i], c, day));
  const dim = (c: string) => lerpColor(lerpColor(c, "#3A1463", 0.55), c, day);
  const settle = io(t, a + 1.2, a + 1.6);

  const rain = at("s03", "mưa");
  const cloudIn = out(t, a + 1.2, rain - 0.1);
  const squeeze = pop(t, rain, 0.16) - pop(t, rain + 0.2, 0.3);
  const drop = inn(t, rain + 0.2, rain + 0.58);
  const hit = rain + 0.58;
  const gone = inn(t, at("s03", "trồng") - 0.12, at("s03", "trồng") + 0.34);
  const face = t > hit + 0.12;

  // máy quay: đẩy chậm rồi lật xuống lòng đất
  const z = 1 + 0.05 * io(t, a + 0.5, CUT.canal);
  const tilt = io(t, CUT.canal - 0.16, CUT.canal + 0.3) * 1980;
  const px = 470;
  const py = 1012;
  return (
    <g transform={`translate(0 ${-tilt})`}>
      <g transform={cam(540, 960, z)}>
        <Bg
          stops={[
            [sky[0], 0],
            [sky[1], 0.24],
            [sky[2], 0.46],
            [sky[3], 0.6],
          ]}
        />
        <Rays x={sx} y={sy} n={12} color="#FFF3C4" o={0.17 * day * settle} rot={t * 5} />
        {/* mặt trăng đối diện mặt trời, chỉ thấy lúc tua ngược */}
        <circle cx={2 * cx - sx} cy={2 * cy - sy} r={86} fill="#FFE3A0" opacity={1 - settle} />
        <circle cx={sx} cy={sy} r={sunR + 92} fill="#FFF3C4" opacity={0.16} />
        <circle cx={sx} cy={sy} r={sunR + 46} fill="#FFF3C4" opacity={0.26} />
        <circle cx={sx} cy={sy} r={sunR} fill="#FFF0B8" />

        <Ridge y={1000} amp={46} seed={4} n={7} color={dim("#FFC46B")} edge={dim("#FFD98E")} />
        {/* phố xá thời nay lún xuống khi thời gian chạy ngược */}
        <g>
          {range(11).map((i) => {
            const h = rr(i + 40, 160, 430);
            const w = rr(i + 60, 78, 120);
            const k = 1 - inn(t, a + 0.2 + rnd(i) * 0.4, a + 0.56 + rnd(i) * 0.4);
            if (k <= 0.01) return null;
            const x = -20 + i * 108;
            return (
              <g key={i} transform={`translate(${x} 1060) scale(1 ${k})`}>
                <rect x={0} y={-h} width={w} height={h} fill={dim(i % 2 ? "#E8794B" : "#D8603F")} />
                <rect x={w * 0.62} y={-h} width={w * 0.38} height={h} fill={dim(i % 2 ? "#D0623F" : "#BC4C39")} />
                {range(Math.floor(h / 44)).map((r) => (
                  <rect key={r} x={14} y={-h + 18 + r * 42} width={w - 28} height={15} rx={4} fill={day > 0.5 ? "#FFD98E" : "#FFC65C"} opacity={0.85} />
                ))}
              </g>
            );
          })}
        </g>
        {/* hai dòng sông */}
        <Ridge y={1072} amp={26} seed={9} n={6} color={dim("#F79C48")} />
        <g fill={dim("#25B9C9")}>
          <path d={ribbon([[352, 1046, 7], [392, 1066, 13], [330, 1090, 24], [214, 1112, 38], [236, 1146, 56], [120, 1190, 84], [-160, 1240, 130]])} />
          <path d={ribbon([[742, 1046, 7], [700, 1066, 13], [772, 1090, 24], [884, 1110, 38], [852, 1146, 56], [986, 1190, 84], [1260, 1236, 130]])} />
        </g>
        <g stroke={dim("#8FE9EA")} strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.85}>
          <path d="M214 1112Q250 1140 120 1190" strokeDasharray="26 26" strokeDashoffset={-t * 60} />
          <path d="M884 1110Q850 1140 986 1190" strokeDasharray="26 26" strokeDashoffset={-t * 60} />
        </g>
        <Ridge y={1196} amp={30} seed={21} n={5} color={dim("#E77436")} edge={dim("#F79C48")} />
        <Ridge y={1318} amp={16} seed={33} n={5} color={dim("#C94F30")} edge={dim("#E77436")} edgeW={14} />
        {/* đất nứt */}
        <g fill="none" stroke={dim("#8E3230")} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
          <path d="M-20 1470L120 1430L190 1500L330 1466L420 1540M190 1500L150 1610L250 1700M150 1610L20 1640M420 1540L390 1650L250 1700M390 1650L520 1720" />
          <path d="M1100 1440L980 1480L900 1420L760 1476L700 1580M980 1480L1010 1590L900 1660M700 1580L800 1650L900 1660M1010 1590L1110 1620M900 1660L880 1780L980 1860M700 1580L560 1610L520 1720L600 1830L880 1780" />
          <path d="M250 1700L230 1820L330 1900M600 1830L560 1930M20 1640L-20 1760M230 1820L60 1850" />
        </g>
        <g opacity={settle}>
          {[
            [96, 1392, 0.8],
            [586, 1398, 0.86],
            [700, 1376, 1.05],
            [838, 1396, 0.95],
            [970, 1378, 1.1],
          ].map(([x, y, s], i) => (
            <Wheat key={i} x={x} y={y} s={s} h={150} grow={0.72} wilt={0.62 + 0.3 * out(t, at("s03", "trồng"), at("s03", "trồng") + 0.4)} />
          ))}
        </g>
        {/* đám mây keo kiệt */}
        <g opacity={1 - gone} transform={`translate(${mix(1330, 640, cloudIn)} ${640 + wob(t, 0.5) * 8 - gone * 60}) scale(${1.28 * (1 + squeeze * 0.16) * (1 - gone * 0.5)} ${1.28 * (1 - squeeze * 0.2) * (1 - gone * 0.5)})`}>
          <Cloud x={0} y={0} color="#EFE3FF" shade="#C9B4F2">
            <Eyes y={-22} gap={78} s={0.95} look={face ? [-0.5, 1] : [-0.7, 0.9]} open={squeeze > 0.35 ? 0.12 : 1} brow={-15} browColor="#6B4FA8" />
            <Mouth y={20} s={0.8} kind={squeeze > 0.35 ? "wobble" : face ? "sad" : "o"} line="#4A2C86" />
            <ellipse cx={-76} cy={6} rx={16} ry={10} fill="#FF8FB1" opacity={0.6} />
            <ellipse cx={76} cy={6} rx={16} ry={10} fill="#FF8FB1" opacity={0.6} />
          </Cloud>
        </g>
        {t > rain + 0.16 && t < hit ? (
          <path
            transform={tr(mix(560, px, drop), mix(706, py - 12, drop), 0.32 * pop(t, rain + 0.14, 0.2))}
            d="M0 -142C34 -86 96 -30 96 36A96 96 0 0 1 -96 36C-96 -30 -34 -86 0 -142Z"
            fill={C.water}
          />
        ) : null}
        {t > a + 0.98 && t < a + 1.7 ? <Puff x={318} y={1340} p={clamp((t - a - 1.0) / 0.6)} color="#FFD58C" r={150} size={34} n={9} seed={12} /> : null}
        <Sumerian
          x={318}
          y={1352}
          s={1.02 * pop(t, a + 1.02, 0.4, 1.7)}
          t={t}
          seed={2}
          kind="hair"
          look={face ? [0.9, 0.5] : [0.8, -1]}
          brow={face ? -14 : -4}
          mouth={face ? "flat" : t > rain ? "o" : "smile"}
          headR={face ? 5 : -7}
          armR={[[150, -268], [mix(118, 150, out(t, a + 1.5, a + 1.9)), mix(-190, -316, out(t, a + 1.5, a + 1.9))]]}
          armL={[[-128, -230], [-104, -190]]}
          holdL={<Hoe r={-6} />}
        />
        {/* giọt nước chạm tay rồi bốc hơi mất */}
        {range(5).map((i) => {
          const p = clamp((t - hit) / 0.3);
          const g = -0.6 - i * 0.48;
          return p > 0 && p < 1 ? (
            <circle key={i} cx={px + Math.cos(g) * 60 * p} cy={py - 14 + Math.sin(g) * 60 * p + 50 * p * p} r={9 * (1 - p)} fill={C.water} />
          ) : null;
        })}
        {range(3).map((i) => {
          const p = clamp((t - hit - 0.12 - i * 0.1) / 0.6);
          return p > 0 && p < 1 ? (
            <path
              key={i}
              d={`M${px - 22 + i * 22} ${py - 30 - p * 80}q12 -16 0 -32t0 -32`}
              fill="none"
              stroke="#BFF3FF"
              strokeWidth={9}
              strokeLinecap="round"
              opacity={Math.sin(p * Math.PI)}
            />
          ) : null;
        })}
        <Dust t={t} n={18} seed={12} colors={["#FFF3C4", "#FFD27A"]} o={0.6 * day} rise={6} />
      </g>
      {/* đồng hồ thời gian */}
      <g transform={tr(mix(540, 226, settle), mix(300, 236, settle), mix(1.5, 0.94, settle) * pop(t, a + 0.06, 0.34))}>
        <Pill x={0} y={0} text={year > 0 ? `${year}` : `${-year} TCN`} size={76} width={400} bg="#7A2438" />
      </g>
    </g>
  );
};

// ───────────── Cảnh 4: đào kênh, nước chảy vào ruộng (nhìn chéo từ trên) ─────────────

const U = 92;
const V = 53;
const P = (u: number, v: number) => [540 + (u - v) * U, 470 + (u + v) * V] as const;
const poly = (p: ReadonlyArray<readonly [number, number]>) => p.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("") + "Z";

const PLOTS: ReadonlyArray<readonly [number, number, number, number, number]> = [
  // u0, u1, v0, v1, thứ tự được tưới
  [-0.05, 1.8, 2.0, 4.6, 0],
  [2.6, 5.0, 2.0, 4.4, 1],
  [-0.05, 1.8, -1.6, 1.0, 1],
  [2.6, 5.0, -1.4, 1.0, 2],
  [-0.05, 1.8, 5.0, 7.6, 3],
  [2.6, 5.0, 4.8, 7.2, 3],
  [5.8, 8.2, 2.0, 4.4, 4],
  [5.8, 8.2, -1.4, 1.0, 4],
  [5.8, 8.2, 4.8, 7.2, 5],
  [2.6, 5.0, 7.6, 10.0, 5],
  [5.8, 8.2, 7.6, 10.0, 6],
  [9.0, 11.4, 2.0, 4.4, 6],
  [9.0, 11.4, 4.8, 7.2, 7],
  [9.0, 11.4, 7.6, 10.0, 7],
  [2.6, 5.0, 10.4, 12.8, 6],
  [5.8, 8.2, 10.4, 12.8, 7],
  [9.0, 11.4, 10.4, 12.8, 8],
  [12.2, 14.6, 7.6, 10.0, 8],
  [12.2, 14.6, 4.8, 7.2, 8],
  [5.8, 8.2, 13.2, 15.6, 8],
  [9.0, 11.4, 13.2, 15.6, 9],
  [12.2, 14.6, 10.4, 12.8, 9],
];

const seg = (a: readonly [number, number], b: readonly [number, number]) => `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
const CANALS: ReadonlyArray<{ d: string; a: number; b: number; w: number }> = [
  { d: seg(P(-0.6, 1.5), P(12, 1.5)), a: 0, b: 1, w: 1 },
  { d: seg(P(2.2, 1.5), P(2.2, 10.5)), a: 0.24, b: 0.9, w: 0.8 },
  { d: seg(P(2.2, 1.5), P(2.2, -2.4)), a: 0.24, b: 0.66, w: 0.8 },
  { d: seg(P(5.4, 1.5), P(5.4, 14)), a: 0.48, b: 1, w: 0.8 },
  { d: seg(P(8.6, 1.5), P(8.6, 16)), a: 0.62, b: 1.1, w: 0.8 },
  { d: seg(P(11.8, 4), P(11.8, 14)), a: 0.76, b: 1.2, w: 0.8 },
  { d: seg(P(5.4, 1.5), P(5.4, -2.4)), a: 0.48, b: 0.84, w: 0.8 },
];

/** Góc vung cuốc: nhấc chậm, bổ nhanh; trả về [góc, vừa bổ trúng?] */
const swing = (t: number, t0: number, every: number) => {
  const p = (((t - t0) % every) + every) % every / every;
  return p < 0.62 ? mix(62, -46, io(p, 0, 0.62)) : mix(-46, 62, inn(p, 0.62, 1));
};

export const Canal: React.FC<{ t: number }> = ({ t }) => {
  const a = CUT.canal;
  const enter = io(t, a - 0.16, a + 0.3);
  const dig0 = at("s04", "đào") - 0.1;
  const flow0 = at("s04", "dẫn") - 0.02;
  const dig = (k: { a: number; b: number }) => io(t, mix(dig0, flow0 + 0.2, k.a), mix(dig0, flow0 + 0.2, k.b));
  const flow = (k: { a: number; b: number }) => clamp((t - mix(flow0, flow0 + 0.95, k.a)) / (0.95 * (k.b - k.a)));
  const dive = inn(t, CUT.city - 0.3, CUT.city + 0.06);
  const target = P(3.8, 3.2);
  const z = (1.0 + 0.06 * io(t, a, CUT.city)) * Math.pow(11, dive);
  const fx = mix(540, target[0], out(t, CUT.city - 0.5, CUT.city));
  const fy = mix(960, target[1], out(t, CUT.city - 0.5, CUT.city));
  const head = clamp((t - flow0) / 0.95);
  const lead = P(mix(-0.6, 8.6, head), 1.5);
  const river = (o: number) =>
    smooth(range(10).map((i) => { const q = P(o + 0.22 * Math.sin(i * 1.7), -7 + i * 2.4); return [q[0], q[1]] as const; }));
  const riverD = `${river(-0.55)}L${P(-2.5, 14.6).join(" ")}${smooth(range(10).map((i) => { const q = P(-2.6 + 0.2 * Math.sin(i * 1.3 + 1), 14.6 - i * 2.4); return [q[0], q[1]] as const; })).replace("M", "L")}Z`;
  const farmer = (x: number, y: number, s: number, seed: number, t0: number, flip = false) => {
    const sw = swing(t, t0, 0.34);
    const work = t < flow0 + 0.25;
    return (
      <g transform={`translate(0 ${(1 - pop(t, a + 0.12 + seed * 0.05, 0.36)) * 60})`} opacity={clamp((t - a - 0.05 - seed * 0.05) * 8)}>
        <Sumerian
          x={x}
          y={y}
          s={s}
          t={t}
          seed={seed}
          flip={flip}
          kind={(["hair", "beard", "bald"] as const)[seed % 3]}
          sash={["#F2415A", "#2BA8B8", "#8C5BFF"][seed % 3]}
          look={work ? [0.6, 0.9] : [0.7, 0.2]}
          brow={work ? 8 : -6}
          mouth={work ? "flat" : "grin"}
          r={work ? sw * 0.07 : 0}
          armR={work ? [[140, -250 + sw * 0.6], [118, -262 + sw * 1.05]] : [[140, -330], [120, -420]]}
          armL={work ? [[-40, -200], [70, -236 + sw * 0.9]] : [[-140, -330], [-120, -420]]}
          holdR={<Hoe r={work ? sw : -14} />}
        />
      </g>
    );
  };
  return (
    <g transform={`translate(0 ${(1 - enter) * 1980})`}>
      <clipPath id="canalIn">
        <rect x={-10} y={0} width={1100} height={1930} />
      </clipPath>
      <g clipPath={enter < 1 ? "url(#canalIn)" : undefined}>
      <g transform={cam(fx, fy, z)}>
        <Bg stops={[["#C94F30", 0], ["#E9853F", 0.2], ["#F7AE58", 0.55], ["#FFC873", 1]]} />
        {/* gân cát */}
        <g fill="none" stroke="#FFD58C" strokeWidth={9} strokeLinecap="round" opacity={0.55}>
          {range(16).map((i) => {
            const x = rr(i + 3, -40, 1060);
            const y = rr(i + 23, 1000, 1880);
            return <path key={i} d={`M${x} ${y}q24 -14 48 0t48 0`} />;
          })}
        </g>
        <path d={riverD} fill="#E07A38" transform="translate(0 16)" />
        <path d={riverD} fill="#23B4CE" />
        <path d={river(-1.0)} fill="none" stroke="#7FE6EE" strokeWidth={11} strokeLinecap="round" strokeDasharray="70 60" strokeDashoffset={t * 170} opacity={0.8} />
        <path d={river(-1.8)} fill="none" stroke="#7FE6EE" strokeWidth={9} strokeLinecap="round" strokeDasharray="44 84" strokeDashoffset={t * 150} opacity={0.6} />
        {/* thửa ruộng */}
        {PLOTS.map(([u0, u1, v0, v1, k], i) => {
          const g0 = flow0 + 0.22 + k * 0.105;
          const g = out(t, g0, g0 + 0.3);
          const bounce = 1 + 0.07 * shake(t, g0, 1, 3, 7);
          const c = P((u0 + u1) / 2, (v0 + v1) / 2);
          const box = [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)];
          return (
            <g key={i} transform={`translate(${c[0]} ${c[1]}) scale(${bounce}) translate(${-c[0]} ${-c[1]})`}>
              <path d={poly(box)} transform="translate(0 20)" fill={lerpColor("#A44A2E", "#2E8C4A", g)} strokeLinejoin="round" stroke={lerpColor("#A44A2E", "#2E8C4A", g)} strokeWidth={16} />
              <path d={poly(box)} fill={lerpColor("#D9793F", "#6CC644", g)} strokeLinejoin="round" stroke={lerpColor("#D9793F", "#6CC644", g)} strokeWidth={16} />
              {range(5).map((r) =>
                range(6).map((q) => {
                  const w = P(mix(u0, u1, (q + 0.5) / 6), mix(v0, v1, (r + 0.5) / 5));
                  const s = pop(t, g0 + 0.05 + rnd(i * 31 + r * 7 + q) * 0.22, 0.3);
                  return s > 0 ? (
                    <path
                      key={`${r}-${q}`}
                      transform={tr(w[0], w[1] + 4, s)}
                      d="M0 0Q-18 -10 -20 -32Q-4 -26 0 -8Q4 -30 20 -36Q20 -12 0 0Z"
                      fill={(r + q) % 2 ? "#B7EC63" : "#93DB4C"}
                    />
                  ) : (
                    <ellipse key={`${r}-${q}`} cx={w[0]} cy={w[1]} rx={9} ry={5} fill="#B95C36" />
                  );
                }),
              )}
            </g>
          );
        })}
        {/* rãnh kênh rồi tới nước */}
        <g fill="none" strokeLinecap="round">
          {CANALS.map((k, i) => (
            <path key={`d${i}`} d={k.d} stroke="#8C3A2C" strokeWidth={56 * k.w} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - dig(k)} opacity={dig(k) > 0.001 ? 1 : 0} />
          ))}
          {CANALS.map((k, i) => (
            <path key={`w${i}`} d={k.d} stroke="#23B4CE" strokeWidth={36 * k.w} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - flow(k)} opacity={flow(k) > 0.001 ? 1 : 0} />
          ))}
          {CANALS.map((k, i) =>
            flow(k) >= 1 ? <path key={`h${i}`} d={k.d} stroke="#9BEFF4" strokeWidth={7} strokeDasharray="38 52" strokeDashoffset={-t * 190} opacity={0.8} /> : null,
          )}
        </g>
        {/* bụi đất theo nhịp cuốc */}
        {range(3).map((i) => {
          const spots = [P(1.2, 1.4), P(2.3, 4.4), P(5.5, 3.6)];
          const p = (((t - dig0 - i * 0.11) % 0.34) + 0.34) % 0.34 / 0.34;
          return t > dig0 && t < flow0 + 0.1 ? <Puff key={i} x={spots[i][0]} y={spots[i][1]} p={p} color="#FFD58C" r={86} size={22} n={7} seed={i + 3} /> : null;
        })}
        {farmer(410, 560, 0.62, 0, dig0)}
        {farmer(224, 846, 0.56, 1, dig0 + 0.11)}
        {farmer(690, 944, 0.56, 2, dig0 + 0.2)}
        <Palm x={930} y={330} s={0.62} t={t} seed={1} />
        <Palm x={1020} y={392} s={0.46} t={t} seed={4} />
        <Palm x={44} y={1480} s={0.62} t={t} seed={6} />
        <House x={120} y={1660} w={150} h={112} seed={5} />
        <House x={250} y={1720} w={130} h={96} seed={3} />
        <Palm x={352} y={1770} s={0.56} t={t} seed={7} />
        {/* giọt nước dẫn đầu dòng chảy */}
        {head > 0 && head < 1 ? <WaterDrop x={lead[0]} y={lead[1] - 40} s={0.5 * pop(t, flow0, 0.2)} t={t} mouth="grin" look={[0.7, 0.4]} r={10} armL={[-110, -40]} armR={[110, -50]} /> : null}
      </g>
      </g>
      <rect x={-20} y={-20} width={1120} height={1960} fill="#7ED04B" opacity={inn(t, CUT.city - 0.1, CUT.city + 0.04)} />
    </g>
  );
};

// ───────────── Cảnh 5: lúa mọc, rồi thành phố mọc ─────────────

export const City: React.FC<{ t: number }> = ({ t }) => {
  const a = CUT.city;
  const rise = out(t, a - 0.02, a + 0.55);
  const c0 = at("s05", "Rồi") - 0.04;
  const c1 = at("s05", "thành");
  const hill = mix(-260, 0, rise);
  const push = 1 + 0.06 * io(t, a + 0.3, CUT.river + 0.2);
  const jump = (o: number) => Math.abs(Math.sin((t - o) * 7.5)) * 46 * clamp((t - o) * 4);
  const g = [pop(t, c0 + 0.12, 0.34), pop(t, c0 + 0.28, 0.34), pop(t, c0 + 0.44, 0.34), pop(t, c0 + 0.62, 0.36, 2.6)] as const;
  const stalk = (i: number, x: number, y: number, h: number, s = 1) => {
    const d = a + 0.06 + rnd(i * 5) * 0.34;
    const p = pop(t, d, 0.52, 1.4);
    return p > 0 ? <Wheat key={i} x={x} y={y} s={s} h={h} grow={p} bend={0.12 + wob(t, 0.32, i) * 0.07 + (rnd(i) - 0.5) * 0.16} leaf="#4FAE46" /> : null;
  };
  return (
    <g transform={cam(540, mix(960, 975, push - 1), push)}>
      <Bg stops={[["#27A9BF", 0], ["#7FD9C4", 0.26], ["#FFF0B0", 0.5], ["#FFD27A", 0.64]]} />
      <Rays x={540} y={640} n={14} color="#FFFBE0" o={0.22} rot={t * 7} />
      <circle cx={540} cy={640} r={330} fill="#FFF6CF" opacity={0.3} />
      <circle cx={540} cy={640} r={250} fill="#FFF0B8" />
      <Cloud x={180} y={420 - t * 0} s={0.7} color="#FFF3D6" shade="#FFDDA8" />
      <Cloud x={930} y={560} s={0.6} color="#FFF3D6" shade="#FFDDA8" />
      <Ridge y={1130} amp={26} seed={14} n={6} color="#F2B45C" edge="#FFCF80" />
      <g>
        <Palm x={96} y={1180} s={0.86 * pop(t, c0 + 0.2, 0.4)} t={t} seed={3} />
        <Palm x={992} y={1180} s={0.92 * pop(t, c0 + 0.3, 0.4)} t={t} seed={9} />
        <House x={148} y={1206} w={170} h={150} grow={pop(t, c0 + 0.06, 0.34)} seed={2} />
        <House x={944} y={1206} w={180} h={170} grow={pop(t, c0 + 0.16, 0.34)} seed={4} />
        <Ziggurat x={540} y={1206} s={1.16} grow={g} />
        <House x={262} y={1226} w={120} h={96} grow={pop(t, c0 + 0.26, 0.34)} seed={12} />
        <House x={826} y={1226} w={128} h={104} grow={pop(t, c0 + 0.3, 0.34)} seed={14} />
        <House x={44} y={1236} w={150} h={112} grow={pop(t, c0 + 0.34, 0.34)} seed={6} />
        <House x={1040} y={1236} w={150} h={122} grow={pop(t, c0 + 0.4, 0.34)} seed={8} />
        {/* cờ */}
        {[-262, 262].map((dx, i) => {
          const p = pop(t, c0 + 0.7 + i * 0.08, 0.3);
          return (
            <g key={dx} transform={`translate(${540 + dx} 1034) scale(${p})`}>
              <path d="M0 0V-150" stroke="#8A4A32" strokeWidth={9} strokeLinecap="round" />
              <path d={`M4 -148Q34 ${-160 + wob(t, 1.4, i) * 8} 62 -144T112 -138L96 -116L110 -92Q80 ${-90 + wob(t, 1.4, i + 1) * 8} 56 -98T4 -92Z`} fill={i ? "#F2415A" : "#2BA8B8"} />
            </g>
          );
        })}
      </g>
      {t > c0 + 0.1 && t < c0 + 1 ? (
        <>
          <Puff x={300} y={1200} p={clamp((t - c0 - 0.1) / 0.6)} color="#FFE3AE" r={260} size={50} />
          <Puff x={780} y={1200} p={clamp((t - c0 - 0.16) / 0.6)} color="#FFE3AE" r={260} size={50} seed={9} />
        </>
      ) : null}
      {/* đồng lúa tiền cảnh: lúc đầu phủ kín khung, rồi hạ xuống */}
      <g transform={`translate(0 ${hill * 5})`}>
        <Ridge y={1262} amp={14} seed={51} n={6} color="#4FAE46" edge="#8BD94F" edgeW={14} />
        {[0, 1].map((k) => (
          <Sumerian
            key={k}
            x={k ? 838 : 246}
            y={1296 - jump(c1 + 0.12 + k * 0.16)}
            s={0.6 * pop(t, c1 - 0.06 + k * 0.1, 0.36, 2)}
            t={t}
            seed={k + 3}
            kind={k ? "bun" : "beard"}
            sash={k ? "#8C5BFF" : "#F2415A"}
            mouth="grin"
            look={[k ? -0.6 : 0.6, -0.8]}
            brow={-8}
            armL={[[-150, -330], [-118, -430]]}
            armR={[[150, -330], [118, -430]]}
          />
        ))}
        {range(17).map((i) => stalk(i + 40, -6 + i * 68 + rr(i, -12, 12), 1420 + rnd(i + 9) * 24, 190 + rnd(i + 2) * 64, 0.92))}
        <Ridge y={1420} amp={10} seed={61} n={7} color="#7ED04B" />
        {range(12).map((i) => stalk(i + 70, -20 + i * 102 + rr(i + 5, -18, 18), 1600, 176 + (i < 2 || i > 9 ? 190 : 0) + rnd(i + 1) * 46, 1.34))}
        <Ridge y={1566} amp={8} seed={71} n={7} color="#4FAE46" edge="#8BD94F" edgeW={12} />
        <rect x={-600} y={1640} width={2300} height={34} rx={16} fill="#8C3A2C" />
        <path d={waterPath(t, 1672, 5)} fill="#23B4CE" />
        <g stroke="#9BEFF4" strokeWidth={9} strokeLinecap="round" opacity={0.8}>
          <path d="M-80 1716H1200" strokeDasharray="90 120" strokeDashoffset={-t * 150} />
          <path d="M-80 1776H1200" strokeDasharray="60 170" strokeDashoffset={-t * 190} />
          <path d="M-80 1846H1200" strokeDasharray="110 140" strokeDashoffset={-t * 130} />
        </g>
      </g>
      <Dust t={t} n={20} seed={31} colors={["#FFFBE0", "#FFE08A"]} o={0.8} rise={26} />
      {keys(t, [[c0 + 0.6, 0], [c0 + 0.8, 1], [c0 + 1.3, 0]]) > 0
        ? range(6).map((i) => (
            <Sparkle key={i} x={540 + (i - 2.5) * 120} y={600 + Math.abs(i - 2.5) * 70} r={34 * Math.sin(clamp((t - c0 - 0.6 - i * 0.05) / 0.5) * Math.PI)} color="#FFFBE0" />
          ))
        : null}
      <Shadow x={540} y={1210} rx={420} ry={14} color="#8A4A32" o={0.18 * g[0]} />
      <Glow x={LAMP.x} y={640} r={420} color="#FFF6CF" o={0.35} />
    </g>
  );
};
