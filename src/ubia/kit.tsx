// Bộ nhân vật và đạo cụ Ai Cập. ĐỎ là màu để dành: chỉ mực ghi lý do nghỉ được đỏ.
import React, { useId } from "react";
import { Mouth, MouthKind, Eyes } from "../sumer/characters";
import { blink, clamp, mix, range, rnd, wob } from "../sumer/motion";
import { Txt } from "../sumer/primitives";
import { E, elbow, rot, SOFT, V2 } from "./anim";

export const K = {
  red: "#E2263B",
  redD: "#A8142C",
  ink: "#1D1238",
  cream: "#FFF3D8",
  gold: "#FFC23C",
  goldD: "#E08A1E",
  teal: "#12B5A6",
  tealD: "#0A7C80",
  blue: "#2F6BFF",
  blueD: "#1B3FB8",
  stone: "#FBF3E2",
  stoneD: "#D9C6A6",
  hair: "#1F1230",
  clay: "#D9773F",
  clayD: "#A64B2E",
} as const;

export const SKINS = [
  ["#C97A4A", "#9E5233"],
  ["#B4653D", "#87432C"],
  ["#DB9159", "#B2653D"],
  ["#A3583A", "#773A2A"],
] as const;

export type Hair = "bob" | "bald" | "short" | "nemes" | "long" | "side";
export type Light = { side: 1 | -1; rim: string; shade?: number };

export const HEAD = "M-98 -432C-98 -508 -56 -536 0 -536C56 -536 98 -508 98 -432C98 -362 58 -318 0 -318C-58 -318 -98 -362 -98 -432Z";
export const TORSO = "M-72 -308Q-96 -300 -92 -260L-66 -178H66L92 -260Q96 -300 72 -308Q0 -330 -72 -308Z";
export const KILT = "M-70 -196H70Q92 -130 102 -66Q50 -46 0 -46Q-50 -46 -102 -66Q-92 -130 -70 -196Z";
/** váy dài cho cảnh cận, liền một mảnh từ thắt lưng tới quá đáy khung */
const ROBE = "M-70 -196H70Q92 -130 102 -66C118 40 160 480 200 900H-200C-160 480 -118 40 -102 -66Q-92 -130 -70 -196Z";
const SHO: V2 = [76, -276];

/** Viền sáng: vẽ lại đường biên, đẩy lệch về phía tối để chỉ mép hứng sáng còn lộ ra */
const Rim: React.FC<{ d: string; clip: string; l: Light; w?: number }> = ({ d, clip, l, w = 13 }) => (
  <g clipPath={`url(#${clip})`}>
    <path d={d} transform={`translate(${l.side * -w * 0.55} ${w * 0.4})`} fill="none" stroke={l.rim} strokeWidth={w} />
  </g>
);

/** Bàn tay: lòng tròn, bốn ngón khép và ngón cái */
export const Hand: React.FC<{ x: number; y: number; s?: number; r?: number; c: string; d: string; flip?: boolean; open?: boolean }> = ({
  x, y, s = 1, r = 0, c, d, flip, open,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s})`}>
    {open
      ? range(4).map((i) => <rect key={i} x={-24 + i * 13} y={-54 - (i === 1 || i === 2 ? 7 : 0)} width={11.5} height={48} rx={5.7} fill={c} />)
      : null}
    <rect x={-25} y={-22} width={52} height={46} rx={21} fill={c} />
    <rect x={-40} y={-14} width={15 + 14} height={15} rx={7.5} transform="rotate(32 -26 -6)" fill={c} />
    {open ? null : range(3).map((i) => <path key={i} d={`M${-9 + i * 13} -20V-4`} stroke={d} strokeWidth={3.6} strokeLinecap="round" />)}
  </g>
);

const Arm: React.FC<{ from: V2; via: V2; to: V2; c: string; band?: boolean }> = ({ from, via, to, c, band }) => {
  const d = `M${from[0]} ${from[1]}Q${via[0].toFixed(1)} ${via[1].toFixed(1)} ${to[0].toFixed(1)} ${to[1].toFixed(1)}`;
  return (
    <>
      <path d={d} fill="none" stroke={c} strokeWidth={36} strokeLinecap="round" />
      {band ? <path d={d} fill="none" stroke={K.gold} strokeWidth={38} pathLength={100} strokeDasharray="9 200" strokeDashoffset={-78} /> : null}
    </>
  );
};

/** Chân: q = null đứng yên; q 0→1 là một vòng bước (nửa đầu chân đạp đất, nửa sau nhấc lên đưa tới) */
const Leg: React.FC<{ k: 1 | -1; q: number | null; c: string; d: string }> = ({ k, q, c, d }) => {
  const A = 36;
  let [x, y, r, bx] = [0, 0, 0, k * 34];
  if (q !== null) {
    const u = clamp((q - 0.5) * 2);
    bx = k * 15;
    x = q < 0.5 ? mix(A, -A, q * 2) : mix(-A, A, E.sine(u));
    y = q < 0.5 ? 0 : -30 * Math.sin(Math.PI * u);
    r = q < 0.5 ? mix(-16, 0, clamp(q * 8)) + 30 * clamp((q - 0.4) * 10) : mix(30, -16, E.sine(u));
  }
  return (
    <g>
      <path d={`M${bx} -78Q${(bx + x * 0.5 + (q === null ? 0 : 12)).toFixed(1)} ${(-46 + y * 0.8).toFixed(1)} ${(bx + x).toFixed(1)} ${(-15 + y).toFixed(1)}`} fill="none" stroke={d} strokeWidth={31} strokeLinecap="round" />
      <ellipse cx={8} cy={5} rx={34} ry={14} fill={c} transform={`translate(${(bx + x).toFixed(1)} ${(-13 + y).toFixed(1)}) rotate(${r.toFixed(1)})`} />
    </g>
  );
};

/** Miệng đang nói: o = độ mở */
const Talk: React.FC<{ o: number }> = ({ o }) => {
  const id = useId();
  if (o < 0.07) return <path d="M-19 2Q0 10 19 2" fill="none" stroke="#5A1838" strokeWidth={8} strokeLinecap="round" />;
  const u = 27 - 6 * o, h = 6 + 38 * o;
  const d = `M${-u} -4Q0 ${-5 - 4 * o} ${u} -4Q${u} ${h} 0 ${h}Q${-u} ${h} ${-u} -4Z`;
  return (
    <>
      <clipPath id={id}><path d={d} /></clipPath>
      <path d={d} fill="#5A1838" stroke="#5A1838" strokeWidth={5} strokeLinejoin="round" />
      <g clipPath={`url(#${id})`}><ellipse cy={h} rx={19} ry={13} fill="#FF7A8C" /><rect x={-22} y={-12} width={44} height={14} rx={5} fill="#FFF0CF" /></g>
    </>
  );
};

