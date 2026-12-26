import React, { useId } from "react";
import { C, FONT } from "./theme";
import { mix, range, rnd, rr, wob } from "./motion";

type Stop = readonly [string, number] | readonly [string, number, number];

export const Grad: React.FC<{ id: string; stops: readonly Stop[]; x2?: number; y2?: number }> = ({
  id,
  stops,
  x2 = 0,
  y2 = 1,
}) => (
  <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>
    {stops.map(([c, o, a], i) => (
      <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />
    ))}
  </linearGradient>
);

/** Nền chuyển sắc dọc, tràn rộng để máy quay zoom/trôi không hở mép */
export const Bg: React.FC<{ stops: readonly Stop[]; y?: number; h?: number }> = ({ stops, y = -200, h = 2320 }) => {
  const id = useId();
  return (
    <>
      <defs>
        <Grad id={id} stops={stops} />
      </defs>
      <rect x={-900} y={y - 900} width={2880} height={901} fill={stops[0][0]} />
      <rect x={-900} y={y} width={2880} height={h} fill={`url(#${id})`} />
      <rect x={-900} y={y + h - 1} width={2880} height={1200} fill={stops[stops.length - 1][0]} />
    </>
  );
};

/** Quầng sáng mềm (không dùng filter blur cho nhẹ) */
export const Glow: React.FC<{ x: number; y: number; r: number; color: string; o?: number; ry?: number }> = ({
  x,
  y,
  r,
  color,
  o = 0.6,
  ry,
}) => {
  const id = useId();
  return (
    <>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor={color} stopOpacity={o} />
          <stop offset="0.45" stopColor={color} stopOpacity={o * 0.42} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={x} cy={y} rx={r} ry={ry ?? r} fill={`url(#${id})`} />
    </>
  );
};

/** Nêm sáng toả ra từ một tâm */
export const Rays: React.FC<{
  x: number;
  y: number;
  n?: number;
  r?: number;
  color: string;
  o?: number;
  rot?: number;
  duty?: number;
}> = ({ x, y, n = 10, r = 1700, color, o = 0.12, rot = 0, duty = 0.45 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} fill={color} opacity={o}>
    {range(n).map((i) => {
      const a0 = (i / n) * Math.PI * 2;
      const a1 = a0 + ((Math.PI * 2) / n) * duty * (0.75 + 0.5 * rnd(i + 3));
      return (
        <path
          key={i}
          d={`M0 0L${(Math.cos(a0) * r).toFixed(1)} ${(Math.sin(a0) * r).toFixed(1)}L${(Math.cos(a1) * r).toFixed(1)} ${(Math.sin(a1) * r).toFixed(1)}Z`}
        />
      );
    })}
  </g>
);

/** Hạt nhỏ rải nền: chấm, vòng, dấu cộng, tia lấp lánh — luôn trôi rất chậm */
export const Dust: React.FC<{
  t: number;
  seed?: number;
  n?: number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  colors: readonly string[];
  o?: number;
  rise?: number;
  size?: number;
  kinds?: readonly ("dot" | "ring" | "plus" | "star")[];
}> = ({
  t,
  seed = 1,
  n = 26,
  x = 0,
  y = 0,
  w = 1080,
  h = 1920,
  colors,
  o = 0.5,
  rise = 14,
  size = 1,
  kinds = ["dot", "dot", "ring", "plus", "star"],
}) => (
  <g opacity={o}>
    {range(n).map((i) => {
      const s = seed * 97 + i * 13.7;
      const px = x + rnd(s) * w + wob(t, 0.07 + rnd(s + 1) * 0.08, s) * 16;
      const raw = rnd(s + 2) * h - t * rise * (0.5 + rnd(s + 3));
      const py = y + (((raw % h) + h) % h);
      const k = kinds[Math.floor(rnd(s + 4) * kinds.length)];
      const r = rr(s + 5, 3, 9) * size;
      const c = colors[i % colors.length];
      const tw = 0.55 + 0.45 * wob(t, 0.35 + rnd(s + 6) * 0.5, s);
      if (k === "ring")
        return <circle key={i} cx={px} cy={py} r={r * 1.3} fill="none" stroke={c} strokeWidth={2.6 * size} opacity={tw} />;
      if (k === "plus")
        return (
          <path
            key={i}
            d={`M${px - r} ${py}H${px + r}M${px} ${py - r}V${py + r}`}
            stroke={c}
            strokeWidth={3.4 * size}
            strokeLinecap="round"
            opacity={tw}
          />
        );
      if (k === "star") return <Sparkle key={i} x={px} y={py} r={r * 1.7} color={c} o={tw} />;
      return <circle key={i} cx={px} cy={py} r={r * 0.75} fill={c} opacity={tw} />;
    })}
  </g>
);

