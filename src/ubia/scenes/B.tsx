// Đoạn 2: phiến đá, mực đỏ và ông sếp (13 → 41 giây)
import React, { useId } from "react";
import { at, CUT } from "../beats";
import { Brush, Cliffs, Door, Folk, Hand, Jar, K, Lamp, Red, Rock, Scrawl, Slab } from "../kit";
import { cam, clamp, inn, io, mix, out, pop, range, rnd, rr, shake, wob } from "../../sumer/motion";
import { Bg, Dust, Glow, Puff, Rays, Txt } from "../../sumer/primitives";
import { Palm } from "../../sumer/props";
import { Day, Foreman, Office } from "./A";

type S = { t: number };
const REASONS = ["Ủ BIA", "UỐNG", "BỌ CẠP", "ĐAU MẮT", "ỐM", "ỐM", "VỚI SẾP", "ỐM"];

export const TheSlab: React.FC<S> = ({ t }) => {
  const a = CUT.slab, u = t - a, z = mix(2.5, 1, out(u, 0, 0.75));
  return (
    <g transform={`translate(0 ${-u * 6})`}>
      <Bg stops={[["#150B4F", 0], ["#3A22A8", 0.55], ["#1E1168", 1]]} />
      <Rays x={540} y={780} n={13} color="#FFE3A0" o={0.17} rot={t * 5} />
      <Glow x={540} y={780} r={760} color="#FFD98A" o={0.55} />
      <Dust t={t} n={46} colors={["#FFFFFF", "#FFE3A0", "#9C8BFF"]} o={0.8} seed={12} />
      <g transform={`translate(540 ${780 + wob(t, 0.35) * 10}) scale(${z}) rotate(${mix(3, -3, out(u, 0, 1.2))})`}>
        <Slab x={0} y={0} w={720} h={830}>
          {range(8).map((i) => {
            const x = i % 2 ? 24 : -320, y = -300 + Math.floor(i / 2) * 190;
            return (
              <g key={i}>
                <Txt x={x} y={y} size={56} fill={K.red} anchor="start">{REASONS[i]}</Txt>
                <Scrawl x={x} y={y + 38} w={290} s={1.1} seed={i + 20} />
                <Scrawl x={x} y={y + 78} w={250} s={0.9} seed={i + 40} c="#6B5A78" />
              </g>
            );
          })}
        </Slab>
      </g>
      <g transform={`translate(540 1318) scale(${pop(t, a + 0.62, 0.35)})`}>
        <rect x={-400} y={-70} width={800} height={134} rx={34} fill="#0C0636" /><rect x={-400} y={-78} width={800} height={134} rx={34} fill={K.gold} />
        <Txt x={0} y={-16} size={56} fill={K.ink}>NĂM 40 ĐỜI RAMSES II</Txt>
        <Txt x={0} y={38} size={44} fill="#7A4A10" w={700}>khoảng 1250 TCN</Txt>
      </g>
    </g>
  );
};

export const Crew: React.FC<S> = ({ t }) => {
  const a = CUT.crew, u = t - a, d = at("s07", "hai") - 0.05;
  const q = io(t, d, d + 0.95), n = Math.round(280 * q);
  return (
    <g transform={cam(540, 900, mix(1.06, 1, out(u, 0, 1.2)))}>
      <Bg stops={[["#FFE6A0", 0], ["#FFC65E", 0.5], ["#F09A48", 1]]} />
      <g transform={`translate(540 760) rotate(${q * 560})`}>{range(16).map((i) => <path key={i} transform={`rotate(${i * 22.5})`} d="M-22 -390L0 -900L22 -390Z" fill="#FFFFFF" opacity={0.18} />)}</g>
      {range(40).map((i) => {
        const r = Math.floor(i / 8), c = i % 8, p = pop(t, a + 0.05 + i * 0.013, 0.3);
        return <Folk key={i} x={104 + c * 125} y={700 + r * 158 - Math.abs(Math.sin(t * 7 + i * 1.7)) * 9} s={0.29 * Math.max(0.001, p)} t={t} seed={i} skin={i * 7} hair={(["bob", "short", "bald", "side", "short"] as const)[(i * 3) % 5]} collar={[K.teal, "#F2A23A", K.blue, null][i % 4]} mouth={(["smile", "flat", "grin", "smirk"] as const)[i % 4]} look={[0, -0.5]} light={{ side: 1, rim: "#FFF4C2" }} />;
      })}
      {(["40 NGƯỜI", `${n} NGÀY`] as const).map((s, i) => (
        <g key={i} transform={`translate(${i ? 786 : 292} 400) scale(${pop(t, i ? d : a + 0.1, 0.35)}) rotate(${i ? 2 : -2})`}>
          <rect x={-224} y={-90} width={448} height={190} rx={38} fill="#8A4B2B" opacity={0.45} /><rect x={-224} y={-104} width={448} height={190} rx={38} fill={i ? K.tealD : K.ink} />
          <Txt x={0} y={24} size={82} fill={K.cream}>{s}</Txt>
        </g>
      ))}
    </g>
  );
};