export type FolkProps = {
  x?: number; y?: number; s?: number; flip?: boolean; r?: number; t?: number; seed?: number;
  skin?: number; hair?: Hair; look?: V2; brow?: number; browY?: number; mouth?: MouthKind; mouthS?: number;
  lid?: number; open?: number;
  armL?: readonly [V2, V2] | null; armR?: readonly [V2, V2] | null; handL?: number; handR?: number; openL?: boolean; openR?: boolean;
  holdL?: React.ReactNode; holdR?: React.ReactNode; front?: React.ReactNode; hat?: React.ReactNode;
  headR?: number; headX?: number; headY?: number; collar?: string | null; kilt?: string; kiltD?: string; light?: Light;
  legs?: boolean; band?: boolean; sweat?: number; walk?: number; beard?: boolean; shadow?: boolean; dim?: number; sit?: boolean;
  /** đích của bàn tay: khuỷu tự tính, tay vung theo cung */
  toL?: V2; toR?: V2; reachL?: number; reachR?: number; bendL?: number; bendR?: number;
  /** quay và gật đầu giả 3D, −1..1; bỏ trống thì đầu xoay theo mắt */
  turn?: number; nod?: number;
  /** nghiêng thân quanh hông (độ); nén/giãn quanh bàn chân */
  lean?: number; sq?: number;
  /** phần treo trễ theo thân: tóc (độ), tóc bay dọc, váy (độ). Act tự tính */
  swing?: number; puff?: number; drag?: number;
  /** đang bay cao bao nhiêu px so với mặt đất: bóng ở lại dưới đất và nhỏ dần */
  air?: number;
  /** độ mở miệng khi nói; kiểu mắt nhắm: cười tít hoặc nhắm chặt */
  lips?: number; shut?: "joy" | "tight" | null;
};

