/* The world is a long strip of blocks: u runs along the ring, v across it, h up from the ground. The shader bends it into a ring. */
const STEP = 110, STOPS = 8, U = STEP * STOPS, V = 52, H = 72, SEA = 6;
const grid = new Uint8Array(U * V * H);
const pal = [[0, 0, 0, 0]];
const ink = (hex, glow = 0) => pal.push([parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16), glow]) - 1;
const C = {
  grass: ink('5E8F4E'), moss: ink('46754A'), dirt: ink('6E5440'), pine: ink('2F5D4A'), pine2: ink('3C7056'), trunk: ink('5A4334'), water: ink('4FA3B5'),
  rock: ink('7E868A'), rock2: ink('686F76'), metal: ink('9AA9AE'), metal2: ink('6F7F87'), line: ink('8FE8F0', 1), sand: ink('D9B878'), sand2: ink('C7A063'),
  meadow: ink('86B454'), leaf: ink('E08B4A'), leaf2: ink('D9A441'), wheat: ink('D8C06A'), wall: ink('EFE6D2'), wood: ink('8B6242'), window: ink('FFD98A', 1),
  red: ink('CF5A48'), blue: ink('4A7FC1'), green: ink('4FA06B'), gold: ink('F0BE55'), violet: ink('8A6BBE'), stone: ink('B99A74'), stone2: ink('A58661'),
  snow: ink('F2F7FA'), snow2: ink('DCE8F0'), ice: ink('A9D0E2'), dusk: ink('5A4C6E'), dusk2: ink('4B3F5F'), dark: ink('3A4350'), dark2: ink('2C3440'),
  t1: ink('F0BE55', 1), t1b: ink('B98A2E', 1), t2: ink('7FD8C0', 1), t2b: ink('4A9E8A', 1), t3: ink('F08A9B', 1), t3b: ink('B35468', 1),
  night: ink('35564F'), night2: ink('2B4843'), beam: ink('C8FAFF', 1), lamp: ink('FFC46B', 1), lost: ink('FF6A45', 1), ask: ink('F6F3E6', 1), skin: ink('E9C9A0'), path: ink('B79F78'), path2: ink('A58D69'), brick: ink('9A5F4C'),
};
const mod = (n, m) => ((n % m) + m) % m;
const at = (u, v, h) => (h < 0 ? 1 : v < 0 || v >= V || h >= H ? 0 : grid[(mod(u, U) * V + v) * H + h]);
const put = (u, v, h, c) => { u = mod(Math.round(u), U); v = Math.round(v); h = Math.round(h); if (v >= 0 && v < V && h >= 0 && h < H) grid[(u * V + v) * H + h] = c; };
const fill = (u0, u1, v0, v1, h0, h1, c) => { for (let u = u0; u <= u1; u++) for (let v = v0; v <= v1; v++) for (let h = h0; h <= h1; h++) put(u, v, h, typeof c === 'function' ? c(u, v, h) : c); };
const hash = (a, b, c = 0) => { let n = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
/** Smooth noise that closes on itself around the ring. */
function noise(u, v, s) {
  const n = U / s, a = u / s, b = v / s, i = Math.floor(a), j = Math.floor(b), f = (t) => t * t * (3 - 2 * t), x = f(a - i), y = f(b - j), g = (p, q) => hash(mod(p, n), q, s);
  return (g(i, j) * (1 - x) + g(i + 1, j) * x) * (1 - y) + (g(i, j + 1) * (1 - x) + g(i + 1, j + 1) * x) * y;
}
const MID = V / 2, spot = (k) => k * STEP + 54; // where the landmark of stop k stands
const biomeAt = (u, v) => mod(Math.floor((u + 18 + (noise(u, v, 11) - 0.5) * 22 + (hash(u, v) - 0.5) * 8) / STEP), STOPS);
const GROUND = [[C.grass, C.moss], [C.meadow, C.grass], [C.wheat, C.meadow], [C.sand, C.sand2], [C.snow, C.snow2], [C.dusk, C.dusk2], [C.moss, C.night], [C.night, C.night2]];
const tops = new Uint8Array(U * V);
const riverV = (u) => MID - 13 + (noise(u, 0, 22) - 0.5) * 12; // it follows the valley on the left
const pathV = (u) => MID + 5 + Math.sin((u / U) * Math.PI * 14) * 2.5;
/** Everything that shines: where, how big, which colour, how strong. Lamps also light the ground around them. */
const GLOWS = [], lamp = new Uint8Array(U * V * H);
function shine(u, v, h, size, color, power = 1, reach = 9) {
  GLOWS.push([mod(u, U), v, h, size, color, power]);
  for (let x = -reach; x <= reach; x++) for (let y = -reach; y <= reach; y++) for (let z = -reach; z <= reach; z++) {
    const b = Math.round(v) + y, k = Math.round(h) + z, d = Math.hypot(x, y, z) / reach;
    if (d < 1 && b >= 0 && b < V && k >= 0 && k < H) { const i = (mod(Math.round(u) + x, U) * V + b) * H + k; lamp[i] = Math.min(255, lamp[i] + 255 * power * (1 - d) ** 1.6); }
  }
}
const WARM = [0.85, 0.46, 0.16], COOL = [0.55, 0.92, 1];

/* ---------- land ---------- */
for (let u = 0; u < U; u++) for (let v = 0; v < V; v++) {
  const b = biomeAt(u, v), edge = Math.min(v, V - 1 - v);
  // hills on both sides, a low valley down the middle, and flat ground under each landmark
  const side = Math.min(1, Math.abs(v - MID) / 22), near = Math.min(1, Math.hypot(mod(u - spot(0) + STEP / 2, STEP) - STEP / 2, (v - MID) * 0.9) / 24);
  let h = 7 + noise(u, v, 22) * 3 * near + noise(u, v, 11) * 2 + side ** 2.4 * (6 + noise(u, v, 44) * 13);
  const river = Math.abs(v - riverV(u)), way = Math.abs(v - pathV(u));
  if (river < 3.4) h = SEA - 2; else if (river < 7) h = Math.min(h, SEA + (river - 3.4));
  h = Math.max(1, Math.round(h));
  for (let k = 0; k <= h; k++) put(u, v, k, k === h ? (way < 1.6 && b !== 4 && h >= SEA ? (hash(u, v, 6) > 0.35 ? C.path : C.path2) : GROUND[b][noise(u, v, 5) > 0.52 ? 1 : 0]) : k > h - 3 ? (b === 3 ? C.sand2 : b === 4 ? C.rock : C.dirt) : C.rock2);
  if (h < SEA) for (let k = h + 1; k <= SEA; k++) put(u, v, k, b === 4 ? C.ice : C.water);
  if (edge < 3) { // the rim of the ring
    const rim = 24 + (mod(u, 22) < 3 ? 3 : 0);
    for (let k = 0; k <= rim; k++) put(u, v, k, edge === 2 && k === rim - 3 && mod(u, 22) > 3 ? C.line : mod(u, 11) === 0 || k % 9 === 0 ? C.metal2 : C.metal);
  }
  let t = H - 1; while (t && !at(u, v, t)) t--; tops[u * V + v] = t;
}
const ground = (u, v) => tops[mod(Math.round(u), U) * V + Math.max(0, Math.min(V - 1, Math.round(v)))];

/* ---------- plants ---------- */
function pine(u, v, h, a = C.pine, b = C.pine2, cap = 0) {
  const g = ground(u, v);
  for (let k = 1; k <= h; k++) {
    if (k < 3) { put(u, v, g + k, C.trunk); continue; }
    const r = ((h - k) / h) * h * 0.34 * (k % 3 === 0 ? 1 : 0.62) + 0.3, R = Math.ceil(r);
    for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) if (Math.hypot(x, y) <= r + 0.25) put(u + x, v + y, g + k, cap && (k % 3 === 0 || k === h) ? cap : hash(u + x, v + y, k) > 0.5 ? a : b);
  }
}
function round(u, v, h, c, d) {
  const g = ground(u, v);
  for (let k = 1; k < h; k++) put(u, v, g + k, C.trunk);
  for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) for (let k = -2; k <= 3; k++) if (x * x + y * y + k * k * 1.4 < 8.5 + hash(u + x, v + y, k) * 3) put(u + x, v + y, g + h + k, hash(x + u, y + v, k) > 0.6 ? d : c);
}
const plants = [[0.075, 0], [0.014, 1], [0.012, 2], [0.002, 3], [0.022, 4], [0.012, 5], [0.03, 6], [0.032, 7]];
for (let u = 0; u < U; u += 2) for (let v = 5; v < V - 5; v += 2) {
  const b = biomeAt(u, v), g = ground(u, v), from = mod(u - b * STEP, STEP), centre = Math.abs(v - MID);
  if (hash(u, v, 9) > plants[b][0] * 2.6 || g <= SEA) continue;
  const clear = b === 0 ? 7 : 19;
  if (centre < (from < 82 || from > 92 ? clear : 8)) continue; // keep the view open, and the way of the camera free
  const s = hash(u, v, 5);
  if (b === 0) pine(u, v, 9 + Math.floor(s * 13)); else if (b === 1) round(u, v, 6 + Math.floor(s * 3), C.green, C.grass); else if (b === 2) round(u, v, 5 + Math.floor(s * 3), C.leaf, C.leaf2);
  else if (b === 3) { const n = 3 + Math.floor(s * 4); fill(u, u, v, v, g + 1, g + n, C.green); fill(u, u, v + 1, v + 1, g + n - 1, g + n - 1, C.green); }
  else if (b === 4) pine(u, v, 8 + Math.floor(s * 7), C.pine, C.pine2, C.snow); else if (b === 5) pine(u, v, 7 + Math.floor(s * 7), C.dark, C.dusk2); else pine(u, v, 8 + Math.floor(s * 10), C.night2, C.pine);
}