export const Tomb: React.FC<S> = ({ t }) => {
  const a = CUT.tomb, u = t - a, dur = CUT.ink - a;
  const y0 = mix(560, 1010, io(u, 0.1, dur - 0.5));
  const digs = [[330, 905, 1, 50], [815, 1235, -1, 51], [260, 1560, 1, 52]] as const;
  return (
    <g transform={cam(540, y0, 1.0, 540, 860)}>
      <Bg stops={[["#6FCBEA", 0], ["#FFE0A0", 0.4], ["#FFE0A0", 1]]} />
      <circle cx={860} cy={150} r={86} fill="#FFFBE0" /><Glow x={860} y={150} r={360} color="#FFFDE0" o={0.8} />
      <Cliffs y={560} a="#F2BE84" b="#E39A5C" c="#C97844" hi="#FFE2A8" />
      <path d="M-300 540H1400V3000H-300Z" fill="#5B2A6E" /><path d="M-300 540H1400" stroke="#FFD58E" strokeWidth={22} />
      {range(26).map((i) => <path key={i} transform={`translate(${rr(i, -80, 1160)} ${rr(i + 40, 640, 2100)}) rotate(${rr(i + 9, -20, 20)})`} d="M-46 0Q-30 -26 6 -24Q44 -20 48 2Q20 22 -20 20Q-44 16 -46 0Z" fill={i % 2 ? "#6E3682" : "#4B2160"} />)}
      {/* đường hầm dốc xuống */}
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d="M170 540L240 800H880V1130H230V1460H860V1800" stroke="#33124A" strokeWidth={250} /><path d="M170 540L240 800H880V1130H230V1460H860V1800" stroke="#F0A04B" strokeWidth={222} /><path d="M170 540L240 800H880V1130H230V1460H860V1800" stroke="#FFCF7E" strokeWidth={150} opacity={0.6} />
      </g>
      {range(9).map((i) => <g key={i} transform={`translate(${430 + (i % 3) * 170} ${775 + Math.floor(i / 3) * 330})`}><Scrawl x={-60} y={0} w={110} s={1} seed={i + 3} c="#A8612C" /></g>)}
      <Lamp x={600} y={900} s={0.9} t={t} /><Lamp x={480} y={1230} s={0.9} t={t + 1} /><Lamp x={640} y={1560} s={0.9} t={t + 2} />
      <Glow x={600} y={860} r={240} color="#FFF3B0" o={0.7} /><Glow x={480} y={1190} r={240} color="#FFF3B0" o={0.7} /><Glow x={640} y={1520} r={240} color="#FFF3B0" o={0.7} />
      {digs.map(([x, y, k, sd]) => {
        const h = Math.abs(Math.sin(t * 6 + sd));
        return (
          <g key={sd}>
            <Folk x={x} y={y} s={0.4} flip={k > 0} t={t} seed={sd} skin={sd} hair={sd % 2 ? "bob" : "bald"} collar={null} mouth="flat" look={[0.9, 0]} brow={8} shadow={false}
              armR={[[150, -300], [130, mix(-420, -250, h)]]} holdR={<g transform={`rotate(${mix(-30, 60, h)})`}><rect x={-10} y={-120} width={20} height={190} rx={9} fill="#8A4B2B" /><path d="M-90 -110Q0 -170 90 -110Q0 -136 -90 -110Z" fill="#DCE6F2" stroke="#DCE6F2" strokeWidth={14} /></g>} light={{ side: 1, rim: "#FFF3B0" }} />
            <Puff x={x - k * 92} y={y - 90} p={(t * 0.95 + sd * 0.3) % 1} color="#FFE3B0" n={7} r={70} size={17} seed={sd} />
          </g>
        );
      })}
      <Folk x={540} y={545} s={0.5} t={t} seed={5} skin={2} hair="nemes" beard collar={K.gold} mouth="flat" look={[-0.8, 0.8]} brow={14} armL={[[-150, -230], [-60, -195]]} armR={[[150, -230], [60, -195]]} light={{ side: 1, rim: "#FFF4C2" }} />
      <g transform={`translate(860 1470) scale(${pop(t, at("s07", "vua") - 0.1, 0.4)})`}>
        <path d="M-126 92V-60Q-126 -166 0 -166Q126 -166 126 -60V92Z" fill={K.blueD} /><path d="M-112 80V-60Q-112 -150 0 -150Q112 -150 112 -60V80Z" fill={K.gold} /><path d="M20 -148Q112 -142 112 -60V80H40Z" fill={K.goldD} />
        <path d="M-70 -20H70M-70 20H70M-70 60H70" stroke={K.blue} strokeWidth={15} /><circle cx={0} cy={-84} r={34} fill="#C97A4A" />
        <path d="M-16 -88H-6M6 -88H16M-10 -68H10" stroke={K.ink} strokeWidth={6} strokeLinecap="round" />
      </g>
    </g>
  );
};