export const Folk: React.FC<FolkProps> = ({
  x = 0, y = 0, s = 1, flip = false, r = 0, t = 0, seed = 0, skin = 0, hair = "bob", look = [0, 0], brow = 0, browY = 0,
  mouth = "smile", mouthS = 1, lid = 0, open, armL = [[-128, -226], [-70, -166]], armR = [[128, -226], [70, -166]],
  handL = 0, handR = 0, openL, openR, holdL, holdR, front, hat, headR = 0, headX = 0, headY = 0, collar = K.teal,
  kilt = "#FFF6E3", kiltD = "#E3CBA2", light = { side: -1, rim: "#FFE0A0" }, legs = true, band, sweat = 0, walk, beard, shadow = true, dim = 0, sit = false,
  toL, toR, reachL = 190, reachR = 190, bendL = 1, bendR = 1, turn, nod, lean = 0, sq = 1, swing = 0, puff = 0, drag = 0, air = 0, lips, shut,
}) => {
  const id = useId();
  const [c, d] = SKINS[skin % SKINS.length];
  const br = wob(t, 0.42, seed * 3), sw = wob(t, 0.19, seed * 1.7);
  const lt: Light = flip ? { ...light, side: (light.side * -1) as 1 | -1 } : light;
  const sh = lt.shade ?? 0.45;
  const q = walk === undefined ? null : ((walk % 1) + 1) % 1;
  const bob = q === null ? 0 : -9 * Math.abs(Math.sin(q * 2 * Math.PI)) + 4;
  const wig = hair === "bob" || hair === "long" || hair === "side";
  const T = clamp(turn ?? look[0] * 0.55, -1.2, 1.2), N = clamp(nod ?? look[1] * 0.5, -1.2, 1.2);
  const op = open ?? blink(t, seed);
  const up = `translate(${(sw * 1.4).toFixed(2)} ${(br * 1.6 + bob).toFixed(2)}) rotate(${(lean + sw * 0.35).toFixed(2)} 0 -196)`;
  const aL = toL ? ([elbow([-SHO[0], SHO[1]], toL, reachL, -1, bendL), toL] as const) : armL;
  const aR = toR ? ([elbow(SHO, toR, reachR, 1, bendR), toR] as const) : armR;
  const hang = `translate(0 -470) skewX(${swing.toFixed(2)}) scale(1 ${(1 + puff).toFixed(3)}) translate(0 470)`;
  const skirt = `translate(0 -196) skewX(${drag.toFixed(2)}) translate(0 196)`;
  const [fx, fy] = [T * 22, N * 14];
  const long = !legs && !sit, dress = long ? ROBE : KILT;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s})`} style={dim ? { filter: `brightness(${1 - dim})` } : undefined}>
      {shadow && legs ? <ellipse cx={0} cy={2 + air / s} rx={122 * (2 - sq) * clamp(1 - air / 800, 0.35, 1)} ry={18 * clamp(1 - air / 800, 0.35, 1)} fill="#12062E" opacity={0.28} /> : null}
      <g transform={`scale(${(1 / Math.sqrt(sq)).toFixed(4)} ${sq.toFixed(4)})`}>
        {legs ? <><Leg k={-1} q={q === null ? null : (q + 0.5) % 1} c={d} d={d} /><Leg k={1} q={q} c={c} d={d} /></> : null}
        <g transform={up}>
          {aL ? <Arm from={[-SHO[0], SHO[1]]} via={aL[0]} to={aL[1]} c={d} band={band} /> : null}
          {aL && holdL ? <g transform={`translate(${aL[1][0]} ${aL[1][1]})`}>{holdL}</g> : null}
          {aL ? <Hand x={aL[1][0]} y={aL[1][1]} r={handL} c={d} d={c} flip open={openL} /> : null}
        </g>
        <g transform={`translate(${(sw * 1.4).toFixed(2)} ${(br * 0.5 + bob).toFixed(2)}) ${skirt}`}>
          <path d={dress} fill={kilt} />
          <clipPath id={`${id}k`}><path d={dress} /></clipPath>
          <g clipPath={`url(#${id}k)`} fill="none">
            {range(7).map((i) => <path key={i} d={`M${-46 + i * 15} -200` + (long ? `Q${-75 + i * 25} -40 ${-162 + i * 54} 900` : `L${-75 + i * 25} -40`)} stroke={kiltD} strokeWidth={6} />)}
            <path transform={lt.side < 0 ? undefined : "scale(-1 1)"} d={long ? "M34 -210Q66 -120 72 -20C84 200 110 600 122 900H300V-210Z" : "M34 -210Q66 -120 62 -20H140V-210Z"} fill={kiltD} opacity={0.75} />
            <path d={long ? "M-22 -200Q-32 -40 -62 900H62Q32 -40 22 -200Z" : "M-22 -200L-32 -40H32L22 -200Z"} fill={kilt} />
            <path d={long ? "M-22 -200Q-32 -40 -62 900M22 -200Q32 -40 62 900" : "M-22 -200L-32 -40M22 -200L32 -40"} stroke={kiltD} strokeWidth={5} />
          </g>
        </g>
        <g transform={up}>
          <rect x={-26} y={-344} width={52} height={52} fill={d} />
          <g transform={`translate(0 -190) scale(${(1 + br * 0.007).toFixed(4)} ${(1 + br * 0.011).toFixed(4)}) translate(0 190)`}>
            <path d={TORSO} fill={c} />
            <clipPath id={`${id}t`}><path d={TORSO} /></clipPath>
            <path clipPath={`url(#${id}t)`} d={lt.side < 0 ? "M34 -330Q62 -250 26 -170H120V-330Z" : "M-34 -330Q-62 -250 -26 -170H-120V-330Z"} fill={d} opacity={sh + 0.1} />
            <Rim d={TORSO} clip={`${id}t`} l={lt} w={11} />
            <rect x={-70} y={-206} width={140} height={22} rx={11} fill={K.gold} />
            <path d="M-16 -206H16L10 -160H-10Z" fill={K.goldD} transform={`rotate(${(drag * 0.7).toFixed(1)} 0 -206)`} />
            {collar ? (
              <g clipPath={`url(#${id}t)`}>
                <g transform={`rotate(${(-swing * 0.25).toFixed(1)} 0 -330)`}>
                  <path d="M-84 -334Q0 -196 84 -334Z" fill={collar} />
                  <path d="M-72 -330Q0 -222 72 -330" fill="none" stroke={K.gold} strokeWidth={11} />
                  <path d="M-54 -330Q0 -256 54 -330" fill="none" stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={7} strokeDasharray="8 7" />
                </g>
              </g>
            ) : null}
          </g>
          <g transform={`translate(${headX} ${headY + br * 1.6}) rotate(${(headR + wob(t, 0.2, seed) * 1.1).toFixed(2)} 0 -318)`}>
            <g transform={`${hang} translate(${(-T * 9).toFixed(1)} ${(-N * 4).toFixed(1)})`}>
              {hair === "nemes" ? (
                <g>
                  <path d="M-104 -470Q-150 -380 -138 -262Q-112 -248 -78 -258L-60 -400Z" fill={K.blueD} />
                  <path d="M104 -470Q150 -380 138 -262Q112 -248 78 -258L60 -400Z" fill={K.blueD} />
                  {range(6).map((i) => (
                    <path key={i} d={`M${-137 + i * 0.5} ${-280 - i * 27}L-76 ${-272 - i * 27}M${137 - i * 0.5} ${-280 - i * 27}L76 ${-272 - i * 27}`} stroke={K.gold} strokeWidth={12} />
                  ))}
                </g>
              ) : null}
              {hair === "long" ? <path d="M-114 -440Q-132 -300 -112 -236Q-70 -222 0 -226Q70 -222 112 -236Q132 -300 114 -440Z" fill={K.hair} /> : null}
              {wig && hair !== "long" ? <path d="M-116 -440Q-130 -372 -118 -318Q-90 -304 -62 -318L-60 -440H60L62 -318Q90 -304 118 -318Q130 -372 116 -440Z" fill={K.hair} /> : null}
            </g>
            {wig || hair === "nemes" ? null : <g transform={`translate(${(-T * 10).toFixed(1)} 0)`}><circle cx={-98} cy={-420} r={22} fill={d} /><circle cx={98} cy={-420} r={22} fill={d} /></g>}
            <path d={HEAD} fill={c} />
            <clipPath id={`${id}h`}><path d={HEAD} /></clipPath>
            <path clipPath={`url(#${id}h)`} d={lt.side < 0 ? "M110 -560Q74 -420 14 -300H130Z" : "M-110 -560Q-74 -420 -14 -300H-130Z"} fill={d} opacity={sh} />
            <Rim d={HEAD} clip={`${id}h`} l={lt} />
            <g clipPath={`url(#${id}h)`}>
              {[-1, 1].map((k) => <ellipse key={k} cx={k * 64 + T * 24} cy={-382 + fy} rx={17 * (1 - 0.2 * clamp(k * T))} ry={10} fill="#FF7F63" opacity={0.42} />)}
              {/* mắt: bên quay đi thì hẹp lại */}
              {[-1, 1].map((k) => (
                <g key={k} transform={`translate(${(k * 39 * (1 - 0.08 * Math.abs(T)) + fx).toFixed(1)} ${(-426 + fy).toFixed(1)}) scale(${(1 - 0.16 * clamp(k * T)).toFixed(3)} 1)`}>
                  {shut ? (
                    <>
                      <path d={shut === "joy" ? "M-25 9Q0 -30 25 9" : `M${-k * 20} -15L${k * 15} 2L${-k * 20} 17`} fill="none" stroke={K.hair} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
                      <rect x={-27} y={-6} width={54} height={12} rx={6} fill={K.hair} transform={`translate(0 ${-51 + browY}) rotate(${-k * brow})`} />
                    </>
                  ) : (
                    <>
                      <Eyes gap={0} rx={28.5} ry={33.5} look={look} open={op} browColor={null} lid={d} lidDrop={lid} iris="#2A1547" />
                      <rect x={-27} y={-6} width={54} height={12} rx={6} fill={K.hair} transform={`translate(0 ${-51.5 + browY}) rotate(${-k * brow})`} />
                      <path transform={`translate(0 ${33 - 33 * op}) scale(${k} 1)`} d="M-29 -20Q-20 -36 0 -36Q24 -36 31 -10L42 -17Q39 -1 25 -6Q18 -28 0 -29Q-16 -29 -29 -20Z" fill={K.hair} />
                    </>
                  )}
                </g>
              ))}
              <path d="M-7 -388Q0 -380 8 -388" fill="none" stroke={d} strokeWidth={6} strokeLinecap="round" transform={`translate(${(T * 32).toFixed(1)} ${(N * 18).toFixed(1)})`} />
              <g transform={`translate(${(T * 25).toFixed(1)} ${(-358 + N * 11).toFixed(1)}) scale(${mouthS})`}>{lips === undefined ? <Mouth kind={mouth} /> : <Talk o={lips} />}</g>
            </g>
            <g transform={`translate(${(T * 7).toFixed(1)} ${(N * 5).toFixed(1)})`}>
              {wig ? (
                <>
                  <path d="M-106 -424Q-118 -552 0 -554Q118 -552 106 -424L84 -430Q84 -476 72 -478H-72Q-84 -476 -84 -430Z" fill={K.hair} />
                  <path d="M-72 -474V-540M-36 -474V-550M0 -474V-552M36 -474V-550M72 -474V-540" stroke="#3E2A5C" strokeWidth={5} strokeLinecap="round" />
                  {hair === "side" ? <path transform={`rotate(${(-swing * 1.3).toFixed(1)} 90 -470)`} d="M92 -470Q150 -430 124 -330Q112 -318 100 -330Q112 -400 80 -440Z" fill={K.hair} /> : null}
                  <path d="M-107 -458Q0 -492 107 -458" fill="none" stroke={band ? K.gold : K.tealD} strokeWidth={14} strokeLinecap="round" />
                </>
              ) : null}
              {hair === "short" ? <path d="M-100 -430Q-112 -546 0 -546Q112 -546 100 -430Q92 -488 0 -492Q-92 -488 -100 -430Z" fill={K.hair} /> : null}
              {hair === "bald" ? <ellipse cx={lt.side * 40} cy={-508} rx={26} ry={11} fill="#FFFFFF" opacity={0.32} transform={`rotate(${lt.side * 24} ${lt.side * 40} -508)`} /> : null}
              {hair === "nemes" ? (
                <>
                  <path d="M-108 -428Q-124 -560 0 -562Q124 -560 108 -428L88 -440Q86 -484 0 -486Q-86 -484 -88 -440Z" fill={K.blue} />
                  <path d="M-66 -546L-58 -484M-34 -558L-29 -488M34 -558L29 -488M66 -546L58 -484" stroke={K.gold} strokeWidth={11} />
                  <path d="M-96 -450Q-84 -494 0 -496Q84 -494 96 -450" fill="none" stroke={K.gold} strokeWidth={17} strokeLinecap="round" />
                  <path d="M-8 -500Q-26 -550 4 -572Q30 -580 22 -554Q8 -548 14 -500Z" fill={K.gold} />
                  <circle cx={12} cy={-564} r={4.5} fill={K.ink} />
                </>
              ) : null}
              {hat}
            </g>
            {beard ? <path transform={`translate(${(T * 20).toFixed(1)} 0) rotate(${(swing * -0.6).toFixed(1)} 0 -322)`} d="M-13 -322H13L17 -262Q0 -244 -17 -262Z" fill={K.gold} stroke={K.goldD} strokeWidth={4} /> : null}
            {sweat ? range(3).map((i) => {
              const u = (t * 0.9 + i * 0.37 + 9) % 1;
              return <path key={i} transform={`translate(${[-104, 112, -82][i]} ${-470 + u * u * 110}) scale(${sweat * Math.sin(u * Math.PI)})`} d="M0 -18Q15 4 0 12Q-15 4 0 -18Z" fill="#8FE6FF" />;
            }) : null}
          </g>
          {aR && holdR ? <g transform={`translate(${aR[1][0]} ${aR[1][1]})`}>{holdR}</g> : null}
          {aR ? <Arm from={SHO} via={aR[0]} to={aR[1]} c={c} band={band} /> : null}
          {aR ? <Hand x={aR[1][0]} y={aR[1][1]} r={handR} c={c} d={d} open={openR} /> : null}
          {front}
        </g>
      </g>
    </g>
  );
};

