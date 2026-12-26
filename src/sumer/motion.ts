// Hàm chuyển động thuần: mọi thứ tính theo GIÂY tuyệt đối của video.
import { interpolateColors } from "remotion";

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** 0→1 tuyến tính trong [a, b] */
export const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

/** 0→1 vào-ra mềm */
export const io = (t: number, a: number, b: number) => {
  const x = lin(t, a, b);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

/** 0→1 nhanh rồi chậm dần */
export const out = (t: number, a: number, b: number) => 1 - Math.pow(1 - lin(t, a, b), 3);

/** 0→1 chậm rồi nhanh dần */
export const inn = (t: number, a: number, b: number) => Math.pow(lin(t, a, b), 3);

/** 0→1 có vượt đích rồi lùi lại — dùng cho mọi thứ "bật" ra */
export const pop = (t: number, a: number, dur = 0.42, s = 1.9) => {
  const x = lin(t, a, a + dur) - 1;
  return t <= a ? 0 : 1 + (s + 1) * x * x * x + s * x * x;
};

/** Lò xo tắt dần quanh 1 — rung hơn pop */
export const spr = (t: number, a: number, freq = 2.6, damp = 7) => {
  const x = t - a;
  if (x <= 0) return 0;
  const w = freq * 2 * Math.PI;
  return 1 - Math.exp(-damp * x) * (Math.cos(w * x) + (damp / w) * Math.sin(w * x));
};

/** Rung tắt dần quanh 0 — cho cú va chạm */
export const shake = (t: number, a: number, amp = 1, freq = 9, damp = 6) => {
  const x = t - a;
  return x <= 0 ? 0 : amp * Math.exp(-damp * x) * Math.sin(freq * 2 * Math.PI * x);
};

/** Lắc lư đều, dùng cho nhịp thở / trôi nền */
export const wob = (t: number, speed = 1, phase = 0) => Math.sin(t * speed * 2 * Math.PI + phase);

/** Chuỗi mốc [giây, giá trị] nối bằng ease vào-ra */
export const keys = (t: number, k: ReadonlyArray<readonly [number, number]>) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) return mix(k[i - 1][1], k[i][1], io(t, k[i - 1][0], k[i][0]));
  }
  return k[k.length - 1][1];
};

/** Số giả ngẫu nhiên cố định theo hạt giống — render lại luôn ra y hệt */
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};
export const rr = (seed: number, a: number, b: number) => mix(a, b, rnd(seed));

export const range = (n: number) => Array.from({ length: n }, (_, i) => i);

export const lerpColor = (a: string, b: string, p: number) => interpolateColors(clamp(p), [0, 1], [a, b]);

/** Chớp mắt: 1 = mở, ~0.08 = nhắm. Mỗi seed chớp lệch nhịp nhau. */
export const blink = (t: number, seed = 0, every = 2.7) => {
  const ph = (((t + rnd(seed) * every) % every) + every) % every;
  const c = 0.09;
  return ph < c * 2 ? Math.max(0.08, Math.abs(ph - c) / c) : 1;
};

/** Mốc thời gian đẹp để ghép chuỗi transform */
export const tr = (x: number, y: number, s = 1, r = 0, sy = s) =>
  `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(3)}) scale(${s.toFixed(4)} ${sy.toFixed(4)})`;

/** Máy quay: đưa điểm (fx, fy) của thế giới về giữa khung rồi phóng z lần */
export const cam = (fx: number, fy: number, z = 1, sx = 540, sy = 960) =>
  `translate(${sx} ${sy}) scale(${z.toFixed(5)}) translate(${(-fx).toFixed(2)} ${(-fy).toFixed(2)})`;