/** Ngôi sao bốn cánh */
export const Sparkle: React.FC<{ x: number; y: number; r: number; color?: string; o?: number; rot?: number }> = ({
  x,
  y,
  r,
  color = C.cream,
  o = 1,
  rot = 0,
}) => {
  const q = r * 0.2;
  return (
    <path
      transform={`translate(${x} ${y}) rotate(${rot})`}
      d={`M0 ${-r}Q${q} ${-q} ${r} 0Q${q} ${q} 0 ${r}Q${-q} ${q} ${-r} 0Q${-q} ${-q} 0 ${-r}Z`}
      fill={color}
      opacity={o}
    />
  );
};

export const Shadow: React.FC<{ x?: number; y?: number; rx: number; ry?: number; color?: string; o?: number }> = ({
  x = 0,
  y = 0,
  rx,
  ry,
  color = C.ink,
  o = 0.28,
}) => <ellipse cx={x} cy={y} rx={rx} ry={ry ?? rx * 0.17} fill={color} opacity={o} />;

/** Đường cong mượt đi qua các điểm (Catmull-Rom → Bézier) */
export const smooth = (p: ReadonlyArray<readonly [number, number]>, close = false) => {
  const n = p.length;
  const at = (i: number) => (close ? p[(i + n) % n] : p[Math.min(n - 1, Math.max(0, i))]);
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  }
  return close ? d + "Z" : d;
};

/** Lớp đồi/cồn cát: đỉnh lượn sóng, đáy kín xuống dưới khung */
export const Ridge: React.FC<{
  y: number;
  amp?: number;
  seed?: number;
  n?: number;
  color: string;
  edge?: string;
  edgeW?: number;
  bottom?: number;
  dx?: number;
}> = ({ y, amp = 60, seed = 1, n = 6, color, edge, edgeW = 10, bottom = 2900, dx = 0 }) => {
  const pts = range(n + 1).map(
    (i) => [-500 + (2080 * i) / n + dx, y + (rnd(seed * 31 + i * 7.3) - 0.5) * 2 * amp] as const,
  );
  const top = smooth(pts);
  return (
    <>
      <path d={`${top}L${pts[n][0]} ${bottom}L${pts[0][0]} ${bottom}Z`} fill={color} />
      {edge ? <path d={top} fill="none" stroke={edge} strokeWidth={edgeW} strokeLinecap="round" /> : null}
    </>
  );
};

export const Txt: React.FC<{
  x: number;
  y: number;
  size: number;
  children: React.ReactNode;
  fill?: string;
  w?: 700 | 800;
  anchor?: "start" | "middle" | "end";
  stroke?: string;
  sw?: number;
  ls?: number;
  o?: number;
}> = ({ x, y, size, children, fill = C.cream, w = 800, anchor = "middle", stroke, sw = 0, ls = 0, o }) => (
  <text
    x={x}
    y={y}
    fontFamily={FONT}
    fontWeight={w}
    fontSize={size}
    textAnchor={anchor}
    fill={fill}
    stroke={stroke}
    strokeWidth={sw}
    strokeLinejoin="round"
    paintOrder="stroke fill"
    letterSpacing={ls}
    opacity={o}
  >
    {children}
  </text>
);

/** Nhãn viên thuốc có bóng đổ mềm */
export const Pill: React.FC<{
  x: number;
  y: number;
  text: string;
  size?: number;
  bg?: string;
  fg?: string;
  s?: number;
  pad?: number;
  shadow?: string;
  width?: number;
  icon?: React.ReactNode;
}> = ({ x, y, text, size = 46, bg = C.ink, fg = C.cream, s = 1, pad, shadow = "#000", width, icon }) => {
  const h = size * 1.62;
  const w = width ?? text.length * size * 0.53 + (pad ?? size * 1.2) + (icon ? size * 1.2 : 0);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w / 2 + 3} y={-h / 2 + 11} width={w - 6} height={h} rx={h / 2} fill={shadow} opacity={0.2} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={bg} />
      {icon ? <g transform={`translate(${-w / 2 + size * 0.95} 0)`}>{icon}</g> : null}
      <Txt x={icon ? size * 0.52 : 0} y={size * 0.33} size={size} fill={fg}>
        {text}
      </Txt>
    </g>
  );
};

