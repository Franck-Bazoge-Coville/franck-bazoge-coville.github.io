/* Builds the world once, here, so that no visitor's computer has to. Run `node world/bake.mjs` after changing a file in this folder.
 * It writes public/world.bin: gzip of [length of the JSON, JSON, then the arrays it lists], and public/ultra.bin, in the same shape: the light that bounces around in the ultra picture. */
import fs from 'node:fs';
import vm from 'node:vm';
import zlib from 'node:zlib';

const here = (f) => new URL(f, import.meta.url);
const source = ['world.js', 'life.js', 'landmarks.js', 'trim.js'].map((f) => fs.readFileSync(here(f), 'utf8')).join('\n');
const names = 'STEP STOPS U V H SEA CHUNK MID C pal BRIDGE HOMES TOWERS SLABS CRATES GATE STONES GLOWS LIFE MODELS SOLID FACES PEAK TRIM runU runV riverV biomeAt ground at spot mesh halve';
const w = vm.runInNewContext(`(() => {${source}\nreturn { ${names.split(' ').join(', ')} };})()`, { console });
const { U, V, H, STEP, STOPS, MID } = w;

const arrays = [], list = [];
const add = (name, data) => { list.push([name, data.constructor.name, data.length]); arrays.push(Buffer.from(data.buffer, data.byteOffset, data.byteLength)); };
/** Numbers whose neighbours look alike compress far better one byte column at a time. */
const columns = (words) => { const n = words.length, out = new Uint8Array(n * 4); for (let i = 0; i < n; i++) for (let b = 0; b < 4; b++) out[b * n + i] = (words[i] >>> (b * 8)) & 255; return out; };

/* the land: near, then the same at half the detail. Places are stored as steps from the one before. */
const land = [w.mesh(), w.mesh(w.halve(), 2)].map(({ quads, groups }, i) => {
  const n = quads.length / 2, a = new Uint32Array(n), b = new Uint32Array(n);
  let before = 0;
  for (let q = 0; q < n; q++) { const x = quads[q * 2], key = ((x & 1023) << 13 | (x >>> 10 & 63) << 7 | (x >>> 16 & 127) | (x >>> 23) << 23) >>> 0; a[q] = (key - before) >>> 0; before = key; b[q] = quads[q * 2 + 1]; }
  add(`place${i}`, columns(a)); add(`look${i}`, columns(b));
  return { quads: n, groups };
});

/* small models: corners of 16 bytes, clones of 16 bytes */
const kinds = Object.entries(w.MODELS).map(([kind, boxes]) => {
  const solid = w.SOLID.has(kind), cloud = kind === 'cloud', pos = [], look = [];
  for (const [x0, y0, z0, x1, y1, z1, color, type] of boxes) w.FACES.forEach(([, corners, light], f) => {
    if ((f === 5 && !cloud && !solid) || (f === 0 && solid) || (type === 2 && f !== 1)) return;
    for (const k of corners) {
      const z = k[2] ? z1 : z0;
      const shade = (f === 5 && solid ? 0.45 : f === 4 ? 1 : f === 5 ? 0.62 : 0.84) * (cloud ? 1.25 : 0.72 + 0.28 * Math.min(1, z));
      pos.push(...[k[0] ? x1 : x0, k[1] ? y1 : y0, z].map((x) => Math.round(x * 256)), 0);
      look.push(...(color || [255, 255, 255]).map((x) => Math.min(255, Math.round(x))), color ? (type === 1 ? 128 : 0) : 255, Math.round(shade * 200), Math.round(light * 255), 0, 0);
    }
  });
  const clones = w.LIFE[kind], at = new Uint16Array(clones.length * 4), as = new Uint8Array(clones.length * 8);
  clones.forEach(([u, v, h, size, r, g, b, turn, lamp, sun, sway, glow], i) => {
    at.set([u * 64, (v + 128) * 64, h * 64, size * 1024].map(Math.round), i * 4);
    as.set([r * 255, g * 255, b * 255, turn, lamp * 255, sun * 255, sway * 255, glow * 255].map(Math.round), i * 8);
  });
  add(`pos:${kind}`, new Int16Array(pos)); add(`look:${kind}`, new Uint8Array(look)); add(`at:${kind}`, at); add(`as:${kind}`, as);
  const starts = [0];
  for (let c = 1; c <= U / w.CHUNK; c++) { let n = starts[c - 1]; while (n < clones.length && clones[n][0] < c * w.CHUNK) n++; starts.push(n); }
  return { kind, solid, corners: pos.length / 4, count: clones.length, u: clones[0][0], starts: solid || cloud ? null : starts };
});
add('glows', new Float32Array(w.GLOWS.flatMap(([u, v, h, size, c, power]) => [u, v, h, size, ...c, power])));

