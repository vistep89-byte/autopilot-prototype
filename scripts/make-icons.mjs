// Renders the PWA / home-screen icons from the official the broker mark.
// Run: node scripts/make-icons.mjs
import sharp from "sharp";
import { readFileSync, writeFileSync } from "node:fs";

const mark = readFileSync("brand/logos/mark.svg", "utf8");
const inner = mark.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");

// Wine tile (the tab bar colour) with the mark centred at ~56% height.
function tile(size, { radius = 0, pad = 0.22 } = {}) {
  const h = size * (1 - pad * 2);
  const w = h * (130.56 / 150);
  const x = (size - w) / 2;
  const y = (size - h) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${radius}" fill="#490618"/>
  <svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 130.56 150">${inner}</svg>
</svg>`;
}

const out = [
  ["public/icon-192.png", 192, {}],
  ["public/icon-512.png", 512, {}],
  ["public/icon-maskable-512.png", 512, { pad: 0.3 }],
  ["src/app/apple-icon.png", 180, {}],
];
for (const [file, size, opts] of out) {
  await sharp(Buffer.from(tile(size, opts))).png().toFile(file);
  console.log("wrote", file);
}
writeFileSync("src/app/icon.svg", tile(64, { radius: 14 }));
console.log("wrote src/app/icon.svg");
