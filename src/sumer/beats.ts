// Mọi mốc hình bám theo GIỌNG ĐỌC THẬT: đổi giọng rồi chạy lại build_timeline.py
// là cả video tự khớp lại, không phải sửa tay từng con số.
import data from "./timeline.json";

type Word = [string, number, number];
type Line = { id: string; start: number; end: number; words: Word[] };

export const FPS = data.fps;
export const DURATION = data.durationInFrames;
export const TOTAL = data.durationInFrames / data.fps;
export const CAPTIONS = data.captions as { text: string; start: number; end: number; line: string }[];

const lines = data.lines as unknown as Line[];
export const L = Object.fromEntries(lines.map((l) => [l.id, l])) as Record<string, Line>;

/** Giây bắt đầu của một chữ trong câu, vd at("s06", "muối") */
export const at = (line: string, word: string, nth = 1) => {
  const hits = L[line].words.filter((w) => w[0].toLowerCase() === word.toLowerCase());
  if (hits.length < nth) throw new Error(`Không thấy chữ "${word}" trong câu ${line}`);
  return hits[nth - 1][1];
};

/** Mốc chuyển cảnh (giây): lúc cảnh sau bắt đầu lộ ra */
export const CUT = {
  kitchen: L.s02.start - 0.08,
  desert: L.s03.start - 0.14,
  canal: L.s04.start - 0.1,
  city: L.s05.start - 0.08,
  river: L.s06.start - 0.28,
  drink: at("s06", "ít") - 0.08,
  sun: L.s07.start - 0.16,
  ground: L.s08.start - 0.1,
  block: L.s09.start - 0.16,
  wheat: L.s10.start - 0.2,
  share: at("s10", "từ") - 0.1,
  barley: L.s11.start - 0.12,
  ledger: at("s11", "Theo") - 0.1,
  doubt: L.s12.start - 0.34,
  scholars: at("s12", "Giới") - 0.12,
  scribe: L.s13.start - 0.26,
  god: at("s13", "khi") - 0.12,
  delta: L.s14.start - 0.2,
  eyes: L.s15.start - 0.12,
} as const;
