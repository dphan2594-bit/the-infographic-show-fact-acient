import React, { useId } from "react";
import { C } from "./theme";
import { clamp, lerpColor, mix, range, rnd, wob } from "./motion";
import { Shadow, Txt } from "./primitives";

// ───────────────────────── cây ─────────────────────────

/** Cung tròn xấp xỉ bằng Bézier: gốc (0,0), dài L, cong tổng cộng `bend` radian */
const arc = (L: number, bend: number) => {
  const b = Math.abs(bend) < 0.001 ? 0.001 : bend;
  return {
    c: [0, (-L / b) * Math.tan(b / 2)] as const,
    p: [(L * (1 - Math.cos(b))) / b, (-L * Math.sin(b)) / b] as const,
    a: (b * 180) / Math.PI,
  };
};

export type CropProps = {
  x?: number;
  y?: number;
  s?: number;
  h?: number;
  bend?: number;
  grow?: number;
  wilt?: number;
  leaf?: string;
  children?: React.ReactNode;
};

const DEAD = "#D8B684";
const DEAD_D = "#A9835C";

/** Lúa mì: bông mập, hạt to, vàng ấm */
export const Wheat: React.FC<CropProps> = ({ x = 0, y = 0, s = 1, h = 240, bend = 0.12, grow = 1, wilt = 0, leaf = "#8DB73A", children }) => {
  const k = arc(h * mix(0.25, 1, grow), bend + wilt * 1.9);
  const stem = lerpColor("#C9A93B", DEAD_D, wilt);
  const lf = lerpColor(leaf, DEAD_D, wilt);
  const g1 = lerpColor(C.wheat, DEAD, wilt);
  const g2 = lerpColor(C.wheatDark, DEAD_D, wilt);
  const e = clamp(grow * 1.6 - 0.6);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M0 0Q${-26 - wilt * 20} ${-h * 0.2} ${-58 * grow} ${mix(-h * 0.46, -h * 0.1, wilt) * grow}Q${-30} ${-h * 0.16} 0 ${-h * 0.05}Z`} fill={lf} />
      <path d={`M0 ${-h * 0.1}Q${30} ${-h * 0.32} ${60 * grow} ${mix(-h * 0.56, -h * 0.16, wilt) * grow}Q${34} ${-h * 0.24} 0 ${-h * 0.18}Z`} fill={lf} />
      <path d={`M0 0Q${k.c[0]} ${k.c[1]} ${k.p[0]} ${k.p[1]}`} fill="none" stroke={stem} strokeWidth={9} strokeLinecap="round" />
      <g transform={`translate(${k.p[0]} ${k.p[1]}) rotate(${k.a}) scale(${e})`}>
        {range(5).map((i) => (
          <g key={i} transform={`translate(0 ${-6 - i * 23})`}>
            <ellipse cx={-14} cy={-6} rx={11} ry={18} transform="rotate(-24 -14 -6)" fill={g1} />
            <ellipse cx={14} cy={-6} rx={11} ry={18} transform="rotate(24 14 -6)" fill={g2} />
          </g>
        ))}
        <ellipse cx={0} cy={-130} rx={11} ry={20} fill={g1} />
        {children}
      </g>
    </g>
  );
};

/** Lúa mạch: bông dẹt hai hàng, râu dài, xanh hơn */
export const Barley: React.FC<CropProps> = ({ x = 0, y = 0, s = 1, h = 240, bend = -0.12, grow = 1, wilt = 0, children }) => {
  const k = arc(h * mix(0.25, 1, grow), bend - wilt * 1.8);
  const stem = lerpColor("#178A66", DEAD_D, wilt);
  const g1 = lerpColor("#A6EFC4", DEAD, wilt);
  const g2 = lerpColor(C.barley, DEAD_D, wilt);
  const e = clamp(grow * 1.6 - 0.6);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M0 0Q${-28} ${-h * 0.22} ${-54 * grow} ${mix(-h * 0.52, -h * 0.1, wilt) * grow}Q${-32} ${-h * 0.18} 0 ${-h * 0.05}Z`} fill={stem} />
      <path d={`M0 ${-h * 0.08}Q${26} ${-h * 0.3} ${52 * grow} ${mix(-h * 0.5, -h * 0.12, wilt) * grow}Q${32} ${-h * 0.22} 0 ${-h * 0.15}Z`} fill={stem} />
      <path d={`M0 0Q${k.c[0]} ${k.c[1]} ${k.p[0]} ${k.p[1]}`} fill="none" stroke={stem} strokeWidth={8} strokeLinecap="round" />
      <g transform={`translate(${k.p[0]} ${k.p[1]}) rotate(${k.a}) scale(${e})`}>
        {range(6).map((i) => (
          <path
            key={`r${i}`}
            d={`M0 ${-8 - i * 17}L${-30 + i * 2} ${-104 - i * 17}M0 ${-8 - i * 17}L${30 - i * 2} ${-104 - i * 17}`}
            stroke={g1}
            strokeWidth={3.6}
            strokeLinecap="round"
          />
        ))}
        {range(6).map((i) => (
          <g key={i} transform={`translate(0 ${-4 - i * 17})`}>
            <ellipse cx={-9} cy={-6} rx={8} ry={14} transform="rotate(-20 -9 -6)" fill={g1} />
            <ellipse cx={9} cy={-6} rx={8} ry={14} transform="rotate(20 9 -6)" fill={g2} />
          </g>
        ))}
        {children}
      </g>
    </g>
  );
};

