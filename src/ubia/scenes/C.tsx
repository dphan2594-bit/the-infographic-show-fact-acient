// Đoạn 3: tổng kết 280 ngày, nhà vua, ngày lễ (41 → 51 giây)
import React from "react";
import { at, CUT } from "../beats";
import { Cliffs, Door, Folk, Jar, K, Lamp, Red, Slab } from "../kit";
import { cam, clamp, io, lerpColor, mix, out, pop, range, rnd, shake, wob } from "../../sumer/motion";
import { Bg, Dust, Glow, Puff, Rays, Sparkle, Txt } from "../../sumer/primitives";
import { Modern } from "../../sumer/characters";

type S = { t: number };

export const HIT = at("s16", "bảy") - 0.02;
// 70 ô vàng trong 280 ô, rải cố định
const GOLD = new Set(range(280).map((i) => [rnd(i * 3.7 + 2), i] as const).sort((p, q) => p[0] - q[0]).slice(0, 70).map((p) => p[1]));

export const Days: React.FC<S> = ({ t }) => {
  const a = CUT.days, c0 = at("s16", "hai") - 0.08, f0 = at("s16", "chỉ") - 0.05, hit = t >= HIT;
  const q = io(t, c0, c0 + 1.0), n = hit ? 70 : Math.round(280 * q);
  const k = shake(t, HIT, 16, 9, 8);
  return (
    <g transform={cam(540 + k, 900 + k * 0.7, mix(1.0, 1.05, (t - a) / 5) + 0.05 * (hit ? Math.exp(-(t - HIT) * 5) : 0))}>
      <Bg stops={[["#0E0B45", 0], ["#2A1C86", 0.55], ["#140E55", 1]]} />
      <Rays x={540} y={420} n={14} color={K.gold} o={hit ? 0.24 : 0.07} rot={t * 6} />
      <Dust t={t} n={30} colors={["#FFFFFF", "#9C8BFF"]} o={0.6} seed={6} />
      {hit ? <Glow x={540} y={400} r={620} color="#FFC23C" o={0.6} /> : null}
      <Txt x={540} y={468} size={mix(250, 380, hit ? pop(t, HIT, 0.32) : 0)} fill={hit ? K.gold : K.cream} stroke="#0E0B45" sw={26}>{n}</Txt>
      <Txt x={540} y={572} size={76} fill={K.cream}>{hit ? "ngày làm đủ công" : "ngày trong sổ"}</Txt>
      {range(280).map((i) => {
        const c = i % 20, r = Math.floor(i / 20), g = GOLD.has(i);
        const on = clamp((t - c0 - (i / 280) * 1.0) / 0.12);
        const off = g ? 0 : io(t, f0 + rnd(i) * 0.8, f0 + 0.15 + rnd(i) * 0.8);
        const up = g && hit ? 1 + 0.22 * Math.max(0, Math.sin((t - HIT) * 7 - c * 0.3 - r * 0.2)) * Math.exp(-(t - HIT) * 0.9) : 1;
        const w = 38 * (0.3 + 0.7 * on) * up * (1 - off * 0.25);
        return <rect key={i} x={74 + c * 49 - w / 2} y={660 + r * 49 - w / 2} width={w} height={w} rx={9} fill={g ? lerpColor(K.cream, K.gold, hit ? 1 : 0) : lerpColor(K.cream, K.redD, off)} opacity={on * (1 - off * 0.35)} />;
      })}
      {hit ? <Puff x={540} y={400} p={clamp((t - HIT) / 0.6)} color="#FFE08A" n={16} r={480} size={34} /> : null}
    </g>
  );
};

export const King: React.FC<S> = ({ t }) => {
  const a = CUT.king, u = t - a, d = u * 1.35 + 0.15, ph = d % 1;
  const night = clamp(0.5 - 0.75 * Math.sin(ph * Math.PI * 2 + 0.4));
  const top = lerpColor("#7FD8F0", "#5B4BC4", night), low = lerpColor("#FFE3A0", "#D99AE0", night);
  const ang = ph * Math.PI * 2 - Math.PI * 0.75;
  return (
    <g transform={cam(540, 890, mix(1.0, 1.1, u / 2.1))}>
      <Bg stops={[[top, 0], [low, 0.6], [low, 1]]} />
      <g transform={`translate(${540 + Math.cos(ang) * 640} ${860 + Math.sin(ang) * 640})`}><Glow x={0} y={0} r={330} color="#FFFBE0" o={0.8} /><circle r={92} fill="#FFFBE0" /></g>
      <g transform={`translate(${540 - Math.cos(ang) * 640} ${860 - Math.sin(ang) * 640})`}><circle r={78} fill="#FFFFFF" opacity={0.9} /><circle cx={20} cy={-12} r={15} fill="#D8D2F0" /></g>
      <Cliffs y={1190} a="#F2BE84" b="#E39A5C" c="#C97844" hi="#FFE2A8" />
      <Door x={840} y={1260} s={1.35} />
      <path d="M740 960L960 1180M960 940L720 1190M740 1080H960M840 910V1240" stroke="#FFFFFF" strokeWidth={5} opacity={0.75} />
      <path d="M-300 1240Q540 1200 1400 1240V2300H-300Z" fill="#E59C55" />
      <Folk x={440} y={1600} s={2.12} t={t} seed={5} skin={2} hair="nemes" beard collar={K.gold} legs={false} mouth="flat" lid={0.5} brow={6} browY={6} look={[0.9, 0.1]} headR={-9} headX={-6}
        armL={[[-200, -200], [-112, -330]]} handL={24} armR={[[215, -170], [70, -322]]} handR={-24} light={{ side: 1, rim: "#FFF4C2" }} />
      <g transform={`translate(96 ${600 + wob(t, 0.5) * 60})`}><path d="M0 -900V0" stroke="#FFFFFF" strokeWidth={5} /><circle r={30} fill={K.ink} /><path d="M-56 -26L-20 0L-60 22M56 -26L20 0L60 22M-46 -48L-14 -10M46 -48L14 -10" stroke={K.ink} strokeWidth={8} fill="none" strokeLinecap="round" /><circle cx={-10} cy={-2} r={7} fill="#FFFFFF" /><circle cx={10} cy={-2} r={7} fill="#FFFFFF" /></g>
      <Slab x={818} y={560} w={420} h={170} r={3} s={pop(t, a + 0.3, 0.3)}><Txt x={0} y={-6} size={70} fill={K.ink}>XONG CHƯA?</Txt><Txt x={0} y={58} size={48} fill="#7A6A86" w={700}>(ngày thứ 280)</Txt></Slab>
    </g>
  );
};

