const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)];
/** Is there a real graphics card? Without one, the processor draws everything, so the world gets lighter. */
const weak = (() => { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return true; const e = g.getExtension('WEBGL_debug_renderer_info'), n = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)); g.getExtension('WEBGL_lose_context')?.loseContext(); return /llvmpipe|softpipe|swiftshader|software|basic render/i.test(n); })();
const canvas = $('#world'), gl = canvas.getContext('webgl2', { antialias: !weak, alpha: false, powerPreference: 'high-performance' });
const still = matchMedia('(prefers-reduced-motion: reduce)');
const R = U / (2 * Math.PI), sections = $$('section');
const hex = (s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255), lerp = (a, b, k) => a + (b - a) * k, mix = (a, b, k) => a.map((x, i) => lerp(x, b[i], k)), clamp = (x) => Math.min(1, Math.max(0, x));

/* one day, from dawn to night: sky above, sky at the horizon, sunlight, light in the shade, stars, height of the eye, tilt, zoom (the opening is wide, to take in the whole ring) */
const DAY = [
  ['24455F', 'A2696C', 'FFC79C', '6A829C', 0.25, 36, 0.5, 0.92], ['3F87B5', 'CBE6E6', 'FFF0CF', '7D9CB0', 0, 27, -0.05], ['3E8FCB', 'CFEBF2', 'FFF4D6', '86A3B5', 0, 27, -0.04],
  ['B9794E', 'F8DCA4', 'FFDCA0', '9A8478', 0, 25, 0.01], ['5E9CCB', 'E4F1F8', 'FFF6E6', '8FAAC4', 0, 28, 0.03], ['2C2452', 'DE7280', 'FFA98C', '62588C', 0.35, 31, 0.17, 1.4],
  ['141B3E', '7A5A86', 'B99AC0', '55618C', 0.8, 25, -0.03], ['070D20', '2A5068', '7FA6C4', '455F86', 1, 24, 0.07],
].map(([a, b, c, d, stars, eye, tilt, zoom = 1.62]) => ({ top: hex(a), low: hex(b), sun: hex(c), amb: hex(d), stars, eye, tilt, zoom }));