export const Ink: React.FC<S> = ({ t }) => {
  const a = CUT.ink, r0 = at("s08", "lý"), day = at("s08", "ngày", 2) - 0.2;
  const items = [["NGÀY 1", "ĐAU MẮT"], ["NGÀY 2", "Ủ BIA"], ["NGÀY 3", "BỌ CẠP"]] as const;
  const p = items.map((_, i) => io(t, r0 + 0.05 + i * 0.5, r0 + 0.46 + i * 0.5));
  const row = t < r0 + 0.5 ? 0 : t < r0 + 1.0 ? 1 : 2;
  const y = 520 + mix(row, row, 1) * 300;
  const bx = 270 + 560 * p[row];
  const glide = row * 300 + 0 * y;
  return (
    <g transform={cam(540, 880 + io(t, a, a + 2.8) * 30, mix(1.02, 1.1, (t - a) / 3))}>
      <Bg stops={[["#FFFAEC", 0], ["#F6E6C8", 1]]} />
      {range(16).map((i) => <circle key={i} cx={rr(i, 0, 1080)} cy={rr(i + 30, 100, 1800)} r={rr(i + 60, 10, 34)} fill="#E9D3AC" opacity={0.6} />)}
      <path d="M-60 120L300 210L520 150L880 260L1200 200" fill="none" stroke="#DDC193" strokeWidth={10} strokeLinejoin="round" />
      {items.map(([d, w], i) => (
        <g key={i} transform={`translate(0 ${450 + i * 300})`}>
          <Red x={120} y={0} size={142} anchor="start" p={p[i]} w={840}>{w}</Red>
          <Txt x={120} y={112} size={92} fill={K.ink} anchor="start">{d}</Txt>
          <Scrawl x={520} y={84} w={430} s={1.6} seed={i + 5} />
          <path d="M110 150H970" stroke="#DDC193" strokeWidth={8} strokeLinecap="round" />
        </g>
      ))}
      <path d="M96 575H560" stroke={K.ink} strokeWidth={0} />
      <g transform={`translate(${bx} ${440 + glide + wob(t, 8) * 12})`} opacity={1}>
        <path d="M230 -40Q520 40 760 420" fill="none" stroke="#B4653D" strokeWidth={130} strokeLinecap="round" />
        <Brush x={0} y={0} r={44} s={1.5} />
        <Hand x={214} y={-150} s={3} r={-30} c="#B4653D" d="#87432C" />
        <path d="M250 -110Q520 10 800 380" fill="none" stroke="#B4653D" strokeWidth={118} strokeLinecap="round" />
      </g>
      {t > day ? <circle cx={300} cy={1140} r={0} /> : null}
    </g>
  );
};

