import React from "react";
import { CUT, L, at } from "../beats";
import { Grain, Guard, SaltCube } from "../characters";
import { cam, clamp, inn, io, keys, lerpColor, mix, out, pop, range, rnd, rr, shake, tr, wob } from "../motion";
import { Bg, Dust, Glow, Puff, Rays, Shadow, Sparkle, Txt } from "../primitives";
import { Carved, CityWall, Cuneiform, JarGlass, Palm, Tablet, Tower, Ziggurat } from "../props";
import { C } from "../theme";

export const BURST = at("s01", "ngăn") - 0.06;

// ───────────── Cảnh 1: tường thành ban đêm, phiến đá mang chữ hook ─────────────

const Torch: React.FC<{ x: number; y: number; t: number; seed: number }> = ({ x, y, t, seed }) => {
  const f = 1 + 0.12 * wob(t, 3.1, seed) + 0.07 * wob(t, 5.3, seed * 2);
  return (
    <g transform={`translate(${x} ${y})`}>
      <Glow x={0} y={-40} r={210} color="#FFA23D" o={0.5} />
      <path d="M-9 70L-15 0H15L9 70Z" fill="#5A2A5E" />
      <rect x={-20} y={-8} width={40} height={16} rx={6} fill="#F2A03D" />
      <g transform={`scale(${1 / f} ${f})`}>
        <path d="M0 -96Q34 -48 24 -20Q18 0 0 0Q-18 0 -24 -20Q-30 -44 -8 -62Q-4 -78 0 -96Z" fill="#FF8A2B" />
        <path d="M2 -60Q18 -34 12 -16Q8 -4 0 -4Q-10 -4 -12 -18Q-12 -36 2 -60Z" fill="#FFD75E" />
      </g>
    </g>
  );
};

/** Đất mặt cắt dưới chân tường */
const Ground: React.FC<{ y: number }> = ({ y }) => (
  <>
    <rect x={-400} y={y} width={1900} height={1300} fill="#3B1463" />
    <path d={`M-400 ${y}H1500V${y + 34}Q1200 ${y + 58} 900 ${y + 36}T300 ${y + 40}T-400 ${y + 34}Z`} fill="#8E3F85" />
    <rect x={-400} y={y - 4} width={1900} height={13} rx={6} fill="#C9609A" />
    <path d={`M-400 ${y + 190}Q-100 ${y + 150} 240 ${y + 196}T860 ${y + 184}T1500 ${y + 200}V${y + 1300}H-400Z`} fill="#2C0E50" />
    {range(26).map((i) => (
      <ellipse
        key={i}
        cx={rr(i + 70, 0, 1080)}
        cy={y + rr(i + 170, 74, 500)}
        rx={rr(i + 270, 10, 30)}
        ry={rr(i + 370, 7, 15)}
        fill={i % 3 ? "#51207F" : "#6B2C8F"}
      />
    ))}
  </>
);

/** Mảnh vỡ của phiến đất sét, bay ra theo tia từ tâm */
const SHARDS: ReadonlyArray<{ d: string; c: readonly [number, number]; f: string }> = [
  { d: "M-420 -290L-130 -300L-90 -90L-200 -20L-430 -60Z", c: [-280, -160], f: "#E7985C" },
  { d: "M-130 -300L190 -296L110 -110L-90 -90Z", c: [20, -200], f: "#F0A766" },
  { d: "M190 -296L424 -270L428 -40L210 -10L110 -110Z", c: [300, -150], f: "#DE8C52" },
  { d: "M-430 -60L-200 -20L-170 120L-420 270Z", c: [-330, 90], f: "#DE8C52" },
  { d: "M-420 270L-170 120L30 180L10 296Z", c: [-160, 230], f: "#E7985C" },
  { d: "M10 296L30 180L180 90L420 250L380 292Z", c: [210, 220], f: "#F0A766" },
  { d: "M428 -40L210 -10L180 90L420 250Z", c: [340, 80], f: "#E7985C" },
];