/** Chà là: thân khía, tán lá xoè */
export const Palm: React.FC<{ x: number; y: number; s?: number; t?: number; seed?: number; trunk?: string; trunkD?: string; leaf?: string; leafD?: string; flat?: string; fruit?: string | null }> = ({
  x,
  y,
  s = 1,
  t = 0,
  seed = 0,
  trunk = "#B4683E",
  trunkD = "#8A4A38",
  leaf = "#49B66B",
  leafD = "#2B8C63",
  flat,
  fruit = "#F2703D",
}) => {
  const sw = wob(t, 0.17, seed) * 2.4;
  const L = flat ?? leaf;
  const D = flat ?? leafD;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-17 0Q-8 -160 -13 -330H13Q12 -160 21 0Z" fill={flat ?? trunk} />
      {flat ? null : (
        <>
          <path d="M4 0Q6 -160 2 -330H13Q12 -160 21 0Z" fill={trunkD} />
          {range(8).map((i) => (
            <path key={i} d={`M-13 ${-24 - i * 38}Q0 ${-14 - i * 38} 13 ${-24 - i * 38}`} stroke={trunkD} strokeWidth={6} fill="none" strokeLinecap="round" />
          ))}
        </>
      )}
      <g transform={`translate(0 -330) rotate(${sw})`}>
        {[-168, -140, -112, -90, -68, -40, -12].map((a, i) => (
          <g key={a} transform={`rotate(${a + wob(t, 0.23, seed + i) * 1.6})`}>
            <path d="M0 0Q70 -54 172 26Q110 0 78 14Q40 12 0 0Z" fill={i % 2 ? D : L} />
          </g>
        ))}
        {[-188, 8].map((a, i) => (
          <g key={a} transform={`rotate(${a}) scale(1 ${i ? 1 : -1})`}>
            <path d="M0 0Q60 -40 138 44Q88 14 60 20Q30 14 0 0Z" fill={D} />
          </g>
        ))}
        {fruit && !flat ? (
          <g fill={fruit}>
            <circle cx={-14} cy={14} r={11} />
            <circle cx={12} cy={16} r={11} />
            <circle cx={-2} cy={30} r={11} />
          </g>
        ) : null}
      </g>
    </g>
  );
};

/** Dừa: thân cong, tàu lá rủ, trái xanh */
export const Coconut: React.FC<{ x: number; y: number; s?: number; t?: number; seed?: number; flip?: boolean; dead?: number }> = ({
  x,
  y,
  s = 1,
  t = 0,
  seed = 0,
  flip = false,
  dead = 0,
}) => {
  const L = lerpColor("#3FBF74", "#B7A06A", dead);
  const D = lerpColor("#1F8F63", "#8D7650", dead);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M-20 0Q10 -200 62 -392L82 -386Q42 -200 20 0Z" fill="#B9764A" />
      <path d="M4 0Q32 -200 74 -389L82 -386Q42 -200 20 0Z" fill="#8C5340" />
      <g transform={`translate(72 -390) rotate(${wob(t, 0.16, seed) * 3})`}>
        {[-172, -138, -104, -72, -40, -6].map((a, i) => (
          <g key={a} transform={`rotate(${a + wob(t, 0.21, seed + i) * 2})`}>
            <path d="M0 0Q80 -64 196 50Q184 42 170 46L158 26L142 38L128 14L110 28L96 6L76 18Q36 10 0 0Z" fill={i % 2 ? D : L} />
          </g>
        ))}
        <circle cx={-16} cy={18} r={19} fill="#8CC63F" />
        <circle cx={18} cy={20} r={19} fill="#6FA82F" />
        <circle cx={0} cy={38} r={19} fill="#9AD14B" />
      </g>
    </g>
  );
};