/** Nhân vật diễn theo hàm dáng pose(t). Tóc, váy, đồ đeo tự trễ rồi văng quá đà theo thân; đầu quay sau mắt một nhịp */
export const Act: React.FC<FolkProps & { pose: (t: number) => FolkProps }> = ({ pose, t = 0, ...fix }) => {
  const now: FolkProps = { ...fix, ...pose(t) };
  const s = now.s ?? 1, k = now.flip ? -1 : 1;
  const m = (p: FolkProps) => [(p.lean ?? 0) + (p.headR ?? 0) + k * (p.r ?? 0), (k * (p.x ?? 0)) / s + (p.headX ?? 0) + (p.lean ?? 0) * 3, (p.y ?? 0) / s + (p.headY ?? 0)] as const;
  const [a, px, py] = m(now);
  let [fa, fpx, fpy] = [0, 0, 0];
  for (const [dt, w] of SOFT) {
    const [q0, q1, q2] = m({ ...fix, ...pose(t - dt) });
    fa += w * q0; fpx += w * q1; fpy += w * q2;
  }
  const late = [0.04, 0.08, 0.12].map((dt) => ({ ...fix, ...pose(t - dt) }).look ?? [0, 0]);
  return (
    <Folk
      t={t}
      swing={clamp(a * 0.3 + (a - fa) * 0.9 + (fpx - px) * 0.24, -28, 28)}
      puff={clamp((fpy - py) * 0.0035, -0.34, 0.16)}
      drag={clamp((fpx - px) * 0.36 + (fa - a) * 0.2, -26, 26)}
      turn={(late[0][0] + late[1][0] + late[2][0]) * 0.2}
      nod={(late[0][1] + late[1][1] + late[2][1]) * 0.18}
      {...now}
    />
  );
};