export const Wall: React.FC<{ t: number }> = ({ t }) => {
  const gy = 1378;
  const b = BURST;
  const broke = t >= b;
  const e = out(t, b, b + 0.75);
  const jolt = shake(t, b, 16, 11, 7);
  // máy quay: đẩy chậm từ khung đầu tiên, rồi lao thẳng vào mặt trắng của khối muối
  const z0 = 1 + 0.055 * io(t, 0, b);
  const dive = inn(t, CUT.kitchen - 0.36, CUT.kitchen + 0.02);
  const z = z0 * Math.pow(16, dive);
  const focus = io(t, BURST, CUT.kitchen - 0.12);
  const alarmed = t > b;
  const cubeS = broke ? 1.62 * pop(t, b, 0.42, 2.3) : 0;
  return (
    <g transform={cam(540 - jolt, mix(960, 1068, focus), z)}>
      <Bg
        stops={[
          ["#12083C", 0],
          ["#34146F", 0.26],
          ["#7A2B96", 0.46],
          ["#E2578B", 0.66],
          ["#FF9A6B", 0.8],
        ]}
        h={1900}
      />
      <Rays x={792} y={372} n={9} color="#FFD9A0" o={0.07} rot={t * 2} />
      <Dust t={t} n={34} h={900} seed={3} colors={[C.cream, "#FFB6D0", "#B7A0FF"]} kinds={["dot", "dot", "star", "ring"]} o={0.75} rise={4} />
      <circle cx={792} cy={372} r={250} fill="#FFE3A0" opacity={0.08} />
      <circle cx={792} cy={372} r={196} fill="#FFE3A0" opacity={0.12} />
      <circle cx={792} cy={372} r={142} fill="#FFE3A0" />
      <g fill="#F6C878">
        <circle cx={748} cy={336} r={26} />
        <circle cx={838} cy={410} r={34} />
        <circle cx={786} cy={446} r={14} />
        <circle cx={842} cy={330} r={13} />
      </g>
      {/* thành phố phía sau, mờ dần theo độ sâu */}
      <g transform={`translate(${-t * 5} 0)`}>
        <Ziggurat x={330} y={690} s={1.06} flat="#5E2390" />
        <g fill="#FFC65C" opacity={0.9}>
          <rect x={318} y={250} width={26} height={34} rx={12} />
          <rect x={196} y={470} width={14} height={20} rx={6} />
          <rect x={432} y={470} width={14} height={20} rx={6} />
          <rect x={250} y={590} width={14} height={20} rx={6} />
          <rect x={520} y={590} width={14} height={20} rx={6} />
        </g>
        <Palm x={905} y={720} s={0.72} t={t} flat="#4C1B80" seed={2} />
        <Palm x={1000} y={730} s={0.55} t={t} flat="#4C1B80" seed={5} />
        <Palm x={-6} y={730} s={0.8} t={t} flat="#4C1B80" seed={8} />
      </g>
      <Glow x={540} y={760} r={700} ry={260} color="#FF8F7A" o={0.35} />

      {/* lính gác trên mặt tường */}
      <Guard
        x={262}
        y={878}
        s={0.62}
        t={t}
        seed={4}
        mouth={alarmed ? "o" : "flat"}
        brow={alarmed ? -16 : 12}
        look={alarmed ? [0.8, 1] : [wob(t, 0.45, 1), 0]}
        headY={alarmed ? -12 * pop(t, b, 0.3) : 0}
        spear={alarmed ? -8 : 0}
        shadow={false}
      />
      <Guard
        x={820}
        y={878}
        s={0.62}
        t={t}
        seed={7}
        flip
        mouth={alarmed ? "o" : "flat"}
        brow={alarmed ? -16 : 12}
        look={alarmed ? [0.8, 1] : [wob(t, 0.45, 2.4), 0]}
        headY={alarmed ? -12 * pop(t, b + 0.05, 0.3) : 0}
        spear={alarmed ? -8 : 0}
        shadow={false}
      />
      <CityWall y={724} h={gy - 724} />
      <Tower x={40} y={gy} h={760} w={230} />
      <Tower x={1040} y={gy} h={760} w={230} />
      <Torch x={186} y={930} t={t} seed={1} />
      <Torch x={894} y={930} t={t} seed={2} />
      <Ground y={gy} />

      {/* những hạt muối nhỏ lẻn dọc chân tường */}
      {range(7).map((i) => {
        const sp = 74 + 30 * rnd(i + 2);
        const px = -140 + ((i * 190 + t * sp) % 1400);
        const hop = Math.abs(Math.sin(t * 5.4 + i * 1.3));
        return <Grain key={i} x={px} y={gy + 2 - hop * 24} s={1.5 + rnd(i) * 0.7} r={hop * 14 - 7} />;
      })}

      <Shadow x={540} y={gy + 8} rx={400} ry={26} o={0.45} />
      {!broke ? (
        <Tablet x={540} y={1050} w={856} h={600} r={wob(t, 0.3) * 0.5}>
          <Cuneiform x={-352} y={-244} w={704} s={1.12} c="#C2713F" seed={2} />
          <Carved x={0} y={-70} size={136}>
            KẺ THÙ NÀY
          </Carved>
          <Carved x={0} y={64} size={136}>
            KHÔNG CẦM
          </Carved>
          <Carved x={0} y={208} size={158} c="#C21E3A">
            GƯƠM
          </Carved>
          <Cuneiform x={-366} y={132} w={130} rows={2} gap={44} s={0.95} c="#C2713F" seed={5} />
          <Cuneiform x={236} y={132} w={130} rows={2} gap={44} s={0.95} c="#C2713F" seed={6} />
          {/* vết nứt báo trước */}
          <path
            d="M-90 -90L-40 -10L30 -30L70 40L10 110L60 190M-40 -10L-150 30L-200 -20M70 40L180 20L230 80"
            fill="none"
            stroke="#5B1F2E"
            strokeWidth={9}
            strokeLinejoin="round"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={1 - io(t, b - 0.34, b)}
          />
        </Tablet>
      ) : (
        <g>
          <Glow x={540} y={1060} r={mix(200, 760, e)} color="#FFFFFF" o={0.75 * (1 - e * 0.5)} />
          {SHARDS.map((k, i) => {
            const q = out(t, b, b + 0.9);
            const dx = k.c[0] * (1.55 + rnd(i) * 0.5) * q;
            const dy = k.c[1] * 1.7 * q + 520 * Math.pow(clamp((t - b) / 0.9), 2);
            return (
              <g key={i} transform={`translate(${540 + dx} ${1050 + dy}) rotate(${(rnd(i + 4) - 0.5) * 190 * q} ${k.c[0]} ${k.c[1]})`}>
                <path transform="translate(0 18)" d={k.d} fill="#A9573A" />
                <path d={k.d} fill={k.f} />
              </g>
            );
          })}
          <Puff x={540} y={1100} p={clamp((t - b) / 0.62)} color="#F6C08A" r={520} size={90} n={16} />
          <SaltCube
            x={534}
            y={1092}
            s={cubeS}
            t={t}
            mood="evil"
            open={1}
            look={[0, 0]}
            r={shake(t, b, 7, 4, 5)}
            armL={[-150, mix(60, -58, out(t, b + 0.05, b + 0.35))]}
            armR={[172, mix(40, -70, out(t, b + 0.05, b + 0.35))]}
          />
          {range(14).map((i) => {
            const a = rr(i + 11, 0, 6.28);
            const d = rr(i + 21, 240, 620) * e;
            return <Grain key={i} x={540 + Math.cos(a) * d} y={1060 + Math.sin(a) * d * 0.8} s={rr(i + 31, 0.9, 2)} r={a * 120 * e} o={1 - inn(t, b + 0.5, b + 1)} />;
          })}
        </g>
      )}
      <rect x={-900} y={-900} width={2900} height={3800} fill="#FFFFFF" opacity={inn(t, CUT.kitchen - 0.1, CUT.kitchen + 0.02)} />
    </g>
  );
};