// ───────────────────────── công trình ─────────────────────────

export type BrickPalette = { lit: string; mid: string; dark: string; line: string; win: string; top: string; topD: string };

export const DAY: BrickPalette = { lit: "#F3B56B", mid: "#D98A4C", dark: "#B2623F", line: "#C67843", win: "#7C3B3B", top: "#2BA8B8", topD: "#1C7F9C" };
export const NIGHT: BrickPalette = { lit: "#B4588C", mid: "#8E3F85", dark: "#65297A", line: "#7A3480", win: "#FFC65C", top: "#5A4BD1", topD: "#3E32A8" };
export const COSMIC: BrickPalette = { lit: "#BE93F7", mid: "#9A69E8", dark: "#6C40C2", line: "#8452D6", win: "#FFC65C", top: "#FF6FB0", topD: "#D9458E" };

const Tier: React.FC<{ w: number; h: number; p: BrickPalette; n: number; stair?: boolean }> = ({ w, h, p, n }) => {
  const id = useId();
  const tp = 0.045 * w;
  const d = `M${-w / 2} 0L${-w / 2 + tp} ${-h}H${w / 2 - tp}L${w / 2} 0Z`;
  return (
    <g>
      <path d={d} fill={p.mid} />
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        {range(n).map((i) => {
          const a = (i + 0.5) / n;
          return <rect key={i} x={-w / 2 + a * w - (w / n) * 0.27} y={-h} width={(w / n) * 0.54} height={h} fill={a < 0.52 ? p.lit : p.line} />;
        })}
        <path d={`M${w * 0.16} 10L${w * 0.24} ${-h - 10}H${w}V10Z`} fill={p.dark} opacity={0.42} />
      </g>
      <rect x={-w / 2 + tp - 9} y={-h - 9} width={w - tp * 2 + 18} height={18} rx={6} fill={p.lit} />
      <rect x={w * 0.1} y={-h - 9} width={w / 2 - tp + 9 - w * 0.1} height={18} rx={6} fill={p.mid} />
    </g>
  );
};

/** Ziggurat ba tầng + đền trên đỉnh. `grow`: tiến độ mọc của 3 tầng và đền. */
export const Ziggurat: React.FC<{
  x: number;
  y: number;
  s?: number;
  p?: BrickPalette;
  grow?: readonly [number, number, number, number];
  lights?: number;
  flat?: string;
}> = ({ x, y, s = 1, p = DAY, grow = [1, 1, 1, 1], lights = 1, flat }) => {
  if (flat)
    return (
      <path
        transform={`translate(${x} ${y}) scale(${s})`}
        d="M-330 0L-312 -150H-236L-222 -268H-150L-138 -360H-66V-430H66V-360H138L150 -268H222L236 -150H312L330 0Z"
        fill={flat}
      />
    );
  const tiers = [
    { w: 660, h: 150, y: 0, n: 13 },
    { w: 470, h: 118, y: -150, n: 9 },
    { w: 300, h: 92, y: -268, n: 7 },
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {tiers.map((k, i) => (
        <g key={i} transform={`translate(0 ${k.y}) scale(${mix(0.86, 1, grow[i])} ${Math.max(0.0001, grow[i])})`}>
          <Tier w={k.w} h={k.h} p={p} n={k.n} />
        </g>
      ))}
      {/* cầu thang giữa */}
      <g opacity={clamp(grow[1] * 3 - 2)}>
        <path d="M-52 0L-34 -262H34L52 0Z" fill={p.dark} />
        {range(13).map((i) => (
          <rect key={i} x={-49 + i * 1.35} y={-16 - i * 20} width={98 - i * 2.7} height={9} rx={3} fill={p.lit} opacity={0.85} />
        ))}
      </g>
      <g transform={`translate(0 -360) scale(${Math.max(0.0001, grow[3])})`}>
        <rect x={-68} y={-70} width={136} height={72} fill={p.top} />
        <rect x={18} y={-70} width={50} height={72} fill={p.topD} />
        {range(5).map((i) => (
          <rect key={i} x={-74 + i * 31.5} y={-92} width={22} height={28} rx={4} fill={i < 3 ? p.top : p.topD} />
        ))}
        <path d="M-20 2V-32A20 20 0 0 1 20 -32V2Z" fill={lights ? p.win : p.dark} />
      </g>
    </g>
  );
};