export const Lazy: React.FC<S> = ({ t }) => {
  const a = CUT.lazy, u = t - a, w = at("s09", "lười") - 0.05;
  const z = (x: number, y: number, k: number) => range(3).map((i) => { const q = (t * 0.6 + i / 3 + k * 0.2) % 1; return <Txt key={i} x={x + q * 90} y={y - q * 180} size={40 + q * 54} fill="#FFFFFF" o={Math.sin(q * Math.PI)}>z</Txt>; });
  return (
    <g transform={cam(540 - u * 10, 900, mix(1.0, 1.05, u / 2.4))}>
      <Bg stops={[["#3B2A9E", 0], ["#A24BC4", 0.42], ["#FFA36B", 0.72], ["#FFA36B", 1]]} />
      <Glow x={540} y={1060} r={700} color="#FFE08A" o={0.6} /><circle cx={540} cy={1010} r={170} fill="#FFE9A8" />
      <Cliffs y={1120} a="#7A3FB8" b="#6433A6" c="#4E2790" hi="#FFB27A" />
      <Palm x={110} y={1260} s={1.65} t={t} flat="#35196E" seed={3} /><Palm x={985} y={1260} s={1.75} t={t} flat="#35196E" seed={6} />
      <path d="M-100 1250H1180V2300H-100Z" fill="#43207F" /><path d="M-100 1250H1180" stroke="#FFB27A" strokeWidth={12} />
      {/* võng */}
      <g transform={`rotate(${wob(t, 0.45) * 4} 540 560)`}>
        <path d="M130 850Q540 1190 960 850" fill="none" stroke="#FFF0CF" strokeWidth={20} />
        <Folk x={800} y={1010} s={0.98} r={-88} t={t} seed={60} skin={0} hair="bob" legs shadow={false} mouth="smile" open={0.08} headR={-12} armL={[[-140, -300], [-80, -400]]} armR={[[140, -200], [60, -180]]} light={{ side: 1, rim: "#FFD38A" }} />
        <path d="M130 850Q300 1130 540 1130Q800 1130 960 850Q800 1050 540 1056Q280 1050 130 850Z" fill={K.teal} /><path d="M160 890Q320 1090 540 1092Q770 1090 930 890" fill="none" stroke="#7CF0E0" strokeWidth={10} strokeDasharray="22 18" />
      </g>
      <Folk x={250} y={1400} s={0.96} r={-14} t={t} seed={61} skin={3} hair="bald" mouth="o" open={0.08} mouthS={0.8 + 0.3 * wob(t, 0.5)} headR={-14} armL={[[-140, -190], [-60, -170]]} armR={[[130, -190], [60, -150]]} light={{ side: 1, rim: "#FFD38A" }} />
      <Jar x={470} y={1396} s={0.8} t={t} r={wob(t, 0.3) * 2} />
      <Folk x={830} y={1400} s={0.96} r={12} t={t} seed={62} skin={2} hair="short" mouth="smile" lid={0.55} open={0.6} headR={10} armL={[[-140, -250], [-110, -400]]} armR={[[140, -250], [110, -400]]} light={{ side: -1, rim: "#FFD38A" }} />
      {z(330, 880, 0)}{z(650, 760, 1)}
      <g transform={`translate(540 430) scale(${pop(t, a + 0.15, 0.4)})`}>
        <circle cx={-250} cy={250} r={24} fill="#FFFFFF" /><circle cx={-196} cy={190} r={40} fill="#FFFFFF" />
        <path d="M-300 70A110 110 0 0 1 -276 -120A140 140 0 0 1 -40 -196A140 140 0 0 1 200 -140A120 120 0 0 1 300 66Q280 130 180 130H-190Q-280 130 -300 70Z" fill="#FFFFFF" />
        <Txt x={0} y={46} size={150 * mix(0.8, 1.16, pop(t, w, 0.3))} fill={K.ink}>{t < w ? "LƯỜI?" : "LƯỜI!"}</Txt>
      </g>
    </g>
  );
};

const RED = range(28).map((i) => (["ỐM", "ỐM", "BIA", "ỐM", "SẾP", "ỐM", "ỐM", "BỌ CẠP"] as const)[(i * 5 + 1 + Math.floor(i / 4) * 3) % 8]);