/* what the page needs to know about the land once it is baked */
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)), round = (x) => +x.toFixed(3);
const tallest = range(STOPS - 1, (i) => range(STEP, (x) => { let tall = 0; for (let d = -3; d <= 3; d++) for (let v = MID - 4; v <= MID + 4; v++) for (let h = H - 1; h > tall; h--) if (w.at(i * STEP + x + d, v, h)) tall = h; return tall; }));
const run = range(601, (i) => { const k = i / 600, u = w.runU(k), v = w.runV(k); return [round(u), round(v), Math.max(w.ground(u, v), w.ground(u - 1, v)) + 1]; });
const river = range(U + 1, (u) => round(w.riverV(u)));
const info = {
  STEP, STOPS, U, V, H, SEA: w.SEA, CHUNK: w.CHUNK, C: w.C, pal: w.pal, BRIDGE: w.BRIDGE, GATE: w.GATE, HOMES: w.HOMES, TOWERS: w.TOWERS, SLABS: w.SLABS, CRATES: w.CRATES, STONES: w.STONES,
  tallest, run, river, frozen: range(U, (u) => +(w.biomeAt(u, Math.floor(w.riverV(u))) === 4)), dark: range(U, (u) => +(w.biomeAt(u, 13) > 4)),
  land, kinds, arrays: list,
};
/** One file: gzip of [length of the JSON, JSON, arrays], where each array starts on a multiple of 4. */
function write(file, note, arrays) {
  const json = Buffer.from(JSON.stringify(note)), head = Buffer.alloc(4); head.writeUInt32LE(json.length);
  const raw = Buffer.concat([head, json, Buffer.alloc((4 - (json.length % 4)) % 4), ...arrays.flatMap((a) => [a, Buffer.alloc((4 - (a.length % 4)) % 4)])]), out = zlib.gzipSync(raw, { level: 9 });
  fs.writeFileSync(here(`../public/${file}`), out); return `${file}: ${(out.length / 1024).toFixed(0)} KB (${(raw.length / 1024).toFixed(0)} KB unpacked)`;
}
console.log(write('world.bin', info, arrays), `${land.map((l) => l.quads).join(' + ')} sides, ${kinds.reduce((n, k) => n + k.count, 0)} small things`);

