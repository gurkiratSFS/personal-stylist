import fs from "fs";
import path from "path";
import sharp from "sharp";

const root = process.cwd();
const svgPath = path.join(root, "public/logo-mark.svg");

/** Render the SVG mark into a square PNG, centered by construction. */
async function renderMark(outputRel, size, background) {
  // Force fill color for raster targets (currentColor is unreliable in sharp).
  let svg = fs.readFileSync(svgPath, "utf8");
  svg = svg.replaceAll('fill="currentColor"', 'fill="#1A1614"');

  const out = path.join(root, outputRel);
  let pipeline = sharp(Buffer.from(svg)).resize(size, size, {
    fit: "contain",
    background,
  });

  if (background.alpha === 0) {
    pipeline = pipeline.png();
  } else {
    pipeline = pipeline
      .flatten({
        background: {
          r: background.r,
          g: background.g,
          b: background.b,
        },
      })
      .png();
  }

  await pipeline.toFile(out);
  console.log("wrote", outputRel, size);
}

const cream = { r: 245, g: 241, b: 234, alpha: 1 };
const transparent = { r: 0, g: 0, b: 0, alpha: 0 };

await renderMark("public/logo-mark.png", 256, transparent);
await renderMark("app/icon.png", 64, cream);
await renderMark("app/apple-icon.png", 180, cream);
