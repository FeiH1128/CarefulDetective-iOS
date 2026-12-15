'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Pure Node.js PNG encoder (RGBA -> RGB opaque PNG for iOS AppIcon compliance: no alpha channel)
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const body = Buffer.concat([typeBuf, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodeRGBPng(width, height, rgbBuf) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type: Truecolor RGB (no alpha, iOS AppIcon best practice)
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 3;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter None
    rgbBuf.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const compressed = zlib.deflateSync(raw, { level: 6 });

  return Buffer.concat([
    sig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0))
  ]);
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function distToSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const c1 = vx * wx + vy * wy;
  if (c1 <= 0) return Math.hypot(px - ax, py - ay);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - bx, py - by);
  const b = c1 / c2;
  return Math.hypot(px - (ax + b * vx), py - (ay + b * vy));
}

function sdEllipse(px, py, cx, cy, rx, ry) {
  const nx = (px - cx) / rx;
  const ny = (py - cy) / ry;
  const d = Math.hypot(nx, ny);
  return (d - 1.0) * Math.min(rx, ry);
}

function blend(dst, idx, r, g, b, a) {
  const alpha = clamp(a, 0, 1);
  if (alpha <= 0) return;
  dst[idx] = Math.round(dst[idx] * (1 - alpha) + r * alpha);
  dst[idx + 1] = Math.round(dst[idx + 1] * (1 - alpha) + g * alpha);
  dst[idx + 2] = Math.round(dst[idx + 2] * (1 - alpha) + b * alpha);
}

