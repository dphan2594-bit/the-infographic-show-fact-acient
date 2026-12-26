// Đồ nghề diễn hoạt. Mọi chuyển động là hàm thuần của giây tuyệt đối: dựng lại khung nào cũng ra y hệt,
// và lấy được bao nhiêu mẫu giữa hai khung cũng được (dùng cho nhoè chuyển động khi xuất bản cuối).
import { clamp, mix, rnd, wob } from "../sumer/motion";
import { at, L } from "./beats";

export type V2 = readonly [number, number];
export type Ease = (x: number) => number;

const backOut = (s: number): Ease => (x) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2;
const backIn = (s: number): Ease => (x) => (s + 1) * x ** 3 - s * x * x;

/** Các kiểu tăng giảm tốc. Chữ in hoa = mạnh hơn */
export const E = {
  l: ((x) => x) as Ease,
  /** vào chậm rồi vọt */
  i: ((x) => x ** 3) as Ease,
  I: ((x) => x ** 5) as Ease,
  /** vọt rồi êm dần */
  o: ((x) => 1 - (1 - x) ** 3) as Ease,
  O: ((x) => 1 - (1 - x) ** 5) as Ease,
  /** êm hai đầu */
  io: ((x) => (x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2)) as Ease,
  IO: ((x) => (x < 0.5 ? 16 * x ** 5 : 1 - (2 - 2 * x) ** 5 / 2)) as Ease,
  sine: ((x) => (1 - Math.cos(Math.PI * x)) / 2) as Ease,
  /** vượt đích rồi lùi về */
  b: backOut(1.7),
  B: backOut(3.2),
  /** lùi lấy đà rồi mới phóng */
  a: backIn(1.9),
  /** lò xo: nảy hai ba nhịp rồi đứng */
  s: ((x) => (x >= 1 ? 1 : 1 - Math.exp(-6.6 * x) * Math.cos(x * 11.5) * (1 - x * x))) as Ease,
  /** rơi rồi nảy trên sàn */
  drop: ((x) => {
    const k = 7.5625, d = 2.75;
    if (x < 1 / d) return k * x * x;
    if (x < 2 / d) return k * (x - 1.5 / d) ** 2 + 0.75;
    if (x < 2.5 / d) return k * (x - 2.25 / d) ** 2 + 0.9375;
    return k * (x - 2.625 / d) ** 2 + 0.984375;
  }) as Ease,
  /** giữ nguyên tới mốc rồi đổi */
  h: ((x) => (x < 1 ? 0 : 1)) as Ease,
};

/** Tiến độ 0→1 trong [a, a + d] theo một kiểu tăng giảm tốc */
export const go = (t: number, a: number, d: number, e: Ease = E.io) => (t <= a ? 0 : e(clamp((t - a) / d)));

/** Chuỗi mốc [giây, giá trị, kiểu đi TỚI mốc đó] */
export const kf = (t: number, ...k: readonly (readonly [number, number, Ease?])[]) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t < k[i][0]) return mix(k[i - 1][1], k[i][1], (k[i][2] ?? E.io)((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  }
  return k[k.length - 1][1];
};

/** Như kf nhưng cho điểm; số cuối là độ cong của đường đi (dương = lệch sang trái hướng đi) để tay vung theo cung */
export const kv = (t: number, ...k: readonly (readonly [number, V2, Ease?, number?])[]): V2 => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t < k[i][0]) {
      const [a, b] = [k[i - 1][1], k[i][1]];
      const e = (k[i][2] ?? E.io)((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]));
      const w = (k[i][3] ?? 0) * Math.sin(Math.PI * clamp(e));
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
      const d = Math.hypot(dx, dy) || 1;
      return [mix(a[0], b[0], e) + (dy / d) * w, mix(a[1], b[1], e) - (dx / d) * w];
    }
  }
  return k[k.length - 1][1];
};

/** Như kf nhưng cho độ phóng to: đi theo cấp số nên mắt thấy tốc độ đều */
export const zoom = (t: number, ...k: readonly (readonly [number, number, Ease?])[]) => Math.exp(kf(t, ...k.map(([a, v, e]) => [a, Math.log(v), e] as const)));

/** Xoay điểm (x, y) quanh gốc */
export const rot = (x: number, y: number, deg: number): V2 => {
  const a = (deg * Math.PI) / 180;
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
};

/** Rung tắt dần quanh 0 kể từ lúc a */
export const ring = (t: number, a: number, amp = 1, hz = 2.2, z = 4) => (t <= a ? 0 : amp * Math.exp(-z * (t - a)) * Math.sin(hz * 2 * Math.PI * (t - a)));

/** Vật treo dây vừa thả xuống lúc a: văng mạnh rồi lặng dần, không bao giờ đứng hẳn */
export const dangle = (t: number, a: number, amp = 9, seed = 0) => ring(t, a, amp, 1.5, 2.4) + wob(t, 0.35, seed) * 1.3;

