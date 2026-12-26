// Đoạn 1: ba lý do nghỉ đầu tiên (0 → 13 giây)
import React from "react";
import { at, CUT, TOTAL } from "../beats";
import { Brush, Bubbles, Cliffs, Cup, Door, Folk, Hand, Jar, K, Lamp, Red, Scorpion, Scrawl, Slab } from "../kit";
import { cam, clamp, inn, io, keys, mix, out, pop, range, rnd, shake, wob } from "../../sumer/motion";
import { Bg, Dust, Glow, Puff, Rays, Sparkle, Txt } from "../../sumer/primitives";

type S = { t: number };

/** Gian nhà ủ bia: dùng cho cảnh đầu và cảnh cuối để video lặp liền mạch */
const Room: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Bg stops={[["#FFD978", 0], ["#FFB04A", 0.5], ["#E8743A", 1]]} />
    {/* tường gạch bùn */}
    {range(9).map((r) => range(5).map((i) => rnd(r * 7 + i) > 0.55 ? <rect key={`${r}${i}`} x={i * 250 - 70 + (r % 2) * 120} y={130 + r * 118} width={190} height={70} rx={20} fill="#FFFFFF" opacity={0.13} /> : null))}
    <g transform="translate(860 330)">
      <rect x={-118} y={-150} width={236} height={300} rx={26} fill="#E08A3C" />
      <rect x={-96} y={-128} width={192} height={256} rx={16} fill="#FFF7D6" />
      <circle cx={10} cy={-20} r={56} fill="#FFFFFF" />
      <path d="M-96 128V70L-20 0Q0 -14 20 4L96 80V128Z" fill="#FFC976" />
      <path d="M-96 -52H96" stroke="#E08A3C" strokeWidth={13} />
    </g>
    <path d="M770 220L956 470L420 1700H-200Z" fill="#FFF6CF" opacity={0.3 + 0.03 * wob(t, 0.3)} />
    {/* kệ và vò phía sau */}
    <rect x={-20} y={600} width={300} height={26} rx={13} fill="#B9582E" />
    <Jar x={70} y={598} s={0.62} foam={0} band="#F2B84B" t={t} />
    <Jar x={206} y={598} s={0.45} foam={0} band={K.tealD} t={t} />
    <rect x={820} y={760} width={320} height={26} rx={13} fill="#B9582E" />
    <Jar x={920} y={758} s={0.6} foam={0} band={K.tealD} t={t} />
    <path d="M-100 1330Q540 1270 1180 1330V2100H-100Z" fill="#B5502F" />
    <path d="M-100 1330Q540 1270 1180 1330" fill="none" stroke="#FFC873" strokeWidth={12} />
    <Dust t={t} n={22} colors={["#FFFFFF", "#FFF2C0"]} o={0.6} seed={4} />
  </g>
);

export const Brew: React.FC<S> = ({ t }) => {
  const b = at("s01", "ủ") - 0.04;
  const p = pop(t, b, 0.4);
  const z = mix(1.02, 1.09, t / 1.8);
  return (
    <g transform={cam(540, 900, z)}>
      <Room t={t} />
      <Glow x={540} y={760} r={640} color="#FFF3B8" o={0.6} />
      <Folk
        x={540} y={1410} s={1.92} t={t} seed={3} skin={0} hair="bob" legs={false} sit collar={K.teal}
        mouth={t < b ? "smile" : "grin"} mouthS={1.15} brow={-8} browY={-8 * p} look={[t < b ? 0.1 : 0, t < b ? 0.75 : 0.2]} open={t < b ? undefined : 1}
        armL={null} armR={null} headR={-3 + 4 * p} headY={-10 * p} light={{ side: 1, rim: "#FFF4C2" }}
      />
      <path d="M396 890Q60 1010 232 1290" fill="none" stroke="#9E5233" strokeWidth={76} strokeLinecap="round" /><path d="M684 890Q1020 1010 848 1290" fill="none" stroke="#C97A4A" strokeWidth={76} strokeLinecap="round" />
      <Bubbles x={540} y={900} t={t + 3} n={14} w={420} h={560} s={1.25} />
      <Jar x={540} y={1500} s={2.5} t={t} foam={1 + 0.22 * p + 0.04 * wob(t, 1.2)} />
      <Puff x={540} y={940} p={clamp((t - b) / 0.6)} color="#FFFFFF" n={14} r={360} size={46} flat={0.6} />
      <Slab x={540} y={1210} w={600} h={320} r={-2 + shake(t, b, 3, 5, 6)}>
        <Txt x={0} y={-58} size={86} fill={K.ink}>NGHỈ LÀM:</Txt>
        <Red x={0} y={112} size={164}>Ủ BIA</Red>
      </Slab>
      <Hand x={236} y={1300} s={1.9} r={64} c="#C97A4A" d="#9E5233" flip />
      <Hand x={844} y={1300} s={1.9} r={-64} c="#C97A4A" d="#9E5233" />
    </g>
  );
};