/** Điểm trên người → điểm trong cảnh, và ngược lại (tính cả nghiêng thân, lật, phóng to) */
export const toWorld = (p: FolkProps, [x, y]: V2): V2 => {
  const [a, b] = rot(x, y + 196, p.lean ?? 0);
  return [(p.x ?? 0) + a * (p.s ?? 1) * (p.flip ? -1 : 1), (p.y ?? 0) + (b - 196) * (p.s ?? 1)];
};
export const toLocal = (p: FolkProps, [x, y]: V2): V2 => {
  const [a, b] = rot(((x - (p.x ?? 0)) / (p.s ?? 1)) * (p.flip ? -1 : 1), (y - (p.y ?? 0)) / (p.s ?? 1) + 196, -(p.lean ?? 0));
  return [a, b - 196];
};

/** Tay vẽ rời ở toạ độ cảnh: dùng khi bàn tay phải nằm trước một vật mà thân nằm sau vật đó */
export const FreeArm: React.FC<{ p: FolkProps; side: 1 | -1; to: V2; reach?: number; bend?: number; hand?: number; open?: boolean; hs?: number; hold?: React.ReactNode }> = ({ p, side, to, reach = 190, bend = 1, hand = 0, open, hs = 1, hold }) => {
  const [c, d] = SKINS[(p.skin ?? 0) % SKINS.length], s = p.s ?? 1;
  const from = toWorld(p, [side * SHO[0], SHO[1]]);
  const via = elbow(from, to, reach * s, (p.flip ? -side : side) as 1 | -1, bend);
  return (
    <g>
      {hold ? <g transform={`translate(${to[0].toFixed(1)} ${to[1].toFixed(1)})`}>{hold}</g> : null}
      <path d={`M${from[0].toFixed(1)} ${from[1].toFixed(1)}Q${via[0].toFixed(1)} ${via[1].toFixed(1)} ${to[0].toFixed(1)} ${to[1].toFixed(1)}`} fill="none" stroke={side > 0 ? c : d} strokeWidth={36 * s} strokeLinecap="round" />
      <Hand x={to[0]} y={to[1]} s={s * hs} r={hand} c={side > 0 ? c : d} d={side > 0 ? d : c} flip={side < 0} open={open} />
    </g>
  );
};

// ───────────────────────── đạo cụ ─────────────────────────

const FOAM = [[-54, 0, 27], [-19, -11, 35], [23, -9, 33], [55, 2, 26], [2, -34, 27], [-38, -34, 23], [38, -36, 22], [-2, -62, 24], [-26, -66, 17], [24, -64, 17], [2, -88, 16]] as const;
/** Chỏm bọt: f = 1 là đầy miệng vò, lớn hơn thì trào lên; từng bong bóng phập phồng lệch nhau */
export const Head: React.FC<{ t: number; f?: number }> = ({ t, f = 1 }) => (
  <g>
    {f > 0.3 ? (
      <>
        <path d={`M-68 2Q-78 ${40 + 22 * f + wob(t, 0.3) * 7} -60 ${48 + 24 * f + wob(t, 0.3) * 7}Q-45 ${40 + 20 * f} -42 4Z`} fill="#FFFFFF" />
        <path d={`M36 2Q30 ${24 + 14 * f + wob(t, 0.37, 2) * 6} 46 ${32 + 14 * f + wob(t, 0.37, 2) * 6}Q62 ${24 + 12 * f} 62 2Z`} fill="#FFF0CE" />
      </>
    ) : null}
    {FOAM.map(([x, y, r], i) => {
      const g = i < 4 ? Math.min(1, f * 1.4) : clamp(f * 1.25 - 0.18 - (i - 4) * 0.09, 0, 1.15);
      const q = r * g * (0.86 + 0.14 * f) * (1 + 0.07 * wob(t, 0.8 + 0.1 * (i % 3), i * 1.9));
      return q <= 0 ? null : <circle key={i} cx={x * (0.88 + 0.12 * f) + wob(t, 0.5, i) * 2} cy={y * (0.5 + 0.62 * f)} r={q} fill={i % 3 === 0 ? "#FFF0CE" : i % 3 === 1 ? "#FFFFFF" : "#FFF8E6"} />;
    })}
  </g>
);

/** Vò bia có bọt tràn miệng */
export const Jar: React.FC<{ x?: number; y?: number; s?: number; r?: number; sq?: number; t?: number; foam?: number; band?: string }> = ({
  x = 0, y = 0, s = 1, r = 0, sq = 1, t = 0, foam = 1, band = K.teal,
}) => {
  const id = useId();
  const d = "M-62 -196Q-58 -176 -84 -150Q-128 -104 -114 -44Q-100 0 -56 6H56Q100 0 114 -44Q128 -104 84 -150Q58 -176 62 -196Z";
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s / Math.sqrt(sq)} ${s * sq})`}>
      <clipPath id={id}><path d={d} /></clipPath>
      <path d={d} fill={K.clay} />
      <g clipPath={`url(#${id})`}>
        <path d="M30 -210Q90 -100 30 20H140V-210Z" fill={K.clayD} opacity={0.7} />
        <path d="M-130 -112Q0 -86 130 -112V-80Q0 -54 -130 -80Z" fill={band} />
        <path d="M-120 -96L-96 -84L-72 -92L-48 -76L-24 -86L0 -70L24 -86L48 -76L72 -92L96 -84L120 -96" fill="none" stroke={K.gold} strokeWidth={7} />
        <path d="M-92 -140Q-116 -100 -104 -46" fill="none" stroke="#FFC08A" strokeWidth={13} strokeLinecap="round" />
      </g>
      <rect x={-74} y={-216} width={148} height={30} rx={15} fill={K.clayD} />
      <rect x={-74} y={-218} width={148} height={20} rx={10} fill="#F09A5C" />
      {foam ? <g transform="translate(0 -214)"><Head t={t} f={foam} /></g> : null}
    </g>
  );
};

