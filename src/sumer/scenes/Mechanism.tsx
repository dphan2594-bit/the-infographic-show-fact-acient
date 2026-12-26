import React from "react";
import { CUT, at } from "../beats";
import { Grain, SaltCube, Sumerian, WaterDrop } from "../characters";
import { cam, clamp, inn, io, keys, lerpColor, lin, mix, out, pop, range, rnd, rr, shake, spr, tr, wob } from "../motion";
import { Bg, Dust, Glow, Pill, Puff, Rays, Ridge, Shadow, Source, Sparkle, Txt, smooth, waterPath } from "../primitives";
import { SaltBag, Wheat } from "../props";
import { C } from "../theme";

const LITE = { color: "#5FDBFF", dark: "#2AA9EC", lite: "#CFF7FF" } as const;

const Bubbles: React.FC<{ t: number; n?: number; seed?: number; o?: number; w?: number; h?: number }> = ({ t, n = 24, seed = 1, o = 0.55, w = 1080, h = 1920 }) => (
  <g fill="none" stroke="#BDF3FF" opacity={o}>
    {range(n).map((i) => {
      const r = rr(i + seed, 5, 17);
      const y = (((rnd(i + seed * 3) * h - t * rr(i + 9, 60, 150)) % h) + h) % h;
      const x = rnd(i * 3 + seed) * w + wob(t, 0.5, i) * 12;
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={r} strokeWidth={3.4} />
          <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.2} fill="#BDF3FF" stroke="none" />
        </g>
      );
    })}
  </g>
);

// ───────────── Cảnh 6a: dưới lòng sông, mỗi giọt nước cõng vài hạt muối ─────────────

const Fish: React.FC<{ x: number; y: number; s: number; t: number; c: string; d: string }> = ({ x, y, s, t, c, d }) => (
  <g transform={tr(x, y + wob(t, 0.6, x) * 10, s)}>
    <path d={`M-70 0L-116 ${-34 + wob(t, 2.4) * 8}L-104 0L-116 ${34 + wob(t, 2.4) * 8}Z`} fill={d} />
    <path d="M-84 0Q-30 -52 40 -34Q88 -16 92 4Q80 34 26 40Q-36 44 -84 0Z" fill={c} />
    <path d="M-84 0Q-30 24 40 20Q80 16 92 4Q80 34 26 40Q-36 44 -84 0Z" fill={d} />
    <circle cx={54} cy={-6} r={13} fill="#FFFFFF" />
    <circle cx={57} cy={-5} r={7} fill={C.ink} />
  </g>
);

export const River: React.FC<{ t: number }> = ({ t }) => {
  const a = CUT.river;
  const salt = at("s06", "muối");
  const hot = pop(t, salt - 0.05, 0.34, 2.4);
  const z = 1 + 0.07 * io(t, a, CUT.drink) + 0.1 * io(t, salt - 0.1, salt + 0.4);
  const swim = (x: number, y: number, k: number) => [x + wob(t, 0.35, k) * 22, y + wob(t, 0.47, k * 2) * 20] as const;
  const crew: ReadonlyArray<readonly [number, number, number, number]> = [
    [178, 392, 0.6, 2],
    [918, 356, 0.56, 2],
    [186, 1120, 0.86, 3],
    [896, 1064, 0.92, 3],
  ];
  const main = swim(540, 850, 1);
  return (
    <g transform={cam(540, mix(960, 900, io(t, salt - 0.1, salt + 0.4)), z)}>
      <Bg
        stops={[
          ["#1FA3D8", 0],
          ["#126DB8", 0.3],
          ["#0D3F8C", 0.62],
          ["#0A2462", 1],
        ]}
      />
      <g fill="#9BEBFF" opacity={0.13}>
        <path d="M120 -200L-420 1900H-60L300 -200Z" />
        <path d="M460 -200L180 1900H620L640 -200Z" />
        <path d="M820 -200L860 1900H1300L1010 -200Z" />
      </g>
      <Fish x={mix(-200, 1300, lin(t, a, a + 4.6))} y={610} s={0.86} t={t} c="#1C5FB0" d="#174F9B" />
      <Fish x={mix(-420, 900, lin(t, a, a + 4.6))} y={1290} s={0.62} t={t} c="#174F9B" d="#123F86" />
      <Ridge y={1560} amp={40} seed={5} n={6} color="#0D2F74" />
      <g fill="none" stroke="#114089" strokeWidth={24} strokeLinecap="round">
        {range(7).map((i) => {
          const x = [70, 140, 214, 800, 880, 960, 1040][i];
          const h = rr(i + 4, 240, 470);
          return <path key={i} d={`M${x} 1640Q${x + 34 * wob(t, 0.32, i)} ${1640 - h * 0.5} ${x + 60 * wob(t, 0.32, i + 0.8)} ${1640 - h}`} />;
        })}
      </g>
      <Ridge y={1662} amp={26} seed={8} n={6} color="#081D54" />
      {range(12).map((i) => (
        <ellipse key={i} cx={rr(i + 2, 0, 1080)} cy={rr(i + 12, 1730, 1900)} rx={rr(i + 22, 18, 46)} ry={rr(i + 32, 12, 24)} fill="#0D2F74" />
      ))}
      <Bubbles t={t} />
      {crew.map(([x, y, s, load], i) => {
        const p = swim(x, y, i + 3);
        return <WaterDrop key={i} x={p[0]} y={p[1]} s={s * pop(t, a + 0.16 + i * 0.09, 0.4)} t={t} seed={i + 1} load={load} mouth={i % 2 ? "smile" : "grin"} look={[0.5, -0.2]} r={wob(t, 0.3, i) * 5} {...LITE} />;
      })}
      <Glow x={main[0]} y={main[1] - 330} r={430} color="#FFFFFF" o={0.5 * hot} />
      <Rays x={main[0]} y={main[1] - 330} n={12} r={520} color="#FFFFFF" o={0.14 * hot} rot={t * 24} />
      <WaterDrop
        x={main[0]}
        y={main[1]}
        s={1.62 * pop(t, a + 0.1, 0.42)}
        t={t}
        load={5}
        mouth="grin"
        look={[0, t > salt - 0.2 ? -1 : 0]}
        r={wob(t, 0.28) * 3}
        {...LITE}
      />
      {hot > 0.02 ? (
        <g>
          {range(7).map((i) => (
            <Sparkle key={i} x={main[0] + (i - 3) * 92} y={main[1] - 400 - (3 - Math.abs(i - 3)) * 26} r={26 * Math.sin(clamp((t - salt - i * 0.03) / 0.6) * Math.PI)} color="#FFFFFF" />
          ))}
        </g>
      ) : null}
    </g>
  );
};