/** Nhà gạch bùn vuông vức */
export const House: React.FC<{ x: number; y: number; w?: number; h?: number; p?: BrickPalette; grow?: number; seed?: number }> = ({
  x,
  y,
  w = 130,
  h = 120,
  p = DAY,
  grow = 1,
  seed = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${mix(0.8, 1, grow)} ${Math.max(0.0001, grow)})`}>
    <rect x={-w / 2} y={-h} width={w} height={h} fill={p.lit} />
    <rect x={w * 0.16} y={-h} width={w * 0.34} height={h} fill={p.mid} />
    <rect x={-w / 2 - 7} y={-h - 8} width={w + 14} height={18} rx={6} fill={p.lit} />
    <rect x={w * 0.12} y={-h - 8} width={w * 0.38 + 7} height={18} rx={6} fill={p.mid} />
    <path d={`M${-w * 0.2 - 15} 0V-40A15 15 0 0 1 ${-w * 0.2 + 15} -40V0Z`} fill={p.win} />
    <rect x={w * 0.02} y={-h * 0.68} width={18} height={22} rx={5} fill={p.win} opacity={0.9} />
    {rnd(seed) > 0.5 ? <rect x={-w * 0.32} y={-h * 0.72} width={18} height={22} rx={5} fill={p.win} opacity={0.9} /> : null}
  </g>
);

/** Tường thành có trụ và lỗ châu mai bậc thang */
export const CityWall: React.FC<{ y: number; h: number; x0?: number; x1?: number; p?: BrickPalette; gate?: number }> = ({
  y,
  h,
  x0 = -300,
  x1 = 1380,
  p = NIGHT,
}) => {
  const merlon = (cx: number, yy: number, k: number, f: string, g: string) => (
    <g key={`${cx}-${yy}`} transform={`translate(${cx} ${yy}) scale(${k})`}>
      <path d="M-34 2V-22H-20V-42H-8V-58H8V-42H20V-22H34V2Z" fill={f} />
      <path d="M6 2V-58H8V-42H20V-22H34V2Z" fill={g} />
    </g>
  );
  const step = 86;
  const n = Math.ceil((x1 - x0) / step);
  return (
    <g>
      {range(n).map((i) => merlon(x0 + i * step + 43, y, 1, p.lit, p.mid))}
      <rect x={x0} y={y} width={x1 - x0} height={h} fill={p.mid} />
      <rect x={x0} y={y} width={x1 - x0} height={26} fill={p.lit} />
      {range(Math.ceil(h / 58)).map((r) =>
        range(Math.ceil((x1 - x0) / 118)).map((i) =>
          rnd(r * 17 + i * 3.1) > 0.58 ? (
            <rect
              key={`${r}-${i}`}
              x={x0 + i * 118 + (r % 2) * 59}
              y={y + 46 + r * 58}
              width={78}
              height={26}
              rx={8}
              fill={rnd(r + i * 7) > 0.5 ? p.lit : p.line}
              opacity={0.55}
            />
          ) : null,
        ),
      )}
    </g>
  );
};

/** Tháp canh vuông, nhô khỏi tường */
export const Tower: React.FC<{ x: number; y: number; w?: number; h: number; p?: BrickPalette }> = ({ x, y, w = 220, h, p = NIGHT }) => (
  <g transform={`translate(${x} ${y})`}>
    {[-1, 0, 1].map((i) => (
      <path
        key={i}
        transform={`translate(${i * (w / 2 - 30)} ${-h})`}
        d="M-34 2V-22H-20V-42H-8V-58H8V-42H20V-22H34V2Z"
        fill={i < 1 ? p.lit : p.mid}
      />
    ))}
    <rect x={-w / 2} y={-h} width={w} height={h} fill={p.lit} />
    <rect x={w * 0.08} y={-h} width={w * 0.42} height={h} fill={p.mid} />
    <rect x={-w / 2 - 12} y={-h - 4} width={w + 24} height={30} rx={8} fill={p.lit} />
    <rect x={w * 0.08} y={-h - 4} width={w * 0.42 + 12} height={30} rx={8} fill={p.mid} />
    <path d={`M-20 ${-h + 130}V${-h + 86}A20 20 0 0 1 20 ${-h + 86}V${-h + 130}Z`} fill={p.win} />
    <path d={`M0 ${-h + 66}A20 20 0 0 1 20 ${-h + 86}V${-h + 130}H0Z`} fill="#FFA63D" opacity={p.win === NIGHT.win ? 0.8 : 0} />
  </g>
);

// ───────────────────────── phiến đất sét ─────────────────────────

/** Một nét hình nêm */
export const Wedge: React.FC<{ x: number; y: number; s?: number; r?: number; c: string }> = ({ x, y, s = 1, r = 0, c }) => (
  <path transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} d="M-9 -9L9 -9L3 0L2 30L-2 30L-3 0Z" fill={c} strokeLinejoin="round" stroke={c} strokeWidth={2} />
);

/** Hàng chữ nêm trang trí (không phải văn bản thật) */
export const Cuneiform: React.FC<{ x: number; y: number; w: number; rows?: number; gap?: number; s?: number; c: string; seed?: number; reveal?: number }> = ({
  x,
  y,
  w,
  rows = 1,
  gap = 46,
  s = 1,
  c,
  seed = 1,
  reveal = 1,
}) => {
  const step = 26 * s;
  const n = Math.floor(w / step);
  const total = rows * n;
  return (
    <g>
      {range(rows).map((r) =>
        range(n).map((i) => {
          const q = seed * 41 + r * 13.3 + i * 5.7;
          const k = rnd(q);
          if (k < 0.12 || (r * n + i) / total > reveal) return null;
          const px = x + i * step + step / 2;
          const py = y + r * gap;
          if (k < 0.5) return <Wedge key={`${r}-${i}`} x={px} y={py} s={s * 0.8} r={0} c={c} />;
          if (k < 0.75) return <Wedge key={`${r}-${i}`} x={px - 8 * s} y={py + 11 * s} s={s * 0.8} r={-90} c={c} />;
          return (
            <g key={`${r}-${i}`}>
              <Wedge x={px - 5 * s} y={py} s={s * 0.62} r={28} c={c} />
              <Wedge x={px + 6 * s} y={py + 12 * s} s={s * 0.62} r={-24} c={c} />
            </g>
          );
        }),
      )}
    </g>
  );
};

/** Phiến đất sét: mép không đều, mặt vát, sứt góc */
export const Tablet: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  s?: number;
  color?: string;
  lite?: string;
  dark?: string;
  shadow?: boolean;
  children?: React.ReactNode;
}> = ({ x, y, w, h, r = 0, s = 1, color = "#E7985C", lite = "#F8BC7C", dark = "#B4623F", shadow = true, children }) => {
  const a = w / 2;
  const b = h / 2;
  const face = `M${-a + 46} ${-b}Q0 ${-b - 14} ${a - 52} ${-b + 4}Q${a - 4} ${-b + 8} ${a} ${-b + 56}Q${a + 12} 0 ${a - 4} ${b - 58}Q${a - 8} ${b - 6} ${a - 58} ${b}Q0 ${b + 12} ${-a + 54} ${b - 2}Q${-a + 6} ${b - 6} ${-a} ${b - 54}Q${-a - 12} 0 ${-a + 2} ${-b + 52}Q${-a + 6} ${-b + 4} ${-a + 46} ${-b}Z`;
  const id = useId();
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      {shadow ? <path transform="translate(10 40)" d={face} fill="#12062E" opacity={0.28} /> : null}
      <path transform="translate(0 22)" d={face} fill={dark} />
      <path d={face} fill={color} />
      <clipPath id={id}>
        <path d={face} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <path d={face} fill="none" stroke={lite} strokeWidth={22} />
        <path d={`M${a} ${-b * 0.4}Q${a * 0.5} ${b * 0.5} ${-a * 0.3} ${b + 20}H${a + 40}Z`} fill={dark} opacity={0.16} />
        <path d={`M${a - 96} ${-b - 10}L${a - 62} ${-b + 28}L${a - 30} ${-b + 34}L${a + 20} ${-b + 82}V${-b - 30}Z`} fill={dark} opacity={0.42} />
      </g>
      {children}
    </g>
  );
};

/** Chữ khắc vào đất sét: bóng sáng dưới, nét tối trên */
export const Carved: React.FC<{ x: number; y: number; size: number; children: string; c?: string; hi?: string; ls?: number }> = ({
  x,
  y,
  size,
  children,
  c = "#5B1F2E",
  hi = "#FFD49A",
  ls = 0,
}) => (
  <>
    <Txt x={x + 2} y={y + 5} size={size} fill={hi} ls={ls}>
      {children}
    </Txt>
    <Txt x={x} y={y} size={size} fill={c} ls={ls}>
      {children}
    </Txt>
  </>
);

// ───────────────────────── đồ muối ─────────────────────────

/** Gói muối ăn 500 g — bao bì tự vẽ, không nhãn hiệu thật */
export const SaltBag: React.FC<{ x: number; y: number; s?: number; r?: number; sy?: number }> = ({ x, y, s = 1, r = 0, sy = 1 }) => {
  const id = useId();
  const body = "M-104 -150Q0 -164 104 -150Q122 -40 116 96Q112 128 84 132Q0 142 -84 132Q-112 128 -116 96Q-122 -40 -104 -150Z";
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s} ${s * sy})`}>
      <path d="M-104 -150L-112 -196L-92 -186L-74 -200L-54 -186L-34 -200L-12 -186L10 -200L32 -186L54 -200L74 -186L94 -198L112 -192L104 -150Z" fill="#BFE0F7" />
      <path d={body} fill={C.salt} />
      <clipPath id={id}>
        <path d={body} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <path d="M60 -170Q90 -20 40 150H130V-170Z" fill={C.saltShade} />
        <rect x={-130} y={-104} width={260} height={132} fill="#2F6BFF" />
        <path d="M60 -104Q80 -40 66 28H130V-104Z" fill="#1F4FD1" />
        <path d="M-90 -130Q-98 -20 -88 90" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" fill="none" opacity={0.55} />
      </g>
      <Txt x={0} y={-28} size={70} fill={C.cream}>
        MUỐI
      </Txt>
      <Txt x={0} y={12} size={32} fill="#FFD45E">
        ĂN
      </Txt>
      <Txt x={-4} y={92} size={56} fill="#1F4FD1">
        500 g
      </Txt>
    </g>
  );
};