/* ---------- 1. Yoddit: two towers and a bridge between them ---------- */
const BRIDGE = { u: spot(1), h: 21, a: 14, b: 38, gapA: 22, gapB: 30 };
{
  const { u, h, a, b, gapA, gapB } = BRIDGE;
  for (const [v, c] of [[a - 3, C.blue], [b + 3, C.green]]) {
    fill(u - 4, u + 4, v - 4, v + 4, 4, h + 9, (x, y, z) => ((z % 7 === 0 || Math.abs(x - u) + Math.abs(y - v) === 8) ? C.metal2 : C.metal));
    fill(u - 5, u + 5, v - 5, v + 5, h + 10, h + 11, c);
    fill(u - 1, u + 1, v - 5, v + 5, h, h + 4, 0);
    for (const z of [9, 13, 17]) fill(u - 4, u - 4, v - 2, v + 2, z, z, C.line);
  }
  fill(u - 2, u + 2, a + 1, gapA - 1, h - 2, h - 1, C.metal2); fill(u - 2, u + 2, gapB + 1, b - 1, h - 2, h - 1, C.metal2);
  for (const v of [gapA - 2, gapB + 2]) fill(u - 1, u + 1, v - 1, v + 1, 4, h - 3, C.rock2);
}

/* ---------- 2. CYedin: a village of five houses ---------- */
const HOMES = [['Students', 13, 6, C.blue, 12], ['Companies', 20, 16, C.red, 18], ['Admins', 27, -2, C.gold, 9], ['Tutors', 33, 14, C.green, 15], ['Juries', 40, 4, C.violet, 11]].map(([name, v, du, roof, tall]) => {
  const u = spot(2) + du, g = Math.max(ground(u, v), SEA + 1);
  fill(u - 4, u + 4, v - 3, v + 3, 3, g + tall, (x, y, z) => (z <= g ? C.rock : Math.abs(x - u) === 4 && Math.abs(y - v) === 3 ? C.wood : (z - g) % 6 === 0 ? C.wood : C.wall));
  for (let z = g + 3; z < g + tall - 1; z += 6) for (const y of [-2, 1]) fill(u - 4, u - 4, v + y, v + y + 1, z, z + 1, C.window);
  fill(u - 4, u - 4, v, v, g + 1, g + 2, C.wood);
  for (let k = 0; k < 6; k++) fill(u - 5, u + 5, v - 4 + k, v + 4 - k, g + tall + 1 + k, g + tall + 1 + k, roof);
  fill(u + 1, u + 2, v + 1, v + 2, g + tall + 2, g + tall + 8, C.brick); // chimney
  shine(u - 6, v, g + 5, 7, WARM, 0.45, 7);
  return { name, g, tall, roof, u: u - 4, v, h: g + tall + 9, smoke: [u + 1.5, v + 1.5, g + tall + 9] };
});

