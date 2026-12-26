import React from "react";
import { CUT, at } from "../beats";
import { Eyes, Grain, Modern, Mouth, type MouthKind, SaltCube, Sumerian } from "../characters";
import { blink, cam, clamp, inn, io, keys, lerpColor, lin, mix, out, pop, range, rnd, rr, shake, tr, wob } from "../motion";
import { Bg, Cloud, Dust, Glow, Pill, Rays, Ridge, Shadow, Source, Sparkle, Txt, smooth } from "../primitives";
import { COSMIC, Cuneiform, Tablet, Ziggurat } from "../props";
import { C } from "../theme";
import { SHATTER } from "./Climax";

// ───────────── Cảnh 12: muối có làm sập Sumer không? Còn cãi nhau. ─────────────

const COSMOS = [
  ["#130A47", 0],
  ["#2B1583", 0.42],
  ["#5B2DB4", 0.78],
  ["#8F50D6", 1],
] as const;

/** Bong bóng thoại có đuôi */
const Bubble: React.FC<{ x: number; y: number; s: number; color: string; dark: string; tail: number; children: React.ReactNode }> = ({ x, y, s, color, dark, tail, children }) =>
  s <= 0 ? null : (
    <g transform={tr(x, y, s)}>
      <path transform="translate(4 16)" d="M-150 -120H150Q190 -120 190 -80V70Q190 112 150 112H-150Q-190 112 -190 70V-80Q-190 -120 -150 -120Z" fill="#0C0530" opacity={0.35} />
      <path d={`M${tail * 40 - 34} 96L${tail * 84} 186L${tail * 40 + 34} 96Z`} fill={dark} strokeLinejoin="round" stroke={dark} strokeWidth={12} />
      <path d="M-150 -120H150Q190 -120 190 -80V70Q190 112 150 112H-150Q-190 112 -190 70V-80Q-190 -120 -150 -120Z" fill={color} />
      <path d="M190 -10V70Q190 112 150 112H-150Q-190 112 -190 70V44Q0 96 190 -10Z" fill={dark} opacity={0.45} />
      {children}
    </g>
  );

const Swords: React.FC = () => (
  <g>
    {[-1, 1].map((k) => (
      <g key={k} transform={`rotate(${k * 42})`}>
        <path d="M-12 -86L0 -108L12 -86V26H-12Z" fill="#E9C6F2" />
        <path d="M0 -108L12 -86V26H0Z" fill="#B98AD6" />
        <rect x={-34} y={24} width={68} height={16} rx={8} fill="#7A2A3E" />
        <rect x={-8} y={38} width={16} height={42} rx={8} fill="#7A2A3E" />
      </g>
    ))}
  </g>
);

const DrySun: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <g transform={`translate(0 -22) rotate(${t * 24})`}>
      {range(8).map((i) => (
        <path key={i} transform={`rotate(${i * 45})`} d="M-13 -58L0 -88L13 -58Z" fill="#E0512E" />
      ))}
    </g>
    <circle cy={-22} r={50} fill="#F2703D" />
    <path d="M-120 78H120" stroke="#8A3A2A" strokeWidth={14} strokeLinecap="round" />
    <path d="M-70 78l16 -20M-10 78l-16 -18M52 78l16 -22" stroke="#8A3A2A" strokeWidth={9} strokeLinecap="round" />
  </g>
);

const DESK = 1146;

const talk = (t: number, on: boolean, seed: number): MouthKind => {
  if (!on) return "sad";
  const k = Math.floor((t + seed * 0.37) * 9) % 4;
  return k === 0 ? "o" : k === 1 ? "grin" : k === 2 ? "flat" : "o";
};

