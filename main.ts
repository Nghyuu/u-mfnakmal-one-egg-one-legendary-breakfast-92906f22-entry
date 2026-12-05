// One Egg, One Legendary Breakfast — entry program.
//
// The dish photograph is bundled with this entry as assets/plate.jpg.
// This program copies those exact bytes to $MAKEFUN_OUTPUT_DIR/entry.png
// after checking they are one whole JPEG inside the 1 MiB cap, so every
// run produces the same output byte for byte.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576;
const OUTPUT_NAME = "entry.png";
const ASSET_NAME = "plate.jpg";

// The bundled photo lives next to this file, resolved from the module's
// own location so the program works from any working directory.
const here = dirname(fileURLToPath(import.meta.url));
const assetPath = join(here, "assets", ASSET_NAME);

// A JPEG starts with the SOI marker (FF D8) and ends with EOI (FF D9).
// Anything else means the bundled bytes are not a whole JPEG.
function isWholeJpeg(bytes: Buffer): boolean {
  if (bytes.length < 4) return false;
  const starts = bytes[0] === 0xff && bytes[1] === 0xd8;
  const ends =
    bytes[bytes.length - 2] === 0xff && bytes[bytes.length - 1] === 0xd9;
  return starts && ends;
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (!outDir) {
    throw new Error("MAKEFUN_OUTPUT_DIR is not set");
  }

  const photo = readFileSync(assetPath);

  if (photo.length > MAX_BYTES) {
    throw new Error(
      `bundled photo is ${photo.length} bytes, over the 1 MiB cap`,
    );
  }
  if (!isWholeJpeg(photo)) {
    throw new Error("bundled photo is not a whole JPEG");
  }

  // Create the output directory if needed, never remove it.
  mkdirSync(outDir, { recursive: true });

  const outPath = join(outDir, OUTPUT_NAME);
  writeFileSync(outPath, photo);

  // Make the finished file readable by the grader; a root-owned
  // directory must never be chmodded, only the file we just wrote.
  try {
    chmodSync(outPath, 0o644);
  } catch {
    // Readability is best effort here; the write itself already succeeded.
  }
}

main();