/* ---------- 3. Eigenfaces: a stone head, half buried ---------- */
{
  const u = spot(3) + 4, g = ground(u, MID);
  for (let x = -11; x <= 11; x++) for (let y = -10; y <= 10; y++) for (let z = -3; z <= 31; z++) {
    const a = Math.abs(y), wide = z > 22 ? 9 - (z - 22) * 0.45 : z < 8 ? 7.2 + z * 0.2 : 9; // jaw, cheeks, skull
    const deep = z > 26 ? 9 - (z - 26) : 9;
    let on = (a / wide) ** 4 + (x / deep) ** 4 < 1;
    const f = -x; // towards the camera
    if (z >= 17 && z <= 20 && a >= 2.5 && a <= 6.5 && f > 5) on = false; // eyes
    if (z >= 21 && z <= 22 && a <= 8 && f <= 10 && f > 0) on = true; // brow
    if (z >= 10 && z <= 20 && a <= 1.2 + (z < 13 ? 1.4 : 0) && f <= 9 + (20 - z) * 0.28 && f > 0) on = true; // nose
    if (z >= 6 && z <= 7 && a <= 4 && f > 7) on = false; // mouth
    if (z >= 3 && z <= 4 && a <= 4 && f <= 9 && f > 0) on = true; // chin
    if (z >= 12 && z <= 20 && a > 8 && a <= 10 && Math.abs(x) < 3) on = true; // ears
    if (on && z + g > 0) put(u + x, MID + y, g + z, hash(x, y, z) > 0.8 || z % 8 === 0 ? C.stone2 : z > 27 && hash(x, y, 3) > 0.5 ? C.moss : C.stone);
    if (z >= 18 && z <= 19 && a >= 4 && a <= 5 && x === -5) put(u + x, MID + y, g + z, C.line);
  }
}

