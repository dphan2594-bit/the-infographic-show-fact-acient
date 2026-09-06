#!/usr/bin/env node
// Copies the Baloo 2 subsets used by the Kurzgesagt style out of
// node_modules/@fontsource/baloo-2 into public/fonts, so rendering never
// needs network access and the files are versioned with the project.
//
// Usage:
//   npm run fonts:sync

import { copyFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SOURCE_DIR = path.join(ROOT, "node_modules", "@fontsource", "baloo-2", "files");
const TARGET_DIR = path.join(ROOT, "public", "fonts");

// Only the weights src/fonts.ts actually registers.
const FILES = [
  "baloo-2-latin-700-normal.woff2",
  "baloo-2-latin-800-normal.woff2",
  "baloo-2-vietnamese-700-normal.woff2",
  "baloo-2-vietnamese-800-normal.woff2",
];

if (!existsSync(SOURCE_DIR)) {
  console.error(
    `Không tìm thấy ${path.relative(ROOT, SOURCE_DIR)}.\n` +
      `Chạy "npm i" trước (@fontsource/baloo-2 nằm trong devDependencies).`,
  );
  process.exit(1);
}

await mkdir(TARGET_DIR, { recursive: true });
for (const file of FILES) {
  await copyFile(path.join(SOURCE_DIR, file), path.join(TARGET_DIR, file));
  console.log(`✓ public/fonts/${file}`);
}
console.log(`\nĐã đồng bộ ${FILES.length} file font.`);