function renderIcon(size) {
  const buf = Buffer.alloc(size * size * 3);

  for (let y = 0; y < size; y++) {
    const ny = y / size;
    for (let x = 0; x < size; x++) {
      const nx = x / size;
      const idx = (y * size + x) * 3;

      // Warm sunrise storybook gradient background (Amber gold -> soft tangerine)
      const rad = Math.hypot(nx - 0.48, ny - 0.42);
      const tBg = clamp(ny * 0.72 + rad * 0.45, 0, 1);
      buf[idx] = Math.round(lerp(255, 245, tBg));
      buf[idx + 1] = Math.round(lerp(220, 134, tBg));
      buf[idx + 2] = Math.round(lerp(112, 48, tBg));

      // Subtle sunny radial glow
      const glow = 1 - smoothstep(0.05, 0.55, rad);
      blend(buf, idx, 255, 249, 224, glow * 0.45);

      // Decorative soft sparkle dots in corners
      const dots = [
        [0.18, 0.20, 0.022],
        [0.84, 0.22, 0.018],
        [0.16, 0.78, 0.016],
        [0.83, 0.54, 0.014]
      ];
      for (const [dx, dy, dr] of dots) {
        const dd = Math.hypot(nx - dx, ny - dy);
        if (dd < dr + 0.01) {
          const a = 1 - smoothstep(dr - 0.004, dr + 0.004, dd);
          blend(buf, idx, 255, 252, 230, a * 0.85);
        }
      }

      // Cute Corgi/Detective Ears peeking above magnifying glass rim!
      // Left ear
      const lx = nx - 0.31;
      const ly = ny - 0.25;
      const lRotX = lx * 0.88 + ly * 0.47;
      const lRotY = -lx * 0.47 + ly * 0.88;
      const dLeftEar = sdEllipse(lRotX, lRotY, 0, 0, 0.075, 0.135);
      if (dLeftEar < 0.01) {
        const a = 1 - smoothstep(-0.004, 0.004, dLeftEar);
        blend(buf, idx, 224, 134, 52, a);
        const dInner = sdEllipse(lRotX, lRotY, 0, 0.012, 0.042, 0.082);
        if (dInner < 0.01) {
          blend(buf, idx, 255, 200, 184, (1 - smoothstep(-0.004, 0.004, dInner)) * a);
        }
      }

      // Right ear
      const rx = nx - 0.59;
      const ry = ny - 0.25;
      const rRotX = rx * 0.88 - ry * 0.47;
      const rRotY = rx * 0.47 + ry * 0.88;
      const dRightEar = sdEllipse(rRotX, rRotY, 0, 0, 0.075, 0.135);
      if (dRightEar < 0.01) {
        const a = 1 - smoothstep(-0.004, 0.004, dRightEar);
        blend(buf, idx, 224, 134, 52, a);
        const dInner = sdEllipse(rRotX, rRotY, 0, 0.012, 0.042, 0.082);
        if (dInner < 0.01) {
          blend(buf, idx, 255, 200, 184, (1 - smoothstep(-0.004, 0.004, dInner)) * a);
        }
      }

      // Detective cap crown between ears
      const dCap = sdEllipse(nx, ny, 0.45, 0.22, 0.145, 0.078);
      if (dCap < 0.01) {
        const a = 1 - smoothstep(-0.004, 0.004, dCap);
        blend(buf, idx, 108, 72, 46, a);
      }
      const dCapBand = distToSegment(nx, ny, 0.34, 0.23, 0.56, 0.23) - 0.018;
      if (dCapBand < 0.01) {
        const a = 1 - smoothstep(-0.004, 0.004, dCapBand);
        blend(buf, idx, 247, 186, 56, a);
      }

      // Magnifying glass handle (soft shadow + rich wooden walnut handle + gold collar)
      const hShadow = distToSegment(nx, ny, 0.65, 0.65, 0.84, 0.84) - 0.064;
      if (hShadow < 0.03) {
        const a = (1 - smoothstep(-0.01, 0.025, hShadow)) * 0.22;
        blend(buf, idx, 105, 48, 12, a);
      }

      const hDist = distToSegment(nx, ny, 0.635, 0.625, 0.825, 0.815) - 0.056;
      if (hDist < 0.01) {
        const a = 1 - smoothstep(-0.004, 0.004, hDist);
        // Subtle 3D cylindrical highlight along handle
        const highlight = clamp(1 - Math.abs((nx - ny) * 14), 0, 1);
        const hr = lerp(114, 165, highlight);
        const hg = lerp(66, 104, highlight);
        const hb = lerp(38, 62, highlight);
        blend(buf, idx, hr, hg, hb, a);
      }

      // Gold collar on handle
      const cDist = distToSegment(nx, ny, 0.62, 0.61, 0.665, 0.655) - 0.062;
      if (cDist < 0.01) {
        const a = 1 - smoothstep(-0.004, 0.004, cDist);
        blend(buf, idx, 255, 206, 72, a);
      }

      // Magnifying glass drop shadow
      const cx = 0.45;
      const cy = 0.455;
      const dShadow = Math.hypot(nx - (cx + 0.018), ny - (cy + 0.028));
      if (dShadow < 0.335) {
        const a = (1 - smoothstep(0.27, 0.335, dShadow)) * 0.24;
        blend(buf, idx, 105, 48, 12, a);
      }

      // Outer golden-navy detective rim
      const dRim = Math.hypot(nx - cx, ny - cy);
      if (dRim < 0.305) {
        const aOuter = 1 - smoothstep(0.296, 0.305, dRim);
        // Outer dark chocolate outline
        blend(buf, idx, 74, 46, 30, aOuter);

        // Warm royal teal-blue metallic bezel
        if (dRim < 0.288) {
          const aBezel = 1 - smoothstep(0.280, 0.288, dRim);
          const grad = clamp((ny - (cy - 0.28)) / 0.56, 0, 1);
          blend(buf, idx, lerp(58, 32, grad), lerp(158, 110, grad), lerp(235, 198, grad), aBezel);
        }

        // Inner cream lens background (crystal sky tint)
        if (dRim < 0.232) {
          const aLens = 1 - smoothstep(0.224, 0.232, dRim);
          const lGrad = clamp((ny - (cy - 0.22)) / 0.44, 0, 1);
          blend(buf, idx, lerp(244, 212, lGrad), lerp(253, 241, lGrad), lerp(255, 255, lGrad), aLens);

          // Cute happy Corgi detective face INSIDE the magnifying lens!
          // Soft amber forehead patches
          const dHead = sdEllipse(nx, ny, cx, cy + 0.04, 0.165, 0.145);
          if (dHead < 0.01) {
            const aHead = (1 - smoothstep(-0.004, 0.004, dHead)) * aLens;
            blend(buf, idx, 255, 244, 224, aHead);

            // Warm orange cheeks/forehead top
            if (ny < cy + 0.025) {
              const dTopL = sdEllipse(nx, ny, cx - 0.075, cy - 0.025, 0.095, 0.078);
              const dTopR = sdEllipse(nx, ny, cx + 0.075, cy - 0.025, 0.095, 0.078);
              const aTop = Math.max(
                1 - smoothstep(-0.006, 0.006, dTopL),
                1 - smoothstep(-0.006, 0.006, dTopR)
              );
              blend(buf, idx, 242, 162, 74, aTop * aHead);
            }

            // Cute rosy cheeks
            const dCheekL = Math.hypot(nx - (cx - 0.095), ny - (cy + 0.068));
            const dCheekR = Math.hypot(nx - (cx + 0.095), ny - (cy + 0.068));
            const aCheek = Math.max(
              1 - smoothstep(0.022, 0.038, dCheekL),
              1 - smoothstep(0.022, 0.038, dCheekR)
            );
            blend(buf, idx, 255, 146, 154, aCheek * 0.65 * aHead);

            // Bright sparkly eyes
            const eyeL = Math.hypot(nx - (cx - 0.064), ny - (cy + 0.025));
            const eyeR = Math.hypot(nx - (cx + 0.064), ny - (cy + 0.025));
            const aEye = Math.max(
              1 - smoothstep(0.022, 0.027, eyeL),
              1 - smoothstep(0.022, 0.027, eyeR)
            );
            blend(buf, idx, 54, 34, 24, aEye * aHead);

            // Eye sparkles
            const spL = Math.hypot(nx - (cx - 0.072), ny - (cy + 0.017));
            const spR = Math.hypot(nx - (cx + 0.056), ny - (cy + 0.017));
            const aSp = Math.max(
              1 - smoothstep(0.007, 0.010, spL),
              1 - smoothstep(0.007, 0.010, spR)
            );
            blend(buf, idx, 255, 255, 255, aSp * aHead);

            // Cute dark button nose
            const nose = sdEllipse(nx, ny, cx, cy + 0.062, 0.026, 0.018);
            if (nose < 0.01) {
              blend(buf, idx, 62, 38, 28, (1 - smoothstep(-0.003, 0.003, nose)) * aHead);
            }

            // Happy smile curve (two gentle arcs below nose)
            const smL = Math.abs(Math.hypot(nx - (cx - 0.024), ny - (cy + 0.082)) - 0.024);
            const smR = Math.abs(Math.hypot(nx - (cx + 0.024), ny - (cy + 0.082)) - 0.024);
            if (ny > cy + 0.080) {
              const aSm = Math.max(
                1 - smoothstep(0.004, 0.008, smL),
                1 - smoothstep(0.004, 0.008, smR)
              );
              blend(buf, idx, 62, 38, 28, aSm * aHead);
            }
          }

          // Glossy glass reflection arc on upper-left of lens
          const dGloss = sdEllipse(
            (nx - (cx - 0.09)) * 0.78 - (ny - (cy - 0.11)) * 0.62,
            (nx - (cx - 0.09)) * 0.62 + (ny - (cy - 0.11)) * 0.78,
            0, 0, 0.075, 0.025
          );
          if (dGloss < 0.01) {
            blend(buf, idx, 255, 255, 255, (1 - smoothstep(-0.004, 0.004, dGloss)) * 0.72 * aLens);
          }
        }
      }

      // Golden 4-point star sparkle on top right of magnifying glass
      const sx = nx - 0.73;
      const sy = ny - 0.25;
      const starD = Math.pow(Math.abs(sx), 0.55) + Math.pow(Math.abs(sy), 0.55);
      if (starD < 0.24) {
        const aStar = 1 - smoothstep(0.20, 0.23, starD);
        blend(buf, idx, 255, 250, 196, aStar);
      }
    }
  }

  return encodeRGBPng(size, size, buf);
}

const outPath = path.join(
  __dirname,
  '..',
  'CarefulDetective',
  'Assets.xcassets',
  'AppIcon.appiconset',
  'AppIcon-1024.png'
);

const png = renderIcon(1024);
fs.writeFileSync(outPath, png);
console.log(`Generated ${outPath} (${png.length} bytes, 1024x1024 RGB PNG)`);