export const Wait: React.FC<S> = ({ t }) => {
  const lens = useId();
  const a = CUT.wait, d = at("s10", "Đếm") - 0.08, q = out(t, d, d + 0.45);
  const px = mix(1500, 560, q) + Math.sin((t - d) * 4) * 110, py = mix(700, 830, q) + Math.cos((t - d) * 3) * 90;
  return (
    <g>
      <Bg stops={[["#0B3E63", 0], ["#11808C", 0.6], ["#0A3A5A", 1]]} />
      <Rays x={540} y={860} n={18} color="#7CF0E0" o={0.2} rot={t * 6} />
      {t > d - 0.1 ? (
        <g transform={`translate(0 ${mix(1500, 0, q)})`}>
          <Slab x={540} y={830} w={900} h={1000} r={-2}>
            {range(28).map((i) => <Txt key={i} x={-315 + (i % 4) * 210} y={-370 + Math.floor(i / 4) * 132} size={56} fill={K.red}>{RED[i]}</Txt>)}
          </Slab>
          <clipPath id={lens}><circle cx={px} cy={py} r={230} /></clipPath>
          <g clipPath={`url(#${lens})`}>
            <rect x={px - 240} y={py - 240} width={480} height={480} fill="#FFFBF0" />
            <g transform={`translate(${px} ${py}) scale(1.3) translate(${-px} ${-py})`}>
              {range(28).map((i) => <Txt key={i} x={225 + (i % 4) * 210} y={460 + Math.floor(i / 4) * 132} size={56} fill={K.red}>{RED[i]}</Txt>)}
            </g>
          </g>
          <path d={`M${px + 170} ${py + 170}L${px + 390} ${py + 400}`} stroke="#8A4B2B" strokeWidth={66} strokeLinecap="round" />
          <circle cx={px} cy={py} r={236} fill="none" stroke={K.gold} strokeWidth={32} /><path d={`M${px - 150} ${py - 90}Q${px - 110} ${py - 160} ${px - 30} ${py - 172}`} stroke="#FFFFFF" strokeWidth={20} fill="none" strokeLinecap="round" />
        </g>
      ) : null}
      {t < d + 0.35 ? (
        <g transform={`translate(540 ${880 + inn(t, d - 0.08, d + 0.3) * 1500}) scale(${mix(0.5, 1, pop(t, a, 0.24))}) rotate(${shake(t, a + 0.1, 5, 6, 8)})`}>
          <path d="M20 160Q60 700 100 1300" fill="none" stroke="#9E5233" strokeWidth={360} strokeLinecap="butt" />
          <Hand x={0} y={60} s={9.4} c="#C97A4A" d="#9E5233" open />
          <Txt x={14} y={110} size={150} fill={K.cream} stroke="#7A3A22" sw={26}>KHOAN!</Txt>
        </g>
      ) : null}
    </g>
  );
};

export const Sick: React.FC<S> = ({ t }) => {
  const a = CUT.sick, n = 104, q = clamp((t - a) / 0.95), k = Math.floor(n * q), g = at("s10", "ốm") - 0.04;
  return (
    <g transform={cam(540, 900, mix(1.0, 1.06, (t - a) / 2))}>
      <Bg stops={[["#FFFAEC", 0], ["#F3E0BD", 1]]} />
      {range(n).map((i) => {
        const c = i % 8, r = Math.floor(i / 8);
        return i <= k ? <Txt key={i} x={96 + c * 127} y={250 + r * 92} size={66 * (0.7 + 0.3 * pop(t, a + (i / n) * 0.95, 0.18))} fill={K.red} o={0.92}>ỐM</Txt> : <path key={i} d={`M${70 + c * 127} ${232 + r * 92}h52`} stroke="#DDC193" strokeWidth={10} strokeLinecap="round" />;
      })}
      <Glow x={540} y={1010} r={560} color="#FFFFFF" o={0.95} />
      <Folk x={540} y={1530} s={1.62} t={t} seed={70} skin={0} hair="short" collar={null} legs={false} mouth={t > g ? "sad" : "wobble"} lid={0.42} brow={-22} browY={-6} look={[0, 0.4]} headR={7 + wob(t, 0.6) * 3} sweat={0.9}
        armL={[[-140, -210], [-60, -210]]} armR={[[150, -230], [92, -330]]} light={{ side: -1, rim: "#FFE7B8" }}
        hat={<g><path d="M-104 -470Q0 -512 104 -470L104 -424Q0 -464 -104 -424Z" fill="#FFFFFF" /><path d="M-104 -470Q0 -512 104 -470" fill="none" stroke="#D9E5EE" strokeWidth={7} /><path d="M96 -460L150 -492L146 -440Z" fill="#FFFFFF" /></g>} />
      <g transform={`translate(540 500) scale(${pop(t, a + 0.3, 0.35)}) rotate(-3)`}>
        <rect x={-380} y={-108} width={760} height={226} rx={46} fill="#12062E" opacity={0.25} /><rect x={-380} y={-124} width={760} height={226} rx={46} fill={K.ink} />
        <Txt x={0} y={38} size={112} fill={K.cream}>HƠN 100 LẦN</Txt>
      </g>
    </g>
  );
};