const Office: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Bg stops={[["#0B3E63", 0], ["#0E6F86", 0.6], ["#0A3A5A", 1]]} />
    <Rays x={900} y={-100} n={9} color="#7CF0E0" o={0.09} rot={t * 2} />
    <Cliffs y={1150} a="#0F5877" b="#0D4B69" c="#0B3F5C" hi="#1D7F96" dx={-t * 6} />
    <path d="M-200 1140Q540 1080 1280 1140V2200H-200Z" fill="#082C48" />
    <Dust t={t} n={26} colors={["#7CF0E0", "#FFE3A0"]} o={0.5} seed={9} />
  </g>
);

const Foreman: React.FC<{ t: number } & Partial<React.ComponentProps<typeof Folk>>> = ({ t, ...p }) => (
  <Folk t={t} seed={11} skin={1} hair="short" collar="#F2A23A" legs={false} light={{ side: 1, rim: "#8FF5E4" }} {...p} />
);

/** Phiến đá của quản đốc: mỗi dòng một người, đỏ là lý do */
const Book: React.FC<{ rows: readonly [string, number][]; seed?: number }> = ({ rows }) => (
  <g>
    {rows.map(([w, p], i) => (
      <g key={i} transform={`translate(0 ${-205 + i * 172})`}>
        <Red x={-212} y={20} size={82} p={p} anchor="start" w={460}>{w}</Red>
        <Scrawl x={-212} y={62} w={420} s={1.15} seed={i + 2} />
        <path d="M-215 96H215" stroke={K.stoneD} strokeWidth={6} strokeLinecap="round" />
      </g>
    ))}
  </g>
);

export const Boss: React.FC<S> = ({ t }) => {
  const a = CUT.boss, n = at("s02", "gật"), w0 = at("s02", "ghi") - 0.12, w1 = at("s02", "sổ") + 0.16;
  const nod = 34 * Math.abs(Math.sin(clamp((t - n) / 0.62) * Math.PI * 2)) * (t > n ? 1 : 0);
  const w = io(t, w0, w1);
  const bx = 560 + 330 * w + wob(t, 7) * 6 * (w > 0 && w < 1 ? 1 : 0);
  return (
    <g transform={cam(540, 900, mix(1.0, 1.06, (t - a) / 1.7))}>
      <Office t={t} />
      <Glow x={700} y={900} r={620} color="#FFE9B0" o={0.5} />
      <Foreman t={t} x={310} y={1530} s={2.05} headY={nod * 0.6} headR={4} look={[0.9, w > 0 ? 0.9 : 0.3]} brow={-3} mouth="smile" lid={0.22} armL={null} armR={null} />
      <path d={`M560 1050Q760 980 ${bx + 86} 730`} fill="none" stroke="#B4653D" strokeWidth={74} strokeLinecap="round" />
      <g transform={`rotate(${shake(t, w1, 1.4, 6, 7)} 740 1080)`}>
        <Slab x={740} y={1090} w={570} h={600} r={3}>
          <Book rows={[["Ủ BIA", w], ["", 0], ["", 0]]} />
        </Slab>
      </g>
      <Hand x={486} y={1300} s={1.9} r={-10} c="#B4653D" d="#87432C" />
      <Brush x={bx} y={905} r={28} s={1.05} />
      <Hand x={bx + 90} y={740} s={1.7} r={-36} c="#B4653D" d="#87432C" />
    </g>
  );
};

const Day: React.FC<{ t: number; dx?: number }> = ({ t, dx = 0 }) => (
  <g>
    <Bg stops={[["#7FD8F0", 0], ["#CFEFD8", 0.32], ["#FFE6A6", 0.55], ["#FFC777", 1]]} />
    <circle cx={820} cy={330} r={104} fill="#FFFBE0" /><Glow x={820} y={330} r={460} color="#FFFDE0" o={0.75} />
    <Cliffs y={1010} a="#F2BE84" b="#E39A5C" c="#C97844" hi="#FFE2A8" dx={dx} />
    <Dust t={t} n={16} colors={["#FFFFFF"]} o={0.55} seed={2} h={900} />
  </g>
);

