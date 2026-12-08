import sharp from "sharp";
import { mkdirSync } from "node:fs";

const svg = (size, radius) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="${radius}" fill="#2a78d6"/>
  <text x="16" y="23" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" font-size="19" font-weight="700" fill="#ffffff">$</text>
</svg>`;

// "Maskable" icon with extra padding around the content so Android doesn't crop it awkwardly
const svgMaskable = (size) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32">
  <rect width="32" height="32" fill="#2a78d6"/>
  <text x="16" y="21.5" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="700" fill="#ffffff">$</text>
</svg>`;

mkdirSync("public", { recursive: true });

const jobs = [
  { file: "public/pwa-192.png", size: 192, svg: svg(192, 8) },
  { file: "public/pwa-512.png", size: 512, svg: svg(512, 8) },
  { file: "public/pwa-maskable-512.png", size: 512, svg: svgMaskable(512) },
  { file: "public/apple-touch-icon.png", size: 180, svg: svg(180, 8) },
];

for (const j of jobs) {
  await sharp(Buffer.from(j.svg)).resize(j.size, j.size).png().toFile(j.file);
  console.log("wrote", j.file);
}