/* ---------- the light in the air, for the ultra picture ----------
 * One point for every 2 × 2 × 2 blocks. From each, rays go out in all directions. Those that reach the sky say how open the place is; those that hit a sunny block bring back its colour; those that hit something that shines bring back its light. */
{
  const [w2, v2, h2] = [U / 2, V / 2, H / 2], RAYS = 72, sun = new Uint8Array(U * V);
  const dirs = range(RAYS, (i) => { const z = 1 - (2 * i + 1) / RAYS, a = i * 2.399963, r = Math.sqrt(1 - z * z); return [r * Math.cos(a), r * Math.sin(a), z]; });
  const linear = w.pal.map(([r, g, b, glow]) => [...[r, g, b].map((x) => (x / 255) ** 2.2), glow]);
  const tops = new Uint8Array(U * V); for (let u = 0; u < U; u++) for (let v = 0; v < V; v++) { let h = H - 1; while (h > 0 && !w.at(u, v, h)) h--; tops[u * V + v] = h; }
  const top = (u, v) => (v < 0 || v >= V ? 0 : tops[(((u % U) + U) % U) * V + v]);
  const near = w.GLOWS.map(([u, v, h, size, c, power]) => { const most = Math.max(...c); return { u, v, h, reach: size < 4 ? 9 : size < 5 ? 14 : 17, c: c.map((x) => (x / most) ** 2.2 * power * (size < 4 ? 0.7 : 1)) }; });
  const open = new Float32Array(w2 * v2 * h2 * 4), lamps = new Float32Array(w2 * v2 * h2 * 3), full = new Uint8Array(w2 * v2 * h2);
  for (let x = 0; x < w2; x++) for (let y = 0; y < v2; y++) for (let z = 0; z < h2; z++) {
    const i = (x * v2 + y) * h2 + z, free = []; for (let k = 0; k < 8; k++) if (!w.at(x * 2 + (k & 1), y * 2 + (k >> 1 & 1), z * 2 + (k >> 2))) free.push(k);
    if (!free.length) { full[i] = 1; continue; }
    let sky = 0, all = 0; const back = [0, 0, 0], shine = [0, 0, 0];
    dirs.forEach(([a, b, c], n) => {
      const k = free[n % free.length], u = x * 2 + (k & 1) + 0.5, v = y * 2 + (k >> 1 & 1) + 0.5, h = z * 2 + (k >> 2) + 0.5, much = 0.65 + 0.35 * c; all += much;
      for (let t = 0.6; t < 44; t += 0.7) {
        const p = Math.floor(u + a * t), q = Math.floor(v + b * t), s = Math.floor(h + c * t); if (s >= H || q < 0 || q >= V) break;
        const hit = w.at(p, q, s); if (!hit) continue;
        const col = s < 0 ? linear[1] : linear[hit], lit = s >= top(p, q) || (c > -0.5 && s >= top(p - 3, q - 2) - 2) ? 1 : 0.12; for (let j = 0; j < 3; j++) { back[j] += col[j] * lit * much; if (col[3]) shine[j] += col[j] * much; } return;
      }
      if (c > -0.15) sky += much;
    });
    open[i * 4 + 3] = Math.min(1, sky / all * 1.75); for (let j = 0; j < 3; j++) { open[i * 4 + j] = back[j] / all; lamps[i * 3 + j] = shine[j] / all * 2.2; }
  }
  for (const l of near) for (let x = Math.floor((l.u - l.reach) / 2); x <= (l.u + l.reach) / 2; x++) for (let y = Math.max(0, Math.floor((l.v - l.reach) / 2)); y < Math.min(v2, (l.v + l.reach) / 2); y++) for (let z = Math.max(0, Math.floor((l.h - l.reach) / 2)); z < Math.min(h2, (l.h + l.reach) / 2); z++) {
    const i = ((((x % w2) + w2) % w2) * v2 + y) * h2 + z; if (full[i]) continue;
    const d = [x * 2 + 1 - l.u, y * 2 + 1 - l.v, z * 2 + 1 - l.h], far = Math.hypot(...d); if (far >= l.reach) continue;
    let blocked = 0; for (let t = 1.6; t < far - 1.2; t += 0.8) { const c = w.at(Math.floor(l.u + d[0] / far * t), Math.floor(l.v + d[1] / far * t), Math.floor(l.h + d[2] / far * t)); if (c && !w.pal[c][3]) blocked++; }
    const much = (1 - far / l.reach) ** 2 * 3.2 / (1 + far * 0.18) * Math.exp(-blocked * 0.8); for (let j = 0; j < 3; j++) lamps[i * 3 + j] += l.c[j] * much;
  }
  // inside the blocks there is no light: take that of the neighbours, so that it does not darken the surface
  for (let pass = 0; pass < 2; pass++) { const was = full.slice(); for (let x = 0; x < w2; x++) for (let y = 0; y < v2; y++) for (let z = 0; z < h2; z++) { const i = (x * v2 + y) * h2 + z; if (!was[i]) continue; let n = 0; const a = [0, 0, 0, 0], b = [0, 0, 0]; for (const [p, q, s] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { if (y + q < 0 || y + q >= v2 || z + s < 0 || z + s >= h2) continue; const o = (((x + p + w2) % w2) * v2 + y + q) * h2 + z + s; if (was[o]) continue; n++; for (let j = 0; j < 4; j++) a[j] += open[o * 4 + j]; for (let j = 0; j < 3; j++) b[j] += lamps[o * 3 + j]; } if (n) { full[i] = 0; for (let j = 0; j < 4; j++) open[i * 4 + j] = a[j] / n; for (let j = 0; j < 3; j++) lamps[i * 3 + j] = b[j] / n; } } }
  /** Square roots keep more of the dark tones; steps from one point to the next compress better. */
  const pack = (from, n, most) => { const cells = w2 * v2 * h2, out = new Uint8Array(cells * n); for (let j = 0; j < n; j++) { let before = 0; for (let i = 0; i < cells; i++) { const x = full[i] ? before : Math.round(Math.sqrt(Math.min(1, from[i * n + j] / most)) * 127) * 2; out[j * cells + i] = x - before & 255; before = x; } } return out; };
  const trim = new Float32Array(w.TRIM.flatMap(([u, v, h, len, deep, tall, c, kind]) => [u, v, h, deep, len, tall, parseInt(c, 16), kind])), parts = [['open', pack(open, 4, 1)], ['lamps', pack(lamps, 3, 4)], ['trim', trim]];
  console.log(write('ultra.bin', { size: [h2, v2, w2], arrays: parts.map(([n, a]) => [n, a.constructor.name, a.length]) }, parts.map(([, a]) => Buffer.from(a.buffer, a.byteOffset, a.byteLength))), `${w.TRIM.length} boxes on the walls`);
}
