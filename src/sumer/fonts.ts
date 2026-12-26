import { continueRender, delayRender, staticFile } from "remotion";

// Bộ font tách theo bảng chữ: chữ có dấu tiếng Việt nằm ở tệp "vietnamese".
const FILES: ReadonlyArray<readonly [string, string, string]> = [
  ["BalooVN", "vietnamese", "700"],
  ["BalooVN", "vietnamese", "800"],
  ["BalooLatin", "latin", "700"],
  ["BalooLatin", "latin", "800"],
];

let started = false;

export const loadFonts = () => {
  if (started || typeof document === "undefined") return;
  started = true;
  const handle = delayRender("Tải font Baloo 2");
  Promise.all(
    FILES.map(async ([family, subset, weight]) => {
      const face = new FontFace(
        family,
        `url(${staticFile(`sumer/fonts/baloo-2-${subset}-${weight}-normal.woff2`)}) format("woff2")`,
        { weight },
      );
      document.fonts.add(await face.load());
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      throw err;
    });
};
