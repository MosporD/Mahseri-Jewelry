#!/usr/bin/env node
// Shrinks product photos before you upload them in the admin.
//
//   node scripts/resize-product-photos.js <input-folder> [output-folder]
//
// Every .jpg/.jpeg/.png/.webp/.heic in <input-folder> is resized so its long
// edge is at most 1400px, rotated upright from the phone's EXIF data, stripped
// of metadata (incl. GPS location) and saved as WebP in [output-folder]
// (default: <input-folder>/web). Originals are never changed.

const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

const MAX_EDGE = 1400;
const QUALITY = 80;
const EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"]);

async function main() {
  const [inputArg, outputArg] = process.argv.slice(2);
  if (!inputArg) {
    console.error("Usage: node scripts/resize-product-photos.js <input-folder> [output-folder]");
    process.exit(1);
  }

  const inputDir = path.resolve(inputArg);
  const outputDir = path.resolve(outputArg || path.join(inputDir, "web"));
  fs.mkdirSync(outputDir, { recursive: true });

  const files = fs
    .readdirSync(inputDir)
    .filter((name) => EXTENSIONS.has(path.extname(name).toLowerCase()));

  if (!files.length) {
    console.log(`No photos found in ${inputDir}`);
    return;
  }

  let before = 0;
  let after = 0;
  let failed = 0;

  for (const name of files) {
    const source = path.join(inputDir, name);
    const target = path.join(outputDir, `${path.parse(name).name}.webp`);
    try {
      const info = await sharp(source)
        .rotate()
        .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true })
        .webp({ quality: QUALITY })
        .toFile(target);
      const sourceSize = fs.statSync(source).size;
      before += sourceSize;
      after += info.size;
      console.log(
        `${name}  ${kb(sourceSize)} -> ${kb(info.size)}  (${info.width}x${info.height})`
      );
    } catch (error) {
      failed += 1;
      console.error(`${name}  FAILED: ${error.message}`);
    }
  }

  console.log(
    `\n${files.length - failed} photo(s) saved to ${outputDir}  ${kb(before)} -> ${kb(after)}`
  );
  if (failed) process.exitCode = 1;
}

function kb(bytes) {
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)}MB` : `${Math.round(bytes / 1024)}KB`;
}

main();