export const Doubt: React.FC<{ t: number }> = ({ t }) => {
  const a = SHATTER;
  const fall = at("s12", "sập") - 0.04;
  const ask = at("s12", "cả") + 0.02;
  const m = io(t, CUT.scholars - 0.14, CUT.scholars + 0.36); // 0: toàn cảnh, 1: thu thành mô hình trên bàn
  const lean = keys(t, [
    [a, -2],
    [fall, -3],
    [fall + 0.34, 13],
    [fall + 0.62, 10.5],
    [fall + 0.95, 12],
    [CUT.scholars + 0.3, 9],
  ]) + wob(t, 0.9) * 0.8;
  const zx = mix(610, 540, m);
  const zy = mix(1150, DESK, m);
  const zs = mix(1.12, 0.5, m);
  const qs = pop(t, ask, 0.44, 2.6) * mix(1, 0.5, m) * (1 + 0.06 * Math.max(0, 1 - Math.abs(t - at("s12", "không") - 0.1) / 0.2));
  const enter = pop(t, a - 0.02, 0.4, 1.3);
  const say = {
    l1: at("s12", "Giới") - 0.02,
    r1: at("s12", "cứu") - 0.06,
    l2: at("s12", "vẫn") + 0.02,
    r2: at("s12", "còn") + 0.02,
    stamp: at("s12", "cãi") - 0.04,
  };
  const left = t < say.r1 || (t > say.l2 && t < say.r2) || (t > say.stamp + 0.3 && Math.floor(t * 3) % 2 === 0);
  const swap = (q: number) => 1 + 0.16 * Math.max(0, 1 - Math.abs(t - q - 0.08) / 0.12);
  return (
    <g>
      <Bg stops={COSMOS} />
      <Rays x={540} y={820} n={12} color="#C9A6FF" o={0.1} rot={t * 6} />
      <circle cx={mix(600, 540, m)} cy={mix(760, 800, m)} r={mix(520, 430, m)} fill="#7A45D6" opacity={0.2} />
      <circle cx={mix(600, 540, m)} cy={mix(760, 800, m)} r={mix(400, 320, m)} fill="#9A62F0" opacity={0.2} />
      <Dust t={t} n={46} seed={61} colors={["#E9C6F2", "#B79BFF", "#FFE08A"]} o={0.8} />
      <g transform={`translate(0 ${mix(0, 560, m)})`}>
        <Ridge y={1180} amp={24} seed={7} n={6} color="#4A22A0" />
        <Ridge y={1254} amp={16} seed={17} n={6} color="#341478" />
        <Ridge y={1390} amp={16} seed={27} n={6} color="#260C5E" />
      </g>
      {/* bàn tranh luận */}
      <g transform={`translate(0 ${mix(1000, 0, out(t, CUT.scholars - 0.04, CUT.scholars + 0.34))})`}>
        {m > 0 ? (
          <g>
            <Modern
              x={176}
              y={1462}
              s={1.36}
              t={t}
              seed={3}
              kind="long"
              glasses
              hair="#3A1230"
              shirt="#2BB7B0"
              shirtD="#1A8C93"
              brow={left ? 18 : 8}
              look={[0.9, 0.1]}
              mouth={talk(t, left, 1)}
              headR={left ? 4 + wob(t, 3) * 2 : 0}
              armR={left ? [[150, -300], [206, -352 + wob(t, 3.4) * 14]] : [[132, -230], [96, -226]]}
              armL={[[-120, -230], [-60, -176]]}
              shadow={false}
            />
            <Modern
              x={904}
              y={1462}
              s={1.36}
              flip
              t={t}
              seed={8}
              kind="grey"
              glasses
              hair="#D9CBF2"
              shirt="#F2703D"
              shirtD="#C24A3A"
              skin={C.skinA}
              skinD={C.skinB}
              brow={left ? 8 : 18}
              look={[0.9, 0.1]}
              mouth={talk(t, !left, 2)}
              headR={!left ? 4 + wob(t, 3, 1) * 2 : 0}
              armR={!left ? [[150, -300], [206, -352 + wob(t, 3.4, 1) * 14]] : [[132, -230], [96, -226]]}
              armL={[[-120, -230], [-60, -176]]}
              shadow={false}
            />
            <rect x={-60} y={DESK} width={1200} height={64} rx={20} fill="#FF9F5A" />
            <rect x={-60} y={DESK + 44} width={1200} height={900} fill="#A8406A" />
            <rect x={-60} y={DESK + 44} width={1200} height={22} fill="#7E2A5C" />
            {[90, 390, 690, 990].map((x) => (
              <rect key={x} x={x - 118} y={DESK + 98} width={236} height={620} rx={30} fill="#8E3363" />
            ))}
          </g>
        ) : null}
      </g>
      {/* đống muối dưới chân đền */}
      <g transform={tr(zx, zy, zs * clamp(enter, 0, 1.15))}>
        {m < 0.5 ? <Shadow x={0} y={96} rx={520} ry={40} color="#12063C" o={0.5} /> : null}
        <g transform={`rotate(${lean} 250 -20)`}>
          <Ziggurat x={0} y={-24} p={COSMIC} />
        </g>
        <path d={smooth([[-470, 96], [-380, 20], [-250, -30], [-120, -8], [0, -40], [130, 6], [280, 30], [400, 62], [500, 98], [0, 110]], true)} fill={C.salt} />
        <path d={smooth([[-470, 96], [-300, 62], [-60, 76], [160, 58], [500, 98], [0, 110]], true)} fill={C.saltShade} />
        {range(26).map((i) => {
          const u = rnd(i + 3) * 2 - 1;
          return <Grain key={i} x={u * 430} y={70 - (1 - Math.abs(u)) * 96 + rnd(i) * 24} s={rr(i + 6, 1.4, 3)} r={rr(i + 8, -40, 40)} />;
        })}
        {/* gạch rơi */}
        {range(12).map((i) => {
          const u = t - fall - 0.1 - i * 0.045;
          return u > 0 && u < 0.9 ? (
            <rect key={i} x={-26} y={-15} width={52} height={30} rx={7} fill={i % 2 ? COSMIC.lit : COSMIC.top} transform={`translate(${rr(i + 2, 40, 330) + u * rr(i + 5, 90, 380)} ${-rr(i + 7, 180, 440) + 900 * u * u}) rotate(${u * rr(i, -500, 500)})`} />
          ) : null;
        })}
      </g>
      {/* nghi phạm */}
      <g opacity={1 - inn(t, CUT.scholars - 0.1, CUT.scholars + 0.1)}>
        <SaltCube
          x={222}
          y={1188 - Math.abs(shake(t, a + 0.3, 46, 1.2, 4))}
          s={1.34 * pop(t, at("s12", "Muối") - 0.12, 0.4, 2.2)}
          t={t}
          seed={2}
          mood={t < fall ? "sly" : t < ask + 0.3 ? "wow" : "sly"}
          look={t < fall ? [0, 0.1] : [0.9, -0.7]}
          armL={t > ask + 0.24 ? [-148, -30 + wob(t, 2) * 6] : [-128, 62]}
          armR={t > ask + 0.24 ? [166, -46 + wob(t, 2) * 6] : [150, 40]}
          r={wob(t, 0.8) * 2}
          shadow
        />
      </g>
      {/* dấu hỏi */}
      {qs > 0 ? (
        <g transform={tr(mix(560, 540, m), mix(420, 664, m) + wob(t, 0.5) * 10, qs, wob(t, 0.4) * 4)}>
          <Txt x={14} y={176} size={520} fill="#B4501E">
            ?
          </Txt>
          <Txt x={0} y={160} size={520} fill="#FFC44A">
            ?
          </Txt>
        </g>
      ) : null}
      {m > 0.4 ? (
        <g>
          <Bubble x={262} y={476} s={pop(t, say.l1, 0.36, 2.2) * swap(say.l2)} color="#FFC44A" dark="#F0982A" tail={-1}>
            {t < say.l2 ? (
              <SaltCube y={-4} s={0.78} t={t} mood="evil" limbs={false} />
            ) : (
              <DrySun t={t} />
            )}
          </Bubble>
          <Bubble x={818} y={476} s={pop(t, say.r1, 0.36, 2.2) * swap(say.r2)} color="#FF8FA8" dark="#E3526F" tail={1}>
            {t < say.r2 ? (
              <g>
                <SaltCube y={-4} s={0.78} t={t} mood="wow" limbs={false} look={[0, 0]} />
                <path d="M-84 -86L88 82M88 -86L-84 82" stroke="#8E1238" strokeWidth={24} strokeLinecap="round" />
              </g>
            ) : (
              <g transform="translate(0 -4)">
                <Swords />
              </g>
            )}
          </Bubble>
          <g transform={`rotate(-3 540 250)`}>
            <Pill x={540} y={250} s={t > say.stamp ? mix(2, 1, out(t, say.stamp, say.stamp + 0.16)) : 0} text="VẪN CÒN TRANH CÃI" size={68} bg={C.red} width={770} />
          </g>
          <Source p={out(t, say.r1 + 0.1, say.r1 + 0.45) * (1 - inn(t, CUT.scribe - 0.2, CUT.scribe))} text="Phản biện: M. Powell 1985" bg="#12063C" />
        </g>
      ) : null}
    </g>
  );
};

