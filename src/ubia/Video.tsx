import React, { useId } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { CAPTIONS, FPS, SHOTS } from "./beats";
import { Fore, K } from "./kit";
import { loadFonts } from "../sumer/fonts";
import { clamp, io, mix, pop } from "../sumer/motion";
import { FONT } from "../sumer/theme";
import { Boss, Brew, Cliff, Gap, Moon, Party, Sting, Wave, You } from "./scenes/A";
import { Boulder, Chief, Crew, Ink, Lazy, Scribe, Second, Shout, Sick, Stack, TheSlab, Tomb, Wait } from "./scenes/B";
import { Days, Feast, King } from "./scenes/C";

loadFonts();

/** Cách cảnh đi vào: trượt, mở tròn từ một điểm, hay cắt thẳng có nảy */
type In = readonly ["cut"] | readonly ["x" | "y", 1 | -1] | readonly ["iris", number, number];
const SCENES: Record<string, readonly [React.FC<{ t: number }>, In]> = {
  brew: [Brew, ["cut"]],
  boss: [Boss, ["x", 1]],
  cliff: [Cliff, ["iris", 690, 900]],
  moon: [Moon, ["y", -1]],
  gap: [Gap, ["iris", 790, 1200]],
  party: [Party, ["iris", 540, 800]],
  scorpion: [Sting, ["x", -1]],
  wave: [Wave, ["cut"]],
  slab: [TheSlab, ["iris", 790, 1080]],
  crew: [Crew, ["y", 1]],
  tomb: [Tomb, ["y", 1]],
  ink: [Ink, ["iris", 540, 860]],
  lazy: [Lazy, ["y", -1]],
  wait: [Wait, ["cut"]],
  sick: [Sick, ["iris", 560, 830]],
  second: [Second, ["x", 1]],
  chief: [Chief, ["iris", 740, 740]],
  shout: [Shout, ["x", -1]],
  stone: [Boulder, ["x", 1]],
  scribe: [Scribe, ["iris", 500, 540]],
  stack: [Stack, ["y", -1]],
  days: [Days, ["y", 1]],
  king: [King, ["iris", 540, 420]],
  feast: [Feast, ["x", 1]],
  you: [You, ["iris", 540, 760]],
};
// màu và kiểu tiền cảnh của từng cảnh
const FORE: Record<string, readonly [string, "jar" | "rock" | "reed"]> = {
  brew: ["#8E3A24", "jar"],
  boss: ["#051D33", "rock"],
  cliff: ["#B8683A", "reed"],
  moon: ["#1F0F52", "jar"],
  gap: ["#96502C", "rock"],
  party: ["#170742", "jar"],
  scorpion: ["#B35E2B", "rock"],
  wave: ["#051D33", "rock"],
  slab: ["#110938", "rock"],
  crew: ["#C06A30", "rock"],
  lazy: ["#280F55", "reed"],
  second: ["#080E3C", "rock"],
  chief: ["#C9691E", "jar"],
  shout: ["#051D33", "rock"],
  stone: ["#B8683A", "rock"],
  scribe: ["#3A190F", "jar"],
  stack: ["#B8683A", "reed"],
  days: ["#0A0733", "rock"],
  king: ["#B8683A", "reed"],
  feast: ["#052230", "reed"],
  you: ["#8E3A24", "jar"],
};
export const DUR = 0.24; // giây chồng hình giữa hai cảnh, giữa quãng này là điểm cắt

const Caption: React.FC<{ t: number }> = ({ t }) => {
  const c = CAPTIONS.find((k) => t >= k.start - 0.03 && t < k.end - 0.03);
  if (!c) return null;
  const p = pop(t, c.start - 0.06, 0.18, 1.4);
  return (
    <g transform={`translate(540 1500) scale(${0.86 + 0.14 * clamp(p, 0, 1.2)})`}>
      <text
        textAnchor="middle"
        fontFamily={FONT}
        fontWeight={800}
        fontSize={c.text.length > 20 ? 82 : 92}
        fill="#FFF3D8"
        stroke="#140A34"
        strokeWidth={25}
        strokeLinejoin="round"
        paintOrder="stroke fill"
      >
        {c.text}
      </text>
    </g>
  );
};

export const UbiaFrame: React.FC<{ t: number; caption?: boolean }> = ({ t, caption = true }) => {
  const id = useId();
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%">
      <rect width={1080} height={1920} fill={K.ink} />
      {SHOTS.map((s, i) => {
        const next = SHOTS[i + 1];
        if (t < s.a - (i ? DUR / 2 : 0) || (next && t >= next.a + DUR / 2)) return null;
        const [Scene, way] = SCENES[s.name];
        const p = i ? io(t, s.a - DUR / 2, s.a + DUR / 2) : 1;
        const out = next ? io(t, next.a - DUR / 2, next.a + DUR / 2) : 0;
        const nw = next ? SCENES[next.name][1] : null;
        let tf = "";
        if (way[0] === "x") tf = `translate(${(way[1] * 1080 * (1 - p)).toFixed(1)} 0)`;
        if (way[0] === "y") tf = `translate(0 ${(way[1] * 1920 * (1 - p)).toFixed(1)})`;
        if (way[0] === "cut" && i && t < s.a) return null;
        if (nw && nw[0] === "x" && out > 0) tf += ` translate(${(-nw[1] * 1080 * out).toFixed(1)} 0)`;
        if (nw && nw[0] === "y" && out > 0) tf += ` translate(0 ${(-nw[1] * 1920 * out).toFixed(1)})`;
        if (nw && nw[0] === "cut" && next && t >= next.a) return null;
        const iris = way[0] === "iris" && p < 1;
        return (
          <g key={s.name} transform={tf || undefined}>
            <clipPath id={`${id}${s.name}`}>
              {iris ? <circle cx={way[1]} cy={way[2]} r={mix(0, 1560, p * p)} /> : <rect x={-1} y={-1} width={1082} height={1922} />}
            </clipPath>
            <g clipPath={`url(#${id}${s.name})`}>
              <Scene t={t} />
              {FORE[s.name] ? <Fore t={t - s.a} c={FORE[s.name][0]} kind={FORE[s.name][1]} /> : null}
            </g>
            {iris ? <circle cx={way[1]} cy={way[2]} r={mix(0, 1560, p * p)} fill="none" stroke="#FFF3D8" strokeWidth={30} /> : null}
          </g>
        );
      })}
      {caption ? <Caption t={t} /> : null}
    </svg>
  );
};

export const UbiaVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ backgroundColor: K.ink }}>
      <Audio src={staticFile("ubia/soundtrack.mp3")} />
      <UbiaFrame t={t} />
    </AbsoluteFill>
  );
};

/** Bảng khung hình để soi nhanh: mỗi ô một mốc giây */
export const UbiaSheet: React.FC<{ times: number[]; cols: number }> = ({ times, cols }) => (
  <AbsoluteFill style={{ backgroundColor: "#111", display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 8 }}>
    {times.map((t) => (
      <div key={t} style={{ position: "relative", aspectRatio: "9 / 16", overflow: "hidden" }}>
        <UbiaFrame t={t} />
        <div style={{ position: "absolute", left: 6, top: 4, color: "#fff", background: "#000a", font: "22px monospace", padding: "0 6px" }}>
          {t.toFixed(2)}
        </div>
      </div>
    ))}
  </AbsoluteFill>
);
