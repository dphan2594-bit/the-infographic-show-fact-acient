import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

/**
 * Baloo 2 — the chunky rounded sans that carries the Kurzgesagt look
 * (docs/SKILL-KURZGESAGT.md, Mục "Type").
 *
 * The latin and vietnamese subsets are registered as two *separate* families
 * and stacked in `FONT_STACK`: fontsource ships them as separate files with
 * no unicode-range metadata, so registering both under one family name would
 * make the browser pick one arbitrarily and Vietnamese diacritics would drop
 * to tofu boxes. Stacking `BalooVN, BalooLat` instead lets the VN face answer
 * for the diacritics and the latin face for everything else.
 *
 * Files live in public/fonts (copied from @fontsource/baloo-2 by
 * `npm run fonts:sync`) so rendering never needs network access.
 */
const FACES = [
  { family: "BalooVN", file: "fonts/baloo-2-vietnamese-700-normal.woff2", weight: "700" },
  { family: "BalooVN", file: "fonts/baloo-2-vietnamese-800-normal.woff2", weight: "800" },
  { family: "BalooLat", file: "fonts/baloo-2-latin-700-normal.woff2", weight: "700" },
  { family: "BalooLat", file: "fonts/baloo-2-latin-800-normal.woff2", weight: "800" },
] as const;

for (const face of FACES) {
  loadFont({
    family: face.family,
    url: staticFile(face.file),
    weight: face.weight,
    format: "woff2",
  }).catch((err) => {
    // Never fail a render over a font — fall back to the stack below.
    console.warn(`Không nạp được font ${face.family} ${face.weight}:`, err);
  });
}

export const FONT_STACK = '"BalooVN", "BalooLat", "Baloo 2", "Nunito", "Trebuchet MS", sans-serif';
