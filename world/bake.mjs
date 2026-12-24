/* Builds the world once, here, so that no visitor's computer has to. Run `node world/bake.mjs` after changing a file in this folder.
 * It writes public/world.bin: gzip of [length of the JSON, JSON, then the arrays it lists]. */
import fs from 'node:fs';
import vm from 'node:vm';
import zlib from 'node:zlib';

const here = (f) => new URL(f, import.meta.url);
const source = ['world.js', 'life.js', 'landmarks.js'].map((f) => fs.readFileSync(here(f), 'utf8')).join('\n');
const names = 'STEP STOPS U V H SEA CHUNK MID C pal BRIDGE HOMES TOWERS SLABS CRATES GATE STONES GLOWS LIFE MODELS SOLID FACES PEAK runU runV riverV biomeAt ground at spot mesh halve';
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
const json = Buffer.from(JSON.stringify(info)), head = Buffer.alloc(4);
head.writeUInt32LE(json.length);
const padded = arrays.flatMap((a) => [a, Buffer.alloc((4 - (a.length % 4)) % 4)]); // each array starts on a multiple of 4
const raw = Buffer.concat([head, json, Buffer.alloc((4 - (json.length % 4)) % 4), ...padded]), out = zlib.gzipSync(raw, { level: 9 });
fs.writeFileSync(here('../public/world.bin'), out);
console.log(`${land.map((l) => l.quads).join(' + ')} sides, ${kinds.reduce((n, k) => n + k.count, 0)} small things: ${(out.length / 1024).toFixed(0)} KB (${(raw.length / 1024).toFixed(0)} KB unpacked, JSON ${(json.length / 1024).toFixed(0)} KB)`);
