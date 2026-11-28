// Builds app/favicon.ico (16/32/48 PNG entries) from the rounded Ink icon SVG.
import sharp from "sharp";
import { readFileSync, writeFileSync } from "node:fs";
const svg = readFileSync("public/logo/arbynex-icon-ink-rounded.svg");
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => sharp(svg, { density: 300 }).resize(s, s).png().toBuffer()));
const header = Buffer.alloc(6); header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length;
const dir = Buffer.concat(sizes.map((s, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(s, 0); e.writeUInt8(s, 1); e.writeUInt8(0, 2); e.writeUInt8(0, 3);
  e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(pngs[i].length, 8); e.writeUInt32LE(offset, 12);
  offset += pngs[i].length; return e;
}));
writeFileSync("app/favicon.ico", Buffer.concat([header, dir, ...pngs]));
// Maskable 512: mark inside the 80% safe zone on a full-bleed Ink square.
const mark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#0B0F19"/><g transform="translate(128 128) scale(2.56)"><path d="M18 86 L50 18 L82 86" fill="none" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="63" r="9.5" fill="#2CE5A7"/></g></svg>`;
await sharp(Buffer.from(mark)).png().toFile("public/icon-maskable-512.png");
console.log("favicon.ico + icon-maskable-512.png written");