// ───────────── Cảnh 2: hũ muối trong bếp ─────────────

export const LAMP = { x: 540, y: 344, r: 62 };

export const Kitchen: React.FC<{ t: number }> = ({ t }) => {
  const a = CUT.kitchen;
  const pull = out(t, a, a + 0.62);
  const z = Math.pow(13, 1 - pull) * (1 + 0.035 * io(t, a + 0.5, CUT.desert));
  const swing = wob(t - a, 0.55) * 2.6;
  const grow = inn(t, CUT.desert - 0.34, CUT.desert + 0.04);
  const eyesUp = pop(t, a + 0.42, 0.4, 1.5);
  const glance = keys(t, [
    [a + 0.7, -0.9],
    [a + 0.95, 0.9],
    [a + 1.25, 0.9],
    [a + 1.42, 0],
  ]);
  const item = (d: number) => pop(t, a + 0.16 + d, 0.4, 1.6);
  return (
    <g>
      <g transform={cam(mix(420, 540, pull), mix(1010, 960, pull), z)}>
        <Bg stops={[["#2A0F5E", 0], ["#5B2394", 0.4], ["#A3398F", 0.78], ["#C9507F", 1]]} />
        {/* gạch ốp bếp */}
        <g opacity={0.5}>
          {range(9).map((r) =>
            range(8).map((c) => (
              <rect
                key={`${r}-${c}`}
                x={-60 + c * 160 + (r % 2) * 80}
                y={560 + r * 78}
                width={150}
                height={68}
                rx={12}
                fill={rnd(r * 7 + c * 3) > 0.72 ? "#8E3FA6" : "#6D2B9A"}
              />
            )),
          )}
        </g>
        {/* cửa sổ: vẫn vầng trăng ấy */}
        <g transform="translate(196 356)">
          <rect x={-150} y={-170} width={300} height={340} rx={24} fill="#7A3A2F" />
          <rect x={-128} y={-148} width={256} height={296} rx={12} fill="#170A48" />
          <circle cx={20} cy={-30} r={62} fill="#FFE3A0" />
          <circle cx={4} cy={-46} r={11} fill="#F6C878" />
          <circle cx={40} cy={-10} r={15} fill="#F6C878" />
          <Sparkle x={-80} y={-100} r={14} />
          <Sparkle x={-60} y={70} r={10} />
          <Sparkle x={92} y={90} r={12} />
          <path d="M0 -148V148M-128 6H128" stroke="#7A3A2F" strokeWidth={15} />
          <rect x={-166} y={158} width={332} height={26} rx={10} fill="#9C4C36" />
        </g>
        {/* đèn treo */}
        <g transform={`translate(${LAMP.x} -40) rotate(${swing})`}>
          <path d="M0 0V300" stroke="#1D0A45" strokeWidth={9} />
          <path d="M-150 384Q-140 270 0 262Q140 270 150 384Z" fill="#F2703D" />
          <path d="M40 266Q136 280 150 384H76Q76 310 40 266Z" fill="#C24A3A" />
          <circle cx={0} cy={LAMP.y + 40} r={LAMP.r} fill="#FFE08A" />
        </g>
        <path d="M430 400L-240 2100H1320L650 400Z" fill="#FFD27A" opacity={0.13} />
        <Glow x={LAMP.x} y={LAMP.y} r={470} color="#FFD27A" o={0.55} />
        {/* kệ gỗ */}
        <rect x={-60} y={1276} width={1200} height={48} rx={10} fill="#B9573F" />
        <rect x={-60} y={1276} width={1200} height={16} rx={8} fill="#E07F52" />
        <rect x={-60} y={1324} width={1200} height={30} fill="#1D0A45" opacity={0.3} />
        <path d="M170 1324H230L206 1430H184ZM850 1324H910L896 1430H874Z" fill="#8A3B3B" />
        {/* đồ bếp treo dưới kệ, chìm vào nền */}
        <g transform="translate(0 1600)">
          <rect x={-60} y={-12} width={1200} height={18} rx={9} fill="#7E2C78" />
          <g fill="#8E3580">
            <path d="M190 0V120M190 0" stroke="#8E3580" strokeWidth={16} strokeLinecap="round" />
            <circle cx={190} cy={190} r={86} />
            <rect x={424} y={0} width={18} height={150} rx={9} />
            <path d="M388 150H478L470 262Q433 276 396 262Z" />
            <rect x={632} y={0} width={18} height={160} rx={9} />
            <path d="M578 156H704A63 63 0 0 1 578 156Z" />
            <rect x={866} y={0} width={18} height={110} rx={9} />
            <ellipse cx={875} cy={190} rx={52} ry={84} />
          </g>
          <circle cx={190} cy={190} r={58} fill="#7E2C78" />
          <ellipse cx={875} cy={190} rx={30} ry={58} fill="#7E2C78" />
        </g>
        {/* chai nước mắm */}
        <g transform={tr(164, 1276, item(0.0))}>
          <Shadow rx={92} ry={12} />
          <path d="M-66 0Q-78 0 -78 -14V-250Q-78 -300 -34 -330V-420H34V-330Q78 -300 78 -250V-14Q78 0 66 0Z" fill="#C2542E" />
          <path d="M20 -420H34V-330Q78 -300 78 -250V-14Q78 0 66 0H30Q52 -150 20 -320Z" fill="#8E3331" />
          <rect x={-40} y={-452} width={80} height={44} rx={10} fill="#FFC73B" />
          <rect x={-78} y={-226} width={156} height={128} fill={C.cream} />
          <path d="M44 -226H78V-98H52Q60 -160 44 -226Z" fill={C.creamDim} />
          <Txt x={0} y={-170} size={40} fill="#8E2331">
            NƯỚC
          </Txt>
          <Txt x={0} y={-124} size={40} fill="#8E2331">
            MẮM
          </Txt>
          <path d="M-54 -250V-290Q-52 -304 -36 -318" stroke="#F49A6A" strokeWidth={10} strokeLinecap="round" fill="none" />
        </g>
        {/* hũ ớt */}
        <JarGlass x={918} y={1276} s={0.78 * item(0.08)} fill="#E8364F" fillD="#B5203F" lid="#2BA8B8" lidD="#1C7F9C" level={0.72} label="ỚT" labelBg={C.cream} w={230} h={270} />
        {/* tỏi treo */}
        <g transform={`translate(872 470) rotate(${wob(t, 0.4, 2) * 4}) scale(${item(0.12)})`}>
          <path d="M0 -90V200" stroke="#D9A55F" strokeWidth={10} strokeLinecap="round" />
          {range(4).map((i) => (
            <g key={i} transform={`translate(${i % 2 ? 26 : -26} ${i * 56 - 20}) rotate(${i % 2 ? 20 : -20})`}>
              <path d="M0 -40Q8 -20 34 -4Q42 34 0 40Q-42 34 -34 -4Q-8 -20 0 -40Z" fill={C.cream} />
              <path d="M8 -26Q18 -14 34 -4Q42 34 0 40Q26 14 8 -26Z" fill={C.creamDim} />
            </g>
          ))}
        </g>
        {/* nhân vật chính: hũ muối */}
        <JarGlass
          x={540}
          y={1276}
          s={1.5}
          level={0.66}
          label="MUỐI"
          inside={
            <g>
              <g transform={`translate(-4 ${-176 + (1 - eyesUp) * 210})`}>
                <SaltCube s={0.92} t={t} seed={3} mood={t > a + 1.42 ? "evil" : "sly"} look={[glance, 0.1]} open={eyesUp > 0.5 ? undefined : 0.09} limbs={false} />
              </g>
              <path d="M-160 -132Q-90 -164 -20 -138Q60 -110 160 -146V20H-160Z" fill={C.salt} />
              <path d="M60 -120Q100 -60 60 20H160V-146Q110 -128 60 -120Z" fill={C.saltShade} />
            </g>
          }
        />
        <Dust t={t} n={22} seed={8} colors={["#FFD27A", "#FFB4C8"]} o={0.6} />
      </g>
      {grow > 0 ? <circle cx={LAMP.x} cy={LAMP.y} r={mix(LAMP.r, 1750, grow)} fill={lerpColor("#FFE08A", "#FFE9B0", grow)} /> : null}
      <rect x={-20} y={-20} width={1120} height={1960} fill="#FFFFFF" opacity={1 - out(t, a, a + 0.16)} />
    </g>
  );
};

export const HOOK_END = L.s02.end;
