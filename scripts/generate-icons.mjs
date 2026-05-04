import sharp from "sharp";
import { writeFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, "../public");

// Icon SVG — golf flag on stout background, gold accent
function makeSvg(size) {
  const s = size;
  const cx = s / 2;
  const cy = s / 2;
  const r = s * 0.08; // corner radius
  // Scale all elements relative to size
  const scale = s / 512;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
  <defs>
    <radialGradient id="bg" cx="45%" cy="40%" r="70%">
      <stop offset="0%" stop-color="#2B1A0C"/>
      <stop offset="100%" stop-color="#110A04"/>
    </radialGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#C4882A" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#C4882A" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <!-- Background -->
  <rect width="${s}" height="${s}" rx="${r}" ry="${r}" fill="url(#bg)"/>

  <!-- Glow behind icon -->
  <ellipse cx="${cx}" cy="${cy * 0.95}" rx="${s * 0.38}" ry="${s * 0.38}" fill="url(#glow)"/>

  <!-- Pint glass — simplified silhouette -->
  <g transform="translate(${cx}, ${cy * 1.06}) scale(${scale})">
    <!-- Glass body (trapezoid, wider top) -->
    <path d="M -90,-180 L -68,145 L 68,145 L 90,-180 Z"
      fill="none"
      stroke="#C4882A"
      stroke-width="18"
      stroke-linejoin="round"
      opacity="0.55"/>
    <!-- Beer fill -->
    <path d="M -86,-140 L -66,140 L 66,140 L 86,-140 Z"
      fill="#C4882A"
      opacity="0.22"/>
    <!-- Foam top -->
    <ellipse cx="0" cy="-152" rx="82" ry="22" fill="#F0E0C4" opacity="0.75"/>
    <ellipse cx="-28" cy="-162" rx="28" ry="16" fill="#FEFCF0" opacity="0.8"/>
    <ellipse cx="22" cy="-164" rx="22" ry="14" fill="#FEFAE8" opacity="0.75"/>
  </g>

  <!-- Golf pin — right of glass -->
  <g transform="translate(${cx * 1.38}, ${cy * 0.72}) scale(${scale * 0.9})">
    <!-- Pin pole -->
    <line x1="0" y1="0" x2="0" y2="130"
      stroke="#C4882A" stroke-width="14" stroke-linecap="round"/>
    <!-- Flag -->
    <polygon points="0,0 56,28 0,56"
      fill="#C4882A" opacity="0.95"/>
    <!-- Base dot -->
    <circle cx="0" cy="130" r="10" fill="#C4882A"/>
  </g>

  <!-- "BG" subtle text at bottom -->
  <text
    x="${cx}" y="${s * 0.91}"
    text-anchor="middle"
    font-family="Georgia, serif"
    font-size="${s * 0.072}"
    font-weight="bold"
    letter-spacing="${s * 0.022}"
    fill="#C4882A"
    opacity="0.55">BEER GOLF</text>
</svg>`;
}

const sizes = [
  { name: "apple-touch-icon.png", size: 180 },
  { name: "icon-192.png",         size: 192 },
  { name: "icon-512.png",         size: 512 },
];

for (const { name, size } of sizes) {
  const svg = Buffer.from(makeSvg(size));
  await sharp(svg)
    .png()
    .toFile(path.join(publicDir, name));
  console.log(`✓ Generated ${name} (${size}×${size})`);
}

console.log("Icons ready in public/");