// ───────────── Cảnh 13a: người chép sử Babylon ─────────────

const TAB = { x: 742, y: 812, w: 500, h: 620 };

export const Scribe: React.FC<{ t: number }> = ({ t }) => {
  const a = CUT.scribe;
  const write = lin(t, at("s13", "người"), at("s13", "kể") + 0.2);
  const tell = t > at("s13", "sau");
  const near = 1 + 0.05 * io(t, a, CUT.god);
  return (
    <g transform={cam(540, 960, near)}>
      <Bg stops={[["#EE7A2C", 0], ["#FFA63D", 0.42], ["#FFD07A", 0.86]]} />
      <Rays x={742} y={800} n={14} color="#FFF0CF" o={0.16} rot={t * 6} />
      {/* cửa vòm nhìn ra thành phố lúc hoàng hôn */}
      <g transform={`translate(0 ${mix(60, 0, out(t, a, a + 0.4))})`}>
        <path d="M70 1250V560A226 226 0 0 1 522 560V1250Z" fill="#C9571F" />
        <clipPath id="arch">
          <path d="M100 1250V560A196 196 0 0 1 492 560V1250Z" />
        </clipPath>
        <g clipPath="url(#arch)">
          <rect x={60} y={300} width={480} height={960} fill="#6B2A8F" />
          <rect x={60} y={620} width={480} height={640} fill="#A83587" />
          <rect x={60} y={840} width={480} height={420} fill="#E8577F" />
          <circle cx={398} cy={520} r={54} fill="#FFD9A0" />
          {range(12).map((i) => (
            <Sparkle key={i} x={rr(i + 1, 110, 480)} y={rr(i + 11, 380, 640)} r={rr(i + 21, 6, 13) * (0.7 + 0.3 * wob(t, 0.8, i))} color="#FFE7B8" />
          ))}
          <Ziggurat x={296} y={1010} s={0.6} flat="#5A1F7E" />
          <rect x={60} y={1000} width={480} height={260} fill="#4A1A6E" />
        </g>
        <path d="M70 1250V560A226 226 0 0 1 522 560" fill="none" stroke="#FFC46A" strokeWidth={14} strokeLinecap="round" opacity={0.6} />
      </g>
      <Ridge y={1262} amp={3} seed={3} n={6} color="#B4481F" />
      <rect x={-600} y={1266} width={2300} height={24} fill="#D9652A" />
      {/* bục gỗ đỡ phiến đất sét */}
      <path d="M560 1290L600 1130H890L930 1290Z" fill="#7E2A2A" />
      <path d="M800 1130H890L930 1290H830Z" fill="#631D28" />
      <rect x={556} y={1104} width={376} height={34} rx={14} fill="#A33C2C" />
      <Glow x={TAB.x} y={TAB.y} r={470} color="#FFF0CF" o={0.6 * io(t, at("s13", "này"), CUT.god)} />
      <Tablet x={TAB.x} y={TAB.y + wob(t, 0.4) * 3} w={TAB.w} h={TAB.h} r={2} s={pop(t, a + 0.1, 0.42, 1.6)} color="#D9824A" lite="#F3AE6E" dark="#9C4A2E">
        <Cuneiform x={-206} y={-248} w={412} rows={10} gap={52} s={1.2} c="#7A2A2A" seed={5} reveal={write} />
      </Tablet>
      {/* người chép sử */}
      <Sumerian
        x={330}
        y={1330}
        s={1.66 * mix(0.9, 1, pop(t, a + 0.04, 0.4))}
        t={t}
        seed={2}
        kind="beard"
        sash="#1F8FA8"
        band="#FFD27A"
        skirt={["#FFE7C2", "#8FD0D6", "#5AA9B8"]}
        look={tell ? [0.05, 0.05] : [0.95, -0.1]}
        brow={tell ? -10 : 4}
        mouth={tell ? (Math.floor(t * 8) % 3 === 0 ? "o" : Math.floor(t * 8) % 3 === 1 ? "grin" : "smile") : "smile"}
        armR={[[136, -290], [mix(160, 172, write), -262 + wob(t, 3.2) * 12 * (tell ? 0.4 : 1)]]}
        holdR={
          <g transform="rotate(62)">
            <path d="M-7 40V-96L0 -112L7 -96V40Z" fill="#7E2A2A" />
            <path d="M-7 -96L0 -112L7 -96Z" fill="#FFD27A" />
          </g>
        }
        armL={tell ? [[-150, -270], [-120, -350]] : [[-120, -226], [-66, -170]]}
      />
      <Dust t={t} n={22} seed={63} colors={["#FFF0CF", "#FFD27A"]} o={0.7} />
      <Pill x={396} y={238} s={pop(t, a + 0.22, 0.36)} text="Babylon, thế kỷ 17 TCN" size={54} bg="#7A2438" width={648} />
    </g>
  );
};