export const Cliff: React.FC<S> = ({ t }) => {
  const a = CUT.cliff, u = t - a;
  const wx = mix(470, 1010, clamp((u - 0.35) / 2.1));
  const tap = Math.max(0, Math.sin(t * 15)) * 8;
  return (
    <g transform={cam(540 + u * 14, 940, mix(1.0, 1.07, u / 2.3))}>
      <Day t={t} dx={-u * 16} />
      <path d="M-300 1000Q540 950 1400 1000V2300H-300Z" fill="#F6BD73" />
      <path d="M-300 1000Q540 950 1400 1000" fill="none" stroke="#FFE9B8" strokeWidth={14} />
      <Door x={250} y={1080} s={1.45} />
      <path d="M-300 1190Q400 1130 1400 1210V2300H-300Z" fill="#E59C55" />
      {/* biển công trình */}
      <g transform={`translate(760 690) rotate(${wob(t, 0.4) * 1.2})`}>
        <path d="M-150 40V420M150 40V420" stroke="#8A4B2B" strokeWidth={22} strokeLinecap="round" />
        <rect x={-262} y={-118} width={524} height={236} rx={26} fill="#8A4B2B" />
        <rect x={-246} y={-104} width={492} height={206} rx={18} fill="#FFF0C9" />
        <Txt x={0} y={-18} size={66} fill={K.ink}>LĂNG NHÀ VUA</Txt>
        <Txt x={0} y={66} size={54} fill={K.tealD}>đang thi công</Txt>
      </g>
      <Folk x={250} y={1360} s={1.12} t={t} seed={5} skin={2} hair="nemes" beard collar={K.gold} kilt="#FFFFFF" brow={24} browY={6} mouth="sad" look={[clamp((wx - 420) / 250), 0.2]}
        armL={[[-160, -230], [-66, -190]]} armR={[[160, -230], [66, -190]]} headY={-tap * 0.4} light={{ side: 1, rim: "#FFF4C2" }} />
      <Folk x={wx} y={1440} s={1.18} t={t} seed={8} skin={3} hair="bob" collar="#F2A23A" walk={t * 1.9} mouth="smirk" look={[0.9, -0.2]} brow={-6}
        armL={[[-130, -250], [-120, -170]]} armR={[[150, -260], [128, -330]]} holdR={<Cup s={1.25} y={-14} />} light={{ side: 1, rim: "#FFF4C2" }} />
      <Txt x={wx + 60} y={820 - ((t * 60) % 90)} size={80} fill="#FFFFFF" o={0.9 * Math.sin((((t * 60) % 90) / 90) * Math.PI)}>♪</Txt>
    </g>
  );
};

export const Moon: React.FC<S> = ({ t }) => {
  const a = CUT.moon, u = t - a, c = at("s03", "Khon"), k = pop(t, c - 0.1, 0.25);
  return (
    <g transform={cam(540, 900, mix(1.0, 1.06, u / 1.7))}>
      <Bg stops={[["#120A4A", 0], ["#33209A", 0.5], ["#6B3CC7", 1]]} />
      <Dust t={t} n={46} colors={["#FFFFFF", "#FFE3A0", "#A79BFF"]} o={0.8} seed={3} h={1100} kinds={["dot", "dot", "star"]} />
      <Glow x={540} y={520} r={620} color="#FFE9A8" o={0.55} />
      <circle cx={540} cy={520} r={290} fill="#FFF0B8" />
      <circle cx={620} cy={470} r={34} fill="#F2D58C" opacity={0.7} /><circle cx={440} cy={400} r={50} fill="#F2D58C" opacity={0.6} /><circle cx={470} cy={620} r={28} fill="#F2D58C" opacity={0.6} />
      <Cliffs y={1180} a="#2B1A86" b="#231472" c="#1C105F" hi="#7C5BE0" />
      <Folk x={300} y={1430} s={1.42} t={t} seed={8} skin={3} hair="bob" collar="#F2A23A" legs={false} mouth="grin" brow={-10} look={[0.9, -0.1]} headR={5 + 4 * k}
        armL={[[-150, -210], [-90, -140]]} armR={[[150, -200], [mix(110, 132, k), mix(-250, -306, k)]]} holdR={<Cup s={1.3} y={-10} r={8 * k} />} light={{ side: 1, rim: "#FFE9A8" }} />
      <Folk x={790} y={1430} s={1.42} flip t={t} seed={14} skin={2} hair="side" collar={K.teal} legs={false} mouth="grin" brow={-10} look={[0.9, -0.1]} headR={5 + 4 * k}
        armL={[[-150, -210], [-90, -140]]} armR={[[150, -200], [mix(110, 134, k), mix(-250, -306, k)]]} holdR={<Cup s={1.3} y={-10} r={8 * k} />} light={{ side: 1, rim: "#FFE9A8" }} />
      {k > 0.5 ? range(8).map((i) => { const q = clamp((t - c) / 0.5), g = (i / 8) * Math.PI * 2; return <Sparkle key={i} x={545 + Math.cos(g) * 190 * out(q, 0, 1)} y={900 + Math.sin(g) * 150 * out(q, 0, 1)} r={36 * (1 - q)} color="#FFF6CF" />; }) : null}
      <rect x={-40} y={1250} width={1160} height={70} rx={24} fill="#A85A34" /><rect x={-40} y={1250} width={1160} height={20} rx={10} fill="#E99A5B" />
      <path d="M-40 1310H1120V2200H-40Z" fill="#3A1D7A" />
      <Slab x={820} y={1205} w={380} h={104} s={pop(t, a + 0.25, 0.35)}><Txt x={0} y={26} size={76} fill={K.ink}>KHONSU</Txt></Slab>
      <Jar x={540} y={1256} s={0.95} t={t} />
    </g>
  );
};