/* ---------- 4. Samedis Neige: a mountain with one long run ---------- */
const PEAK = { u: spot(4) + 16, v: MID + 1 };
const runV = (k) => PEAK.v + Math.sin(k * 9) * (3 + 7 * k); // k: 0 at the top, 1 at the bottom
const runU = (k) => PEAK.u - 4 - k * 27;
const slopeH = (u, v) => { const d = Math.hypot((u - PEAK.u) * 0.92, (v - PEAK.v) * 1.12); return 44 - d * 1.28 + (noise(u, v, 5) - 0.5) * 3; };
for (let u = PEAK.u - 34; u < PEAK.u + 34; u++) for (let v = 3; v < V - 3; v++) {
  const h = Math.floor(slopeH(u, v)), g = ground(u, v);
  if (h <= g) continue;
  const steep = noise(u, v, 5) > 0.66 && h < 38;
  for (let z = g; z <= h; z++) put(u, v, z, z >= h - 1 ? (steep ? C.rock : C.snow) : C.rock2);
  tops[mod(u, U) * V + v] = h;
}
for (let i = 0; i <= 300; i++) { const k = i / 300, u = runU(k), v = runV(k); for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) put(u + x, v + y, ground(u + x, v + y), C.ice); }
for (let i = 1; i < 9; i++) { const k = i / 9, s = i % 2 ? 4 : -4, u = runU(k), v = runV(k) + s, g = ground(u, v); fill(Math.round(u), Math.round(u), Math.round(v), Math.round(v), g + 1, g + 3, i % 2 ? C.red : C.blue); }
for (const [du, v] of [[-22, 10], [-14, 42], [-26, 40], [-8, 8], [-18, 45], [-30, 13]]) pine(PEAK.u + du, v, 9 + (v % 4), C.pine, C.pine2, C.snow);

