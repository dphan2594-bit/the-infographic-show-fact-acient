// Máy quay có chiều sâu, các kiểu mở cảnh và hạt bắn. Cảnh nào cũng dựng từ đây.
import React, { createContext, useContext, useId } from "react";
import { clamp, mix, range, rnd } from "../sumer/motion";
import { E, Ease, go } from "./anim";

type View = { x: number; y: number; z: number; r: number };
const Ctx = createContext<View>({ x: 0, y: 0, z: 1, r: 0 });

/** Máy quay của cảnh: dời (x, y) px so với giữa khung, phóng z lần, nghiêng r độ */
export const Cam: React.FC<Partial<View> & { children: React.ReactNode }> = ({ x = 0, y = 0, z = 1, r = 0, children }) => (
  <Ctx.Provider value={{ x, y, z, r }}>{children}</Ctx.Provider>
);

/** Lớp cảnh ở độ sâu d: 0 = trời xa, 1 = nhân vật, trên 1 = tiền cảnh sát ống kính (trôi nhanh hơn) */
export const P: React.FC<{ d?: number; children: React.ReactNode }> = ({ d = 1, children }) => {
  const v = useContext(Ctx);
  return (
    <g transform={`translate(540 960) rotate(${(-v.r * d).toFixed(3)}) scale(${Math.pow(v.z, d).toFixed(5)}) translate(${(-540 - v.x * d).toFixed(2)} ${(-960 - v.y * d).toFixed(2)})`}>
      {children}
    </g>
  );
};

/** Mở cảnh bằng vòng tròn nở từ một vật; các vành màu chạy trước cho mềm */
export const Burst: React.FC<{ x: number; y: number; t: number; a: number; d?: number; bands?: readonly string[]; gap?: number; e?: Ease; r0?: number; children: React.ReactNode }> = ({
  x, y, t, a, d = 0.42, bands = [], gap = 0.045, e = E.io, r0 = 0, children,
}) => {
  const id = useId();
  const far = Math.hypot(Math.max(x, 1080 - x), Math.max(y, 1920 - y)) + 60;
  const r = (i: number) => mix(r0, far, go(t, a + i * gap, d, e));
  const last = r(bands.length);
  return (
    <>
      {bands.map((c, i) => (r(i) > r0 && last < far ? <circle key={c} cx={x} cy={y} r={r(i)} fill={c} /> : null))}
      {last <= 0.5 ? null : last >= far ? children : (
        <>
          <clipPath id={id}><circle cx={x} cy={y} r={last} /></clipPath>
          <g clipPath={`url(#${id})`}>{children}</g>
        </>
      )}
    </>
  );
};

/** Mở cảnh bằng ánh sáng loang có mép mềm */
export const Bloom: React.FC<{ x: number; y: number; r: number; soft?: number; children: React.ReactNode }> = ({ x, y, r, soft = 0.45, children }) => {
  const id = useId();
  const far = Math.hypot(Math.max(x, 1080 - x), Math.max(y, 1920 - y));
  if (r <= 1) return null;
  if (r * (1 - soft) >= far) return <>{children}</>;
  return (
    <>
      <defs>
        <radialGradient id={`${id}g`} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={r}>
          <stop offset={1 - soft} stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-20} y={-20} width={1120} height={1960}>
          <rect x={-20} y={-20} width={1120} height={1960} fill={`url(#${id}g)`} />
        </mask>
      </defs>
      <g mask={`url(#${id}m)`}>{children}</g>
    </>
  );
};

/** Mép mềm quét ngang: bên phải mép x là cảnh mới, w là độ mềm */
export const SoftWipe: React.FC<{ x: number; w?: number; children: React.ReactNode }> = ({ x, w = 640, children }) => {
  const id = useId();
  if (x - w / 2 >= 1080) return null;
  if (x + w / 2 <= 0) return <>{children}</>;
  return (
    <>
      <defs>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={x - w / 2} x2={x + w / 2} y1={0} y2={0}>
          <stop offset="0" stopColor="#000" /><stop offset="0.5" stopColor="#8a8a8a" /><stop offset="1" stopColor="#fff" />
        </linearGradient>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-20} y={-20} width={1120} height={1960}><rect x={-20} y={-20} width={1120} height={1960} fill={`url(#${id}g)`} /></mask>
      </defs>
      <g mask={`url(#${id}m)`}>{children}</g>
    </>
  );
};

