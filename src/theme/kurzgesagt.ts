import { FONT_STACK } from "../fonts";

/**
 * Kurzgesagt style tokens — see docs/SKILL-KURZGESAGT.md for the rules these
 * numbers encode. The short version: backgrounds are big vertical gradients
 * between two saturated hues, every *object* is one flat hue with at most one
 * darker plane of that same hue, and nothing is grainy or vignetted.
 */

export type SkyName =
  | "deepSpace"
  | "midnight"
  | "dusk"
  | "sunrise"
  | "desert"
  | "steppe"
  | "ocean"
  | "toxic";

/** Vertical gradient pairs — `from` is the top of frame, `to` the bottom. */
export const SKIES: Record<SkyName, { from: string; to: string }> = {
  deepSpace: { from: "#140A3A", to: "#5A2A9E" },
  midnight: { from: "#0A1E72", to: "#12309B" },
  dusk: { from: "#3B1257", to: "#B93A6B" },
  sunrise: { from: "#FF9E2C", to: "#E23E5B" },
  desert: { from: "#F2B33D", to: "#D9552B" },
  steppe: { from: "#1EA07A", to: "#0B5560" },
  ocean: { from: "#1C74C9", to: "#08205C" },
  toxic: { from: "#B8E62E", to: "#0F8F5B" },
};

/** Flat object hues. One per shape — never gradient an object. */
export const PALETTE = {
  sun: "#FFC93C",
  amber: "#F5A524",
  coral: "#F2542D",
  magenta: "#E23E8C",
  violet: "#7C4DFF",
  sky: "#35A7FF",
  mint: "#35D6A4",
  leaf: "#2FBF71",
  cream: "#FFF4D6",
  ink: "#140A3A",
  white: "#FFFFFF",
} as const;

export const TYPE = {
  fontFamily: FONT_STACK,
  /** Frame is 1080x1920 — these are tuned for that vertical canvas. */
  title: 84,
  subtitle: 40,
  caption: 44,
  pill: 34,
  badge: 30,
  source: 24,
} as const;

export const CHROME = {
  pillShadow: "0 8px 0 rgba(0,0,0,0.18)",
  pillRadius: 999,
  /** citation prefix from the style guide */
  sourcePrefix: "►",
} as const;

/* ------------------------------------------------------------------ */
/* colour helpers — used to derive shadows / silhouettes from a hue so */
/* every derived tone stays inside the same family as its parent.      */
/* ------------------------------------------------------------------ */

const clamp255 = (n: number) => Math.max(0, Math.min(255, Math.round(n)));

export const hexToRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
};

export const rgbToHex = (r: number, g: number, b: number) =>
  `#${[r, g, b].map((c) => clamp255(c).toString(16).padStart(2, "0")).join("")}`;

/** Blend two hex colours — `amount` 0 returns `a`, 1 returns `b`. */
export const mix = (a: string, b: string, amount: number) => {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return rgbToHex(
    r1 + (r2 - r1) * amount,
    g1 + (g2 - g1) * amount,
    b1 + (b2 - b1) * amount,
  );
};

/** The "one darker plane of the same hue" that shading is allowed to use. */
export const shade = (hex: string, amount = 0.22) => mix(hex, "#000000", amount);
export const tint = (hex: string, amount = 0.22) => mix(hex, "#FFFFFF", amount);

export const resolveSky = (sky: SkyName | { from: string; to: string }) =>
  typeof sky === "string" ? SKIES[sky] : sky;