/* ---------- 5. Security labs: a fort, and one glowing block per piece of work ---------- */
const TOWERS = [[12, 17, C.t1, C.t1b], [13, 26, C.t2, C.t2b], [39, 35, C.t3, C.t3b]].map(([n, v, a, b]) => {
  const u = spot(5) + 2;
  fill(u - 4, u + 4, v - 4, v + 4, 3, 11, C.dark);
  for (let k = 0; k < n; k++) fill(u - 2, u + 2, v - 2, v + 2, 12 + k, 12 + k, k % 2 ? a : b);
  shine(u - 3, v, 12 + n / 2, 9 + n / 3, [[1, 0.7, 0.3], [0.4, 0.9, 0.75], [1, 0.45, 0.55]][n === 12 ? 0 : n === 13 ? 1 : 2], 0.5, 10);
  return { name: String(n), u: u - 3, v, h: 12 + n + 3 };
});
{
  const u = spot(5) - 9;
  fill(u, u + 2, 7, V - 8, 3, 13, (x, y, z) => (z % 4 === 0 ? C.dark2 : C.dark));
  for (let v = 7; v <= V - 8; v += 4) fill(u, u + 2, v, v + 1, 14, 15, C.dark);
  for (const v of [MID - 3, MID + 3]) shine(u - 2, v, 14, 6, WARM, 0.7);
  for (const v of [8.5, V - 9.5]) shine(u - 2, v, 16, 6, WARM, 0.8);
  fill(u, u + 2, MID - 3, MID + 3, 8, 13, 0); fill(u, u, MID - 4, MID + 4, 14, 14, C.lamp);
  for (const v of [7, V - 11]) { fill(u - 1, u + 4, v - 1, v + 4, 3, 19, C.dark); fill(u - 1, u - 1, v + 1, v + 2, 15, 16, C.lamp); }
}

/* ---------- 6. Inventory: a camp with five crates ---------- */
{
  const u = spot(6);
  [[-2, 14, C.gold], [5, 20, C.blue], [1, 27, C.red], [6, 34, C.green], [-3, 40, C.violet]].forEach(([d, v, c], i) => {
    const g = ground(u + d, v), s = i === 2 ? 4 : 3;
    fill(u + d - s, u + d + s, v - s, v + s, g, g + s * 2, (x, y, z) => { const e = (Math.abs(x - u - d) === s) + (Math.abs(y - v) === s) + (z - g === s * 2 || z - g <= 1); return e > 1 ? C.wood : z - g === s ? C.gold : c; });
  });
  for (const v of [9, 45]) { const g = ground(u - 6, v); fill(u - 6, u - 6, v, v, g, g + 6, C.wood); fill(u - 7, u - 5, v - 1, v + 1, g + 7, g + 8, C.lamp); shine(u - 7, v, g + 7.5, 9, WARM, 1, 13); }
}