export const Second: React.FC<S> = ({ t }) => {
  const a = CUT.second, u = t - a, h = at("s11", "nhì") - 0.05;
  return (
    <g transform={cam(mix(420, 640, io(t, a + 0.35, h + 0.2)), 900, mix(1.0, 1.12, io(t, a + 0.35, h + 0.2)))}>
      <Bg stops={[["#0D1552", 0], ["#24319E", 0.55], ["#0F1759", 1]]} />
      <path d="M160 -200L60 1300H520L420 -200Z" fill="#FFF3C0" opacity={0.17} /><path d="M700 -200L560 1300H1080L960 -200Z" fill="#FFF3C0" opacity={0.17 + 0.2 * io(t, h - 0.3, h)} />
      <Dust t={t} n={36} colors={["#FFE3A0", "#8FA0FF"]} o={0.7} seed={8} />
      <rect x={60} y={1010} width={460} height={900} rx={26} fill={K.gold} /><rect x={400} y={1010} width={120} height={900} fill={K.goldD} /><rect x={560} y={1150} width={460} height={760} rx={26} fill="#C9D4F2" /><rect x={900} y={1150} width={120} height={760} fill="#94A3D6" />
      <Txt x={270} y={1260} size={230} fill={K.ink}>1</Txt><Txt x={730} y={1300} size={150} fill={K.ink}>2</Txt>
      <Folk x={290} y={1024} s={0.98} t={t} seed={70} skin={0} hair="short" collar={null} mouth="wobble" lid={0.4} brow={-20} look={[0.9, 0.3]} sweat={0.8} armL={[[-140, -210], [-60, -210]]} armR={[[150, -230], [92, -330]]} light={{ side: 1, rim: "#FFF3C0" }}
        hat={<path d="M-104 -470Q0 -512 104 -470L104 -424Q0 -464 -104 -424Z" fill="#FFFFFF" />} />
      <Slab x={290} y={420} w={250} h={130} s={pop(t, a + 0.1, 0.3)}><Txt x={0} y={36} size={104} fill={K.red}>ỐM</Txt></Slab>
      {/* bóng đen bí ẩn trên bục số hai */}
      <g transform={`translate(790 ${1164 + 30 * (1 - out(t, a, a + 0.4))})`}>
        <ellipse cx={0} cy={2} rx={130} ry={18} fill="#12062E" opacity={0.4} />
        <path d="M-150 0Q-170 -250 -96 -300Q-134 -350 -118 -440Q-100 -560 0 -560Q100 -560 118 -440Q134 -350 96 -300Q170 -250 150 0Z" fill="#0A0D3A" />
        <g transform="translate(0 -424)">{[-40, 40].map((k) => <ellipse key={k} cx={k} rx={24} ry={27 * (Math.sin(t * 5) > 0.93 ? 0.1 : 1)} fill={K.gold} />)}</g>
        <Txt x={0} y={-140} size={200} fill={K.gold}>?</Txt>
      </g>
      {u < 0 ? null : <Glow x={790} y={760} r={340} color="#FFE9A0" o={0.35 * io(t, h - 0.2, h)} />}
    </g>
  );
};

export const Chief: React.FC<S> = ({ t }) => {
  const a = CUT.chief, u = t - a, s = at("s11", "sếp") - 0.04, p = pop(t, s, 0.3);
  return (
    <g transform={cam(540, 860, mix(1.16, 1.0, out(u, 0, 0.6)) + 0.06 * p)}>
      <Bg stops={[["#FFE27A", 0], ["#FFBE3B", 0.55], ["#EE8C2A", 1]]} />
      <Rays x={540} y={760} n={16} color="#FFFFFF" o={0.26} rot={t * 9} />
      <Glow x={540} y={720} r={620} color="#FFF8D0" o={0.7} />
      {range(5).map((i) => <circle key={i} cx={[90, 990, 170, 940, 60][i]} cy={[380, 480, 1060, 1010, 760][i] + wob(t, 0.4, i) * 14} r={[40, 54, 30, 34, 22][i]} fill="none" stroke="#FFFFFF" strokeWidth={11} opacity={0.5} />)}
      <Folk x={540} y={1620} s={2.28} t={t} seed={80} skin={2} hair="bob" band collar={K.blue} legs={false} mouth={t > s ? "grin" : "smirk"} mouthS={1.2} lid={0.34 - 0.2 * p} brow={-10} browY={-16 * p} look={[0, 0.1]} headR={wob(t, 0.7) * 3 - 3}
        armL={[[-178, -240], [-168, -196]]} armR={[[190, -170], [54, -250]]} handR={-70} light={{ side: 1, rim: "#FFFBE0", shade: 0.35 }} />
      <Slab x={540} y={1155} w={900} h={290} r={-2 + shake(t, s, 2, 6, 6)} s={mix(0.8, 1, pop(t, a + 0.05, 0.3))}>
        <Txt x={0} y={-30} size={102} fill={K.red}>LÀM VIỆC RIÊNG</Txt><Red x={0} y={90} size={118} p={io(t, s - 0.12, s + 0.2)}>CHO SẾP</Red>
      </Slab>
    </g>
  );
};