/** Hũ thuỷ tinh có nắp */
export const JarGlass: React.FC<{
  x: number;
  y: number;
  s?: number;
  fill?: string;
  fillD?: string;
  lid?: string;
  lidD?: string;
  level?: number;
  label?: string;
  labelBg?: string;
  inside?: React.ReactNode;
  w?: number;
  h?: number;
}> = ({ x, y, s = 1, fill = C.salt, fillD = C.saltShade, lid = "#F2703D", lidD = "#C24A3A", level = 0.6, label, labelBg = "#FFD45E", inside, w = 300, h = 360 }) => {
  const id = useId();
  const a = w / 2;
  const body = `M${-a + 34} ${-h}H${a - 34}Q${a} ${-h + 4} ${a} ${-h + 58}V${-40}Q${a} 0 ${a - 42} 0H${-a + 42}Q${-a} 0 ${-a} ${-40}V${-h + 58}Q${-a} ${-h + 4} ${-a + 34} ${-h}Z`;
  const ty = -h * level;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow y={4} rx={a + 26} ry={18} o={0.35} />
      <path d={body} fill="#BFE6FF" opacity={0.26} />
      <clipPath id={id}>
        <path d={body} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <path d={`M${-a} ${ty + 16}Q${-a * 0.5} ${ty - 34} 0 ${ty - 10}Q${a * 0.5} ${ty + 16} ${a} ${ty - 14}V10H${-a}Z`} fill={fill} />
        <path d={`M${a * 0.3} ${ty}Q${a * 0.62} ${ty / 2} ${a * 0.34} 10H${a}V${ty - 20}Z`} fill={fillD} />
        {inside}
        <path d={`M${-a + 26} ${-h + 40}V${-54}`} stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" opacity={0.4} />
        <path d={`M${-a + 52} ${-h + 44}V${-h + 110}`} stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" opacity={0.4} />
      </g>
      <path d={body} fill="none" stroke="#D9F0FF" strokeWidth={7} opacity={0.5} />
      <rect x={-a + 16} y={-h - 46} width={w - 32} height={56} rx={16} fill={lid} />
      <path d={`M${a * 0.2} ${-h - 46}H${a - 32}Q${a - 16} ${-h - 46} ${a - 16} ${-h - 30}V${-h - 6}Q${a - 16} ${-h + 10} ${a - 32} ${-h + 10}H${a * 0.2}Z`} fill={lidD} />
      {label ? (
        <g transform={`translate(0 ${-h * 0.2})`}>
          <rect x={-a + 34} y={-46} width={w - 68} height={86} rx={18} fill={labelBg} />
          <Txt x={0} y={20} size={64} fill="#5B1F2E">
            {label}
          </Txt>
        </g>
      ) : null}
    </g>
  );
};