/* ---------- 7. Contact: a gate shaped like the ring itself ---------- */
const GATE = { h: ground(spot(7) + 4, MID) + 15 };
{
  const u = spot(7) + 4, g = ground(u, MID), r = 13;
  fill(u - 7, u + 5, MID - 12, MID + 12, 3, g + 1, C.metal2); fill(u - 9, u - 8, MID - 8, MID + 8, 3, g, C.metal);
  for (let x = -2; x <= 2; x++) for (let y = -r - 3; y <= r + 3; y++) for (let z = -r - 3; z <= r + 3; z++) {
    const d = Math.hypot(y, z);
    if (d > r - 2.2 && d < r + 1.6) put(u + x, MID + y, g + r + 2 + z, d < r - 1.1 && Math.abs(x) < 2 ? C.beam : (y + z + 90) % 7 === 0 ? C.metal2 : C.metal);
  }
  for (const v of [MID - 18, MID + 18]) { const f = ground(u - 8, v); fill(u - 9, u - 7, v - 1, v + 1, f, f + 10, C.metal); fill(u - 9, u - 7, v - 1, v + 1, f + 11, f + 12, C.lamp); shine(u - 10, v, f + 11.5, 9, WARM, 1, 13); }
  for (let k = 0; k < 10; k++) { const t = (k / 10) * Math.PI * 2; shine(u - 3, MID + 0.5 + Math.cos(t) * (r - 1.6), g + r + 2.5 + Math.sin(t) * (r - 1.6), 9, COOL, 0.42, 9); }
}