export const TABLET_RECT = { x: TAB.x - TAB.w / 2, y: TAB.y - TAB.h / 2, w: TAB.w, h: TAB.h };

// ───────────── Cảnh 13b: thần nổi giận, cánh đồng đen hoá trắng ─────────────

const HZ = 938;

/** Một chiếc sừng bò: gốc ở bên thái dương, ôm quanh mũ, mũi nhọn chĩa lên ở giữa trán */
const Horn: React.FC<{ y: number; w: number; k: number; c: string; d: string }> = ({ y, w, k, c, d }) => (
  <g>
    <path d={`M${k * w} ${y - 40}Q${k * (w + 10)} ${y + 18} ${k * w * 0.52} ${y + 20}Q${k * 26} ${y + 16} ${k * 9} ${y - 62}Q${k * 44} ${y - 20} ${k * w * 0.56} ${y - 24}Q${k * w * 0.86} ${y - 26} ${k * w} ${y - 40}Z`} fill={c} />
    <path d={`M${k * w} ${y - 40}Q${k * (w + 10)} ${y + 18} ${k * w * 0.52} ${y + 20}Q${k * 26} ${y + 16} ${k * 9} ${y - 62}Q${k * 34} ${y + 2} ${k * w * 0.54} ${y + 2}Q${k * w * 0.94} ${y} ${k * w} ${y - 40}Z`} fill={d} />
  </g>
);