export const Feast: React.FC<S> = ({ t }) => {
  const a = CUT.feast, u = t - a, g = at("s18", "Giới") - 0.06, l = at("s18", "ngày") - 0.06;
  return (
    <g transform={cam(540, 890, mix(1.0, 1.06, u / 3.1))}>
      <Bg stops={[["#0C3A4F", 0], ["#0F7D7C", 0.5], ["#0A3F56", 1]]} />
      <Rays x={540} y={600} n={14} color="#FFD98A" o={0.17} rot={t * 5} />
      <Glow x={540} y={640} r={640} color="#FFC65C" o={0.5} />
      {/* cột đền và tượng thần trong bóng */}
      {[-1, 1].map((k) => <g key={k} transform={`translate(${540 + k * 430} 0)`}><rect x={-84} y={330} width={168} height={960} fill="#0B5566" /><rect x={-84} y={330} width={50} height={960} fill="#14808A" /><path d="M-130 340Q-120 220 0 190Q120 220 130 340Z" fill="#14808A" /><path d="M-130 340H130V372H-130Z" fill={K.gold} />{range(4).map((i) => <rect key={i} x={-84} y={470 + i * 200} width={168} height={20} fill={K.gold} opacity={0.7} />)}</g>)}
      <g fill="#0A4A5E"><path d="M400 1260V760Q400 640 540 620Q680 640 680 760V1260Z" /><circle cx={540} cy={560} r={92} /><path d="M452 450Q430 330 540 380Q650 330 628 450Q540 490 452 450Z" /></g>
      <circle cx={540} cy={372} r={60} fill={K.gold} />
      <path d="M-100 1240H1180V2300H-100Z" fill="#083246" /><path d="M-100 1240H1180" stroke={K.gold} strokeWidth={12} />
      <Lamp x={150} y={1250} s={1.35} t={t} /><Lamp x={930} y={1250} s={1.35} t={t + 2} />
      <Folk x={540} y={1450} s={1.4} t={t} seed={3} skin={0} hair="bob" collar={K.teal} band mouth={t > l ? "grin" : "smile"} brow={-10} browY={-6} look={[t < g ? 0 : 0.8, -0.1]} armL={[[-210, -330], [-124, -560]]} armR={[[210, -330], [124, -560]]} light={{ side: 1, rim: "#FFE0A0" }}
        front={<Jar x={0} y={-556} s={1.12} t={t} />} />
      {range(8).map((i) => <Sparkle key={i} x={540 + Math.cos(i * 0.8 + t) * 330} y={620 + Math.sin(i * 0.8 + t) * 200} r={14 + 10 * wob(t, 1, i)} color="#FFF3C0" />)}
      {/* người nghiên cứu ló vào: đây là phỏng đoán */}
      <g transform={`translate(${mix(420, 0, out(t, g, g + 0.35))} 0)`}>
        <Modern x={930} y={1500} s={1.3} flip t={t} seed={95} kind="grey" hair="#E9E3F5" glasses shirt="#F4E6C8" shirtD="#D9BE8F" mouth="smile" look={[0.8, -0.2]} brow={-14} browY={-6} armR={[[130, -240], [90, -330]]} shadow={false} />
      </g>
      <Slab x={420} y={1225} w={700} h={190} r={-2} s={pop(t, g + 0.15, 0.32)}>
        {t < l ? <Txt x={0} y={44} size={104} fill={K.ink}>Ủ ĐỂ LÀM GÌ?</Txt> : <Red x={0} y={44} size={104} p={io(t, l, l + 0.3)}>CHO NGÀY LỄ?</Red>}
      </Slab>
    </g>
  );
};