/** Bọt bia dâng kín khung từ miệng vò: từng lớp bong bóng đuổi nhau, lớp cuối mang màu của cảnh sau */
export const Flood: React.FC<{ t: number; a: number; d: number; x?: number; y?: number; colors: readonly string[] }> = ({ t, a, d, x = 540, y = 900, colors }) => (
  <g>
    {colors.map((c, k) => {
      const gap = 0.13, p = clamp((t - a - k * gap * d) / (d * (1 - gap * (colors.length - 1))));
      if (p <= 0) return null;
      const top = mix(y + 150, -360, p ** 1.5), round = mix(230, 3200, p ** 1.4);
      const col = range(15).map((i) => {
        const cx = x + (i - 7) * mix(38, 102, E.o(clamp(p * 1.8))) + wob(t, 0.9, i + k * 2) * 12;
        return [cx, top + (cx - x) ** 2 / round + (rnd(i * 3 + k * 11) - 0.5) * 120 + wob(t, 1.1, i * 1.7 + k) * 20, (74 + 74 * rnd(i * 5 + k)) * mix(0.4, 1, E.o(clamp(p * 2)))] as const;
      });
      return (
        <g key={c} fill={c}>
          <path d={`M${col[0][0].toFixed(1)} 2300L${col.map(([cx, cy]) => `${cx.toFixed(1)} ${cy.toFixed(1)}`).join("L")}L${col[14][0].toFixed(1)} 2300Z`} />
          {col.map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy + 14} r={r} />)}
        </g>
      );
    })}
  </g>
);

/** Bọt khí bay lên */
export const Bubbles: React.FC<{ x: number; y: number; t: number; n?: number; w?: number; h?: number; c?: string; s?: number }> = ({ x, y, t, n = 12, w = 150, h = 420, c = "#FFF7DD", s = 1 }) => (
  <g>
    {range(n).map((i) => {
      const u = (((t * (0.28 + rnd(i) * 0.25) + rnd(i + 9)) % 1) + 1) % 1;
      const q = (7 + 13 * rnd(i + 4)) * s;
      return <circle key={i} cx={x + (rnd(i + 2) - 0.5) * w * (0.4 + u) + wob(t, 0.5, i) * 10} cy={y - u * h} r={q * (1 - u * 0.35)} fill={c} opacity={(1 - u) * 0.85} />;
    })}
  </g>
);

/** Nét mực giả chữ thảo thời đó: chỉ trang trí, không phải văn bản thật */
export const Scrawl: React.FC<{ x: number; y: number; w: number; s?: number; c?: string; seed?: number; p?: number }> = ({ x, y, w, s = 1, c = K.ink, seed = 1, p = 1 }) => {
  const step = 25 * s;
  const n = Math.floor(w / step);
  const G = ["M-7 -9L6 9M6 -9L-2 0", "M-9 5Q-3 -11 3 3T10 -4", "M0 -11V9M-7 -3H7", "M-9 -6H8M-9 4H4", "M-7 8Q-9 -10 2 -9Q9 -5 1 2L8 9", "M-3 -10Q7 -3 -4 9M5 3V10"];
  return (
    <g fill="none" stroke={c} strokeWidth={4.6} strokeLinecap="round" strokeLinejoin="round">
      {range(n).map((i) => (i / n > p || rnd(seed * 7 + i * 3) < 0.13 ? null : <path key={i} transform={`translate(${x + (i + 0.5) * step} ${y + (rnd(seed + i) - 0.5) * 5}) scale(${s})`} d={G[Math.floor(rnd(seed * 13 + i * 5.1) * G.length)]} />))}
    </g>
  );
};

/** Phiến đá vôi mép sứt */
export const Slab: React.FC<{ x: number; y: number; w: number; h: number; r?: number; s?: number; sy?: number; th?: number; glint?: number; children?: React.ReactNode; side?: 1 | -1 }> = ({ x, y, w, h, r = 0, s = 1, sy = 1, th = 24, glint = 0, children, side = -1 }) => {
  const id = useId();
  const a = w / 2, b = h / 2;
  const d = `M${-a + w * 0.09} ${-b + 6}L${-a * 0.3} ${-b - h * 0.02}L${a * 0.45} ${-b + 4}L${a - w * 0.06} ${-b + h * 0.05}L${a + 4} ${-b * 0.3}L${a - 8} ${b * 0.45}L${a - w * 0.1} ${b - 6}L${a * 0.1} ${b + h * 0.02}L${-a * 0.6} ${b - 4}L${-a + 4} ${b - h * 0.1}L${-a - 5} ${b * 0.1}L${-a + 8} ${-b * 0.55}Z`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s} ${s * sy})`} strokeLinejoin="round">
      <path d={d} transform={`translate(12 ${th + 20})`} fill="#12062E" opacity={0.28} stroke="#12062E" strokeWidth={30} />
      <path d={d} transform={`translate(0 ${th})`} fill="#B79B78" stroke="#B79B78" strokeWidth={30} />
      {th > 34 ? <path d={d} transform={`translate(0 ${th / 2})`} fill="#C9AF8B" stroke="#C9AF8B" strokeWidth={30} /> : null}
      <path d={d} fill={K.stone} stroke={K.stone} strokeWidth={30} />
      <clipPath id={id}><path d={d} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <path d={side < 0 ? `M${a} ${-b}L${a * 0.55} ${b * 0.2}L${-a * 0.2} ${b}H${a + 40}V${-b}Z` : `M${-a} ${-b}L${-a * 0.55} ${b * 0.2}L${a * 0.2} ${b}H${-a - 40}V${-b}Z`} fill={K.stoneD} opacity={0.35} />
        {range(9).map((i) => <circle key={i} cx={(rnd(i * 3 + w) - 0.5) * w * 0.92} cy={(rnd(i * 5 + h) - 0.5) * h * 0.92} r={5 + 9 * rnd(i)} fill={K.stoneD} opacity={0.5} />)}
      </g>
      {children}
      {glint > 0 && glint < 1 ? (
        <g clipPath={`url(#${id})`}><path d={`M${mix(-w * 1.1, w * 0.9, glint)} ${b + 40}l${h * 0.42} ${-h - 80}h${w * 0.2}l${-h * 0.42} ${h + 80}Z`} fill="#FFFFFF" opacity={0.5} /></g>
      ) : null}
    </g>
  );
};