/** Cảnh cũ co lại trong một giọt tròn có vành màu */
export const Drop: React.FC<{ x: number; y: number; r: number; ring: string; w?: number; children: React.ReactNode }> = ({ x, y, r, ring, w = 30, children }) => {
  const id = useId();
  return r <= 0 ? null : (
    <>
      <circle cx={x} cy={y + 14} r={r + w} fill="#1D1238" opacity={0.18} /><circle cx={x} cy={y} r={r + w} fill={ring} />
      <clipPath id={id}><circle cx={x} cy={y} r={r} /></clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
    </>
  );
};

/** Chỉ hiện phần nằm trong một đường khép kín */
export const Clip: React.FC<{ d: string | null; children: React.ReactNode }> = ({ d, children }) => {
  const id = useId();
  return d === null ? <>{children}</> : (
    <>
      <clipPath id={id}><path d={d} /></clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
    </>
  );
};

/** Giọt, mảnh, bọt văng theo đạn đạo: t = số giây từ lúc bắn */
export const Spray: React.FC<{
  x: number; y: number; t: number; n?: number; v?: number; a0?: number; a1?: number; g?: number; r?: number;
  c: readonly string[]; life?: number; seed?: number; shape?: "drop" | "chip" | "star"; spread?: number;
}> = ({ x, y, t, n = 14, v = 900, a0 = -150, a1 = -30, g = 2200, r = 20, c, life = 0.8, seed = 1, shape = "drop", spread = 0 }) =>
  t <= 0 || t >= life * 1.25 ? null : (
    <g>
      {range(n).map((i) => {
        const k = (j: number) => rnd(seed * 31 + i * 7.7 + j * 1.31);
        const L = life * (0.65 + 0.6 * k(4)), p = t / L;
        if (p >= 1) return null;
        const a = (mix(a0, a1, (i + k(1)) / n) * Math.PI) / 180, w = v * (0.5 + 0.65 * k(2));
        const vx = Math.cos(a) * w, vy = Math.sin(a) * w + g * t;
        const px = x + (k(5) - 0.5) * spread + Math.cos(a) * w * t, py = y + Math.sin(a) * w * t + (g * t * t) / 2;
        const q = r * (0.45 + 0.75 * k(3)) * (1 - p ** 4) * clamp(t * 30);
        const st = 1 + Math.min(0.9, Math.hypot(vx, vy) / 2600);
        const deg = shape === "drop" ? (Math.atan2(vy, vx) * 180) / Math.PI : t * 500 * (k(6) - 0.5) * 2 + i * 50;
        return (
          <g key={i} transform={`translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${deg.toFixed(1)})`} fill={c[i % c.length]}>
            {shape === "drop" ? <ellipse rx={q * st} ry={q / st} /> : shape === "chip" ? <path d={`M${-q} ${-q * 0.6}L${q * 0.5} ${-q}L${q} ${q * 0.4}L${-q * 0.4} ${q}Z`} /> : <path d={`M0 ${-q * 1.6}Q${q * 0.24} ${-q * 0.24} ${q * 1.6} 0Q${q * 0.24} ${q * 0.24} 0 ${q * 1.6}Q${-q * 0.24} ${q * 0.24} ${-q * 1.6} 0Q${-q * 0.24} ${-q * 0.24} 0 ${-q * 1.6}Z`} />}
          </g>
        );
      })}
    </g>
  );

/** Vạch gió khi máy lia nhanh */
export const Streaks: React.FC<{ t: number; o: number; c: string; vertical?: boolean; n?: number; v?: number; seed?: number }> = ({ t, o, c, vertical, n = 16, v = 5200, seed = 1 }) =>
  o <= 0.01 ? null : (
    <g fill={c} opacity={o}>
      {range(n).map((i) => {
        const k = (j: number) => rnd(seed * 17 + i * 3.7 + j);
        const len = 260 + 520 * k(1), w = 5 + 13 * k(2), span = (vertical ? 1920 : 1080) + 2 * len;
        const p = (((k(3) * span + t * v * (0.7 + 0.6 * k(4))) % span) + span) % span - len;
        return vertical ? <rect key={i} x={k(5) * 1080} y={p} width={w} height={len} rx={w / 2} /> : <rect key={i} x={p} y={k(5) * 1920} width={len} height={w} rx={w / 2} />;
      })}
    </g>
  );