const Bolt: React.FC<{ x: number; y: number; s: number; o: number; flip?: boolean }> = ({ x, y, s, o, flip }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity={o}>
      <path d="M20 -200L-70 30H-6L-60 230L86 -34H14L70 -200Z" fill="#FFD24A" />
      <path d="M20 -200L-70 30H-30L42 -200Z" fill="#FFF0A8" />
    </g>
  );

export const God: React.FC<{ t: number }> = ({ t }) => {
  const a = CUT.god;
  const rage = at("s13", "nổi") - 0.04;
  const rise = pop(t, a + 0.1, 0.8, 0.7);
  const r = io(t, rage - 0.1, rage + 0.18);
  const strike = at("s13", "trắng") - 0.26;
  const hand = keys(t, [
    [a, 1120],
    [rage - 0.24, 1010],
    [rage + 0.16, 470],
    [strike - 0.12, 440],
    [strike + 0.12, 930],
    [strike + 0.4, 900],
  ]);
  const front = mix(HZ - 6, 2140, Math.pow(lin(t, strike + 0.06, strike + 0.72), 1.7));
  const swallow = io(t, strike + 0.56, CUT.delta);
  const flash = Math.max(0, 1 - Math.abs(t - rage - 0.06) / 0.12) + 0.7 * Math.max(0, 1 - Math.abs(t - rage - 0.42) / 0.1);
  const quake = shake(t, rage, 13, 8, 4) + shake(t, strike + 0.1, 22, 7, 6);
  const waveEdge = range(19).map((i) => [-160 + i * 78, front + Math.sin(i * 1.7 + t * 16) * 16 * clamp((front - HZ) / 200)] as const);
  return (
    <g transform={`translate(0 ${quake})`}>
      <Bg stops={[["#0A0530", 0], ["#23106B", 0.36], ["#5A2596", 0.56], ["#A8408F", 0.62]]} />
      <Dust t={t} n={60} seed={71} h={900} colors={["#FFF0CF", "#B79BFF", "#FF9FC4"]} o={0.9} kinds={["dot", "dot", "star"]} />
      <Rays x={540} y={470} n={16} color={r > 0.5 ? "#FF9A5A" : "#9A62F0"} o={0.1 + 0.12 * r} rot={t * 8} />
      <Glow x={540} y={470} r={640} color={lerpColor("#8A4BE0", "#FF7A4B", r)} o={0.55} />

      {/* thần khổng lồ sau đường chân trời */}
      <g transform={`translate(540 ${mix(760, 0, clamp(rise, 0, 1.1)) + wob(t, 0.3) * 8})`}>
        <path d="M-640 1010Q-560 700 -290 632Q-120 592 0 592Q120 592 290 632Q560 700 640 1010Z" fill="#34187E" />
        <path d="M130 604Q260 618 290 632Q560 700 640 1010H330Q330 760 130 604Z" fill="#26105F" />
        {range(40).map((i) => {
          const u = rr(i + 5, -470, 470);
          return <circle key={i} cx={u} cy={680 + Math.abs(u) * 0.34 + rnd(i + 45) * 190} r={rr(i + 85, 2, 6)} fill="#E9C6F2" opacity={0.55 + 0.4 * wob(t, 0.7, i)} />;
        })}
        {/* tóc xoăn */}
        {[-1, 1].map((k) =>
          range(5).map((i) => <circle key={`${k}${i}`} cx={k * (168 + (i % 2) * 14)} cy={380 + i * 56} r={44} fill={i % 2 ? "#23104F" : "#1A0B42"} />),
        )}
        {/* mặt */}
        <path d="M-160 330Q-164 250 0 246Q164 250 160 330V470Q150 620 0 630Q-150 620 -160 470Z" fill="#6A3BD0" />
        <path d="M60 250Q164 256 160 330V470Q150 620 0 630Q120 480 60 250Z" fill="#5228B0" />
        {/* râu tầng */}
        <path d="M-160 474Q-134 536 -82 524Q0 492 82 524Q134 536 160 474L150 712Q80 772 0 774Q-80 772 -150 712Z" fill="#1A0B42" />
        {range(4).map((row) =>
          range(5).map((i) => <circle key={`${row}${i}`} cx={(i - 2) * 58 + (row % 2) * 14 - 7} cy={592 + row * 46} r={23} fill={row % 2 ? "#2E1770" : "#371D84"} />),
        )}
        {/* mắt */}
        {r < 0.5 ? (
          <Eyes y={420} s={1.9} gap={80} rx={24} ry={25} look={[0, 0.7]} open={blink(t, 4)} brow={6 + 14 * r} browColor="#1A0B42" iris="#4A1A6E" />
        ) : (
          <g>
            <Glow x={0} y={416} r={300} ry={150} color="#FFB02E" o={0.95} />
            {[-1, 1].map((k) => (
              <g key={k} transform={`translate(${k * 76} 416)`}>
                <path d={`M${-k * 58} 6Q${-k * 40} 48 ${k * 6} 46Q${k * 56} 40 ${k * 58} -34Z`} fill="#FFE27A" />
                <path d={`M${-k * 40} 12Q${-k * 26} 34 ${k * 6} 32Q${k * 36} 28 ${k * 42} -14Z`} fill="#FFF6C8" />
                <rect x={-66} y={-20} width={132} height={32} rx={16} fill="#1A0B42" transform={`translate(${k * 2} -34) rotate(${-k * 24})`} />
              </g>
            ))}
          </g>
        )}
        <Mouth y={540} s={1.5 + 0.5 * r} kind={r > 0.5 ? "o" : "flat"} line={r > 0.5 ? "#3A0F2E" : "#B98AD6"} />
        {/* mũ sừng: dấu hiệu của thần Lưỡng Hà */}
        <path d="M-172 322Q-178 150 -92 74Q0 20 92 74Q178 150 172 322Q0 282 -172 322Z" fill="#E8693C" />
        <path d="M56 48Q178 140 172 322Q130 308 84 302Q120 170 56 48Z" fill="#BF4A34" />
        {[0, 1, 2].map((j) => (
          <g key={j}>
            <Horn y={290 - j * 74} w={186 - j * 26} k={-1} c="#FFE0A0" d="#F0AE50" />
            <Horn y={290 - j * 74} w={186 - j * 26} k={1} c="#FFD58A" d="#D98E3C" />
          </g>
        ))}
        <circle cy={44} r={40} fill="#FFC44A" />
        <circle cy={44} r={24} fill="#FFE27A" />
      </g>

      {/* mây dông */}
      {[
        [140, 250, 1.5, -1, "#3A1C86"],
        [960, 210, 1.6, 1, "#3A1C86"],
        [20, 120, 1.7, -1, "#2A1168"],
        [1070, 90, 1.7, 1, "#2A1168"],
      ].map(([x, y, s, k, c], i) => (
        <Cloud key={i} x={(x as number) + (k as number) * 520 * (1 - out(t, rage - 0.26 + i * 0.03, rage + 0.16))} y={y as number} s={s as number} color={c as string} shade="#1C0A4C" />
      ))}
      <Bolt x={150} y={520} s={1.25} o={flash} />
      <Bolt x={940} y={480} s={1.15} o={Math.max(0, 1 - Math.abs(t - rage - 0.42) / 0.16)} flip />

      {/* cánh đồng đen nhìn hút về chân trời */}
      <rect x={-900} y={HZ} width={2880} height={1900} fill="#150929" />
      {range(27).map((j) => {
        const i = j - 13;
        return <path key={i} d={`M${540 + i * 15 - 3} ${HZ}L${540 + i * 210 - 62} 2100H${540 + i * 210 + 62}L${540 + i * 15 + 3} ${HZ}Z`} fill="#2B1547" />;
      })}
      <rect x={-900} y={HZ - 7} width={2880} height={14} rx={7} fill="#FF7AA8" opacity={0.5} />
      {range(9).map((k) => {
        const u = Math.pow((k + 0.6) / 9, 2);
        const y = HZ + 16 + u * 940;
        return range(13).map((j) => {
          const i = j - 6;
          const x = 540 + i * (30 + 390 * u) + (k % 2) * (15 + 195 * u);
          const q = 0.14 + 0.95 * u;
          return x > -80 && x < 1160 ? (
            <g key={`${k}-${j}`} transform={`translate(${x} ${y}) scale(${q})`} fill={front > y - 60 ? "#C9A97A" : "#4FC47A"}>
              <path d="M0 0Q-8 -40 -44 -58Q-40 -18 0 0Z" />
              <path d="M0 0Q8 -50 46 -70Q42 -22 0 0Z" />
            </g>
          ) : null;
        });
      })}
      {/* tay áo và bàn tay thần vung lên rồi giáng xuống */}
      {[-1, 1].map((k) => (
        <g key={k} transform={`translate(${540 + k * 420} 0)`}>
          <path d={`M${-k * 90} ${mix(820, 760, r)}Q${k * 60} ${(hand + 860) / 2} ${k * 6} ${hand + 60}`} fill="none" stroke={k < 0 ? "#34187E" : "#26105F"} strokeWidth={134} strokeLinecap="round" opacity={clamp((t - a - 0.3) * 5)} />
          <g transform={`translate(${k * 6} ${hand}) rotate(${k * mix(0, 10, r)})`} opacity={clamp((t - a - 0.3) * 5)}>
            <rect x={-72} y={26} width={144} height={34} rx={17} fill="#FFC44A" />
            {[-48, -16, 16, 48].map((x, i) => (
              <rect key={x} x={x - 15} y={-104 - (i === 1 || i === 2 ? 16 : 0)} width={30} height={104} rx={15} fill={k < 0 ? "#7A4BE0" : "#6A3BD0"} />
            ))}
            <rect x={-68} y={-44} width={136} height={86} rx={36} fill={k < 0 ? "#7A4BE0" : "#6A3BD0"} />
            <rect x={k < 0 ? 44 : -82} y={-42} width={38} height={76} rx={19} fill={k < 0 ? "#7A4BE0" : "#6A3BD0"} transform={`rotate(${k < 0 ? 34 : -34} ${k < 0 ? 60 : -60} 0)`} />
          </g>
        </g>
      ))}
      {/* muối tràn từ chân trời tới sát máy quay */}
      {front > HZ ? (
        <g>
          <path d={`${smooth(waveEdge)}L1300 ${HZ - 8}H-200Z`} fill={C.salt} />
          {range(19).map((j) => {
            const i = j - 9;
            const y1 = Math.max(HZ, front - 26);
            const u = (y1 - HZ) / (2100 - HZ);
            return <path key={i} d={`M${540 + i * 22} ${HZ}L${540 + i * mix(22, 300, u) - 34 * u} ${y1}H${540 + i * mix(22, 300, u) + 34 * u}Z`} fill="#DCEBFA" />;
          })}
          {range(44).map((i) => {
            const u = rnd(i + 3);
            const y = front - 10 - rnd(i + 23) * 40;
            return <Grain key={i} x={mix(-40, 1120, u)} y={y - Math.abs(Math.sin(t * 9 + i)) * 60 * clamp((front - HZ) / 300)} s={rr(i + 43, 0.8, 3.2) * clamp((front - HZ) / 420)} r={t * 300 + i * 40} />;
          })}
        </g>
      ) : null}
      {/* hai nông dân nhỏ xíu */}
      {[
        [226, 1352, 0.62, "bun", C.red, 1],
        [856, 1338, 0.58, "beard", "#2BA8B8", -1],
      ].map(([x, y, s, kind, sash, k], i) => (
        <Sumerian
          key={i}
          x={x as number}
          y={y as number}
          s={(s as number) * pop(t, a + 0.24 + i * 0.1, 0.36)}
          t={t}
          seed={i + 5}
          kind={kind as "bun" | "beard"}
          sash={sash as string}
          look={[0.5 * (k as number), t > strike + 0.1 ? 0.9 : -1]}
          brow={-18}
          mouth={t > rage ? "o" : "wobble"}
          armL={t > rage ? [[-150, -300], [-112, -388]] : undefined}
          armR={t > rage ? [[150, -300], [112, -388]] : undefined}
          r={t > rage ? wob(t, 3, i) * 2 : 0}
        />
      ))}
      <Source p={out(t, a + 0.5, a + 0.85) * (1 - inn(t, strike, strike + 0.2))} text="Sử thi Atrahasis" bg="#0A0530" />
      {flash > 0 ? <rect x={-200} y={-200} width={1480} height={2320} fill="#FFE9B0" opacity={0.22 * clamp(flash)} /> : null}
      {swallow > 0 ? <path d={`${smooth(range(9).map((i) => [-160 + i * 175, mix(HZ + 20, -160, swallow) + (i % 2 ? 40 : -30) * (1 - swallow)] as const))}L1300 2200H-200Z`} fill={C.salt} /> : null}
    </g>
  );
};