export const Gap: React.FC<S> = ({ t }) => {
  const a = CUT.gap, u = t - a;
  const blinkOn = Math.sin(t * 13) > -0.2;
  return (
    <g transform={cam(540, 930, mix(1.0, 1.05, u))}>
      <Bg stops={[["#FFE9B0", 0], ["#FFD07C", 0.55], ["#EFA052", 1]]} />
      <Rays x={540} y={760} n={12} color="#FFFFFF" o={0.22} rot={t * 4} />
      <rect x={-60} y={480} width={1200} height={760} rx={30} fill="#F3B566" />
      {range(6).map((r) => range(5).map((i) => <rect key={`${r}${i}`} x={i * 246 - 60 + (r % 2) * 120} y={500 + r * 122} width={226} height={102} rx={16} fill="#FFFFFF" opacity={0.1 + 0.1 * rnd(r * 5 + i)} />))}
      <path d="M-100 1230H1180V2200H-100Z" fill="#C9773D" /><rect x={-100} y={1224} width={1280} height={18} fill="#FFE2A0" />
      <g fill="none" stroke="#7B3F27" strokeWidth={14} strokeDasharray="34 26" strokeLinecap="round" opacity={blinkOn ? 1 : 0.35}>
        <circle cx={540} cy={800} r={128} /><path d="M440 960Q410 1130 420 1240M640 960Q670 1130 660 1240M430 960H650" />
      </g>
      <Txt x={540} y={866} size={190} fill="#7B3F27">?</Txt>
      <Slab x={540} y={560} w={390} h={116} s={pop(t, a, 0.3)}><Txt x={0} y={32} size={88} fill={K.ink}>KHONSU</Txt></Slab>
      {([[185, 1, 21, 1], [895, -1, 22, 0]] as const).map(([x, k, sd, sk]) => (
        <Folk key={x} x={x} y={1360} s={1.28} flip={k < 0} t={t} seed={sd} skin={sk} hair={sk ? "bald" : "bob"} mouth="flat" look={[0.95, -0.1]} brow={-12} browY={-6}
          collar={null} headR={6} armR={[[130, -250], [96, -330]]} holdR={<g transform="rotate(20)"><rect x={-9} y={-90} width={18} height={150} rx={8} fill="#8A4B2B" /><rect x={-46} y={-128} width={92} height={52} rx={14} fill="#C7D2E0" /></g>} light={{ side: 1, rim: "#FFF6D0" }} />
      ))}
      <g transform="translate(560 1330) rotate(74)"><rect x={-11} y={-110} width={22} height={200} rx={9} fill="#8A4B2B" /><rect x={-56} y={-150} width={112} height={60} rx={16} fill="#C7D2E0" /></g>
    </g>
  );
};