/** Trích nguồn nhỏ, góc dưới */
export const Source: React.FC<{ text: string; p: number; y?: number; fg?: string; bg?: string }> = ({
  text,
  p,
  y = 1602,
  fg = C.cream,
  bg = C.ink,
}) => {
  const w = text.length * 14.6 + 66;
  return (
    <g transform={`translate(${mix(-w - 40, 54, p)} ${y})`} opacity={0.92}>
      <rect x={0} y={-25} width={w} height={50} rx={25} fill={bg} opacity={0.72} />
      <Txt x={24} y={10} size={29} fill={fg} w={700} anchor="start">
        {`► ${text}`}
      </Txt>
    </g>
  );
};

export const Cloud: React.FC<{ x: number; y: number; s?: number; color: string; shade?: string; children?: React.ReactNode }> = ({
  x,
  y,
  s = 1,
  color,
  shade,
  children,
}) => {
  const id = useId();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <clipPath id={id}>
          <path d="M-130 40A52 52 0 0 1 -122 -62A70 70 0 0 1 -6 -104A62 62 0 0 1 92 -66A54 54 0 0 1 128 40Z" />
        </clipPath>
      </defs>
      <path d="M-130 40A52 52 0 0 1 -122 -62A70 70 0 0 1 -6 -104A62 62 0 0 1 92 -66A54 54 0 0 1 128 40Z" fill={color} />
      {shade ? (
        <g clipPath={`url(#${id})`}>
          <path d="M-200 60V10Q-120 34 -60 14Q0 -10 60 14Q110 30 200 0V60Z" fill={shade} />
        </g>
      ) : null}
      {children}
    </g>
  );
};

/** Cụm bụi/khói tròn bung ra rồi tan */
export const Puff: React.FC<{
  x: number;
  y: number;
  p: number;
  color: string;
  n?: number;
  r?: number;
  size?: number;
  seed?: number;
  flat?: number;
}> = ({ x, y, p, color, n = 12, r = 220, size = 60, seed = 5, flat = 0.55 }) =>
  p <= 0 || p >= 1 ? null : (
    <g fill={color}>
      {range(n).map((i) => {
        const a = (i / n) * Math.PI * 2 + rnd(seed + i) * 0.6;
        const e = 1 - Math.pow(1 - p, 2.4);
        const d = r * e * (0.65 + 0.5 * rnd(seed + i * 3));
        const k = size * (0.6 + 0.7 * rnd(seed + i * 5)) * Math.sin(Math.min(1, p * 1.15 + 0.12) * Math.PI);
        return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d * flat} r={Math.max(0, k)} />;
      })}
    </g>
  );

/** Sóng nước: mặt nước lượn, đổ kín xuống dưới */
export const waterPath = (t: number, y: number, amp = 10, x0 = -500, x1 = 1580, bottom = 3000, speed = 0.4, k = 0.012) => {
  const pts = range(33).map((i) => {
    const x = x0 + ((x1 - x0) * i) / 32;
    return [x, y + Math.sin(x * k + t * speed * 6.28) * amp + Math.sin(x * k * 0.47 - t * speed * 4.1) * amp * 0.6] as const;
  });
  return `${smooth(pts)}L${x1} ${bottom}L${x0} ${bottom}Z`;
};

/** Dải uốn có bề rộng thay đổi dọc đường — dùng cho sông, đường, rễ */
export const ribbon = (p: ReadonlyArray<readonly [number, number, number]>) => {
  const n = p.length;
  const side = (k: 1 | -1) =>
    p.map((q, i) => {
      const a = p[Math.max(0, i - 1)];
      const b = p[Math.min(n - 1, i + 1)];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const l = Math.hypot(dx, dy) || 1;
      return [q[0] + (k * -dy * q[2]) / 2 / l, q[1] + (k * dx * q[2]) / 2 / l] as const;
    });
  return `${smooth(side(1))}${smooth(side(-1).reverse()).replace("M", "L")}Z`;
};