// ───────────── Cảnh 6b: uống mà không nhận ra ─────────────

export const LENS = { x: 742, y: 560, r: 232 };

export const Drink: React.FC<{ t: number }> = ({ t }) => {
  const a = CUT.drink;
  const sip = at("s06", "uống") - 0.08;
  const yum = at("s06", "không") - 0.02;
  const lift = io(t, a + 0.1, sip);
  const drinking = t > sip && t < yum + 0.12;
  const hush = pop(t, yum + 0.1, 0.36);
  const cup = (
    <g transform={`rotate(${mix(0, -38, io(t, sip - 0.1, sip + 0.14)) + mix(0, 38, io(t, yum + 0.05, yum + 0.3))}) translate(-26 -10)`}>
      <path d="M-52 -62H52L40 40Q36 52 20 52H-20Q-36 52 -40 40Z" fill="#F2A35E" />
      <path d="M18 -62H52L40 40Q36 52 20 52H4Q22 0 18 -62Z" fill="#CC6F42" />
      <rect x={-58} y={-74} width={116} height={22} rx={11} fill="#FFC98A" />
      <path d="M-46 -22L-28 -6L-10 -22L8 -6L26 -22L44 -8" fill="none" stroke="#A9523A" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
  return (
    <g>
      <Bg stops={[["#07304F", 0], ["#0C5E7C", 0.45], ["#1FA095", 0.8], ["#59CBA0", 1]]} />
      <Rays x={380} y={900} n={11} color="#8FF0DE" o={0.09} rot={t * 6} />
      <Dust t={t} n={24} seed={17} colors={["#8FF0DE", "#5FDBFF"]} o={0.5} />
      <Ridge y={1500} amp={30} seed={3} n={5} color="#0B4A63" />
      <Ridge y={1640} amp={22} seed={13} n={5} color="#083650" />
      <Sumerian
        x={360}
        y={1690}
        s={2.02 * (0.9 + 0.1 * pop(t, a + 0.02, 0.4))}
        t={t}
        seed={1}
        kind="hair"
        sash="#F2A03D"
        look={drinking ? [0.4, 0.6] : t > yum ? [0.1, -0.2] : [0.6, 0.4]}
        brow={-6}
        mouth={drinking ? "none" : t > yum ? "grin" : "smile"}
        headR={drinking ? -7 : 0}
        headY={drinking ? wob(t, 3.4) * 4 : 0}
        armR={[[mix(150, 142, lift), mix(-190, -270, lift)], [mix(110, 56, lift) + (t > yum ? 44 * out(t, yum, yum + 0.3) : 0), mix(-180, -322, lift) + (t > yum ? 60 * out(t, yum, yum + 0.3) : 0)]]}
        holdR={cup}
        armL={[[-138, -236], [t > yum ? -112 : -96, t > yum ? -300 : -170]]}
        holdL={t > yum ? <g transform={`translate(0 -14) scale(${pop(t, yum, 0.3)})`}><path d="M-2 0V-34" stroke={C.skinB} strokeWidth={18} strokeLinecap="round" /></g> : null}
      />
      {/* ống soi: bên trong cốc nước */}
      <g>
        <path d={`M${LENS.x - 150} ${LENS.y + 160}L${470} ${1000}`} stroke="#5FDBFF" strokeWidth={8} strokeDasharray="2 22" strokeLinecap="round" opacity={out(t, a + 0.4, a + 0.7)} />
        <circle cx={LENS.x + 6} cy={LENS.y + 18} r={LENS.r + 24} fill="#041C33" opacity={0.35} />
        <circle cx={LENS.x} cy={LENS.y} r={LENS.r + 22} fill="#FFD27A" />
        <circle cx={LENS.x} cy={LENS.y} r={LENS.r} fill="#126DB8" />
        <clipPath id="lensClip">
          <circle cx={LENS.x} cy={LENS.y} r={LENS.r} />
        </clipPath>
        <g clipPath="url(#lensClip)">
          <circle cx={LENS.x - 60} cy={LENS.y - 90} r={280} fill="#1C8FD0" />
          <g transform={`translate(${LENS.x - 260} ${LENS.y - 260}) scale(0.5)`}>
            <Bubbles t={t} n={14} seed={6} o={0.8} />
          </g>
          <SaltCube
            x={LENS.x - 24}
            y={LENS.y + 22 + wob(t, 0.5) * 8}
            s={0.92 * pop(t, a + 0.24, 0.4)}
            t={t}
            seed={4}
            mood="sly"
            look={[-0.7, 0.4]}
            r={wob(t, 0.4) * 5}
            armL={[mix(-128, -30, hush), mix(62, 66, hush)]}
          />
          <Grain x={LENS.x + 142} y={LENS.y - 96 + wob(t, 0.6, 1) * 8} s={2} r={wob(t, 0.3) * 20} />
          <Grain x={LENS.x - 168} y={LENS.y - 60 + wob(t, 0.5, 2) * 8} s={1.6} r={wob(t, 0.35, 2) * 24} />
        </g>
        <path d={`M${LENS.x - 168} ${LENS.y - 108}A${LENS.r - 32} ${LENS.r - 32} 0 0 1 ${LENS.x - 66} ${LENS.y - 188}`} fill="none" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" opacity={0.5} />
      </g>
      <Pill x={LENS.x - 6} y={LENS.y + LENS.r + 34} s={pop(t, a + 0.5, 0.36)} text="≈ 0,5 g muối / lít" size={48} bg="#07243D" width={446} />
      <Source p={out(t, a + 0.6, a + 0.95) * (1 - inn(t, CUT.sun - 0.2, CUT.sun))} text="Sông Euphrates, số đo năm 1955" bg="#04182B" />
    </g>
  );
};

// ───────────── Cảnh 7 + 8: một thế giới dọc, từ mặt trời xuống nước ngầm ─────────────

const SURF = 1130;
const CREW: ReadonlyArray<readonly [number, number, number]> = [
  // x, lệch giờ, cỡ
  [196, 0.0, 0.62],
  [402, 0.16, 0.78],
  [650, 0.06, 0.86],
  [872, 0.22, 0.66],
];

const DEEP: ReadonlyArray<readonly [number, number, number]> = [
  // muối cũ nằm sâu trong đất: x, y, cỡ
  [150, 1830, 0.46],
  [330, 1990, 0.54],
  [520, 1790, 0.5],
  [712, 1960, 0.56],
  [902, 1820, 0.48],
  [236, 2150, 0.42],
  [612, 2170, 0.46],
  [980, 2130, 0.42],
];

const GROUND_END = CUT.block + 0.5;

export const Earth: React.FC<{ t: number; bare?: boolean }> = ({ t: raw, bare = false }) => {
  const t = Math.min(raw, GROUND_END);
  const a = CUT.sun;
  const g = CUT.ground;
  const stay = at("s07", "Muối");
  const pull0 = at("s07", "kéo") - 0.1;
  const pan = io(t, g - 0.12, g + 0.46);
  const camY = mix(960, 1530, pan) + 14 * io(t, g + 0.6, CUT.block);

  const rise1 = at("s08", "nước") - 0.05;
  const rise2 = at("s08", "kéo") - 0.05;
  const crust0 = at("s08", "trồi");
  const level = keys(t, [
    [g + 0.2, 2140],
    [g + 0.62, 2070],
    [rise1, 2030],
    [rise1 + 0.4, 1870],
    [rise1 + 0.55, 1890],
    [rise1 + 0.95, 1700],
    [rise2, 1690],
    [rise2 + 0.6, 1440],
    [crust0 + 0.45, 1196],
  ]);
  const crust = out(t, crust0 + 0.12, crust0 + 0.95);
  const wilt = io(t, crust0 + 0.2, crust0 + 1.0);
  const heat = 1 + 0.03 * wob(t, 0.8);
  const pour = clamp((t - g - 0.1) / 0.2) * (1 - clamp((t - rise2) / 0.3));
  const soilTop = smooth(range(9).map((i) => [-200 + i * 185, SURF + (i % 2 ? 7 : -5)] as const));
  return (
    <g transform={cam(540, camY, 1)}>
      <Bg stops={[["#06324F", 0], ["#0E6E86", 0.3], ["#3DB3A4", 0.52], ["#8FDDB0", 0.6]]} h={2000} />
      <Rays x={540} y={250} n={16} color="#FFE08A" o={0.17} rot={t * 9} />
      <Glow x={540} y={250} r={820} color="#FFC65C" o={0.5} />
      {/* mặt trời */}
      <g transform={`translate(540 250) scale(${heat * (0.7 + 0.3 * pop(t, a + 0.06, 0.4))})`}>
        <circle r={262} fill="#FFD75E" opacity={0.25} />
        {range(12).map((i) => (
          <path key={i} transform={`rotate(${i * 30 + t * 16})`} d="M-26 -196L0 -272L26 -196Z" fill="#FFB52E" />
        ))}
        <circle r={186} fill="#FFD75E" />
        <path d="M60 -176A186 186 0 0 1 60 176A220 220 0 0 0 60 -176Z" fill="#FFB52E" />
        <g transform="translate(-6 6) scale(1.5)">
          {[-1, 1].map((k) => (
            <g key={k} transform={`translate(${k * 38} -6)`}>
              <ellipse rx={20} ry={25} fill="#FFFFFF" />
              <circle cx={0} cy={9} r={13} fill="#7A2438" />
              <circle cx={-5} cy={4} r={5} fill="#FFFFFF" />
              <circle cx={5} cy={14} r={2.6} fill="#FFFFFF" />
              <rect x={-24} y={-44} width={48} height={13} rx={6.5} fill="#C9572E" transform={`rotate(${-k * 12} 0 -38)`} />
            </g>
          ))}
          <path d="M-26 40Q0 58 26 40" fill="none" stroke="#7A2438" strokeWidth={8} strokeLinecap="round" />
          <ellipse cx={-70} cy={30} rx={15} ry={9} fill="#FF7A4B" opacity={0.7} />
          <ellipse cx={70} cy={30} rx={15} ry={9} fill="#FF7A4B" opacity={0.7} />
        </g>
      </g>
      {/* tia nắng như sợi dây kéo nước lên */}
      {CREW.map(([x, d], i) => {
        const p = out(t, pull0 + d - 0.2, pull0 + d + 0.12) * (1 - inn(t, stay, stay + 0.3));
        return (
          <path
            key={i}
            d={`M${mix(540, x, 0.18)} 440L${x} ${mix(440, SURF - 60, p)}`}
            stroke="#FFE08A"
            strokeWidth={10}
            strokeLinecap="round"
            strokeDasharray="26 30"
            strokeDashoffset={t * 330}
            opacity={0.85 * p}
          />
        );
      })}
      <Ridge y={1040} amp={26} seed={6} n={6} color="#2C9C8E" />
      <Ridge y={1096} amp={16} seed={16} n={6} color="#1F7F7C" />

      {/* đất nhiều tầng */}
      <path d={`${soilTop}L1400 3600H-300Z`} fill="#8E4C3C" />
      <path d={`M-300 1316Q60 1284 300 1318T760 1306T1400 1320V3600H-300Z`} fill="#6E3546" />
      <path d={`M-300 1664Q80 1700 340 1660T820 1682T1400 1656V3600H-300Z`} fill="#4F264D" />
      <path d={`M-300 2150Q120 2110 420 2156T900 2140T1400 2160V3600H-300Z`} fill="#361A45" />
      {range(46).map((i) => {
        const y = rr(i + 80, SURF + 70, 2560);
        const c = y < 1310 ? "#A65F48" : y < 1660 ? "#854455" : y < 2140 ? "#64335F" : "#472655";
        return <ellipse key={i} cx={rr(i + 180, 0, 1080)} cy={y} rx={rr(i + 280, 10, 32)} ry={rr(i + 380, 7, 17)} fill={c} />;
      })}
      {/* rễ lúa */}
      <g fill="none" stroke="#D9A07A" strokeLinecap="round" opacity={0.85}>
        {[84, 236, 838, 996].map((x, i) => (
          <g key={x}>
            <path d={`M${x} ${SURF}q-10 60 8 120t-14 ${90 + i * 12}`} strokeWidth={9} />
            <path d={`M${x} ${SURF + 50}q-40 30 -48 86M${x + 4} ${SURF + 70}q40 30 46 92M${x + 4} ${SURF + 130}q-34 24 -36 66`} strokeWidth={6} />
          </g>
        ))}
      </g>

      {/* nước ngầm dâng */}
      <path d={waterPath(t, level, 13, -300, 1380, 3600, 0.5, 0.013)} fill="#1B9BE0" opacity={0.62} />
      <path d={waterPath(t, level + 60, 11, -300, 1380, 3600, 0.4, 0.011)} fill="#0F6FC4" opacity={0.42} />
      <path d={waterPath(t, level, 13, -300, 1380, level + 13, 0.5, 0.013)} fill="#9BEFF4" opacity={0.5} />
      {range(54).map((i) => {
        const y0 = rr(i + 510, 1230, 2560);
        const y = y0 - ((t * rr(i + 540, 20, 60)) % 120) + wob(t, 0.4, i) * 7;
        const on = clamp((y - level - 24) / 60);
        return on > 0 && t > g ? <Grain key={i} x={rr(i + 570, 10, 1070) + wob(t, 0.3, i * 2) * 14} y={y} s={rr(i + 600, 0.55, 1.15)} r={rnd(i) * 90 + t * 30} o={0.82 * on} /> : null;
      })}
      {/* nước tưới ngấm xuống */}
      {pour > 0
        ? range(26).map((i) => {
            const ph = ((t * 1.5 + rnd(i * 3)) % 1 + 1) % 1;
            const x = rr(i + 61, 260, 840);
            const y = mix(SURF + 10, Math.max(SURF + 60, level), ph);
            return (
              <path key={i} transform={tr(x + Math.sin(ph * 9 + i) * 9, y, 0.17 * pour * (1 - ph * 0.3))} d="M0 -142C34 -86 96 -30 96 36A96 96 0 0 1 -96 36C-96 -30 -34 -86 0 -142Z" fill="#5FDBFF" />
            );
          })
        : null}
      {/* muối cũ thức dậy khi nước chạm tới */}
      {DEEP.map(([x, y, s], i) => {
        const wake = clamp((y - 40 - level) / 90);
        const carried = level - 26 + rnd(i) * 70;
        const top = SURF - 6 - s * 120;
        const up = pop(t, crust0 + 0.22 + i * 0.07, 0.36, 2);
        const yy = up > 0 ? mix(Math.min(y, carried), top, up) : Math.min(y, carried);
        const xx = mix(x, 110 + i * 124, io(t, rise2, crust0 + 0.4));
        return (
          <SaltCube
            key={i}
            x={xx + wob(t, 0.6, i) * 6 * wake}
            y={yy + wob(t, 0.8, i * 2) * 8 * wake * (1 - clamp(up))}
            s={s}
            t={t}
            seed={i}
            mood={wake > 0.4 ? "evil" : "sleep"}
            r={wob(t, 0.5, i) * 8 * wake * (1 - clamp(up))}
            limbs={wake > 0.4}
            armL={[-140, mix(62, -56, wake)]}
            armR={[160, mix(40, -70, wake)]}
          />
        );
      })}

      {/* cây trên ruộng */}
      {[84, 160, 236, 838, 918, 996].map((x, i) => (
        <Wheat key={x} x={x} y={SURF + 6} s={1.02} h={196 + rnd(i) * 40} bend={0.1 + wob(t, 0.3, i) * 0.05} wilt={wilt * (0.75 + rnd(i) * 0.25)} leaf="#4FAE46" />
      ))}
      {/* vũng nước tưới */}
      <ellipse cx={540} cy={SURF + 6} rx={mix(250, 60, io(t, pull0, stay))} ry={mix(20, 5, io(t, pull0, stay))} fill="#23B4CE" opacity={1 - io(t, stay - 0.2, stay + 0.1)} />
      {/* người tưới */}
      <g opacity={clamp((t - g + 0.1) * 6)}>
        <Sumerian
          x={540}
          y={SURF + 4}
          s={0.66}
          t={t}
          seed={3}
          kind="bun"
          sash="#F2415A"
          look={wilt > 0.3 ? [-0.6, 0.9] : [0.6, 0.8]}
          brow={wilt > 0.3 ? -16 : 0}
          mouth={wilt > 0.3 ? "o" : "smile"}
          armR={wilt > 0.3 ? [[150, -300], [106, -372]] : [[150, -270], [150, -238]]}
          armL={wilt > 0.3 ? [[-150, -300], [-106, -372]] : [[-20, -210], [110, -236]]}
          holdR={
            wilt > 0.3 ? null : (
              <g transform="rotate(64)">
                <path d="M-44 -60H44L60 -10Q62 50 26 66H-26Q-62 50 -60 -10Z" fill="#F2A35E" />
                <path d="M14 -60H44L60 -10Q62 50 26 66H4Q34 10 14 -60Z" fill="#CC6F42" />
                <rect x={-50} y={-76} width={100} height={22} rx={10} fill="#FFC98A" />
              </g>
            )
          }
        />
        {pour > 0 && wilt < 0.3 ? <path d={`M690 ${SURF - 150}Q738 ${SURF - 130} 742 ${SURF + 4}`} fill="none" stroke="#5FDBFF" strokeWidth={22 * pour} strokeLinecap="round" /> : null}
      </g>

      {/* giọt nước có cánh bay về phía mặt trời, trút muối lại */}
      {CREW.map(([x, d, s], i) => {
        const p = io(t, pull0 + d, stay + 0.36 + d * 0.6);
        const born = pop(t, a + 0.12 + d * 0.5, 0.32);
        const y = mix(SURF - 96 * s - 40, 330, p);
        const fade = 1 - inn(t, stay + 0.05 + d * 0.5, stay + 0.44 + d * 0.6);
        const drop = stay - 0.18 + d * 0.5;
        return fade > 0 && born > 0 ? (
          <WaterDrop
            key={i}
            x={mix(x, mix(540, x, 0.4), p) + wob(t, 0.9, i) * 9}
            y={y}
            s={s * born * mix(1, 0.62, p) * Math.max(0.1, fade)}
            t={t}
            seed={i}
            wings={out(t, pull0 + d - 0.2, pull0 + d + 0.1)}
            load={t < drop ? 3 : 0}
            mouth={p > 0.05 ? "grin" : "smile"}
            look={[0, -1]}
            armL={[-120, -50]}
            armR={[120, -50]}
            {...LITE}
          />
        ) : null;
      })}
      {/* muối rơi lại xuống ruộng */}
      {CREW.flatMap(([x, d], i) =>
        range(3).map((k) => {
          const t0 = stay - 0.18 + d * 0.5;
          const p0 = io(t0, pull0 + d, stay + 0.36 + d * 0.6);
          const y0 = mix(SURF - 100, 330, p0) - 150;
          const land = t0 + 0.42 + k * 0.05;
          const fx = clamp((t - t0) / (land - t0));
          if (t < t0 || t > g + 0.7) return null;
          const xx = 118 + (i * 3 + k) * 77;
          const xs = mix(x, mix(540, x, 0.4), p0) + (k - 1) * 30;
          const by = t > land ? -Math.abs(Math.sin((t - land) * 9)) * 60 * Math.exp(-(t - land) * 5) : 0;
          const big = pop(t, land + 0.02, 0.3, 2);
          return big > 0 ? (
            <SaltCube key={`${i}-${k}`} x={xx} y={SURF - 42 + by} s={mix(0.1, 0.33, big)} t={t} seed={i * 3 + k} mood={k === 1 ? "evil" : "sly"} look={[0, 0.2]} r={(rnd(i * 5 + k) - 0.5) * 12} limbs={false} />
          ) : (
            <Grain key={`${i}-${k}`} x={mix(xs, xx, fx)} y={mix(y0, SURF - 24, fx * fx)} s={1.5} r={fx * 220} />
          );
        }),
      )}

      {/* vỏ muối trắng loang trên mặt ruộng */}
      {crust > 0 ? (
        <g>
          <path
            d={smooth(
              [
                ...range(17).map((i) => {
                  const q = Math.sin((i / 16) * Math.PI);
                  return [540 + 760 * crust * (i / 8 - 1), SURF + 8 - (34 + rnd(i + 3) * 9) * Math.pow(q, 0.55) * clamp(crust * 2.5)] as const;
                }),
                ...range(9).map((i) => {
                  const q = Math.sin(((8 - i) / 8) * Math.PI);
                  return [540 + 760 * crust * ((8 - i) / 4 - 1), SURF + 8 + 18 * q * clamp(crust * 2.5)] as const;
                }),
              ],
              true,
            )}
            fill={C.salt}
          />
          {range(20).map((i) => {
            const dx = (i - 9.5) * 62;
            return Math.abs(dx) < 700 * crust ? <Grain key={i} x={540 + dx + rr(i, -14, 14)} y={SURF - 30 - rnd(i + 4) * 12} s={1 + rnd(i) * 0.9} r={rr(i + 9, -30, 30)} /> : null;
          })}
        </g>
      ) : null}
      {bare ? null : <Dust t={t} n={18} y={SURF - 1100} h={1000} seed={41} colors={["#FFE9B0", "#8FF0DE"]} o={0.6} />}
    </g>
  );
};

// ───────────── Cảnh 9: 1 m² ruộng và gói muối nửa ký ─────────────

export const BAG_HIT = at("s09", "muối") - 0.02;

const F = { x: 262, y: 772, w: 480, h: 392 };
const OFF = { x: 156, y: -150 };

export const Block: React.FC<{ t: number }> = ({ t }) => {
  const a = CUT.block;
  const cut = io(t, a - 0.12, a + 0.42);
  const solid = out(t, a + 0.26, a + 0.6);
  const s = mix(1, F.w / 1080, cut);
  const surfScreen = SURF - (1530 + 14) + 960;
  const ox = mix(0, F.x, cut);
  const oy = mix(0, F.y - surfScreen * (F.w / 1080), cut);
  const clip = { x: mix(0, F.x, cut), y: mix(0, F.y, cut), w: mix(1080, F.w, cut), h: mix(1920, F.h, cut) };
  const seasons = [at("s09", "hai") - 0.04, at("s09", "ba") - 0.12, at("s09", "mùa") + 0.06];
  const white = seasons.reduce((n, q) => n + io(t, q + 0.05, q + 0.4), 0) / 3;
  const fall = inn(t, BAG_HIT - 0.34, BAG_HIT);
  const hit = t >= BAG_HIT;
  const bump = shake(t, BAG_HIT, 24, 3.4, 6);
  const squash = hit ? 1 - 0.3 * (1 - spr(t, BAG_HIT, 3, 8)) : 1;
  const topPath = `M${F.x} ${F.y}H${F.x + F.w}L${F.x + F.w + OFF.x} ${F.y + OFF.y}H${F.x + OFF.x}Z`;
  const sidePath = `M${F.x + F.w} ${F.y}L${F.x + F.w + OFF.x} ${F.y + OFF.y}V${F.y + F.h + OFF.y}L${F.x + F.w} ${F.y + F.h}Z`;
  const k = F.w / 1080;
  const band = (y0: number, y1: number) => {
    const p0 = F.y + (y0 - SURF) * k;
    const p1 = Math.min(F.y + F.h, F.y + (y1 - SURF) * k);
    return `M${F.x + F.w} ${p0}L${F.x + F.w + OFF.x} ${p0 + OFF.y}V${p1 + OFF.y}L${F.x + F.w} ${p1}Z`;
  };
  const cx = F.x + F.w / 2 + OFF.x / 2;
  const cy = F.y + OFF.y / 2;
  const float = wob(t, 0.35) * 7 * solid;
  return (
    <g>
      <Bg stops={[["#04213B", 0], ["#0A4A68", 0.5], ["#13808C", 0.92]]} />
      <Rays x={540} y={860} n={13} color="#7FE6EE" o={0.09} rot={t * 8} />
      <Glow x={540} y={860} r={760} color="#2FC0C8" o={0.36} />
      <Dust t={t} n={26} seed={23} colors={["#7FE6EE", "#FFE08A"]} o={0.5} />
      <Shadow x={cx - 20} y={F.y + F.h + 62} rx={390 * solid} ry={40 * solid} color="#021527" o={0.5} />
      <g transform={`translate(0 ${float + bump})`}>
        <g opacity={solid}>
          <path d={sidePath} fill="#7B3F38" />
          <path d={band(1316, 1664)} fill="#5B2B40" />
          <path d={band(1664, 2150)} fill="#421F45" />
          <path d={band(1196, 2600)} fill="#0F6FC4" opacity={0.4} />
          <path d={topPath} fill={lerpColor("#A65F42", "#FFFFFF", white * 0.97)} />
        </g>
        <clipPath id="blockClip">
          <rect x={clip.x} y={clip.y} width={clip.w} height={clip.h} rx={4} />
        </clipPath>
        <g clipPath="url(#blockClip)">
          <g transform={`translate(${ox} ${oy}) scale(${s})`}>
            <Earth t={t} bare />
          </g>
        </g>
        <g opacity={solid}>
          {/* luống cày rồi vỏ muối */}
          {range(5).map((i) => {
            const q = (i + 0.5) / 5;
            const x0 = F.x + OFF.x * q;
            const y0 = F.y + OFF.y * q;
            return <path key={i} d={`M${x0 + 22} ${y0}H${x0 + F.w - 22}`} stroke={lerpColor("#8A4634", "#DCEBFA", white)} strokeWidth={10} strokeLinecap="round" />;
          })}
          <path d={`M${F.x} ${F.y}H${F.x + F.w}`} stroke={C.salt} strokeWidth={4 + white * 22} strokeLinecap="round" />
          <path d={`M${F.x + F.w} ${F.y}L${F.x + F.w + OFF.x} ${F.y + OFF.y}`} stroke={lerpColor("#C9774A", C.saltShade, white)} strokeWidth={4 + white * 16} strokeLinecap="round" />
          {seasons.map((q, j) =>
            range(9).map((i) => {
              const u = rnd(i * 7 + j * 31);
              const v = rnd(i * 13 + j * 17);
              const p = pop(t, q + 0.08 + i * 0.02, 0.3);
              return p > 0 ? <Grain key={`${j}-${i}`} x={F.x + 24 + u * (F.w - 48) + OFF.x * v} y={F.y + OFF.y * v - 8} s={(1 + rnd(i + j) * 0.7) * p} r={rr(i + j * 5, -30, 30)} /> : null;
            }),
          )}
        </g>
        {/* kích thước */}
        {[0, 1].map((i) => {
          const p = out(t, a + 0.5 + i * 0.14, a + 0.86 + i * 0.14);
          const p0 = i ? [F.x + F.w + 34, F.y + F.h + 14] : [F.x, F.y + F.h + 44];
          const p1 = i ? [F.x + F.w + OFF.x + 34, F.y + F.h + OFF.y + 14] : [F.x + F.w, F.y + F.h + 44];
          return p > 0 ? (
            <g key={i} opacity={p}>
              <path d={`M${p0[0]} ${p0[1]}L${mix(p0[0], p1[0], p)} ${mix(p0[1], p1[1], p)}`} stroke={C.cream} strokeWidth={8} strokeLinecap="round" />
              <circle cx={p0[0]} cy={p0[1]} r={9} fill={C.cream} />
              <circle cx={mix(p0[0], p1[0], p)} cy={mix(p0[1], p1[1], p)} r={9} fill={C.cream} />
              <Txt x={(p0[0] + p1[0]) / 2 + (i ? 54 : 0)} y={(p0[1] + p1[1]) / 2 + (i ? 30 : 58)} size={50}>
                1 m
              </Txt>
            </g>
          ) : null;
        })}
        {(() => {
          const q = at("s09", "mét") - 0.06;
          const p = pop(t, q, 0.36, 2.2) * (1 - inn(t, BAG_HIT - 0.42, BAG_HIT - 0.26));
          return p > 0 ? (
            <g>
              <path d={topPath} fill="none" stroke="#FFD27A" strokeWidth={12} strokeLinejoin="round" opacity={clamp(p) * (0.75 + 0.25 * wob(t, 2.2))} />
              <g transform={tr(cx, cy - 118, p)}>
                <path d="M-20 62L0 92L20 62Z" fill="#FFD27A" />
                <rect x={-118} y={-62} width={236} height={128} rx={40} fill="#FFD27A" />
                <Txt x={0} y={34} size={92} fill="#5B1F2E">
                  1 m²
                </Txt>
              </g>
            </g>
          ) : null;
        })()}
        {/* gói muối giáng xuống */}
        {t > BAG_HIT - 0.36 ? (
          <g>
            <Shadow x={cx} y={cy + 34} rx={150 * fall} ry={26 * fall} color="#0A2A4A" o={0.4} />
            <SaltBag x={cx} y={mix(-420, cy + 34 - 137 * 1.3 * squash, fall)} s={1.3} sy={squash} r={hit ? shake(t, BAG_HIT, 5, 3, 5) : mix(-14, 0, fall)} />
          </g>
        ) : null}
      </g>
      {hit ? (
        <>
          <Puff x={cx} y={cy + 30} p={clamp((t - BAG_HIT) / 0.75)} color={C.salt} r={470} size={78} n={18} flat={0.34} />
          {range(16).map((i) => {
            const p = clamp((t - BAG_HIT) / 0.8);
            const g = -Math.PI * rr(i + 3, 0.08, 0.92);
            return p < 1 ? <Grain key={i} x={cx + Math.cos(g) * 560 * p * rr(i + 8, 0.5, 1)} y={cy + Math.sin(g) * 560 * p * rr(i + 18, 0.5, 1) + 640 * p * p} s={rr(i + 28, 0.9, 1.9)} r={p * 400} /> : null;
          })}
        </>
      ) : null}
      {/* đếm mùa */}
      {seasons.map((q, i) => {
        const p = pop(t, q, 0.32, 2.2);
        return p > 0 ? (
          <g key={i} transform={tr(262 + i * 278, 262, p)}>
            <circle cx={3} cy={10} r={86} fill="#021527" opacity={0.35} />
            <circle r={86} fill="#FFD27A" />
            <circle r={70} fill="#0A4A68" />
            <Wheat x={0} y={18} s={0.36} h={90} />
            <Txt x={0} y={52} size={36}>
              {`MÙA ${i + 1}`}
            </Txt>
          </g>
        ) : null;
      })}
      <Pill
        x={540}
        y={1336}
        s={pop(t, at("s09", "có") - 0.1, 0.36) * (1 - inn(t, CUT.wheat - 0.1, CUT.wheat))}
        text="0,5 g/lít × 500 lít nước mỗi mùa"
        size={40}
        bg="#04182B"
        width={700}
      />
      <Source p={out(t, at("s09", "có"), at("s09", "có") + 0.35)} text="Ước tính của video, từ độ mặn sông Euphrates" bg="#04182B" />
    </g>
  );
};