/** Chữ mực đỏ viết dần từ trái sang */
export const Red: React.FC<{ x: number; y: number; size: number; children: string; p?: number; c?: string; anchor?: "start" | "middle"; w?: number }> = ({ x, y, size, children, p = 1, c = K.red, anchor = "middle", w }) => {
  const id = useId();
  const tw = w ?? children.length * size * 0.66;
  const x0 = anchor === "middle" ? x - tw / 2 : x - 10;
  return p <= 0.004 ? null : (
    <g>
      <clipPath id={id}><path d={`M${x0} ${y - size * 1.35}H${(x0 + (tw + size * 0.5) * p).toFixed(1)}L${(x0 + (tw + size * 0.5) * p - size * 0.5).toFixed(1)} ${y + size * 0.55}H${x0}Z`} /></clipPath>
      <g clipPath={p < 1 ? `url(#${id})` : undefined}><Txt x={x} y={y} size={size} fill={c} anchor={anchor}>{children}</Txt></g>
    </g>
  );
};

export const Brush: React.FC<{ x: number; y: number; r?: number; s?: number; c?: string }> = ({ x, y, r = 0, s = 1, c = K.red }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M-7 -40L-9 -300H9L7 -40Z" fill="#E9A552" />
    <path d="M1 -40L1 -300H9L7 -40Z" fill="#B66E2C" />
    <rect x={-11} y={-56} width={22} height={24} rx={6} fill={K.ink} />
    <path d="M-10 -34Q-14 -14 0 0Q14 -14 10 -34Z" fill={c} />
  </g>
);

export const Scorpion: React.FC<{ x: number; y: number; s?: number; r?: number; sq?: number; flip?: boolean; t: number; strike?: number; run?: number; look?: V2 }> = ({ x, y, s = 1, r = 0, sq = 1, flip, t, strike = 0, run, look = [0.7, -0.4] }) => {
  const c = "#6A35C9", d = "#43208F", l = "#9B6BF2";
  const cl = 10 * wob(t, 2.4) - strike * 9;
  const step = (i: number) => (run === undefined ? wob(t, 3, i) * 5 : 15 * Math.sin(run * 2 * Math.PI + i * 1.9));
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${(flip ? -s : s) / Math.sqrt(sq)} ${s * sq})`}>
      <ellipse cx={0} cy={78} rx={190} ry={20} fill="#12062E" opacity={0.25} />
      {range(4).map((i) => <path key={i} d={`M${-70 + i * 40} 30Q${-96 + i * 52} ${10} ${-104 + i * 58 + step(i)} ${76 - Math.max(0, step(i + 0.8)) * 0.8}`} fill="none" stroke={d} strokeWidth={13} strokeLinecap="round" />)}
      {/* đuôi: từng đốt xoay thêm một chút nên quất như roi */}
      {(() => {
        const k = 9 + strike * 9 + wob(t, 0.7) * 1.6;
        let [px, py, a] = [-92, -4, -118 - strike * 5];
        const seg = [46, 42, 38, 34, 29].map((q, i) => { a += i ? 15 + k : 0; px += Math.cos((a * Math.PI) / 180) * (i ? 58 - i * 3 : 40); py += Math.sin((a * Math.PI) / 180) * (i ? 58 - i * 3 : 40); return [px, py, q] as const; });
        const [ex, ey] = seg[4];
        return (
          <>
            {seg.map(([cx, cy, q], i) => <circle key={i} cx={cx} cy={cy} r={q} fill={i % 2 ? d : c} />)}
            <path transform={`translate(${ex} ${ey}) rotate(${a + 8})`} d="M4 -26Q74 -30 96 38Q58 12 8 26Z" fill={l} />
          </>
        );
      })()}
      <ellipse cx={0} cy={10} rx={128} ry={62} fill={c} />
      <path d="M-70 -40Q-50 10 -76 58M-24 -52Q-4 8 -26 70" stroke={d} strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d="M-100 -20Q-20 -58 80 -34" stroke={l} strokeWidth={10} fill="none" strokeLinecap="round" />
      {[-1, 1].map((k) => (
        <g key={k} transform={`translate(${118} ${k * 22 + 6}) rotate(${k * (14 + cl)})`}>
          <path d="M0 0Q40 -10 66 0" stroke={d} strokeWidth={20} strokeLinecap="round" fill="none" />
          <path d={`M60 0Q66 -48 124 -40Q100 -18 84 -4Q108 -2 128 12Q92 40 60 0Z`} fill={c} />
        </g>
      ))}
      <Eyes x={72} y={-26} gap={54} rx={20} ry={24} look={look} open={blink(t, 6)} brow={18} browColor={d} />
      <Mouth x={78} y={18} s={0.7} kind="evil" line="#25104F" />
    </g>
  );
};

/** Vách đá Thung lũng các Vua, đỉnh nhọn tự nhiên phía sau */
export const Cliffs: React.FC<{ y: number; a: string; b: string; c: string; hi: string; dx?: number }> = ({ y, a, b, c, hi, dx = 0 }) => (
  <g>
    <g transform={`translate(${dx * 0.4} 0)`}>
      <path d={`M120 ${y}L470 ${y - 560}Q520 ${y - 630} 574 ${y - 556}L960 ${y}Z`} fill={a} />
      <path d={`M470 ${y - 560}Q520 ${y - 630} 574 ${y - 556}L960 ${y}H640Z`} fill={b} opacity={0.55} />
    </g>
    <g transform={`translate(${dx} 0)`}>
      <path d={`M-300 ${y + 20}V${y - 360}L-60 ${y - 400}L40 ${y - 350}L150 ${y - 366}L210 ${y - 250}L330 ${y - 236}L390 ${y - 90}L520 ${y - 70}V${y + 20}Z`} fill={b} />
      <path d={`M1400 ${y + 20}V${y - 440}L1130 ${y - 470}L1010 ${y - 410}L900 ${y - 430}L820 ${y - 280}L700 ${y - 262}L640 ${y - 100}L500 ${y - 70}V${y + 20}Z`} fill={c} />
      {range(5).map((i) => <path key={i} d={`M${-20 + i * 62} ${y - 330 + i * 34}V${y - 140 + i * 26}`} stroke={c} strokeWidth={15} strokeLinecap="round" opacity={0.6} />)}
      {range(6).map((i) => <path key={i} d={`M${1080 - i * 66} ${y - 400 + i * 40}V${y - 180 + i * 28}`} stroke={b} strokeWidth={15} strokeLinecap="round" opacity={0.7} />)}
      <path d={`M-60 ${y - 400}L40 ${y - 350}L150 ${y - 366}L210 ${y - 250}L330 ${y - 236}L390 ${y - 90}L520 ${y - 70}`} fill="none" stroke={hi} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  </g>
);

export const Door: React.FC<{ x: number; y: number; s?: number; glow?: string | null; frame?: string; frameD?: string; children?: React.ReactNode }> = ({ x, y, s = 1, glow, frame = "#F6C27A", frameD = "#C98243", children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-150 0V-320H150V0Z" fill={frame} />
    <path d="M60 0V-320H150V0Z" fill={frameD} />
    <rect x={-174} y={-362} width={348} height={54} rx={10} fill={frame} />
    <rect x={60} y={-362} width={114} height={54} rx={10} fill={frameD} />
    <path d="M-60 -335Q0 -372 60 -335Q0 -318 -60 -335Z" fill={K.teal} />
    <circle cx={0} cy={-338} r={14} fill={K.gold} />
    <path d="M-92 0V-262H92V0Z" fill="#241048" />
    {glow ? <path d="M-92 0L-40 -190H40L92 0Z" fill={glow} opacity={0.4} /> : null}
    {children}
  </g>
);

/** Tảng đá vuông thành khối */
export const Rock: React.FC<{ x: number; y: number; w: number; h: number; r?: number; c?: string; d?: string; l?: string; children?: React.ReactNode }> = ({ x, y, w, h, r = 0, c = "#F2D9AE", d = "#C79C6C", l = "#FFF0CF", children }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`} strokeLinejoin="round">
    <path d={`M${-w / 2} ${-h * 0.86}L${-w * 0.36} ${-h}L${w * 0.42} ${-h * 0.96}L${w / 2} ${-h * 0.7}L${w * 0.47} ${-h * 0.05}L${w * 0.3} 0H${-w * 0.42}L${-w / 2} ${-h * 0.18}Z`} fill={c} stroke={c} strokeWidth={16} />
    <path d={`M${w * 0.42} ${-h * 0.96}L${w / 2} ${-h * 0.7}L${w * 0.47} ${-h * 0.05}L${w * 0.3} 0H${w * 0.1}L${w * 0.24} ${-h * 0.62}Z`} fill={d} stroke={d} strokeWidth={12} />
    <path d={`M${-w * 0.36} ${-h}L${w * 0.42} ${-h * 0.96}L${w * 0.24} ${-h * 0.66}L${-w * 0.4} ${-h * 0.74}Z`} fill={l} />
    <path d={`M${-w * 0.3} ${-h * 0.5}L${-w * 0.14} ${-h * 0.4}L${-w * 0.2} ${-h * 0.22}`} fill="none" stroke={d} strokeWidth={9} strokeLinecap="round" />
    {children}
  </g>
);