export const Party: React.FC<S> = ({ t }) => {
  const a = CUT.party, u = t - a, h = Math.abs(Math.sin(t * 8.4));
  return (
    <g transform={cam(540, 920, mix(1.1, 1.0, out(u, 0, 0.5)))}>
      <Bg stops={[["#2A1172", 0], ["#6A2BC0", 0.55], ["#3A1688", 1]]} />
      <Rays x={540} y={860} n={14} color="#FFD36B" o={0.2} rot={t * 26} />
      <Glow x={540} y={820} r={640} color="#FFC65C" o={0.6} />
      {range(3).map((r) => <path key={r} d={`M-60 ${230 + r * 90}Q540 ${470 + r * 100} 1140 ${230 + r * 90}`} fill="none" stroke="#FFD98A" strokeWidth={7} />)}
      {range(12).map((i) => { const x = 60 + i * 88, q = (x + 60) / 1200, y = 230 + 480 * q * (1 - q) + 6; return <path key={i} d={`M${x - 30} ${y - 4}H${x + 30}L${x} ${y + 66}Z`} fill={[K.gold, K.teal, "#6FB7FF", "#FFF3D8"][i % 4]} transform={`rotate(${wob(t, 1.4, i) * 9} ${x} ${y})`} />; })}
      {range(5).map((i) => <Folk key={i} x={110 + i * 215} y={1330 - Math.abs(Math.sin(t * 8.4 + i)) * 46} s={0.98} t={t} seed={30 + i} skin={i} hair={(["bob", "side", "short", "bob", "short"] as const)[i]} mouth="grin" shadow={false} armL={[[-150, -330], [-120, -440]]} armR={[[150, -330], [120, -440]]} dim={0.42} light={{ side: i < 2 ? 1 : -1, rim: "#FFC65C" }} />)}
      <path d="M-100 1330H1180V2200H-100Z" fill="#250E63" />
      <Folk x={540} y={1530 - h * 40} s={1.72} t={t} seed={14} skin={2} hair="side" band collar={K.teal} mouth="grin" mouthS={1.2} brow={-14} browY={-8} look={[0, -0.2]} open={1} headR={wob(t, 1.3) * 6}
        armL={[[-170, -300], [-150, -430]]} armR={[[170, -300], [150, -430]]} holdL={<Cup s={1.35} y={-12} r={-10} />} holdR={<Cup s={1.35} y={-12} r={10} />} light={{ side: 1, rim: "#FFD36B" }} />
      {range(34).map((i) => { const q = (u * (0.5 + rnd(i) * 0.4) + rnd(i + 5)) % 1; return <rect key={i} x={rnd(i * 3) * 1080} y={-60 + q * 1500} width={20} height={32} rx={6} fill={[K.gold, "#7CF0E0", "#FFF3D8", "#8FB8FF"][i % 4]} transform={`rotate(${q * 700 + i * 40} ${rnd(i * 3) * 1080 + 10} ${-44 + q * 1500})`} />; })}
      <Slab x={540} y={1305} w={680} h={180} r={-2} s={pop(t, at("s04", "nghỉ") - 0.05, 0.3)}>
        <Red x={0} y={42} size={104}>NHÀ CÓ TIỆC</Red>
      </Slab>
    </g>
  );
};

export const Sting: React.FC<S> = ({ t }) => {
  const a = CUT.scorpion, h = at("s05", "chích") - 0.02;
  const strike = keys(t, [[a, 0], [h - 0.22, -0.6], [h, 1.7], [h + 0.35, 0.5]]);
  const j = t > h ? Math.sin(clamp((t - h) / 0.55) * Math.PI) : 0;
  const hit = t > h;
  return (
    <g transform={cam(540 + shake(t, h, 26, 8, 7), 920 + shake(t, h, 18, 11, 7), mix(1.0, 1.08, (t - a) / 1.5))}>
      <Bg stops={[["#FFE99A", 0], ["#FFCB5E", 0.5], ["#F2953F", 1]]} />
      <Rays x={650} y={760} n={14} color="#FFFFFF" o={hit ? 0.4 : 0.16} rot={t * 8} />
      <path d="M-200 1180Q540 1120 1280 1180V2300H-200Z" fill="#E08439" /><path d="M-200 1180Q540 1120 1280 1180" fill="none" stroke="#FFEBB0" strokeWidth={13} />
      <Folk x={770} y={1390 - j * 200} s={1.72} t={t} seed={40} skin={1} hair="bald" collar={null} walk={hit ? t * 5 : 0} mouth={hit ? "o" : "smile"} mouthS={hit ? 1.9 : 1} open={hit ? 1.12 : undefined}
        look={hit ? [-0.7, 0.9] : [0.7, -0.4]} brow={hit ? -26 : -2} browY={hit ? -22 : 0} headR={hit ? 9 : -4} sweat={hit ? 1.3 : 0}
        armL={hit ? [[-180, -300], [-160, -430]] : [[-130, -226], [-84, -170]]} armR={hit ? [[170, -300], [150, -440]] : [[130, -226], [84, -170]]} openL={hit} openR={hit} light={{ side: 1, rim: "#FFF7CF" }} />
      <Scorpion x={350 + (hit ? 0 : mix(-120, 0, out(t, a, h - 0.2)))} y={1290} s={1.55} t={t} strike={strike} />
      {hit ? <g opacity={1 - clamp((t - h) / 0.4)}><Sparkle x={520} y={1130} r={260 * out(t, h, h + 0.3)} color="#FFFFFF" /><Sparkle x={520} y={1130} r={200 * out(t, h, h + 0.3)} color="#FFFFFF" rot={45} /></g> : null}
      <Lamp x={-400} y={0} t={t} />
    </g>
  );
};