export const Shout: React.FC<S> = ({ t }) => {
  const a = CUT.shout, u = t - a;
  return (
    <g transform={cam(540, 880, mix(1.0, 1.1, out(u, 0, 1.4)))}>
      <Office t={t} />
      <g transform="translate(120 0)"><Door x={760} y={1290} s={2.1} frame="#1F88A0" frameD="#136078" glow="#FFD27A" /></g>
      <Foreman t={t} x={390} y={1580} s={2.25} headR={7} look={[0.9, 0]} brow={18} browY={-3} mouth={Math.sin(t * 24) > -0.1 ? "o" : "flat"} mouthS={1.6} armL={[[-150, -200], [-100, -110]]} armR={[[150, -260], [116, -330]]} handR={-20} openR />
      {range(3).map((i) => <path key={i} d={`M${800 + i * 76} ${600 - i * 34}Q${830 + i * 86} ${760} ${760 + i * 76} ${930 + i * 34}`} fill="none" stroke="#FFE9B0" strokeWidth={22} strokeLinecap="round" opacity={0.35 + 0.65 * Math.max(0, Math.sin(t * 13 - i))} />)}
    </g>
  );
};

export const Boulder: React.FC<S> = ({ t }) => {
  const a = CUT.stone, u = t - a, st = Math.abs(Math.sin(t * 7));
  return (
    <g transform={cam(540, 900 - st * 7, mix(1.1, 1.0, out(u, 0, 1.4)))}>
      <Day t={t} dx={-u * 60} />
      <path d="M-300 1200Q540 1160 1400 1200V2300H-300Z" fill="#E59C55" /><path d="M-300 1200Q540 1160 1400 1200" fill="none" stroke="#FFE9B8" strokeWidth={13} />
      {range(8).map((i) => <ellipse key={i} cx={((i * 210 - u * 330) % 1500 + 1500) % 1500 - 180} cy={1290 + rnd(i) * 240} rx={46} ry={14} fill="#C97844" opacity={0.6} />)}
      <Folk x={540} y={1500} s={1.62} t={t} seed={40} skin={0} hair="bob" collar="#F2A23A" walk={t * 1.15} mouth="grin" mouthS={1.1} brow={-22} browY={-6} look={[0.5, -0.3]} headY={14 + st * 7} headR={wob(t, 1.1) * 4} sweat={1.3} armL={[[-230, -330], [-176, -560]]} armR={[[230, -330], [176, -560]]} openL openR light={{ side: 1, rim: "#FFF4C2" }} />
      <Rock x={540} y={640 - st * 14} w={840} h={410} r={wob(t, 1.1) * 2.4}>
        <g transform="translate(-40 -150)"><rect x={-262} y={-92} width={524} height={176} rx={24} fill={K.cream} stroke="#C79C6C" strokeWidth={9} /><Txt x={0} y={-16} size={64} fill={K.ink}>GIAO TỚI:</Txt><Txt x={0} y={62} size={84} fill={K.tealD}>THƯ KÝ</Txt></g>
      </Rock>
    </g>
  );
};

export const Scribe: React.FC<S> = ({ t }) => {
  const a = CUT.scribe, s = at("s14", "sổ") - 0.1, m = at("s14", "Mực") - 0.05, seen = t > m;
  return (
    <g transform={cam(540, mix(880, 940, io(t, m - 0.3, m + 0.1)), mix(1.0, 1.06, (t - a) / 2.8) + 0.12 * io(t, m - 0.2, m + 0.1))}>
      <Bg stops={[["#1B0E52", 0], ["#4A2496", 0.6], ["#22115F", 1]]} />
      <Glow x={170} y={760} r={640} color="#FFB24A" o={0.7} />
      {range(3).map((r) => <g key={r} transform={`translate(0 ${330 + r * 230})`}><rect x={-20} y={0} width={1120} height={24} fill="#2A1470" />{range(9).map((i) => <g key={i} transform={`translate(${60 + i * 124} -34)`}><circle r={34} fill={i % 3 ? "#7B4FD0" : "#9A6BE8"} /><circle r={15} fill="#3A1C86" /></g>)}</g>)}
      <Lamp x={150} y={1180} s={1.7} t={t} />
      <Folk x={560} y={1500} s={2.0} t={t} seed={90} skin={2} hair="short" collar={K.teal} band legs={false} mouth={seen ? "wobble" : "smirk"} mouthS={1.2} open={seen ? 1.1 : undefined} lid={seen ? 0 : 0.3} brow={seen ? -24 : -6} browY={seen ? -18 : 0} look={seen ? [-0.1, 1] : [0.1, 0.2]}
        headR={seen ? 0 : wob(t, 0.6) * 4} armL={[[-190, -190], [-110, -110]]} armR={[[190, -190], [130, -110]]} sweat={seen ? 1.2 : 0} light={{ side: -1, rim: "#FFC46B", shade: 0.6 }}
        hat={<g transform="translate(96 -470) rotate(48)"><rect x={-7} y={-88} width={14} height={120} rx={6} fill="#E9A552" /><path d="M-9 -88Q-12 -112 0 -126Q12 -112 9 -88Z" fill={K.ink} /></g>} />
      <path d="M-100 1330H1180V2300H-100Z" fill="#5B2D1E" /><path d="M-100 1330H1180" stroke="#F0A04B" strokeWidth={16} />
      <Slab x={540} y={1180} w={860} h={310} r={-1.5 + shake(t, m, 2, 6, 6)}>
        <Scrawl x={-380} y={-94} w={760} s={1.25} seed={4} /><Scrawl x={-380} y={112} w={760} s={1.25} seed={8} />
        <Red x={0} y={50} size={128} p={io(t, s - 0.25, s + 0.3)}>CHO THƯ KÝ</Red>
        {seen ? <path d="M-396 -50Q0 -120 400 -44Q430 40 380 74Q0 110 -390 74Q-430 10 -396 -50Z" fill="none" stroke={K.red} strokeWidth={13} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - io(t, m, m + 0.4)} /> : null}
      </Slab>
      <g transform={`translate(540 340) scale(${pop(t, a + 0.2, 0.3)})`}><rect x={-268} y={-38} width={536} height={72} rx={18} fill={K.gold} /><Txt x={0} y={16} size={48} fill={K.ink}>QENHERKHEPSHEF</Txt></g>
    </g>
  );
};