function program(vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
  ['p', 'c', 'l', 'i0', 'i1', 'i2'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
  gl.linkProgram(p);
  const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
  return { p, u };
}
/** Every shader bends the flat strip into the ring in the same way. */
const BEND = `
uniform vec4 cam, lens; uniform float R, time;
vec3 place(vec3 p) { float a = (p.x - cam.x) / R, r = R - p.z; return vec3(p.y - cam.y, R - r * cos(a) - cam.z, -r * sin(a)); }
vec3 look(vec3 w) { float s = sin(cam.w), k = cos(cam.w); return vec3(w.x, k * w.y + s * w.z, -s * w.y + k * w.z); }
vec4 screen(vec3 e) { return vec4(e.x * lens.x + lens.z * -e.z, e.y * lens.y + lens.w * -e.z, -e.z * 1.002 - 1.0, -e.z); }`;
const BLOCKS_VS = `
in vec3 p; in vec4 c; in vec4 l; out vec4 vc; out vec4 vl; out vec3 vp; out vec3 vw; ${BEND}
void main() { vw = place(p); gl_Position = screen(look(vw)); vc = c; vl = l; vp = p; }`;
const LIFE_VS = `
in vec3 p; in vec4 c; in vec4 l; in vec4 i0; in vec4 i1; in vec4 i2; out vec4 vc; out vec4 vl; out vec3 vp; out vec3 vw; ${BEND}
uniform float drift, reach, around;
void main() {
  float d = mod(i0.x + drift - cam.x + around * 0.5, around) - around * 0.5; // along the ring from the camera
  vec2 q = p.xy; int t = int(i1.w + 0.5); if (t == 1) q = vec2(-q.y, q.x); else if (t == 2) q = -q; else if (t == 3) q = vec2(q.y, -q.x);
  float size = i0.w * smoothstep(reach, reach * 0.75, d); // it grows as you come closer, so nothing pops up
  vec3 b = vec3(cam.x + d, i0.y, i0.z) + vec3(q, p.z) * size;
  b.xy += i2.z * p.z * size * vec2(sin(time * 1.7 + i0.x * 0.35 + i0.y * 0.2), 0.6 * cos(time * 1.3 + i0.x * 0.5)); // wind
  vw = place(b); gl_Position = screen(look(vw)); vp = b;
  bool tinted = c.a > 0.9; vc = vec4(tinted ? i1.rgb : c.rgb, tinted ? i2.w : c.a * 2.0); // half: a part that glows in its own colour
  vl = vec4(l.x, l.y * i2.y, l.z, i2.x);
}`;
const GLOW_VS = `
in vec4 i0; in vec4 i1; out vec2 q; out vec3 col; ${BEND} uniform float around, night;
void main() {
  q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  float d = mod(i0.x - cam.x + around * 0.5, around) - around * 0.5; vec3 w = place(vec3(cam.x + d, i0.yz)), e = look(w);
  e.z += 1.2; e.xy += q * i0.w; gl_Position = screen(e);
  col = i1.rgb * i1.w * (0.1 + 0.6 * night) * exp(-length(w) / 170.0) * (0.94 + 0.06 * sin(time * 3.0 + i0.x)) * step(-20.0, d);
}`;
const GLOW_FS = `in vec2 q; in vec3 col; out vec4 o; void main() { float a = max(0.0, 1.0 - length(q)); o = vec4(col * a * a, 0); }`;
const SKY = `vec3 sky(float y, vec3 top, vec3 low) { return mix(low, top, smoothstep(-0.05, 0.75, y)); }`;
const BLOCKS_FS = `
in vec4 vc; in vec4 vl; in vec3 vp; in vec3 vw; out vec4 o; uniform vec4 cam; uniform vec3 top, low, sun, amb; uniform float glow, time, rich, R; ${SKY}
float rnd(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
void main() {
  int id = int(vl.z * 255.0 + 0.5), face = id & 7; float dist = length(vw); vec3 base = vc.rgb;
  if (rich > 0.5 && id < 16 && dist < 95.0) { // a pixel texture, 8 × 8 to a block, worked out here instead of stored
    vec3 t = vp * 8.0, flat8 = floor(vp + 0.5) * 8.0 + 0.5;
    if (face < 2) t.x = flat8.x; else if (face < 4) t.y = flat8.y; else t.z = flat8.z;
    float near = smoothstep(95.0, 35.0, dist);
    base *= 1.0 + near * ((rnd(floor(t)) - 0.5) * 0.17 + (rnd(floor(t / 4.0) + 9.0) - 0.5) * 0.1);
  }
  vec3 col = base * (amb * vl.x * 0.95 + sun * vl.y * 0.6 * (0.55 + 0.45 * vl.x));
  col = mix(vec3(dot(col, vec3(0.3, 0.59, 0.11))), col, 0.88);
  col += base * vec3(1.0, 0.66, 0.34) * vl.w * (0.08 + 1.15 * glow) * (0.5 + 0.5 * vl.x); // lamplight
  if ((id & 8) == 8 && id < 16 && face == 4) { // water: it mirrors the sky, and small waves break the mirror up
    float a = (vp.x - cam.x) / R; vec3 v = vw / dist, n = vec3(0, cos(a), sin(a));
    vec2 cell = floor(vec2(vp.x * 1.5, vp.y * 3.0)); float h = rnd(vec3(cell, 3)), wave = sin(time * 1.5 + h * 6.28 + vp.x * 0.7);
    vec3 m = reflect(v, normalize(n + vec3(0.05 * wave, 0, 0.07 * wave)));
    float edge = pow(1.0 - clamp(dot(-v, n), 0.0, 1.0), 2.5);
    col = mix(col, sky(m.y, top, low) * 1.04, 0.22 + 0.55 * edge);
    float crest = step(0.93, rnd(vec3(floor(vec2(vp.x * 2.0 - time * 1.4, vp.y * 4.0)), 5))) * smoothstep(120.0, 30.0, dist);
    col += (sun * 0.3 + 0.1) * crest * (0.35 + 0.65 * wave * wave);
  }
  if (id >= 48 && id < 56) col = mix(col, sky(vw.y / dist, top, low), 0.62); // clouds stay soft behind the words
  col = mix(col, vc.rgb * (0.8 + 0.2 * vl.x) * (0.95 + 0.2 * glow), vc.a);
  float f = 1.0 - exp(-pow(dist / 190.0, 1.7)); // haze: the far side of the ring fades, but never disappears
  o = vec4(mix(col, sky(vw.y / dist, top, low), min(f, 0.74) * (1.0 - vc.a * 0.6)), 1);
}`;
const SKY_VS = `out vec2 q; void main() { q = vec2(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1); gl_Position = vec4(q, 1, 1); }`;
const SKY_FS = `
in vec2 q; out vec4 o; uniform vec4 cam, lens; uniform vec3 top, low; uniform float stars; ${SKY}
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 e = normalize(vec3((q - lens.zw) / lens.xy, -1)); float s = sin(cam.w), k = cos(cam.w);
  vec3 d = vec3(e.x, k * e.y - s * e.z, s * e.y + k * e.z);
  vec3 col = sky(d.y, top, low);
  vec2 g = vec2(atan(d.x, -d.z), d.y) * 90.0, i = floor(g), f = abs(fract(g) - 0.5); // square stars
  float n = h(i); col += stars * step(0.985, n) * step(max(f.x, f.y), 0.08 + 0.12 * h(i + 7.0)) * 0.9;
  vec2 m = vec2(atan(d.x, -d.z) + 0.62, d.y - 0.4) / 0.06; // a square moon
  if (max(abs(m.x), abs(m.y)) < 1.0) { vec2 b = floor((m + 1.0) * 4.0); if (max(abs(m.x), abs(m.y)) < 0.75 || min(abs(m.x), abs(m.y)) < 0.5) col = mix(col, vec3(0.93, 0.94, 0.9) * (h(b + 3.0) > 0.72 ? 0.84 : 1.0), smoothstep(0.3, 0.8, stars)); }
  col += vec3(0.5, 0.6, 0.75) * 0.22 * exp(-length(m) * 0.55) * smoothstep(0.3, 0.9, stars);
  o = vec4(col, 1);
}`;

/* ---------- the view: the ring turns to follow the page ---------- */
const view = { pos: 0, speed: 0, u: 0, cam: [0, 0, 0, 0], lens: [1, 1, 0, 0], W: 1, H: 1 };
const soft = (k) => k * k * (3 - 2 * k);
/** Between two stops the camera makes one slow arc, just high enough to pass over everything on the way. It leaves and lands level. */
const ARC = DAY.slice(1).map((b, i) => {
  let rise = 5;
  for (let x = 4; x < STEP - 3; x++) {
    let tall = 0;
    for (let d = -3; d <= 3; d++) for (let v = MID - 4; v <= MID + 4; v++) for (let h = H - 1; h > tall; h--) if (at(i * STEP + x + d, v, h)) tall = h;
    const k = x / STEP, base = lerp(DAY[i].eye, b.eye, soft(k));
    if (tall + 4 > base) rise = Math.max(rise, (tall + 4 - base) / Math.sin(k * Math.PI) ** 2);
  }
  return rise;
});
let centres = [], sharp = weak ? 0.6 : 1, slow = 0; // sharp drops when the computer can't keep up
function measure() {
  view.W = innerWidth; view.H = canvas.clientHeight || innerHeight;
  const d = Math.min(1.5, devicePixelRatio || 1) * sharp;
  canvas.width = view.W * d; canvas.height = view.H * d;
  // the point where each card has just settled, and the point where it starts to leave
  centres = sections.map((s, i) => { const y = s.getBoundingClientRect().top + scrollY; const stay = Math.max(0, s.offsetHeight - innerHeight); return [y + (i ? stay * 0.25 : 0), y + stay * (i ? 0.75 : 0.5)]; });
}
function target() {
  const y = scrollY;
  for (let i = 0; i < centres.length - 1; i++) {
    if (y <= centres[i][1]) return i;
    if (y < centres[i + 1][0]) { const t = (y - centres[i][1]) / (centres[i + 1][0] - centres[i][1]); return i + soft(t); }
  }
  return centres.length - 1;
}
function aim() {
  const i = Math.floor(view.pos), k = view.pos - i, a = DAY[i], b = DAY[Math.min(i + 1, STOPS - 1)], small = view.W <= 820, aspect = view.W / view.H;
  const now = { top: mix(a.top, b.top, k), low: mix(a.low, b.low, k), sun: mix(a.sun, b.sun, k), amb: mix(a.amb, b.amb, k), stars: lerp(a.stars, b.stars, k) };
  const f = lerp(a.zoom, b.zoom, soft(k)) * (small ? 0.75 : 1);
  view.u = view.pos * STEP;
  const e = soft(k);
  view.cam = [view.u, MID, lerp(a.eye, b.eye, e) + (ARC[i] || 0) * Math.sin(k * Math.PI) ** 2, lerp(a.tilt, b.tilt, e)];
  view.lens = [f / aspect, f, small ? 0 : 0.36 * clamp((aspect - 0.9) * 1.6), small ? 0.42 : 0];
  return now;
}
function project(u, v, h) {
  const a = (u - view.cam[0]) / R, r = R - h, w = [v - MID, R - r * Math.cos(a) - view.cam[2], -r * Math.sin(a)], s = Math.sin(view.cam[3]), k = Math.cos(view.cam[3]);
  const x = w[0], y = k * w[1] + s * w[2], z = s * w[1] * -1 + k * w[2];
  return [(x * view.lens[0] / -z + view.lens[2] + 1) / 2 * view.W, (1 - (y * view.lens[1] / -z + view.lens[3])) / 2 * view.H, -z];
}

/* ---------- things that move ---------- */
const MAX = 700, live = new ArrayBuffer(MAX * 24 * 24), lf = new Float32Array(live), lb = new Uint8Array(live);
let cubes = 0;
function cube(u, v, h, s, c, su = s, sh = s) {
  if (cubes >= MAX) return;
  const p = pal[c];
  FACES.forEach(([, corners, sun], f) => corners.forEach((k, i) => {
    const o = (cubes * 24 + f * 4 + i) * 24;
    lf[o / 4] = u + (k[0] - 0.5) * su; lf[o / 4 + 1] = v + (k[1] - 0.5) * s; lf[o / 4 + 2] = h + k[2] * sh;
    lb[o + 12] = p[0]; lb[o + 13] = p[1]; lb[o + 14] = p[2]; lb[o + 15] = p[3] * 255; lb[o + 16] = f === 4 ? 255 : 200; lb[o + 17] = sun * 255; lb[o + 18] = 56 + f; lb[o + 19] = 0;
  }));
  cubes++;
}

/* Requests cross the bridge one after the other. A deploy replaces its middle part. */
const EVERY = 0.2, SPEED = 13, LOST = 12;
let clock = 0, deploy = null;
const { u: BU, h: BH, a: BA, b: BB, gapA, gapB } = BRIDGE, reach = (gapA - BA) / SPEED, across = (gapB + 1 - gapA) / SPEED;
function start(run) {
  const open = clock + 0.7;
  // the first request that is still on the middle part when it goes, then the eleven behind it
  const k0 = Math.ceil((open - reach - across) / EVERY);
  deploy = { run, open, k0, shut: (k0 + LOST - 1) * EVERY + reach + 0.12 };
  $$('[data-run]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.run === run));
  $('#result').innerHTML = run === 'before' ? '<b class="lost">12 of 3,146 requests lost.</b> The bridge left while they were still crossing.' : '<b class="key">0 of 3,111 requests lost.</b> The new bridge is ready before the old one goes.';
  wake();
}
$$('[data-run]').forEach((b) => b.addEventListener('click', () => start(b.dataset.run)));
function span(dh, du, c) { for (let v = gapA; v <= gapB; v++) cube(BU + 0.5 + du, v + 0.5, BH - 2 + dh, 1, v % 4 === 2 ? C.gold : c, 5, 2); }
function bridge() {
  const d = deploy, t = clock;
  const ease = (x) => 1 - (1 - clamp(x)) ** 3;
  if (!d) span(0, 0, C.wood);
  else if (d.run === 'before') { if (t < d.open) span(0, 0, C.wood); else if (t < d.shut - 0.1) { const f = t - d.open; if (f < 1.1) span(-18 * f * f, 0, C.wood); } else span(-9 * (1 - ease((t - d.shut + 0.1) / 0.12)), 0, C.wood); }
  else { // the new part slides in from behind; five seconds are shown as two
    const s = ease((t - d.open) / 0.8), gone = t - d.open - 2.8;
    if (gone < 0) { span(0, 0, C.wood); if (s > 0) span(0, 5 + 16 * (1 - s), C.metal); } else { if (gone < 1.1) span(-18 * gone * gone, 0, C.wood); span(0, 5 * (1 - ease(gone / 0.7)), C.metal); }
  }
  if (d?.run === 'before' && t > d.shut + 4) deploy = null;
  const wait = d?.run === 'after' ? d.open + 2.4 : Infinity, back = wait + 1.1;
  for (let k = Math.floor((t - 5) / EVERY); k * EVERY < t; k++) {
    const age = t - k * EVERY, v = BA - 2 + age * SPEED + 2;
    if (d?.run === 'before' && k >= d.k0 && k < d.k0 + LOST) {
      const f = t - Math.max(d.open, k * EVERY + reach + 0.05);
      if (f > 0) { const y = BH - 22 * f * f; if (y > 7) cube(BU + 0.5, v - f * SPEED * 0.55, y, 1.7, C.lost); continue; }
    }
    if (v < BB + 1) { // in the after run, requests move over to the new part while the old one leaves
      const on = clamp((v - BA - 3) / 4) * clamp((BB - 3 - v) / 4), shift = t > wait && t < back + 1 ? clamp((t - wait) / 0.35) * (1 - ease((t - wait - 0.4) / 0.7)) : 0;
      cube(BU + 0.5 + 5 * shift * on, v, BH, 1.5, C.ask);
    }
  }
}
function skiers(t) {
  [C.red, C.gold, C.blue, C.violet, C.green].forEach((c, i) => {
    const k = mod(t * 0.075 + i / 5, 1), u = runU(k), v = runV(k), g = Math.max(ground(u, v), ground(u - 1, v)) + 1;
    cube(u, v, g, 1.3, C.dark, 1.3, 1); cube(u, v, g + 1, 1.5, c, 1.5, 1.6); cube(u, v, g + 2.6, 1, C.skin);
  });
}
function snowfall(t) { for (let i = 0; i < 150; i++) { const z = 58 - mod(t * (3 + hash(i, 3) * 3) + hash(i, 1) * 58, 58); cube(4 * STEP + 8 + hash(i, 2) * 60 + Math.sin(t * 0.7 + i), 4 + hash(i, 4) * 44, z, 0.35, C.snow); } }
function birds(t) { for (let i = 0; i < 7; i++) { const a = t * 0.16 + i * 0.13, u = 62 + Math.cos(a) * 26, v = MID + 4 + Math.sin(a) * 17 + (i % 3) * 2, h = 37 + (i % 4) * 1.5 + Math.sin(t + i) * 0.8, f = Math.sin(t * 7 + i * 2) * 0.7; cube(u, v, h, 0.8, C.snow, 1.4, 0.6); cube(u, v - 1, h + f, 1.1, C.snow, 0.8, 0.3); cube(u, v + 1, h + f, 1.1, C.snow, 0.8, 0.3); } }
function fireflies(t) { for (let i = 0; i < 46; i++) { const k = mod(t * 0.05 + hash(i, 8), 1), a = hash(i, 9) * 6.28 + t * 0.2; cube(7 * STEP + 58 + Math.cos(a) * 3, MID + Math.sin(a) * 10 * (1 - k * 0.6), 12 + k * 22, 0.45, C.beam); } }

function smoke(t) { HOMES.forEach(({ smoke: [u, v, h] }, i) => { for (let n = 0; n < 7; n++) { const k = mod(t * 0.13 + n / 7 + i * 0.21, 1); cube(u + k * 3 + Math.sin(k * 9 + i) * 0.5, v + k * 2.5, h + k * 11, (0.5 + k * 1.5) * Math.min(1, (1 - k) * 4), C.snow2); } }); }
/** Little sailing boats, going with the river. */
function boats(t) {
  for (let i = 0; i < 12; i++) {
    const u = mod(i * 73 + 20 + t * (1.1 + (i % 3) * 0.3), U), d = mod(u - view.u + U / 2, U) - U / 2;
    if (d < -10 || d > 170 || biomeAt(Math.floor(u), Math.floor(riverV(u))) === 4) continue; // the river is frozen in the snow
    const v = riverV(Math.floor(u)) * (1 - (u % 1)) + riverV(Math.floor(u) + 1) * (u % 1) + 0.5, h = SEA + 0.9 + Math.sin(t * 1.6 + i) * 0.08, c = [C.red, C.blue, C.gold, C.violet][i % 4];
    cube(u, v, h, 1.3, C.wood, 3, 0.6); cube(u + 1.8, v, h + 0.2, 0.8, C.wood, 0.8, 0.6); cube(u, v, h + 0.6, 0.16, C.trunk, 0.16, 3.2);
    cube(u - 0.5, v, h + 1.1, 0.12, C.wall, 1, 2.2); cube(u - 0.5, v, h + 1.9, 0.16, c, 1.04, 0.6); cube(u + 0.8, v, h + 0.6, 0.4, c, 0.4, 0.6); cube(u + 0.8, v, h + 1.2, 0.35, C.skin, 0.35, 0.35);
    if (biomeAt(Math.floor(u), 13) > 4) cube(u + 1.8, v, h + 0.8, 0.4, C.lamp, 0.4, 0.4);
  }
}
/* names beside the landmarks */
const labels = [{ stop: 1, name: 'Traefik', u: BU - 5, v: BA - 3, h: BH + 13 }, { stop: 1, name: 'nginx', u: BU - 3, v: (gapA + gapB) / 2, h: BH + 5 }, { stop: 1, name: 'app', u: BU - 5, v: BB + 3, h: BH + 13 },
  ...HOMES.map((h) => ({ ...h, stop: 2 })), ...SLABS.map((s) => ({ ...s, stop: 3 })), ...TOWERS.map((t) => ({ ...t, h: t.h + 3, stop: 5 })), ...CRATES.map((c) => ({ ...c, stop: 6 }))].map((l) => { const el = document.createElement('span'); el.className = 'label'; el.textContent = l.name; el.setAttribute('aria-hidden', 'true'); document.body.append(el); return { ...l, el }; });
function place() {
  for (const l of labels) {
    const on = Math.abs(view.pos - l.stop) < 0.12;
    l.el.style.opacity = on ? 1 : 0;
    if (on) { const [x0, y0] = project(l.u, l.v, l.h), y = Math.max(18, y0), half = l.el.offsetWidth / 2 + 6, x = Math.min(view.W - half, Math.max(half, x0)); // never cut off at the edge
      l.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`; }
  }
}

/* ---------- drawing ---------- */
let blocks, sky, life, halo, clones = {}, halos, rich = !weak, full, far, moving, liveBuf, raf = 0, last = 0, drawn = 0;
const FAR = weak ? 75 : 130; // from here on, half the detail is enough

/** Draw only the stretches of ring on the screen, and skip the sides that face away. */
function drawLand() {
  const [cu, , ch, tilt] = view.cam, [lx, ly, ox, oy] = view.lens, s = Math.sin(tilt), k = Math.cos(tilt);
  drawn = 0;
  for (const part of [full, far]) {
    let bound = false, start = 0, count = 0;
    const flush = () => { if (!count) return; if (!bound) { gl.bindVertexArray(part.vao); bound = true; } gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, start * 4); drawn += count / 6; count = 0; };
    for (const g of part.groups) {
      const d = mod(g.from - cu + U / 2, U) - U / 2; // distance along the ring, negative behind the camera
      const away = Math.abs(d + CHUNK / 2);
      if (part === far ? away <= FAR : away > FAR + CHUNK) continue; // one stretch is drawn twice, to hide the seam
      let left = 1, right = 1, low = 1, high = 1, back = 1, ahead = false, above = false;
      for (let i = 0; i < 8; i++) {
        const a = (d + (i & 1 ? CHUNK : 0)) / R, r = R - (i & 2 ? H : 0), x = (i & 4 ? V : 0) - MID, y = R - r * Math.cos(a) - ch, z = -r * Math.sin(a);
        const ey = k * y + s * z, w = s * y - k * z, X = x * lx + ox * w, Y = ey * ly + oy * w; // clip space
        if (X >= -w) left = 0; if (X <= w) right = 0; if (Y >= -w) low = 0; if (Y <= w) high = 0; if (w > 0.5) back = 0;
        if (-(y * Math.sin(a) - z * Math.cos(a)) > -1) ahead = true; // could a side facing +u be seen from here?
        if (y * Math.cos(a) + z * -Math.sin(a) > -1) above = true;
      }
      if (left || right || low || high || back) continue;
      let at = g.start;
      g.count.forEach((n, f) => {
        if (n && !(f === 0 && !ahead) && !(f === 5 && !above)) { if (start + count !== at) { flush(); start = at; } count += n; }
        at += n;
      });
    }
    flush();
  }
}
function setup() {
  blocks = program(BLOCKS_VS, BLOCKS_FS); sky = program(SKY_VS, SKY_FS);
  const attrs = (stride, type, c) => { gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, type, false, stride, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, stride, c); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, stride, c + 4); };
  const buffer = (t, d, use) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, use); return b; };
  [full, far] = [mesh(), mesh(halve(), 2)].map(({ data, index, groups }) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao); buffer(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); attrs(16, gl.SHORT, 8); buffer(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    return { vao, groups };
  });
  gl.bindVertexArray(moving = gl.createVertexArray()); liveBuf = buffer(gl.ARRAY_BUFFER, live, gl.DYNAMIC_DRAW); attrs(24, gl.FLOAT, 12);
  buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(MAX * 36).map((_, i) => Math.floor(i / 6) * 4 + [0, 1, 2, 0, 2, 3][i % 6]), gl.STATIC_DRAW);
  life = program(LIFE_VS, BLOCKS_FS); halo = program(GLOW_VS, GLOW_FS);
  for (const [kind, boxes] of Object.entries(MODELS)) {
    if (weak && !SOLID.has(kind)) continue; // one small model, and the list of its clones
    const verts = [], list = LIFE[kind];
    for (const [x0, y0, z0, x1, y1, z1, color, type] of boxes) FACES.forEach(([, corners, light], f) => { if ((f === 5 && kind !== 'cloud' && !SOLID.has(kind)) || (f === 0 && SOLID.has(kind)) || (type === 2 && f !== 1)) return; for (const i of [0, 1, 2, 0, 2, 3]) { const k = corners[i], z = k[2] ? z1 : z0; verts.push(k[0] ? x1 : x0, k[1] ? y1 : y0, z, ...(color || [255, 255, 255]).map((x) => x / 255), color ? (type === 1 ? 0.5 : 0) : 1, (f === 5 && SOLID.has(kind) ? 0.45 : f === 4 ? 1 : f === 5 ? 0.62 : 0.84) * (kind === 'cloud' ? 1.25 : 0.72 + 0.28 * Math.min(1, z)), light, ((kind === 'cloud' ? 48 : 56) + f) / 255, 0); } });
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); buffer(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    [[0, 3, 0], [1, 4, 12], [2, 4, 28]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, o); });
    const buf = buffer(gl.ARRAY_BUFFER, new Float32Array(list.flat()), gl.STATIC_DRAW);
    for (const i of [3, 4, 5]) { gl.enableVertexAttribArray(i); gl.vertexAttribDivisor(i, 1); }
    const starts = [0]; for (let c = 1; c <= U / CHUNK; c++) { let n = starts[c - 1]; while (n < list.length && list[n][0] < c * CHUNK) n++; starts.push(n); }
    clones[kind] = { vao, buf, size: verts.length / 11, count: list.length, starts, u: list[0][0] };
  }
  gl.bindVertexArray(halos = gl.createVertexArray()); buffer(gl.ARRAY_BUFFER, new Float32Array(GLOWS.flatMap(([u, v, h, size, c, power]) => [u, v, h, size, ...c, power])), gl.STATIC_DRAW);
  for (const i of [3, 4]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 3) * 16); gl.vertexAttribDivisor(i, 1); }
  gl.bindVertexArray(null);
}
const REACH = 120;
function drawLife() {
  const u = life.u, some = (k, from, n) => { if (n < 1) return; gl.bindBuffer(gl.ARRAY_BUFFER, k.buf); for (const i of [3, 4, 5]) gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, from * 48 + (i - 3) * 16); gl.drawArraysInstanced(gl.TRIANGLES, 0, k.size, n); drawn += (n * k.size) / 6; };
  gl.uniform1f(u.around, U);
  const N = U / CHUNK, a = Math.floor(view.u / CHUNK) - 1, b = a + 2 + REACH / CHUNK; // only the clones between here and REACH
  for (const [kind, k] of Object.entries(clones)) {
    if (!rich && !SOLID.has(kind)) continue;
    gl.bindVertexArray(k.vao);
    if (kind === 'cloud') { gl.uniform1f(u.drift, clock * 0.9); gl.uniform1f(u.reach, 1000); some(k, 0, k.count); continue; }
    if (SOLID.has(kind)) { const d = mod(k.u - view.u + 60, U) - 60; if (d > -25 && d < (weak ? 85 : 190)) { gl.uniform1f(u.drift, 0); gl.uniform1f(u.reach, 1000); some(k, 0, 1); } continue; }
    gl.uniform1f(u.drift, 0); gl.uniform1f(u.reach, REACH);
    const from = mod(a, N), to = from + b - a;
    some(k, k.starts[from], k.starts[Math.min(to, N)] - k.starts[from]);
    if (to > N) some(k, 0, k.starts[to - N]);
  }
}
function drawGlow(day) {
  gl.useProgram(halo.p); const u = halo.u;
  gl.uniform4fv(u.cam, view.cam); gl.uniform4fv(u.lens, view.lens); gl.uniform1f(u.R, R); gl.uniform1f(u.time, clock); gl.uniform1f(u.around, U); gl.uniform1f(u.night, day.stars);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
  gl.bindVertexArray(halos); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, GLOWS.length);
  gl.depthMask(true); gl.disable(gl.BLEND);
}
function frame(now) {
  raf = 0;
  const goal = target(), moves = Math.abs(goal - view.pos) > 0.0004 || Math.abs(view.speed) > 0.002;
  // while you read, only small things move: 30 frames a second is plenty
  if (!moves && !deploy && now - last < 30) { wake(); return; }
  const took = now - last, dt = Math.min(0.05, took / 1000); last = now;
  slow = moves && took > 24 && took < 500 ? slow + 1 : moves ? Math.max(0, slow - 1) : slow;
  if (slow > 20 && sharp > 0.5) { sharp = Math.max(0.5, sharp - 0.2); slow = 0; measure(); } else if (slow > 20) { rich = false; slow = 0; } // still too much: leave out the small things
  if (still.matches || !moves) { view.pos = still.matches ? Math.round(goal) : goal; view.speed = 0; }
  else { // a soft spring without bounce: it eases in as well as out, so wheel steps blend together
    const w = 5, t = Math.min(0.12, took / 1000), x = view.pos - goal, c = view.speed + w * x, f = Math.exp(-w * t);
    view.pos = Math.min(STOPS - 1, Math.max(0, goal + (x + c * t) * f)); view.speed = (view.speed - w * c * t) * f;
  }
  if (!still.matches || deploy) clock += dt;
  const day = aim(), near = (k, r = 0.95) => Math.abs(view.pos - k) < r;
  cubes = 0;
  boats(clock); if (near(2)) smoke(clock);
  if (near(0)) birds(clock); if (near(1)) bridge(); if (near(4)) { skiers(clock); snowfall(clock); } if (near(7)) { fireflies(clock); for (let i = 0; i < 24; i++) { const a = clock * 0.22 + (i / 24) * Math.PI * 2; cube(spot(7) + 1, MID + 0.5 + Math.cos(a) * 15.6, GATE.h + 0.2 + Math.sin(a) * 15.6, 0.55, C.beam); } }
  gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.DEPTH_BUFFER_BIT);
  const set = ({ p, u }) => { gl.useProgram(p); gl.uniform4fv(u.cam, view.cam); gl.uniform4fv(u.lens, view.lens); gl.uniform3fv(u.top, day.top); gl.uniform3fv(u.low, day.low); };
  gl.disable(gl.DEPTH_TEST); set(sky); gl.uniform1f(sky.u.stars, day.stars); gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.DEPTH_TEST);
  const light = (q) => { set(q); gl.uniform1f(q.u.R, R); gl.uniform1f(q.u.glow, day.stars); gl.uniform1f(q.u.time, clock); gl.uniform1f(q.u.rich, rich ? 1 : 0); gl.uniform3fv(q.u.sun, day.sun); gl.uniform3fv(q.u.amb, day.amb); };
  light(blocks);
  drawLand();
  if (cubes) { gl.bindBuffer(gl.ARRAY_BUFFER, liveBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, lb, 0, cubes * 24 * 24); gl.bindVertexArray(moving); gl.drawElements(gl.TRIANGLES, cubes * 36, gl.UNSIGNED_SHORT, 0); }
  light(life); drawLife(); if (rich) drawGlow(day);
  place();
  if (!still.matches || deploy && clock < deploy.open + 6) wake();
}
function wake() { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }

/* ---------- screenshots: a house opens its dashboard ---------- */
const CY = 'Real interface, demo data.';
const SHOTS = {
  cyedin: [['etudiant', 'Students', 'Applications, the current internship and its three signatures.'], ['entreprise', 'Companies', 'Offers to publish, candidates to accept or refuse.'], ['admin', 'Admins', 'Every account and offer, with new companies to approve.'], ['tuteur', 'Tutors', 'The students they follow, and the agreements left to sign.'], ['jury', 'Juries', 'Internship files to read and approve.']]
    .map(([file, name, text]) => ({ src: `assets/cyedin-${file}.webp`, w: 1600, h: 1000, name, text: `${text} ${CY}` })),
  yoddit: [{ src: 'assets/yoddit-grafana.webp', w: 1560, h: 913, name: 'Yoddit in production', text: 'The Grafana dashboard I built, during a load spike: the backend grew from 2 to 5 pods, and none of the 5,484 requests failed. The blue band marks the scale-up.' }],
  faces: [{ src: 'assets/faces-app.webp', w: 1842, h: 1120, name: 'The app', text: 'Drop in a photo, and it names the closest person it knows, or says it knows nobody like that.' }],
};
const box = $('#shot'); let set = [], shown = 0;
function show(i) {
  shown = mod(i, set.length); const s = set[shown], img = $('#shot img');
  img.removeAttribute('src'); img.width = s.w; img.height = s.h; img.alt = `Screenshot: ${s.name}`; img.src = s.src;
  $('#shot h2').textContent = s.name; $('#shot-text').textContent = s.text; $('#shot nav').hidden = set.length < 2; $('#shot-n').textContent = `${shown + 1} of ${set.length}`;
}
function openShot(name, i = 0) { set = SHOTS[name]; show(i); box.showModal(); }
$$('[data-shot]').forEach((b) => b.addEventListener('click', () => { const [name, i] = b.dataset.shot.split(':'); openShot(name, +i || 0); }));
$$('[data-step]').forEach((b) => b.addEventListener('click', () => show(shown + +b.dataset.step)));
box.addEventListener('keydown', (e) => { if (set.length > 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) show(shown + (e.key === 'ArrowRight' ? 1 : -1)); });
box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
STONES.forEach((s, i) => { const g = $('#strip').getContext('2d'), p = g.createImageData(28, 30); [...s].forEach((c, k) => { const q = parseInt(c, 16) / 15; p.data.set([58 + q * 190, 44 + q * 178, 34 + q * 142, 255], k * 4); }); g.putImageData(p, i * 30, 0); });
/** Which house is under the pointer? */
function houseAt(e) {
  if (!gl || Math.abs(view.pos - 2) > 0.12 || e.target.closest('.plate, a, button, dialog')) return -1;
  let best = -1, near = Infinity;
  HOMES.forEach(({ u, v, g, tall }, i) => {
    const [x0, y0] = project(u, v - 4, g + tall + 7), [x1, y1, z] = project(u, v + 5, g);
    if (e.clientX > x0 && e.clientX < x1 && e.clientY > y0 && e.clientY < y1 && z < near) { near = z; best = i; }
  });
  return best;
}
const shotOf = (i) => SHOTS.cyedin.findIndex((s) => s.name === HOMES[i].name);
document.addEventListener('click', (e) => { const i = box.open ? -1 : houseAt(e); if (i >= 0) openShot('cyedin', shotOf(i)); });
document.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') document.body.style.cursor = !box.open && houseAt(e) >= 0 ? 'pointer' : ''; }, { passive: true });

if (gl) {
  setup(); measure(); view.pos = target();
  addEventListener('resize', () => { measure(); wake(); }); addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', wake);
  document.fonts?.ready.then(() => { measure(); wake(); });
  wake();
} else document.body.style.background = 'linear-gradient(#2E5673, #101B22)'; // no WebGL: the text still reads