export const Lamp: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-46 0Q-40 34 0 34Q40 34 46 0Z" fill={K.clayD} />
    <rect x={-52} y={-8} width={104} height={14} rx={7} fill={K.clay} />
    <path d={`M0 -${84 + wob(t, 3.1) * 8}Q${30 + wob(t, 4) * 4} -34 18 -12Q0 0 -18 -12Q-30 -34 0 -${84 + wob(t, 3.1) * 8}Z`} fill="#FF9D2E" />
    <path d={`M0 -${54 + wob(t, 4.3) * 6}Q14 -24 8 -12Q0 -4 -8 -12Q-14 -24 0 -${54 + wob(t, 4.3) * 6}Z`} fill="#FFF0A8" />
  </g>
);

export const Cup: React.FC<{ x?: number; y?: number; s?: number; r?: number }> = ({ x = 0, y = 0, s = 1, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M-38 -76L-28 0H28L38 -76Z" fill={K.gold} />
    <path d="M12 -76L10 0H28L38 -76Z" fill={K.goldD} />
    <circle cx={-22} cy={-80} r={19} fill="#FFFFFF" /><circle cx={6} cy={-88} r={22} fill="#FFF6DD" /><circle cx={28} cy={-80} r={16} fill="#FFFFFF" />
  </g>
);

/** Tiền cảnh tối ở mép dưới, đặt trong lớp sâu trên 1 để trôi nhanh hơn cảnh */
export const Fore: React.FC<{ t: number; c: string; kind: "jar" | "rock" | "reed" }> = ({ t, c, kind }) => (
  <g fill={c}>
    <path d="M-900 1862Q-300 1810 0 1850T480 1862T1160 1840T2000 1850V2600H-900Z" />
    {[[60, 1.05], [1020, 1.25]].map(([x, s], i) => (
      <g key={i} transform={`translate(${x} 1940) scale(${s})`}>
        {kind === "jar" ? <path d="M-70 -250Q-64 -226 -96 -196Q-150 -140 -134 -60Q-116 20 0 20Q116 20 134 -60Q150 -140 96 -196Q64 -226 70 -250Z" /> : null}
        {kind === "rock" ? <path d="M-190 20L-170 -110L-100 -190L10 -214L110 -150L176 -40L190 20Z" stroke={c} strokeWidth={26} strokeLinejoin="round" /> : null}
        {kind === "reed" ? range(7).map((k) => <path key={k} transform={`rotate(${(k - 3) * 15 + wob(t, 0.25, k + i * 4) * 4})`} d="M-13 20Q-20 -170 0 -330Q20 -170 13 20Z" />) : null}
      </g>
    ))}
  </g>
);

/** Cái cuốc của thợ đào lăng; gốc toạ độ ở giữa cán */
export const Hoe: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-10} y={-120} width={20} height={230} rx={9} fill="#8A4B2B" />
    <rect x={-10} y={-120} width={9} height={230} rx={4.5} fill="#B26A3C" />
    <path d="M-20 -132H58Q86 -128 92 -92Q58 -104 -20 -96Z" fill="#DCE6F2" /><path d="M-20 -110Q58 -116 92 -92Q58 -104 -20 -96Z" fill="#9FB1CB" />
    <rect x={-24} y={-138} width={40} height={48} rx={10} fill="#5B3320" />
  </g>
);