/* ---------- blocks to triangles: only the faces you can see, with corner shading and shadows baked in ---------- */
const FACES = [ // normal, corners, light from the sun
  [[1, 0, 0], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], 0.1], [[-1, 0, 0], [[0, 1, 0], [0, 0, 0], [0, 0, 1], [0, 1, 1]], 0.62],
  [[0, 1, 0], [[1, 1, 0], [0, 1, 0], [0, 1, 1], [1, 1, 1]], 0.05], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], 0.4], [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 1],
  [[0, 0, -1], [[0, 1, 0], [1, 1, 0], [1, 0, 0], [0, 0, 0]], 0],
];
/* lanterns along the path */
const LANTERNS = [];
for (let u = 8; u < U; u += 22) {
  const v = Math.round(pathV(u) + 3), g = ground(u, v), b = biomeAt(u, v);
  if (b === 4 || g <= SEA || at(u, v, g + 1) || !at(u, v, g)) continue;
  LANTERNS.push([u, v, g + 1]); shine(u + 0.5, v + 0.5, g + 3.6, 4.5, WARM, 0.8, 8);
}
const CHUNK = 10;
/** The world at half the detail, for everything far away: each block stands for 2 × 2 × 2. */
function halve() {
  const u2 = U / 2, v2 = V / 2, h2 = H / 2, out = new Uint8Array(u2 * v2 * h2), n = new Uint8Array(64), seen = [];
  for (let u = 0; u < u2; u++) for (let v = 0; v < v2; v++) for (let h = 0; h < h2; h++) {
    let best = 0, solid = 0; seen.length = 0;
    for (let k = 7; k >= 0; k--) { // the top blocks count first, so grass stays green
      const c = grid[((u * 2 + (k & 1)) * V + v * 2 + ((k >> 1) & 1)) * H + h * 2 + (k >> 2)];
      if (c) { solid++; seen.push(c); if (++n[c] > n[best] || !best) best = c; }
    }
    for (const c of seen) n[c] = 0;
    if (solid > 3) out[(u * v2 + v) * h2 + h] = best;
  }
  return out;
}
/** Triangles grouped by stretch of ring, then by direction, so whole groups can be skipped while drawing. */
function mesh(g = grid, s = 1) {
  const W = U / s, D = V / s, T = H / s, size = CHUNK / s, groups = [];
  const get = (u, v, h) => (h < 0 ? 1 : v < 0 || v >= D || h >= T ? 0 : g[(mod(u, W) * D + v) * T + h]);
  let room = 1 << 16, data = new ArrayBuffer(room * 64), i16 = new Int16Array(data), u8 = new Uint8Array(data), index = new Uint32Array(room * 6), q = 0;
  const grow = () => { room *= 2; const d = new ArrayBuffer(room * 64); new Uint8Array(d).set(u8); data = d; i16 = new Int16Array(d); u8 = new Uint8Array(d); const x = new Uint32Array(room * 6); x.set(index); index = x; };
  const ao = [0, 0, 0, 0], AO = [112, 165, 212, 255];
  for (let c0 = 0; c0 < W; c0 += size) {
    const faces = [[], [], [], [], [], []];
    for (let u = c0; u < c0 + size; u++) for (let v = 0; v < D; v++) for (let h = 0; h < T; h++) {
      if (!g[(u * D + v) * T + h]) continue;
      for (let f = 0; f < 6; f++) {
        const n = FACES[f][0];
        if ((f === 2 && v === D - 1) || (f === 3 && v === 0) || (f === 5 && h === 0)) continue; // the outside of the ring is never seen
        if (!get(u + n[0], v + n[1], h + n[2])) faces[f].push(u, v, h);
      }
    }
    const group = { from: c0 * s, start: q * 6, count: [] };
    faces.forEach((list, f) => {
      const [n, corners, sun] = FACES[f], a1 = n[0] ? 1 : 0, a2 = n[2] ? 1 : 2;
      group.count.push((list.length / 3) * 6);
      for (let j = 0; j < list.length; j += 3) {
        if (q === room) grow();
        const u = list[j], v = list[j + 1], h = list[j + 2], p = pal[g[(u * D + v) * T + h]], tint = p[3] ? 1 : 0.93 + hash(u, v, h) * 0.12;
        let lit = sun; // a ray towards the sun: up, back towards the camera, and from the left
        if (sun) for (let k = 1; k < 34 / s; k++) { const z = Math.floor(h + 0.5 + n[2] * 0.6 + k * 0.8); if (z >= T) break; if (get(Math.floor(u + 0.5 + n[0] * 0.6 - k * 0.55), Math.floor(v + 0.5 + n[1] * 0.6 - k * 0.5), z)) { lit = 0; break; } }
        for (let i = 0; i < 4; i++) {
          const k = corners[i], e1 = [0, 0, 0], e2 = [0, 0, 0]; e1[a1] = k[a1] ? 1 : -1; e2[a2] = k[a2] ? 1 : -1;
          const x = u + n[0], y = v + n[1], z = h + n[2];
          const a = get(x + e1[0], y + e1[1], z + e1[2]) ? 1 : 0, b = get(x + e2[0], y + e2[1], z + e2[2]) ? 1 : 0;
          ao[i] = a && b ? 0 : 3 - a - b - (get(x + e1[0] + e2[0], y + e1[1] + e2[1], z + e1[2] + e2[2]) ? 1 : 0);
          const o = (q * 4 + i) * 16;
          i16[o / 2] = (u + k[0]) * s; i16[o / 2 + 1] = (v + k[1]) * s; i16[o / 2 + 2] = (h + k[2]) * s;
          u8[o + 8] = Math.min(255, p[0] * tint); u8[o + 9] = Math.min(255, p[1] * tint); u8[o + 10] = Math.min(255, p[2] * tint);
          u8[o + 11] = p[3] * 255; u8[o + 12] = AO[ao[i]] * (f === 4 ? 1 : f === 5 ? 0.5 : 0.8); u8[o + 13] = lit * 255; u8[o + 14] = f + (g[(u * D + v) * T + h] === C.water ? 8 : 0);
          u8[o + 15] = lamp[(mod((u + n[0]) * s, U) * V + Math.max(0, Math.min(V - 1, (v + n[1]) * s))) * H + Math.min(H - 1, Math.max(0, (h + n[2]) * s))];
        }
        const b = q * 4, r = ao[0] + ao[2] < ao[1] + ao[3] ? 1 : 0;
        index.set([b + r, b + 1 + r, b + 2 + r, b + r, b + 2 + r, b + ((3 + r) % 4)], q * 6);
        q++;
      }
    });
    groups.push(group);
  }
  return { data: u8.subarray(0, q * 64), index: index.subarray(0, q * 6), groups };
}
