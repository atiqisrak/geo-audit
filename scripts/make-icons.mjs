// Generates the geo-audit mark: favicon (ICO + SVG) and the extension icons (SVG + PNG 16/32/48/128).
// Pure Node, no dependencies: PNGs are rasterised from the same geometry as the SVG with 4x4 supersampling.
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const INK = [17, 17, 17];
const VOLT = [212, 241, 108];
const R = 15, SW = 3.5, GAP_FROM = (300 * Math.PI) / 180; // arc covers 0..300deg, opening at upper right
const DOT = { x: 32 + R * Math.cos((330 * Math.PI) / 180), y: 32 + R * Math.sin((330 * Math.PI) / 180), r: 2.8 };

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#111111"/><path d="M33 32H47A15 15 0 1 1 ${(32 + R * Math.cos(GAP_FROM)).toFixed(2)} ${(32 + R * Math.sin(GAP_FROM)).toFixed(2)}" fill="none" stroke="#D4F16C" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${DOT.x.toFixed(2)}" cy="${DOT.y.toFixed(2)}" r="${DOT.r}" fill="#D4F16C"/></svg>\n`;

const segDist = (px, py, ax, ay, bx, by) => {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
};
const arcDist = (px, py) => {
  let a = Math.atan2(py - 32, px - 32);
  if (a < 0) a += 2 * Math.PI;
  if (a <= GAP_FROM) return Math.abs(Math.hypot(px - 32, py - 32) - R);
  const e0 = Math.hypot(px - (32 + R), py - 32);
  const e1 = Math.hypot(px - (32 + R * Math.cos(GAP_FROM)), py - (32 + R * Math.sin(GAP_FROM)));
  return Math.min(e0, e1);
};
/** Returns [r,g,b,a] (a in 0..1) for a point in 64-unit space. */
function shade(x, y) {
  if (Math.hypot(x - 32, y - 32) > 32) return [0, 0, 0, 0];
  const glyph = Math.min(arcDist(x, y) - SW, segDist(x, y, 33, 32, 47, 32) - SW, Math.hypot(x - DOT.x, y - DOT.y) - DOT.r);
  return [...(glyph <= 0 ? VOLT : INK), 1];
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};
function png(size) {
  const SS = 4, raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < SS; sy++)
        for (let sx = 0; sx < SS; sx++) {
          const s = shade(((x + (sx + 0.5) / SS) * 64) / size, ((y + (sy + 0.5) / SS) * 64) / size);
          r += s[0] * s[3]; g += s[1] * s[3]; b += s[2] * s[3]; a += s[3];
        }
      const o = y * (size * 4 + 1) + 1 + x * 4;
      raw[o] = a ? Math.round(r / a) : 0;
      raw[o + 1] = a ? Math.round(g / a) : 0;
      raw[o + 2] = a ? Math.round(b / a) : 0;
      raw[o + 3] = Math.round((a / (SS * SS)) * 255);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

mkdirSync('extension/icons', { recursive: true });
writeFileSync('extension/icons/icon.svg', svg);
writeFileSync('src/app/icon.svg', svg);
// favicon.ico: an ICO container holding PNG images (supported by every current browser).
{
  const sizes = [16, 32, 48];
  const imgs = sizes.map((n) => png(n));
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(sizes.length, 4);
  let off = head.length;
  sizes.forEach((n, i) => {
    const o = 6 + i * 16;
    head[o] = n; head[o + 1] = n; head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(imgs[i].length, o + 8); head.writeUInt32LE(off, o + 12);
    off += imgs[i].length;
  });
  mkdirSync('public', { recursive: true });
  writeFileSync('public/favicon.ico', Buffer.concat([head, ...imgs]));
}
for (const s of [16, 32, 48, 128]) writeFileSync(`extension/icons/${s}.png`, png(s));
console.log('icons written');