/** Nở kiểu thạch: chiều cao đi trước chiều ngang một nhịp → [ngang, dọc] */
export const jelly = (t: number, a: number, d = 0.6, lag = 0.035): V2 => [go(t, a + lag, d, E.s), go(t, a, d, E.s)];

/** Trọng số của một lò xo tắt dần: dùng để tính tóc, váy, đồ đeo trễ theo thân rồi văng quá đà */
const spring = (hz: number, z: number, n: number) => {
  const w = hz * 2 * Math.PI, wd = w * Math.sqrt(1 - z * z), h = Math.min(1.1, 4 / (z * w)) / n;
  const k = Array.from({ length: n }, (_, i) => Math.exp(-z * w * (i + 0.5) * h) * Math.sin(wd * (i + 0.5) * h));
  const sum = k.reduce((a, b) => a + b, 0);
  return k.map((v, i) => [(i + 0.5) * h, v / sum] as const);
};
export const SOFT = spring(2.3, 0.3, 18);
export const HEAVY = spring(1.5, 0.55, 14);

/** Giá trị mà vật treo vào `f` đang có lúc t (trễ và văng quá đà) */
export const follow = (f: (t: number) => number, t: number, w = SOFT) => w.reduce((s, [d, k]) => s + k * f(t - d), 0);

/** Điểm điều khiển của cánh tay cong từ vai a tới bàn tay b, dài `len`. Khuỷu luôn đưa ra ngoài người,
 *  duỗi thẳng khi tay ngang vai nên không bị lật đột ngột. side: −1 tay bên trái hình, 1 bên phải; k < 0 = khép khuỷu */
export const elbow = (a: V2, b: V2, len = 190, side: 1 | -1 = 1, k = 1): V2 => {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
  const h = Math.sqrt(Math.max(0, len * len - Math.min(d, len) ** 2)) * clamp((1.6 * dy) / d, -1, 1) * -side * k;
  return [(a[0] + b[0]) / 2 - (dy / d) * h, (a[1] + b[1]) / 2 + (dx / d) * h];
};

/** Con số 70: đỉnh của cả video, nhạc rơi đúng phách này */
export const HIT = at("s16", "bảy") - 0.02;
/** Một phách nhạc (giống BEATS_TO_HIT trong scripts/ubia/marks.py) */
export const BEAT = HIT / 84;
const mod = (x: number, m = 1) => ((x % m) + m) % m;

/** Nhún theo phách: h = độ cao 0..1, sq = nén khi chạm đất và giãn khi bay */
export const hop = (t: number, per = BEAT, off = 0) => {
  const p = mod(t / per + off);
  return { p, h: 4 * p * (1 - p), sq: 1 - 0.15 * Math.exp(-p * 13) - 0.07 * Math.exp(-(1 - p) * 20) + 0.06 * Math.sin(Math.PI * p) };
};

/** Cú lia nhanh 0 → 1 quanh lúc c: tăng tốc tới đúng điểm cắt rồi hãm lại */
export const whip = (t: number, c: number, pre = 0.3, post = 0.42) => (t < c ? 0.5 * E.i(clamp((t - c + pre) / pre)) : 1 - 0.5 * (1 - E.o(clamp((t - c) / post))));

/** Điểm nằm ở tỉ lệ p trên một đường gấp khúc → [x, y, đoạn thứ mấy] */
export const along = (pts: readonly V2[], p: number): readonly [number, number, number] => {
  const len = pts.slice(1).map((b, i) => Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1]));
  let d = clamp(p) * len.reduce((a, b) => a + b, 0);
  for (let i = 0; i < len.length; i++) {
    if (d <= len[i] || i === len.length - 1) return [mix(pts[i][0], pts[i + 1][0], d / len[i]), mix(pts[i][1], pts[i + 1][1], d / len[i]), i];
    d -= len[i];
  }
  return [pts[0][0], pts[0][1], 0];
};

/** Độ mở miệng 0..1 theo từng chữ của câu thoại */
export const lip = (t: number, line: string) => {
  const w = L[line].words.find((k) => t >= k[1] - 0.02 && t < k[2] + 0.02);
  if (!w) return 0;
  const p = clamp((t - w[1] + 0.02) / Math.max(0.12, w[2] - w[1] + 0.04));
  return Math.sin(Math.PI * Math.sqrt(p)) * (0.7 + 0.3 * rnd(w[1] * 9));
};

/** Máy trôi rất chậm để không khung nào đứng im */
export const drift = (t: number, k = 1, seed = 0): V2 => [Math.sin(t * 0.9 + seed) * 12 * k, Math.sin(t * 0.67 + seed * 2.1) * 9 * k];
export { mod };