export const Wave: React.FC<S> = ({ t }) => {
  const a = CUT.wave, u = t - a, w = Math.sin(t * 15) * 15;
  return (
    <g transform={cam(540, 900, mix(1.06, 1.0, out(u, 0, 1.4)))}>
      <Office t={t} />
      <Glow x={540} y={800} r={700} color="#FFE9B0" o={0.4} />
      <Slab x={830} y={1080} w={560} h={640} r={5}><Book rows={[["Ủ BIA", 1], ["UỐNG", 1], ["BỌ CẠP", io(t, a + 0.1, a + 0.7)]]} /></Slab>
      <Foreman t={t} x={420} y={1560} s={2.15} headR={-5 + wob(t, 1.2) * 3} look={[-0.5, 0.2]} brow={-24} browY={-10} mouth="wobble" mouthS={1.25} lid={0.12} armL={[[-215, -110], [-140, -352]]} armR={null} openL handL={w} sweat={0.9} />
    </g>
  );
};

export const You: React.FC<S> = ({ t }) => {
  const a = CUT.you, u = t - a, e = TOTAL - 0.05;
  const lean = io(t, a, a + 0.5);
  const back = inn(t, e - 0.28, e);
  return (
    <g transform={cam(540, 900, mix(1.0, 1.02, clamp(u / 2)))}>
      <Room t={t} />
      <Glow x={540} y={760} r={640} color="#FFF3B8" o={0.6} />
      <Folk x={540} y={1410} s={mix(1.92, 2.0, lean)} t={t} seed={3} skin={0} hair="bob" legs={false} sit collar={K.teal} mouth={u < 0.55 ? "smile" : "smirk"} mouthS={1.15}
        brow={-8} browY={-10 * pop(t, at("s19", "vô") - 0.05, 0.3)} look={[0, 0.05]} armL={null} armR={null} headR={wob(t, 0.5) * 4} light={{ side: 1, rim: "#FFF4C2" }} />
      <path d="M396 890Q60 1010 232 1290" fill="none" stroke="#9E5233" strokeWidth={76} strokeLinecap="round" /><path d="M684 890Q1020 1010 848 1290" fill="none" stroke="#C97A4A" strokeWidth={76} strokeLinecap="round" />
      <Bubbles x={540} y={900} t={t + 3} n={14} w={420} h={560} s={1.25} />
      <Jar x={540} y={1500} s={2.5} t={t} />
      <Slab x={540} y={1210} w={600} h={300} r={-2}>
        <Txt x={0} y={-34} size={92} fill={K.ink}>BẠN NGHỈ VÌ:</Txt>
        <path d="M-210 100H210" stroke={K.red} strokeWidth={12} strokeDasharray="30 22" strokeLinecap="round" opacity={0.55 + 0.45 * Math.sin(t * 9)} />
      </Slab>
      <Hand x={236} y={1300} s={1.9} r={64} c="#C97A4A" d="#9E5233" flip /><Hand x={844} y={1300} s={1.9} r={-64} c="#C97A4A" d="#9E5233" />
      <g transform={`translate(${mix(700, 90, out(t, a + 0.15, a + 0.6)) + back * 700} ${wob(t, 1.6) * 10})`}>
        <path d="M790 1090Q1000 1010 1300 1090" fill="none" stroke="#B4653D" strokeWidth={84} strokeLinecap="round" />
        <Brush x={650} y={1306} r={34} s={1.15} /><Hand x={772} y={1100} s={1.9} r={-50} c="#B4653D" d="#87432C" />
      </g>
    </g>
  );
};
export { Office, Foreman, Day };
