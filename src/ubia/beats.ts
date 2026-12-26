// Mốc hình bám theo giọng đọc thật trong timeline.json (scripts/ubia/marks.py đọc cùng tệp này).
import data from "./timeline.json";
import cuts from "./cuts.json";

type Word = [string, number, number];
type Line = { id: string; start: number; end: number; words: Word[] };

export const FPS = data.fps;
export const DURATION = data.durationInFrames;
export const TOTAL = DURATION / FPS;
export const CAPTIONS = data.captions as { text: string; start: number; end: number; line: string }[];
export const L = Object.fromEntries((data.lines as unknown as Line[]).map((l) => [l.id, l])) as Record<string, Line>;

/** Giây bắt đầu của chữ thứ `nth` trùng với `word` trong câu */
export const at = (line: string, word: string, nth = 1) => {
  const hits = L[line].words.filter((w) => w[0].toLowerCase() === word.toLowerCase());
  if (hits.length < nth) throw new Error(`Không thấy chữ "${word}" trong câu ${line}`);
  return hits[nth - 1][1];
};

/** [tên cảnh, mã câu, chữ (rỗng = đầu câu), chữ thứ mấy, lùi bao nhiêu giây] — dùng chung với phần tiếng */
export const SHOTS = (cuts as [string, string, string, number, number][]).map(([name, line, word, nth, lead], i, all) => {
  const start = (c: (typeof all)[number]) => (c[1] === "s01" && !c[2] ? 0 : (c[2] ? at(c[1], c[2], c[3]) : L[c[1]].start) - c[4]);
  return { name, line, word, nth, lead, a: start([name, line, word, nth, lead]), b: i + 1 < all.length ? start(all[i + 1]) : TOTAL };
});
export const CUT = Object.fromEntries(SHOTS.map((s) => [s.name, s.a])) as Record<string, number>;