export const Stack: React.FC<S> = ({ t }) => {
  const a = CUT.stack, m = at("s15", "miễn") - 0.05, q = at("s15", "quá") - 0.05;
  const drops = [a - 1, a + 0.25, a + 0.62, m + 0.12, q];
  const w = drops.filter((d) => t > d).length;
  const lean = wob(t, 1.2) * (1 + w * 1.1);
  const sq = 1 - 0.05 * w + drops.reduce((s, d) => s - shake(t, d + 0.12, 0.03, 5, 8), 0);
  return (
    <g transform={cam(540, 890, mix(1.0, 1.04, (t - a) / 2.2))}>
      <Bg stops={[["#8FE3F5", 0], ["#D6F3DC", 0.55], ["#FFE3A0", 1]]} />
      <Rays x={400} y={700} n={12} color="#FFFFFF" o={0.25} rot={t * 5} />
      <Cliffs y={1230} a="#F6CE96" b="#EDB070" c="#DB9254" hi="#FFF0C4" />
      <path d="M-300 1220Q540 1180 1400 1220V2300H-300Z" fill="#E59C55" /><path d="M-300 1220Q540 1180 1400 1220" fill="none" stroke="#FFE9B8" strokeWidth={13} />
      <g transform={`translate(390 1420) scale(${2 - sq} ${sq})`}>
        <Folk x={0} y={0} s={1.28} t={t} seed={40} skin={0} hair="bob" collar="#F2A23A" mouth={w > 3 ? "o" : "wobble"} mouthS={1.2} open={w > 3 ? 1.1 : undefined} brow={-24} browY={-8} look={[0.3, -0.9]} sweat={0.6 + w * 0.2} armL={[[-220, -340], [-150, -560]]} armR={[[220, -340], [150, -560]]} openL openR light={{ side: 1, rim: "#FFF4C2" }} />
        {drops.map((d, i) => {
          const f = i ? inn(t, d - 0.16, d + 0.1) : 1;
          if (t < d - 0.16) return null;
          return <Rock key={i} x={lean * (i + 1) * 5} y={-716 - i * 128 - (1 - f) * 620} w={[430, 370, 330, 290, 250][i]} h={136} r={lean * 0.7 + [2, -3, 3, -2, 5][i]} />;
        })}
      </g>
      <Folk x={850} y={1430} s={1.22} flip t={t} seed={90} skin={2} hair="short" collar={K.teal} band mouth={w > 3 ? "grin" : "smirk"} look={[0.8, -0.8]} lid={0.2} brow={-8} headR={-6} armR={[[190, -330], [150, mix(-470, -380, Math.abs(Math.sin(t * 6)))]]} openR armL={[[-140, -220], [-70, -190]]} light={{ side: 1, rim: "#FFF4C2" }}
        hat={<g transform="translate(-96 -470) rotate(-48)"><rect x={-7} y={-88} width={14} height={120} rx={6} fill="#E9A552" /></g>} />
    </g>
  );
};
