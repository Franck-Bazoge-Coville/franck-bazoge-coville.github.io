/* The page scrolls, the ring turns. The world itself is built beforehand (world/bake.mjs): here it is only unpacked and drawn. */
const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)];
const canvas = $('#world'), gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' }); // edges are smoothed at the end, see EDGES_FS
/** Is there a real graphics card? Without one, the processor draws everything, so the world gets lighter. */
const weak = (() => { if (!gl) return true; const e = gl.getExtension('WEBGL_debug_renderer_info'); return /llvmpipe|softpipe|swiftshader|software|basic render/i.test(String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER))); })();
/** One level above the normal picture lives in ultra.js. Only computers that can carry it load that file. ?quality=ultra forces it, ?quality=max keeps it away. */
const wish = new URLSearchParams(location.search).get('quality'), home = document.currentScript.src;
let fine = false, ultra = null; // fine: ultra is on
const still = matchMedia('(prefers-reduced-motion: reduce)');
const mod = (n, m) => ((n % m) + m) % m, hash = (a, b) => { let n = Math.imul(a, 374761393) ^ Math.imul(b, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const sections = $$('main > section');

/* ---------- English or French. The page is written in English; fr.js holds each of its texts in French, and is only loaded when someone asks for it ---------- */
let lang = 'en', asked = 'en', FR = null;
const say = (text) => (lang === 'fr' && FR[text]) || text;
const words = [['', 'title', document.title]]; // every text of the page: [element, attribute or nothing, English]
(function read(el) {
  for (const a of ['aria-label', 'alt']) if (el.getAttribute(a)) words.push([el, a, el.getAttribute(a)]);
  if (el.matches('pre, script, #result, #boot p')) return; // code stays code, and the other two are written by this script
  if ([...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) words.push([el, '', el.innerHTML]); else [...el.children].forEach(read);
})(document.body);
async function speak(to) {
  asked = to;
  if (to === 'fr' && !FR) await new Promise((ok, no) => document.head.append(Object.assign(document.createElement('script'), { src: home.replace('ring.js', 'fr.js'), onload: ok, onerror: no })));
  if (asked !== to || lang === to) return; // changed again in the meantime
  lang = document.documentElement.lang = to;
  for (const [el, a, text] of words) if (!el) document.title = say(text); else if (a) el.setAttribute(a, say(text)); else el.innerHTML = say(text);
  $$('[data-cv]').forEach((a) => { a.href = `cv/Franck-Bazoge-Coville-CV${to === 'fr' ? '-FR' : ''}.pdf`; });
  $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === to));
  tell(); labels.forEach((l) => { l.el.textContent = say(l.name); l.wide = 0; }); placed = '';
  if (world) stir();
}
$$('[data-lang]').forEach((b) => b.addEventListener('click', async () => {
  const to = b.dataset.lang, q = new URLSearchParams(location.search); if (to === asked) return;
  try { await speak(to); } catch { asked = lang; } if (lang !== to) return; // no connection: it stays as it is
  document.body.classList.add('turned'); setTimeout(() => { document.body.classList.remove('turned'); placed = ''; stir(); }, 400); // once the card has its full size again, no name shows behind it
  if (to === 'fr') q.set('lang', 'fr'); else q.delete('lang'); // the address can be shared as it is
  history.replaceState(null, '', location.pathname + (`${q}` && `?${q}`) + location.hash);
  try { localStorage.lang = to; } catch { /* private window: the choice lasts as long as the page */ }
}));
const scrolled = () => scrollY + document.body.scrollTop; // on a computer the window scrolls, on a phone the body does (see index.html)
const hex = (s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255), lerp = (a, b, k) => a + (b - a) * k, mix = (a, b, k) => a.map((x, i) => lerp(x, b[i], k)), clamp = (x) => Math.min(1, Math.max(0, x));
/** Numbers about the land, filled in once it has arrived. `spot(k)` is where the landmark of stop k stands. */
let world, U, V, H, STEP, STOPS, SEA, CHUNK, C, R, MID, HOMES = [];
const spot = (k) => k * STEP + 54;

/* one day, from dawn to night: sky above, sky at the horizon, sunlight, light in the shade, stars, height of the eye, tilt, zoom (the opening is wide, to take in the whole ring) */
const DAY = [
  ['24455F', 'A2696C', 'FFC79C', '6A829C', 0.25, 36, 0.5, 0.92], ['3F87B5', 'CBE6E6', 'FFF0CF', '7D9CB0', 0, 27, -0.05], ['3E8FCB', 'CFEBF2', 'FFF4D6', '86A3B5', 0, 27, -0.04],
  ['B9794E', 'F8DCA4', 'FFDCA0', '9A8478', 0, 25, 0.01], ['5E9CCB', 'E4F1F8', 'FFF6E6', '8FAAC4', 0, 28, 0.03], ['2C2452', 'DE7280', 'FFA98C', '62588C', 0.35, 31, 0.17, 1.4],
  ['141B3E', '7A5A86', 'B99AC0', '55618C', 0.8, 25, -0.03], ['070D20', '2A5068', '7FA6C4', '455F86', 1, 24, 0.07],
].map(([a, b, c, d, stars, eye, tilt, zoom = 1.62]) => ({ top: hex(a), low: hex(b), sun: hex(c), amb: hex(d), stars, eye, tilt, zoom }));

function program(vs, fs) {
  const p = gl.createProgram();
  const parts = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float; precision highp int; precision highp usampler2D;\n' + s); gl.compileShader(o); gl.attachShader(p, o); return o; });
  ['p', 'c', 'l', 'i0', 'i1', 'i2'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
  gl.linkProgram(p);
  return { p, parts, u: {} };
}
/** Asking for the result makes the page wait, so all programs are started first and asked at the end. */
function ready(q) {
  if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(q.p), ...q.parts.map((o) => gl.getShaderInfoLog(o)));
  for (let i = 0; i < gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(q.p, i).name; q.u[n] = gl.getUniformLocation(q.p, n); }
}
/** Every shader bends the flat strip into the ring in the same way. */
const BEND = `
uniform vec4 cam, lens; uniform float R, time;
vec3 place(vec3 p) { float a = (p.x - cam.x) / R, r = R - p.z; return vec3(p.y - cam.y, R - r * cos(a) - cam.z, -r * sin(a)); }
vec3 look(vec3 w) { float s = sin(cam.w), k = cos(cam.w); return vec3(w.x, k * w.y + s * w.z, -s * w.y + k * w.z); }
vec4 screen(vec3 e) { return vec4(e.x * lens.x + lens.z * -e.z, e.y * lens.y + lens.w * -e.z, -e.z * 1.002 - 1.0, -e.z); }`;
const SKY = `vec3 sky(float y, vec3 top, vec3 low) { return mix(low, top, smoothstep(-0.05, 0.75, y)); }`;
/** Light and haze are worked out at the corners of each block, not at each pixel: blocks are small, so it looks the same and costs far less. Colour on the screen = paint × grain + air. */
const LIGHT = `
uniform vec3 top, low, sun, amb; uniform float glow; ${SKY}
vec3 lit(vec3 base, float ao, float sunny, float lamp) {
  vec3 col = base * (amb * ao * 0.95 + sun * sunny * 0.6 * (0.55 + 0.45 * ao));
  col = mix(vec3(dot(col, vec3(0.3, 0.59, 0.11))), col, 0.88);
  return col + base * vec3(1.0, 0.66, 0.34) * lamp * (0.08 + 1.15 * glow) * (0.5 + 0.5 * ao); // lamplight
}
float haze(float dist) { return min(1.0 - exp(-pow(dist / 190.0, 1.7)), 0.74); } // the far side of the ring fades, but never disappears
void shade(vec3 col, vec3 base, float ao, float shine, vec3 w, out vec3 paint, out vec3 air) {
  float dist = length(w), f = haze(dist) * (1.0 - shine * 0.6);
  paint = col * (1.0 - shine) * (1.0 - f);
  air = base * (0.8 + 0.2 * ao) * (0.95 + 0.2 * glow) * shine * (1.0 - f) + sky(w.y / dist, top, low) * f;
}`;
const CORNERS = `
const ivec3 CORNER[24] = ivec3[24](ivec3(1,0,0),ivec3(1,1,0),ivec3(1,1,1),ivec3(1,0,1), ivec3(0,1,0),ivec3(0,0,0),ivec3(0,0,1),ivec3(0,1,1), ivec3(1,1,0),ivec3(0,1,0),ivec3(0,1,1),ivec3(1,1,1),
  ivec3(0,0,0),ivec3(1,0,0),ivec3(1,0,1),ivec3(0,0,1), ivec3(0,0,1),ivec3(1,0,1),ivec3(1,1,1),ivec3(0,1,1), ivec3(0,1,0),ivec3(1,1,0),ivec3(1,0,0),ivec3(0,0,0));
const float SUNNY[6] = float[6](0.1, 0.62, 0.05, 0.4, 1.0, 0.0);`;
/** One side of a block is 8 bytes in a texture; its four corners are worked out from them. */
const SIDE = `
uniform usampler2D sides; uniform vec4 pal[64]; uniform float scale; ${CORNERS}
const float AO[4] = float[4](0.44, 0.647, 0.831, 1.0);
void side(out vec3 p, out vec3 base, out float shine, out float ao, out float sunny, out float lamp, out int f) {
  int q = gl_VertexID >> 2, i = gl_VertexID & 3; uvec4 d = texelFetch(sides, ivec2(q & 1023, q >> 10), 0); int a = int(d.x), b = int(d.y);
  ivec4 o = ivec4(b >> 6 & 3, b >> 8 & 3, b >> 10 & 3, b >> 12 & 3);
  if (o.x + o.z < o.y + o.w) i = (i + 1) & 3; // cut the square along its other diagonal, so the corner shading stays even
  f = a >> 23 & 7; p = vec3(ivec3(a & 1023, a >> 10 & 63, a >> 16 & 127) + CORNER[f * 4 + i]) * scale;
  vec4 c = pal[b & 63]; base = min(c.rgb * (0.93 + float(b >> 22 & 63) / 63.0 * 0.12), 1.0); shine = c.a; if (shine > 0.5) base = c.rgb;
  ao = AO[o[i]] * (f == 4 ? 1.0 : f == 5 ? 0.5 : 0.8); sunny = SUNNY[f] * float(a >> 26 & 1); lamp = float(b >> 14 & 255) / 255.0;
}`;
const GRAIN = `
float rnd(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float grain(vec3 vp, int face, float near) { // a pixel texture, 8 × 8 to a block, worked out here instead of stored
  vec3 t = vp * 8.0, flat8 = floor(vp + 0.5) * 8.0 + 0.5;
  if (face < 2) t.x = flat8.x; else if (face < 4) t.y = flat8.y; else t.z = flat8.z;
  return 1.0 + near * ((rnd(floor(t)) - 0.5) * 0.17 + (rnd(floor(t / 4.0) + 9.0) - 0.5) * 0.1);
}`;
const LAND_VS = `
out vec3 paint, air, vp; out float near; flat out int face; uniform float rich; ${BEND} ${LIGHT} ${SIDE}
void main() {
  vec3 base; float shine, ao, sunny, lamp; side(vp, base, shine, ao, sunny, lamp, face);
  vec3 w = place(vp); gl_Position = screen(look(w)); shade(lit(base, ao, sunny, lamp), base, ao, shine, w, paint, air);
  near = rich * smoothstep(95.0, 35.0, length(w));
}`;
const LAND_FS = `
in vec3 paint, air, vp; in float near; flat in int face; out vec4 o; ${GRAIN}
void main() { o = vec4(paint * (near > 0.0 ? grain(vp, face, near) : 1.0) + air, 1); }`;
const WATER_VS = `
out vec3 col, vp, vw; ${BEND} ${LIGHT} ${SIDE}
void main() { vec3 base; float shine, ao, sunny, lamp; int f; side(vp, base, shine, ao, sunny, lamp, f); vw = place(vp); gl_Position = screen(look(vw)); col = lit(base, ao, sunny, lamp); }`;
const WATER_FS = `
in vec3 col, vp, vw; out vec4 o; uniform vec4 cam; uniform float R, time, rich; ${LIGHT} ${GRAIN}
void main() { // it mirrors the sky, and small waves break the mirror up
  float dist = length(vw), a = (vp.x - cam.x) / R, near = rich * smoothstep(95.0, 35.0, dist); vec3 v = vw / dist, n = vec3(0, cos(a), sin(a)), c = near > 0.0 ? col * grain(vp, 4, near) : col;
  float h = rnd(vec3(floor(vec2(vp.x * 1.5, vp.y * 3.0)), 3)), wave = sin(time * 1.5 + h * 6.28 + vp.x * 0.7);
  vec3 m = reflect(v, normalize(n + vec3(0.05 * wave, 0, 0.07 * wave)));
  float edge = pow(1.0 - clamp(dot(-v, n), 0.0, 1.0), 2.5);
  c = mix(c, sky(m.y, top, low) * 1.04, 0.22 + 0.55 * edge);
  float crest = step(0.93, rnd(vec3(floor(vec2(vp.x * 2.0 - time * 1.4, vp.y * 4.0)), 5))) * smoothstep(120.0, 30.0, dist);
  c += (sun * 0.3 + 0.1) * crest * (0.35 + 0.65 * wave * wave);
  o = vec4(mix(c, sky(v.y, top, low), haze(dist)), 1);
}`;
const PLAIN_FS = `in vec3 col; out vec4 o; void main() { o = vec4(col, 1); }`;
const LIFE_VS = `
in vec4 p, c, l, i0, i1, i2; out vec3 col; ${BEND} ${LIGHT}
uniform float drift, reach, around, cloud;
void main() {
  vec3 at = i0.xyz / 64.0 - vec3(0, 128, 0); float size = i0.w / 1024.0, d = mod(at.x + drift - cam.x + around * 0.5, around) - around * 0.5; // along the ring from the camera
  vec3 k = p.xyz / 256.0; vec2 q = k.xy; int t = int(i1.w * 255.0 + 0.5); if (t == 1) q = vec2(-q.y, q.x); else if (t == 2) q = -q; else if (t == 3) q = vec2(q.y, -q.x);
  size *= smoothstep(reach, reach * 0.75, d); // it grows as you come closer, so nothing pops up
  vec3 b = vec3(cam.x + d, at.yz) + vec3(q, k.z) * size;
  b.xy += i2.z * k.z * size * vec2(sin(time * 1.7 + at.x * 0.35 + at.y * 0.2), 0.6 * cos(time * 1.3 + at.x * 0.5)); // wind
  vec3 w = place(b), paint, air; gl_Position = screen(look(w));
  bool tinted = c.a > 0.9; vec3 base = tinted ? i1.rgb : c.rgb; float shine = tinted ? i2.w : step(0.3, c.a), ao = l.x * 1.275;
  vec3 lt = lit(base, ao, l.y * i2.y, i2.x); if (cloud > 0.5) lt = mix(lt, sky(normalize(w).y, top, low), 0.62); // clouds stay soft behind the words
  shade(lt, base, ao, shine, w, paint, air); col = paint + air;
}`;
const CUBE_VS = `
in vec4 i0, i1; out vec3 col; ${BEND} ${LIGHT} ${CORNERS}
void main() { // i0: place and depth · i1: length, height, colour, glow
  int f = gl_VertexID >> 2; vec3 k = vec3(CORNER[gl_VertexID]), w = place(i0.xyz + (k - vec3(0.5, 0.5, 0)) * vec3(i1.x, i0.w, i1.y)), paint, air; gl_Position = screen(look(w));
  int c = int(i1.z); vec3 base = vec3(c >> 16, c >> 8 & 255, c & 255) / 255.0; float ao = f == 4 ? 1.0 : 0.784;
  shade(lit(base, ao, SUNNY[f], 0.0), base, ao, i1.w, w, paint, air); col = paint + air;
}`;
/** Smooth edges for a third of the price of the browser's own: find where light and dark meet, and blend along that line (FXAA). */
const EDGES_FS = `
out vec4 o; uniform sampler2D pic; uniform vec2 px;
float light(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
vec3 get(vec2 p) { return texture(pic, p).rgb; }
void main() {
  vec2 p = gl_FragCoord.xy * px; vec3 here = get(p);
  float m = light(here), a = light(get(p + vec2(-0.5, -0.5) * px)), b = light(get(p + vec2(0.5, -0.5) * px)), c = light(get(p + vec2(-0.5, 0.5) * px)), d = light(get(p + vec2(0.5, 0.5) * px));
  float lo = min(m, min(min(a, b), min(c, d))), hi = max(m, max(max(a, b), max(c, d)));
  if (hi - lo < max(0.03, hi * 0.08)) { o = vec4(here, 1); return; }
  vec2 dir = vec2(c + d - a - b, a + c - b - d); dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + max((a + b + c + d) * 0.03, 0.0078)), -8.0, 8.0) * px;
  vec3 near = 0.5 * (get(p - dir / 6.0) + get(p + dir / 6.0)), wide = near * 0.5 + 0.25 * (get(p - dir * 0.5) + get(p + dir * 0.5));
  float l = light(wide); o = vec4(l < lo || l > hi ? near : wide, 1);
}`;
const COPY_FS = `out vec4 o; uniform sampler2D pic; void main() { o = texelFetch(pic, ivec2(gl_FragCoord.xy), 0); }`;
/** Rectangles of the screen, given in pixels. */
const BOX_VS = `in vec4 i0; uniform vec2 px; void main() { gl_Position = vec4((i0.xy + vec2(gl_VertexID & 1, gl_VertexID >> 1) * (i0.zw - i0.xy)) * px * 2.0 - 1.0, 0, 1); }`;
/** Puts the still picture back, with its depth, where something has moved. */
const RESTORE_FS = `out vec4 o; uniform sampler2D pic, deep; void main() { ivec2 p = ivec2(gl_FragCoord.xy); o = texelFetch(pic, p, 0); gl_FragDepth = texelFetch(deep, p, 0).r; }`;
const SMALL = 6; // lights up to this size flicker, larger ones are steady
const GLOW_VS = `const float SMALL = ${SMALL.toFixed(1)};
in vec4 i0; in vec4 i1; out vec2 q; out vec3 col; ${BEND} uniform float around, night;
void main() {
  q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  float d = mod(i0.x - cam.x + around * 0.5, around) - around * 0.5; vec3 w = place(vec3(cam.x + d, i0.yz)), e = look(w);
  e.z += 1.2; e.xy += q * i0.w; gl_Position = screen(e);
  col = i1.rgb * i1.w * (0.1 + 0.6 * night) * exp(-length(w) / 170.0) * (i0.w < SMALL ? 0.94 + 0.06 * sin(time * 3.0 + i0.x) : 0.94) * step(-20.0, d);
  if (max(col.r, max(col.g, col.b)) < 0.008) gl_Position = vec4(2, 2, 2, 1); // too faint to see
}`;
const GLOW_FS = `in vec2 q; in vec3 col; out vec4 o; void main() { float a = max(0.0, 1.0 - length(q)); o = vec4(col * a * a, 0); }`;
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
let ARC = [];
const arcs = () => DAY.slice(1).map((b, i) => {
  let rise = 5;
  for (let x = 4; x < STEP - 3; x++) { const k = x / STEP, base = lerp(DAY[i].eye, b.eye, soft(k)), tall = world.tallest[i][x]; if (tall + 4 > base) rise = Math.max(rise, (tall + 4 - base) / Math.sin(k * Math.PI) ** 2); }
  return rise;
});
let centres = [], sharp = weak ? 0.6 : 1; // sharp drops when the computer can't keep up
/** The picture is drawn on a sheet of its own first (paper), so its edges can be smoothed on the way to the screen.
 *  base: everything that stands still, seen from where you stopped. */
let paper = null, base = null;
function sheet(w, h) {
  const s = { to: gl.createFramebuffer(), pic: null, deep: null }, tex = (kind) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, kind, w, h); const f = kind === gl.RGBA8 ? gl.LINEAR : gl.NEAREST; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE); return t; };
  s.pic = tex(gl.RGBA8); s.deep = tex(gl.DEPTH24_STENCIL8);
  gl.bindFramebuffer(gl.FRAMEBUFFER, s.to); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s.pic, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.TEXTURE_2D, s.deep, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return s;
}
function sheets(w, h) {
  for (const s of [paper, base]) if (s) { gl.deleteFramebuffer(s.to); gl.deleteTexture(s.pic); gl.deleteTexture(s.deep); }
  paper = sheet(w, h); base = sheet(w, h); held = '';
  const gw = Math.ceil(w / TILE), gh = Math.ceil(h / TILE), map = () => new Uint8Array(Math.ceil(gw * gh / 4) * 4);
  grid = { w: gw, h: gh, breeze: map(), clouds: map(), paint: map(), none: map() };
}
function measure() {
  view.W = innerWidth; view.H = canvas.clientHeight || innerHeight;
  const d = Math.min(fine ? ultra.cap : 1.5, devicePixelRatio || 1) * sharp;
  const w = Math.round(view.W * d), h = Math.round(view.H * d);
  if (canvas.width !== w || canvas.height !== h || !paper) { canvas.width = w; canvas.height = h; sheets(w, h); }
  if (fine) ultra.sheets(w, h);
  // the point where each card has just settled, and the point where it starts to leave
  centres = sections.map((s, i) => { const y = s.getBoundingClientRect().top + scrolled(); const stay = Math.max(0, s.offsetHeight - innerHeight); return [y + (i ? stay * 0.25 : 0), y + stay * (i ? 0.75 : 0.5)]; });
}
function target() {
  const y = scrolled();
  for (let i = 0; i < centres.length - 1; i++) {
    if (y <= centres[i][1]) return i;
    if (y < centres[i + 1][0]) { const t = (y - centres[i][1]) / (centres[i + 1][0] - centres[i][1]); return i + soft(t); }
  }
  return centres.length - 1;
}
function aim() {
  const i = Math.floor(view.pos), k = view.pos - i, a = DAY[i], b = DAY[Math.min(i + 1, STOPS - 1)], small = view.W <= 820, aspect = view.W / view.H;
  const now = { top: mix(a.top, b.top, k), low: mix(a.low, b.low, k), sun: mix(a.sun, b.sun, k), amb: mix(a.amb, b.amb, k), stars: lerp(a.stars, b.stars, k) };
  let f = lerp(a.zoom, b.zoom, soft(k)) * (small ? 0.75 : 1);
  view.u = view.pos * STEP;
  const e = soft(k);
  view.cam = [view.u, MID, lerp(a.eye, b.eye, e) + (ARC[i] || 0) * Math.sin(k * Math.PI) ** 2, lerp(a.tilt, b.tilt, e)];
  if (afar) { const far = afar ** 3; view.cam[2] += 58 * far; view.cam[3] += 0.35 * far; f *= 1 - 0.35 * far; } // coming down from the middle of the ring
  view.lens = [f / aspect, f, small ? 0 : 0.36 * clamp((aspect - 0.9) * 1.6), small ? 0.42 : 0];
  return now;
}
function project(u, v, h) {
  const a = (u - view.cam[0]) / R, r = R - h, w = [v - MID, R - r * Math.cos(a) - view.cam[2], -r * Math.sin(a)], s = Math.sin(view.cam[3]), k = Math.cos(view.cam[3]);
  const x = w[0], y = k * w[1] + s * w[2], z = s * w[1] * -1 + k * w[2];
  return [(x * view.lens[0] / -z + view.lens[2] + 1) / 2 * view.W, (1 - (y * view.lens[1] / -z + view.lens[3])) / 2 * view.H, -z];
}

/* ---------- things that move ---------- */
const MAX = 1600; let live = new Float32Array(MAX * 8), was = new Float32Array(MAX * 8), cubes = 0, had = 0, inks = []; // was: the same list, one picture earlier
function cube(u, v, h, s, c, su = s, sh = s) { if (cubes < MAX) live.set([u, v, h, s, su, sh, inks[c][0], inks[c][1]], cubes++ * 8); }

/* Requests cross the bridge one after the other. A deploy replaces its middle part. */
const EVERY = 0.2, SPEED = 13, LOST = 12;
let clock = 0, deploy = null, BU, BH, BA, BB, gapA, gapB, reach, across; // filled in with the land
function start(run) {
  if (!world) return;
  const open = clock + 0.7;
  // the first request that is still on the middle part when it goes, then the eleven behind it
  const k0 = Math.ceil((open - reach - across) / EVERY);
  deploy = { run, open, k0, shut: (k0 + LOST - 1) * EVERY + reach + 0.12 };
  $$('[data-run]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.run === run));
  told = run; tell(); stir();
}
let told = 'idle';
const TOLD = { idle: 'Each block is a request. Deploy, and watch the bridge.', before: '<b class="lost">12 of 3,146 requests lost.</b> Few, but it could happen at every deploy.', after: '<b class="key">0 of 3,111 requests lost.</b> The new bridge is in place first.' };
function tell() { $('#result').innerHTML = say(TOLD[told]); placed = ''; } // the card may have grown over a name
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
const riverV = (u) => world.river[Math.floor(u)];
function skiers(t) {
  [C.red, C.gold, C.blue, C.violet, C.green].forEach((c, i) => {
    const k = mod(t * 0.075 + i / 5, 1), x = k * 600, a = world.run[Math.floor(x)], b = world.run[Math.floor(x) + 1], u = lerp(a[0], b[0], x % 1), v = lerp(a[1], b[1], x % 1), g = a[2];
    cube(u, v, g, 1.3, C.dark, 1.3, 1); cube(u, v, g + 1, 1.5, c, 1.5, 1.6); cube(u, v, g + 2.6, 1, C.skin);
  });
}
function snowfall(t) { for (let i = 0, n = fine ? 420 : 150; i < n; i++) { const z = 58 - mod(t * (3 + hash(i, 3) * 3) + hash(i, 1) * 58, 58); cube(4 * STEP + 8 + hash(i, 2) * 60 + Math.sin(t * 0.7 + i), 4 + hash(i, 4) * 44, z, 0.35, C.snow); } }
function birds(t) { for (let i = 0; i < 7; i++) { const a = t * 0.16 + i * 0.13, u = 62 + Math.cos(a) * 26, v = MID + 4 + Math.sin(a) * 17 + (i % 3) * 2, h = 37 + (i % 4) * 1.5 + Math.sin(t + i) * 0.8, f = Math.sin(t * 7 + i * 2) * 0.7; cube(u, v, h, 0.8, C.snow, 1.4, 0.6); cube(u, v - 1, h + f, 1.1, C.snow, 0.8, 0.3); cube(u, v + 1, h + f, 1.1, C.snow, 0.8, 0.3); } }
function fireflies(t) { for (let i = 0, n = fine ? 110 : 46; i < n; i++) { const k = mod(t * 0.05 + hash(i, 8), 1), a = hash(i, 9) * 6.28 + t * 0.2; cube(7 * STEP + 58 + Math.cos(a) * 3, MID + Math.sin(a) * 10 * (1 - k * 0.6), 12 + k * 22, 0.45, C.beam); } }

function smoke(t) { HOMES.forEach(({ smoke: [u, v, h] }, i) => { for (let n = 0; n < 7; n++) { const k = mod(t * 0.13 + n / 7 + i * 0.21, 1); cube(u + k * 3 + Math.sin(k * 9 + i) * 0.5, v + k * 2.5, h + k * 11, (0.5 + k * 1.5) * Math.min(1, (1 - k) * 4), C.snow2); } }); }
/** Little sailing boats, going with the river. */
function boats(t) {
  for (let i = 0; i < 12; i++) {
    const u = mod(i * 73 + 20 + t * (1.1 + (i % 3) * 0.3), U), d = mod(u - view.u + U / 2, U) - U / 2;
    if (d < -10 || d > 170 || world.frozen[Math.floor(u)]) continue; // the river is frozen in the snow
    const v = riverV(Math.floor(u)) * (1 - (u % 1)) + riverV(Math.floor(u) + 1) * (u % 1) + 0.5, h = SEA + 0.9 + Math.sin(t * 1.6 + i) * 0.08, c = [C.red, C.blue, C.gold, C.violet][i % 4];
    cube(u, v, h, 1.3, C.wood, 3, 0.6); cube(u + 1.8, v, h + 0.2, 0.8, C.wood, 0.8, 0.6); cube(u, v, h + 0.6, 0.16, C.trunk, 0.16, 3.2);
    cube(u - 0.5, v, h + 1.1, 0.12, C.wall, 1, 2.2); cube(u - 0.5, v, h + 1.9, 0.16, c, 1.04, 0.6); cube(u + 0.8, v, h + 0.6, 0.4, c, 0.4, 0.6); cube(u + 0.8, v, h + 1.2, 0.35, C.skin, 0.35, 0.35);
    if (world.dark[Math.floor(u)]) cube(u + 1.8, v, h + 0.8, 0.4, C.lamp, 0.4, 0.4);
  }
}
/* names beside the landmarks */
let labels = [];
const naming = () => [{ stop: 1, name: 'Traefik', u: BU - 5, v: BA - 3, h: BH + 13 }, { stop: 1, name: 'nginx', u: BU - 3, v: (gapA + gapB) / 2, h: BH + 5 }, { stop: 1, name: 'app', u: BU - 5, v: BB + 3, h: BH + 13 },
  ...HOMES.map((h) => ({ ...h, stop: 2 })), ...world.SLABS.map((s) => ({ ...s, stop: 3 })), ...world.TOWERS.map((t) => ({ ...t, h: t.h + 3, stop: 5 })), ...world.CRATES.map((c) => ({ ...c, stop: 6 }))].map((l) => { const el = document.createElement('span'); el.className = 'label'; el.textContent = say(l.name); el.setAttribute('aria-hidden', 'true'); document.body.append(el); return { ...l, el, on: false }; });
let placed = '';
function place() { // only when the view has changed: nothing here moves by itself
  const now = `${view.pos} ${view.W} ${view.H} ${scrolled()}`; if (now === placed) return; placed = now;
  const cards = [sections[Math.round(view.pos)]?.querySelector('.plate'), $('.flags')].flatMap((el) => (el ? [el.getBoundingClientRect()] : []));
  for (const l of labels) {
    let on = Math.abs(view.pos - l.stop) < 0.12;
    if (on) { const [x0, y0] = project(l.u, l.v, l.h), y = Math.max(18, y0), half = (l.wide ||= l.el.offsetWidth) / 2 + 6, x = Math.min(view.W - half, Math.max(half, x0)); // never cut off at the edge
      l.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
      if (cards.some((c) => x + half > c.left && x - half < c.right && y + 13 > c.top && y - 13 < c.bottom)) on = false; } // the card and the flags are see-through: no name behind them
    if (on !== l.on) { l.on = on; l.el.style.opacity = on ? 1 : 0; }
  }
}

/* ---------- drawing ---------- */
let land, water, sky, life, halo, crowd, edges, restore, kit, plain, boxes, boxBuf, parts = [], clones = [], halos, moving, liveBuf, order, rich = !weak, raf = 0, last = 0, drawn = 0;
let FAR = weak ? 75 : 130; // from here on, half the detail is enough
/** Which stretches of ring are on the screen, nearest first, without the sides that face away. Returns [first side, how many] pairs. */
function visible(part, isFar) {
  const [cu, , ch, tilt] = view.cam, [lx, ly, ox, oy] = view.lens, s = Math.sin(tilt), k = Math.cos(tilt), dry = [], wet = [], N = part.groups.length, first = Math.floor(cu / CHUNK) - 1;
  const add = (list, at, n) => { const e = list.length; if (e && list[e - 2] + list[e - 1] === at) list[e - 1] += n; else list.push(at, n); };
  for (let j = 0; j < N; j++) {
    const g = part.groups[mod(first + j, N)], d = mod(g.from - cu + U / 2, U) - U / 2; // distance along the ring, negative behind the camera
    const away = Math.abs(d + CHUNK / 2);
    if (isFar ? away <= FAR : away > FAR + CHUNK) continue; // one stretch is drawn twice, to hide the seam
    let left = 1, right = 1, low = 1, high = 1, back = 1, ahead = false, above = false;
    for (let i = 0; i < 8; i++) {
      const a = (d + (i & 1 ? CHUNK : 0)) / R, r = R - (i & 2 ? H : 0), x = (i & 4 ? V : 0) - MID, sin = Math.sin(a), cos = Math.cos(a), y = R - r * cos - ch, z = -r * sin;
      const ey = k * y + s * z, w = s * y - k * z, X = x * lx + ox * w, Y = ey * ly + oy * w; // clip space
      if (X >= -w) left = 0; if (X <= w) right = 0; if (Y >= -w) low = 0; if (Y <= w) high = 0; if (w > 0.5) back = 0;
      if (z * cos - y * sin > -1) ahead = true; // could a side facing +u be seen from here?
      if (y * cos - z * sin > -1) above = true;
    }
    if (left || right || low || high || back) continue;
    let at = g.start;
    g.count.forEach((n, f) => { if (n && !(f === 0 && !ahead) && !(f === 5 && !above)) add(f === 6 ? wet : dry, at, n); at += n; });
  }
  return { dry, wet };
}
const buffer = (t, d, use = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, use); return b; };
const attr = (i, n, type, norm, stride, at, each = 0) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, norm, stride, at); if (each) gl.vertexAttribDivisor(i, each); };
function compile() { land = program(LAND_VS, LAND_FS); water = program(WATER_VS, WATER_FS); life = program(LIFE_VS, PLAIN_FS); crowd = program(CUBE_VS, PLAIN_FS); sky = program(SKY_VS, SKY_FS); halo = program(GLOW_VS, GLOW_FS); edges = program(BOX_VS, weak ? COPY_FS : EDGES_FS); restore = program(BOX_VS, RESTORE_FS); kit = plain = { land, water, life, crowd, sky }; }
/** The file is a list of arrays behind a JSON note that names them. */
function unpack(file) {
  const size = new DataView(file).getUint32(0, true), info = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, size))), data = {}, up = (n) => Math.ceil(n / 4) * 4;
  let at = 4 + up(size);
  for (const [name, type, n] of info.arrays) { const T = { Uint8Array, Int16Array, Uint16Array, Float32Array }[type]; data[name] = new T(file, at, n); at += up(data[name].byteLength); }
  return { info, data };
}
function setup({ info, data }) {
  world = info; ({ U, V, H, STEP, STOPS, SEA, CHUNK, C, HOMES } = info); R = U / (2 * Math.PI); MID = V / 2; ARC = arcs();
  ({ u: BU, h: BH, a: BA, b: BB, gapA, gapB } = info.BRIDGE); reach = (gapA - BA) / SPEED; across = (gapB + 1 - gapA) / SPEED;
  inks = info.pal.map(([r, g, b, glow]) => [r << 16 | g << 8 | b, glow]);
  const pal = new Float32Array(256); info.pal.forEach(([r, g, b, glow], i) => pal.set([r / 255, g / 255, b / 255, glow], i * 4));
  [land, water, life, crowd, sky, halo, edges, restore].forEach(ready); gl.useProgram(restore.p); gl.uniform1i(restore.u.deep, 1);
  // one list of corners for everything made of squares
  const most = Math.max(...info.land.map((l) => l.quads), ...info.kinds.map((k) => k.corners / 4)), corners = new Uint32Array(most * 6);
  for (let q = 0, i = 0, b = 0; q < most; q++, b += 4) { corners[i++] = b; corners[i++] = b + 1; corners[i++] = b + 2; corners[i++] = b; corners[i++] = b + 2; corners[i++] = b + 3; }
  gl.bindVertexArray(order = gl.createVertexArray()); const index = buffer(gl.ELEMENT_ARRAY_BUFFER, corners);
  parts = info.land.map(({ quads: n, groups }, i) => {
    const place = data[`place${i}`], look = data[`look${i}`], rows = Math.ceil(n / 1024), words = new Uint32Array(rows * 2048);
    for (let q = 0, key = 0; q < n; q++) {
      key = (key + (place[q] | place[n + q] << 8 | place[2 * n + q] << 16 | place[3 * n + q] << 24)) >>> 0;
      words[q * 2] = key >>> 13 & 1023 | (key >>> 7 & 63) << 10 | (key & 127) << 16 | key >>> 23 << 23; words[q * 2 + 1] = look[q] | look[n + q] << 8 | look[2 * n + q] << 16 | look[3 * n + q] << 24;
    }
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32UI, 1024, rows, 0, gl.RG_INTEGER, gl.UNSIGNED_INT, words);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    return { tex, groups, scale: i + 1, words };
  });
  for (const q of [land, water]) { gl.useProgram(q.p); gl.uniform4fv(q.u['pal[0]'], pal); }
  clones = info.kinds.filter((k) => k.solid || !weak).map((k) => { // one small model, and the list of its clones
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
    buffer(gl.ARRAY_BUFFER, data[`pos:${k.kind}`]); attr(0, 4, gl.SHORT, false, 8, 0);
    buffer(gl.ARRAY_BUFFER, data[`look:${k.kind}`]); attr(1, 4, gl.UNSIGNED_BYTE, true, 8, 0); attr(2, 4, gl.UNSIGNED_BYTE, true, 8, 4);
    const at = buffer(gl.ARRAY_BUFFER, data[`at:${k.kind}`]); attr(3, 4, gl.UNSIGNED_SHORT, false, 8, 0, 1);
    const as = buffer(gl.ARRAY_BUFFER, data[`as:${k.kind}`]); attr(4, 4, gl.UNSIGNED_BYTE, true, 8, 0, 1); attr(5, 4, gl.UNSIGNED_BYTE, true, 8, 4, 1);
    const m = data[`pos:${k.kind}`], end = (o, f) => { let x = 0; for (let i = o; i < m.length; i += 4) x = f(x, m[i] / 256); return x; }, wide = Math.max(end(0, (a, b) => Math.max(a, Math.abs(b))), end(1, (a, b) => Math.max(a, Math.abs(b)))); // how big it is, at size 1
    const list = data[`at:${k.kind}`], looks = data[`as:${k.kind}`], sways = looks.some((x, i) => i % 8 === 6 && x);
    return { ...k, vao, at, as, own: [at, as], from: 0, list, looks, sways, wide, tall: end(2, Math.max), some: sways ? [buffer(gl.ARRAY_BUFFER, list.byteLength, gl.DYNAMIC_DRAW), buffer(gl.ARRAY_BUFFER, looks.byteLength, gl.DYNAMIC_DRAW)] : null };
  });
  gl.bindVertexArray(moving = gl.createVertexArray()); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index); liveBuf = buffer(gl.ARRAY_BUFFER, live.byteLength, gl.DYNAMIC_DRAW); attr(3, 4, gl.FLOAT, false, 32, 0, 1); attr(4, 4, gl.FLOAT, false, 32, 16, 1);
  gl.bindVertexArray(halos = gl.createVertexArray()); buffer(gl.ARRAY_BUFFER, data.glows); attr(3, 4, gl.FLOAT, false, 32, 0, 1); attr(4, 4, gl.FLOAT, false, 32, 16, 1); halos.count = data.glows.length / 8; halos.list = data.glows;
  gl.bindVertexArray(boxes = gl.createVertexArray()); boxBuf = buffer(gl.ARRAY_BUFFER, 8, gl.DYNAMIC_DRAW); attr(3, 4, gl.UNSIGNED_SHORT, false, 8, 0, 1);
  gl.bindVertexArray(null); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.frontFace(gl.CW); // seen from outside, the corners of a block go clockwise
  labels = naming(); faces(); $('.wall').hidden = false;
}
/** what: 1 = what stands still, 2 = what moves, 3 = both. The water far away counts as still. */
function drawLand(use, what) {
  const seen = parts.map((p, i) => visible(p, i === 1)); drawn = 0;
  gl.bindVertexArray(order); gl.enable(gl.CULL_FACE); // the back of a block is never seen
  for (const [q, kind] of [[kit.land, 'dry'], [kit.water, 'wet']]) {
    const mine = parts.map((p, i) => (what & (kind === 'wet' && i === 0 ? 2 : 1) ? seen[i][kind] : []));
    if (!mine.some((l) => l.length)) continue;
    use(q); gl.uniform1f(q.u.rich, rich ? 1 : 0);
    parts.forEach((p, i) => {
      const list = mine[i]; if (!list.length) return;
      gl.bindTexture(gl.TEXTURE_2D, p.tex); gl.uniform1f(q.u.scale, p.scale);
      for (let j = 0; j < list.length; j += 2) { gl.drawElements(gl.TRIANGLES, list[j + 1] * 6, gl.UNSIGNED_INT, list[j] * 24); drawn += list[j + 1]; }
    });
  }
  gl.disable(gl.CULL_FACE); if (fine && what & 1) ultra.walls(use);
  return seen;
}
let REACH = 120;
function drawLife(use, what) {
  use(kit.life); gl.enable(gl.CULL_FACE); lives(what); gl.disable(gl.CULL_FACE);
}
/** Draw n clones of a model, starting with number `from`. */
function some(k, from, n, [at, as] = k.own) {
  if (n < 1) return;
  gl.bindVertexArray(k.vao);
  if (k.from !== from || k.at !== at) { k.from = from; k.at = at; gl.bindBuffer(gl.ARRAY_BUFFER, at); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_SHORT, false, 8, from * 8); gl.bindBuffer(gl.ARRAY_BUFFER, as); gl.vertexAttribPointer(4, 4, gl.UNSIGNED_BYTE, true, 8, from * 8); gl.vertexAttribPointer(5, 4, gl.UNSIGNED_BYTE, true, 8, from * 8 + 4); }
  gl.drawElementsInstanced(gl.TRIANGLES, k.corners * 1.5, gl.UNSIGNED_INT, 0, n); drawn += (n * k.corners) / 4;
}
function lives(what) {
  const u = kit.life.u, set = (drift, reach, cloud) => { gl.uniform1f(u.drift, drift); gl.uniform1f(u.reach, reach); gl.uniform1f(u.cloud, cloud); };
  gl.uniform1f(u.around, U);
  if (what & 1) { set(0, 1000, 0); for (const k of clones) if (k.solid) { const d = mod(k.u - view.u + 60, U) - 60; if (d > -25 && d < (weak ? 85 : 190)) some(k, 0, 1); } }
  if (!rich) return;
  set(0, REACH, 0);
  for (const k of clones) if (k.starts) {
    if (k.sways && what < 3) { if (what === 2) some(k, 0, k.sway, k.some); else some(k, k.sway, k.calm, k.some); } // sorted by hold()
    else if (what & 1) for (const [from, to] of around(k)) some(k, from, to - from);
  }
  if (what & 2) { const cloud = clones.find((k) => k.kind === 'cloud'); set(clouds * DRIFT, 1000, 1); some(cloud, 0, cloud.count); }
}
/** The clones between here and REACH, as one or two stretches of the list. */
function around(k) {
  const N = U / CHUNK, a = Math.floor(view.u / CHUNK) - 1, from = mod(a, N), to = from + 2 + REACH / CHUNK;
  return to > N ? [[k.starts[from], k.starts[N]], [0, k.starts[to - N]]] : [[k.starts[from], k.starts[to]]];
}
const DRIFT = 0.9; // clouds, in blocks a second
let breeze = 0, clouds = 0, wind = 0; // the clock of water and wind, and the one of the clouds: they move so little between two pictures that they can wait
function drawGlow(day) {
  gl.useProgram(halo.p); const u = halo.u;
  gl.uniform4fv(u.cam, view.cam); gl.uniform4fv(u.lens, view.lens); gl.uniform1f(u.R, R); gl.uniform1f(u.time, breeze); gl.uniform1f(u.around, U); gl.uniform1f(u.night, day.stars);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
  gl.bindVertexArray(halos); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, halos.count);
  gl.depthMask(true); gl.disable(gl.BLEND);
}
function draw(day, moves = true) {
  const near = (k, r = 0.95) => Math.abs(view.pos - k) < r;
  [live, was] = [was, live]; had = cubes; cubes = 0;
  if (moves || Math.abs(clock - breeze) > (weak ? 0.07 : 0.02)) breeze = clock; // boats and smoke go with them
  boats(breeze); if (near(2)) smoke(breeze);
  if (near(0)) birds(clock); if (near(1)) bridge(); if (near(4)) { skiers(clock); snowfall(clock); } if (near(7)) { fireflies(clock); for (let i = 0; i < 24; i++) { const a = clock * 0.22 + (i / 24) * Math.PI * 2; cube(spot(7) + 1, MID + 0.5 + Math.cos(a) * 15.6, world.GATE.h + 0.2 + Math.sin(a) * 15.6, 0.55, C.beam); } }
  const use = ({ p, u }) => {
    gl.useProgram(p); gl.uniform4fv(u.cam, view.cam); gl.uniform4fv(u.lens, view.lens); gl.uniform3fv(u.top, day.top); gl.uniform3fv(u.low, day.low);
    gl.uniform1f(u.R, R); gl.uniform1f(u.glow, day.stars); gl.uniform1f(u.time, breeze); gl.uniform3fv(u.sun, day.sun); gl.uniform3fv(u.amb, day.amb); if (fine) ultra.bind(u);
  };
  if (fine) ultra.extras(clock, near);
  gl.enable(gl.DEPTH_TEST);
  if (!moves) { rest(use, day); return; }
  clouds = clock; held = ''; if (fine) ultra.light(use, day, true);
  gl.bindFramebuffer(gl.FRAMEBUFFER, paper.to); if (!fine) gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.DEPTH_BUFFER_BIT);
  drawLand(use, 3); drawCubes(use); drawLife(use, 3); drawSky(use, day); if (rich) drawGlow(day);
  smooth(day);
}
function drawCubes(use) { if (!cubes) return; use(kit.crowd); gl.enable(gl.CULL_FACE); gl.bindVertexArray(moving); gl.bindBuffer(gl.ARRAY_BUFFER, liveBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, live, 0, cubes * 8); gl.drawElementsInstanced(gl.TRIANGLES, 36, gl.UNSIGNED_INT, 0, cubes); gl.disable(gl.CULL_FACE); }
function drawSky(use, day) { use(kit.sky); gl.uniform1f(kit.sky.u.stars, day.stars); gl.bindVertexArray(null); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true); } // last, so that only the open sky is worked out
let list = new Uint16Array(4096), many = 0; // rectangles to fill
function area(x0, y0, x1, y1) { if (many * 4 + 4 > list.length) { const more = new Uint16Array(list.length * 2); more.set(list); list = more; } const i = many++ * 4; list[i] = x0; list[i + 1] = y0; list[i + 2] = Math.min(canvas.width, x1); list[i + 3] = Math.min(canvas.height, y1); }
function fill() { gl.bindVertexArray(boxes); gl.bindBuffer(gl.ARRAY_BUFFER, boxBuf); gl.bufferData(gl.ARRAY_BUFFER, list.subarray(0, many * 4), gl.STREAM_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, many); }
/** The finished sheet goes to the screen, with smooth edges on the way. */
function smooth(day, to = null) {
  if (fine) { ultra.finish(day, to); return; }
  gl.bindFramebuffer(gl.FRAMEBUFFER, to); gl.disable(gl.DEPTH_TEST); gl.useProgram(edges.p); gl.uniform2f(edges.u.px, 1 / canvas.width, 1 / canvas.height);
  gl.bindTexture(gl.TEXTURE_2D, paper.pic); many = 0; area(0, 0, canvas.width, canvas.height); fill(); gl.enable(gl.DEPTH_TEST);
}

/* ---------- standing still: most of the picture is kept, and only the tiles where something moves are painted again ---------- */
const TILE = 16;
let grid = null, held = '', turn = 0;
/** Note the tiles that a thing covers. `wide` and `tall` are half its size, in blocks. Returns false when it is not on the screen. */
function mark(map, u, v, h, wide, tall) {
  const [cu, , ch, tilt] = view.cam, [lx, ly, ox, oy] = view.lens, s = Math.sin(tilt), k = Math.cos(tilt), a = (u - cu) / R, r = R - h, y = R - r * Math.cos(a) - ch, z = -r * Math.sin(a), far = s * y - k * z;
  const e0 = Math.max(1, far - wide), e1 = far + wide, X = (v - MID) * lx, Y = (k * y + s * z) * ly, dx = wide * lx, dy = tall * ly, W = canvas.width / 2, T = canvas.height / 2; // from its nearest to its farthest point
  if (e1 < 1) return false; // behind the camera
  const least = (n) => n / (n < 0 ? e0 : e1), most = (n) => n / (n > 0 ? e0 : e1), x0 = (least(X - dx) + ox + 1) * W, x1 = (most(X + dx) + ox + 1) * W, y0 = (least(Y - dy) + oy + 1) * T, y1 = (most(Y + dy) + oy + 1) * T;
  if (x1 < 0 || x0 > 2 * W || y1 < 0 || y0 > 2 * T) return false;
  const edge = 9, l = Math.max(0, Math.floor((x0 - edge) / TILE)), m = Math.min(grid.w - 1, Math.floor((x1 + edge) / TILE)), b = Math.max(0, Math.floor((y0 - edge) / TILE)), t = Math.min(grid.h - 1, Math.floor((y1 + edge) / TILE)); // smoothing reaches 8 pixels far
  for (let j = b; j <= t; j++) map.fill(1, j * grid.w + l, j * grid.w + m + 1);
  return true;
}
/** List the marked tiles, joined into long rectangles. */
function runs(map) {
  const { w, h } = grid, end = w * h; many = 0;
  for (let i = map.indexOf(1); i >= 0 && i < end;) {
    const row = Math.floor(i / w), stop = map.indexOf(0, i), last = Math.min(stop < 0 ? end : stop, (row + 1) * w);
    area((i - row * w) * TILE, row * TILE, (last - row * w) * TILE, (row + 1) * TILE);
    i = map.indexOf(1, last);
  }
}
const add = (to, from) => { const a = new Uint32Array(to.buffer), b = new Uint32Array(from.buffer); for (let i = 0; i < a.length; i++) a[i] |= b[i]; };
/** Just stopped: draw everything that stands still, once, and find out where the rest is. */
function hold(use, day) {
  const map = grid.breeze; map.fill(0); clouds = clock; markClouds();
  if (rich) {
    for (const k of clones) if (k.sways) { // which ones are on the screen, and close enough to see them sway?
      const near = [], far = [], px = view.lens[1] * canvas.height / 2;
      for (const [from, to] of around(k)) for (let i = from; i < to; i++) {
        const u = k.list[i * 4] / 64, v = k.list[i * 4 + 1] / 64 - 128, h = k.list[i * 4 + 2] / 64, size = k.list[i * 4 + 3] / 1024, d = mod(u - view.u + U / 2, U) - U / 2; if (d > REACH) continue;
        const bend = k.looks[i * 8 + 6] / 255 * k.tall * size, moves = bend * px / Math.max(1, d) > 0.35;
        if (mark(moves ? map : grid.none, view.u + d, v, h + k.tall * size / 2, (k.wide * 1.42) * size + bend, (k.tall / 2 + k.wide) * size)) (moves ? near : far).push(i);
      }
      k.sway = near.length; k.calm = far.length; const all = near.concat(far), at = new Uint16Array(all.length * 4), as = new Uint8Array(all.length * 8);
      all.forEach((i, n) => { at.set(k.list.subarray(i * 4, i * 4 + 4), n * 4); as.set(k.looks.subarray(i * 8, i * 8 + 8), n * 8); });
      gl.bindBuffer(gl.ARRAY_BUFFER, k.some[0]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, at); gl.bindBuffer(gl.ARRAY_BUFFER, k.some[1]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, as);
    }
    for (let i = 0, g = halos.list; i < g.length; i += 8) if (g[i + 3] < SMALL) { const d = mod(g[i] - view.u + U / 2, U) - U / 2; if (d > -21) mark(map, view.u + d, g[i + 1], g[i + 2], g[i + 3] + 1.2, g[i + 3] + 1.2); }
  }
  if (fine) ultra.light(use, day);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fine ? ultra.holder() : base.to); gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.DEPTH_BUFFER_BIT);
  const { wet } = drawLand(use, 1)[0], words = parts[0].words;
  for (let j = 0; j < wet.length; j += 2) for (let q = wet[j]; q < wet[j] + wet[j + 1]; q++) { const a = words[q * 2], u = (a & 1023) + 0.5; mark(map, view.u + mod(u - view.u + U / 2, U) - U / 2, (a >>> 10 & 63) + 0.5, (a >>> 16 & 127) + 1, 0.75, 0.6); }
  drawLife(use, 1); drawSky(use, day);
  if (fine) { gl.depthMask(false); drawLand(use, 2); gl.depthMask(true); ultra.held(); } // the river too, so that the smooth edge of its banks has the right colour behind it; without its depth, since it is painted again at every step
}
function markClouds() {
  grid.clouds.fill(0); if (!rich) return;
  const k = clones.find((c) => c.kind === 'cloud');
  for (let i = 0; i < k.list.length; i += 4) { const size = k.list[i + 3] / 1024, w = k.wide * 1.42 * size; mark(grid.clouds, view.u + mod(k.list[i] / 64 + clouds * DRIFT - view.u + U / 2, U) - U / 2, k.list[i + 1] / 64 - 128, k.list[i + 2] / 64 + k.tall * size / 2, w, k.tall * size / 2 + w * 0.3); }
}
function rest(use, day) {
  const { paint } = grid, key = `${view.pos} ${view.W} ${view.H} ${sharp} ${rich}`; paint.fill(0);
  gl.viewport(0, 0, canvas.width, canvas.height);
  if (key !== held) { breeze = clock; hold(use, day); held = key; paint.fill(1); wind = breeze; turn = 0; }
  if (wind !== breeze) { wind = breeze; add(paint, grid.breeze); if (fine) ultra.ripple(use, day); if (Math.abs(clock - clouds) > 0.14) { add(paint, grid.clouds); clouds = clock; markClouds(); add(paint, grid.clouds); } }
  const cover = (a, i) => mark(paint, a[i], a[i + 1], a[i + 2] + a[i + 5] / 2, (a[i + 3] + a[i + 4]) / 2, (a[i + 5] + a[i + 4]) / 2);
  for (let i = 0, n = Math.max(cubes, had) * 8; i < n; i += 8) { // where each small thing is, and where it was
    let same = i < cubes * 8 && i < had * 8; for (let j = 0; same && j < 8; j++) same = live[i + j] === was[i + j];
    if (!same) { if (i < had * 8) cover(was, i); if (i < cubes * 8) cover(live, i); }
  }
  if (paint.indexOf(1) < 0 && !(fine && ultra.fading())) return; // nothing has moved: the screen keeps what it has, for free
  // put the still picture back there, and draw what moves on top. The stencil keeps the drawing inside.
  gl.bindFramebuffer(gl.FRAMEBUFFER, paper.to); gl.enable(gl.STENCIL_TEST); if (turn % 255 === 0) gl.clear(gl.STENCIL_BUFFER_BIT); const id = turn++ % 255 + 1;
  gl.stencilFunc(gl.ALWAYS, id, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.depthFunc(gl.ALWAYS); gl.useProgram(restore.p); gl.uniform2f(restore.u.px, 1 / canvas.width, 1 / canvas.height);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, base.deep); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, base.pic); runs(paint); fill();
  gl.depthFunc(gl.LEQUAL); gl.stencilFunc(gl.EQUAL, id, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
  drawLand(use, 2); drawCubes(use); drawLife(use, 2); if (rich) drawGlow(day);
  gl.disable(gl.STENCIL_TEST); smooth(day);
}

/* ---------- arriving: the ring from afar (see #boot in index.html), while the world loads and ultra is tried out behind it ---------- */
let afar = 0, left = 0; // afar: how much of the flight is still to come, left: when it started
const boot = {
  on: true, el: $('#boot'), pic: $('#boot canvas').getContext('2d'), p: 0, lit: 0,
  /** Progress from 0 to 1. The ring has 48 blocks. */
  step(p, text) { if (!this.on) return; this.p = Math.max(this.p, p); if (text) this.el.querySelector('p').textContent = say(text); },
  /** 48 blocks in a circle, in the colours of the eight places. They light up with a small hop. */
  ring(now) {
    const g = this.pic, turn = still.matches ? 0 : now / 7000, N = 48, X = 620, Y = 330, flat = 0.4, at = (r, a, h) => [X + r * Math.cos(a), Y + r * flat * Math.sin(a) - h];
    const face = (colour, ...points) => { g.fillStyle = colour; g.beginPath(); points.forEach((q) => g.lineTo(...q)); g.fill(); };
    this.lit += (this.p * N - this.lit) * (still.matches ? 1 : 0.14); if (this.p * N - this.lit < 0.02) this.lit = this.p * N;
    g.clearRect(0, 0, 1240, 620);
    const list = Array.from({ length: N }, (_, i) => ({ i, a: (i / N) * 2 * Math.PI + turn - 1.6 })).sort((x, y) => Math.sin(x.a) - Math.sin(y.a)); // the far side first
    for (const { i, a } of list) {
      const on = clamp(this.lit - i), up = Math.sin(on * Math.PI) * 26, rgb = hex(['E8956F', '7CC65A', 'F0BE55', 'D9A25C', 'E9F5FF', 'EE7FA6', '9A7BE0', '62E0F2'][Math.floor(i / 6)]), w = Math.PI / N - 0.012, [b, c] = [a - w, a + w];
      const tint = (k) => `rgba(${rgb.map((x, j) => Math.round(255 * lerp([0.1, 0.32, 0.56][j], x * k, on))).join()},${lerp(0.5, 1, on)})`, [r0, r1, lo, hi] = [430, 520, up, up + 58];
      if (Math.sin(a) > 0) face(tint(0.56), at(r1, b, lo), at(r1, c, lo), at(r1, c, hi), at(r1, b, hi)); else face(tint(0.44), at(r0, b, lo), at(r0, c, lo), at(r0, c, hi), at(r0, b, hi));
      const side = Math.cos(a) > 0 ? c : b; face(tint(0.7), at(r0, side, lo), at(r1, side, lo), at(r1, side, hi), at(r0, side, hi));
      face(tint(1), at(r0, b, hi), at(r1, b, hi), at(r1, c, hi), at(r0, c, hi));
    }
    if (!left || this.lit < N) requestAnimationFrame((t) => this.ring(t));
  },
  /** All is ready. The ring stays long enough to be seen, even when everything comes from the browser's memory. */
  done() { this.step(1, 'Ready'); setTimeout(() => this.open(), Math.max(0, 2200 - performance.now())); },
  /** Let the visitor in: at the end, after too long a wait, or at the first key, click or turn of the wheel. */
  open() {
    if (!this.on) return; this.step(1); this.on = false;
    const go = () => { left = performance.now(); document.body.classList.add('arrive'); this.el.classList.add('open'); setTimeout(() => { this.el.remove(); document.body.classList.remove('arrive'); }, still.matches ? 0 : 3000); };
    if (!world || document.hidden) return go();
    afar = still.matches ? 0 : 1; canvas.style.transition = 'none'; stir(); requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(go))); // the first pictures are the slow ones: they are drawn behind the curtain
  },
};
boot.ring(0); setTimeout(() => boot.open(), 9000);
for (const e of ['pointerdown', 'click', 'keydown', 'wheel']) addEventListener(e, () => boot.open(), { passive: true, once: true });

/* ---------- when to draw: always while the ring turns, gently while you look around, and not at all once you just read ---------- */
const REST = 8000; // after this long without a move, a touch or a key, the world slows down and stops
let nap = 0, moved = false, awake = 0, pace = 1, slow = 0, tries = [0, 0], before = null;
function stir() { awake = performance.now() + REST; wake(); }
/** Too slow to follow? Try a lighter picture. If that changes nothing, it was the screen's own rhythm (a battery saver), so go back. */
function keepUp(took) {
  if (took > 500 || slow < 0) return;
  tries[0] += took; tries[1]++; slow = took > 24 ? slow + 1 : Math.max(0, slow - 1);
  if (slow <= (fine ? 8 : 20)) return;
  if (fine && !before && ultra.lighter()) { slow = 0; tries = [0, 0]; return; }
  const mean = tries[0] / tries[1]; slow = 0; tries = [0, 0];
  if (before && mean > before.mean * 0.85) { ({ sharp, rich } = before); slow = -1; if (before.fine) level(true); } // give up: this is how fast it goes
  else { before = { mean, sharp, rich, fine }; if (fine) { if (wish === 'ultra') slow = -1; else level(false); } else if (sharp > 0.5) sharp = Math.max(0.5, sharp - 0.2); else if (rich) rich = false; else slow = -1; }
  measure();
}
/** Up to ultra, or back down to the normal picture. */
function gear(up) { fine = up; kit = up ? ultra.kit : plain; [FAR, REACH] = [weak ? 75 : 130, 120]; ultra.plants(up); held = ''; }
function level(up) {
  gear(up); if (up) canvas.dataset.quality = 'ultra'; else delete canvas.dataset.quality;
  measure();
}
function frame(now) {
  raf = 0;
  if (afar) afar = left ? clamp(1 - (now - left) / 3000) : 1;
  const goal = target(), moves = afar > 0 || Math.abs(goal - view.pos) > 0.0004 || Math.abs(view.speed) > 0.002, busy = deploy && clock < deploy.open + 6;
  // while you read, only small things move, so fewer pictures are enough: about 30 a second. Fewer than that, and you see boats and grass move in steps. Without a graphics card: down to 12 where all is slow
  const beat = moves || deploy || (fine && ultra.fading()) ? 0 : (weak ? [42, 25, 75, 75, 25, 75, 75, 42] : [33, 25, 33, 33, 25, 33, 33, 33])[Math.round(goal)], took = now - last;
  if (took < beat) { wake(beat - took); return; }
  const dt = Math.min(0.1, took / 1000); last = now;
  if (moves && moved && !afar) keepUp(took); moved = moves; // the first step after a pause says nothing about speed
  if (still.matches || !moves) { view.pos = still.matches ? Math.round(goal) : goal; view.speed = 0; }
  else { // a soft spring without bounce: it eases in as well as out, so wheel steps blend together
    const w = 5, t = Math.min(0.12, took / 1000), x = view.pos - goal, c = view.speed + w * x, f = Math.exp(-w * t);
    view.pos = Math.min(STOPS - 1, Math.max(0, goal + (x + c * t) * f)); view.speed = (view.speed - w * c * t) * f;
  }
  const quiet = !busy && (still.matches || now > awake || $('dialog[open]'));
  pace = still.matches ? (busy ? 1 : 0) : clamp(pace + (quiet ? -dt / 1.2 : dt / 0.4));
  clock += dt * pace * pace * (3 - 2 * pace); // everything slows down together, like a breath held
  draw(aim(), moves); place();
  if (canvas.style.opacity !== '1') canvas.style.opacity = 1;
  if (moves || pace > 0 || busy || (fine && ultra.fading())) wake(beat);
}
/** Ask for the next picture. In between, the browser has nothing at all to do. */
function wake(wait = 0) {
  if (nap && !wait) { clearTimeout(nap); nap = 0; }
  if (!world || boot.on || raf || nap || document.hidden) return;
  if (wait > 12) nap = setTimeout(() => { nap = 0; wake(); }, wait - 8); else raf = requestAnimationFrame(frame);
}

/* ---------- screenshots: a house opens its dashboard ---------- */
const CY = 'Real interface, demo data.';
const SHOTS = {
  cyedin: [...[['etudiant', 'Students', 'Applications, the current internship and its three signatures.'], ['entreprise', 'Companies', 'Offers to publish, candidates to accept or refuse.'], ['admin', 'Admins', 'Every account and offer, with new companies to approve.'], ['tuteur', 'Tutors', 'The students they follow, and the agreements left to sign.'], ['jury', 'Juries', 'Internship files to read and approve.']]
    .map(([file, name, text]) => ({ src: `assets/cyedin-${file}.webp`, w: 1600, h: 1000, name, text, note: CY })),
    { src: 'assets/cyedin-import.webp', w: 798, h: 550, name: 'Accounts from a file', text: 'Four lines are ready, three are refused, each with its reason.', note: CY }],
  yoddit: [
    { src: 'assets/yoddit-grafana.webp', w: 1560, h: 913, name: 'Yoddit in production', text: 'Grafana during a load spike: the backend grew from 2 to 5 pods, and none of the 5,484 requests failed. The blue band marks the scale-up.' },
    { src: 'assets/yoddit-app.webp', w: 1240, h: 1050, name: 'The app', text: 'The feed as a visitor sees it, running on my computer with demo posts.' },
    { src: 'assets/yoddit-trace.webp', w: 909, h: 495, name: 'One slow request', text: 'Near the limit of one server, this page took 1.37 seconds. More than half of it, 773 ms, went into opening a database connection.' },
    { src: 'assets/yoddit-scaling.webp', w: 1557, h: 311, name: 'Scaling up', text: 'Left, the number of pods. Right, the requests per second that decide it.' }],
  faces: [{ src: 'assets/faces-app.webp', w: 1842, h: 1036, name: 'The app', text: 'Drop in a photo, and it names the closest person it knows, or says it knows nobody like that.' }],
  snow: [{ src: 'assets/samedis-files.webp', w: 940, h: 720, name: 'Three files in', text: 'Children, instructors, and who signed up for this Saturday. Real interface, invented people.' }, { src: 'assets/samedis-history.webp', w: 940, h: 490, name: 'Every trip is kept', text: 'Four files for each Saturday, with a search field above.' }],
};
const box = $('#shot'); let set = [], shown = 0;
function show(i) {
  shown = mod(i, set.length); const s = set[shown], img = $('#shot img');
  img.removeAttribute('src'); img.width = s.w; img.height = s.h; img.alt = `${say('Screenshot:')} ${say(s.name)}`; img.src = s.src;
  $('#shot h2').textContent = say(s.name); $('#shot-text').textContent = say(s.text) + (s.note ? ` ${say(s.note)}` : ''); $('#shot nav').hidden = set.length < 2; $('#shot-n').textContent = `${shown + 1} ${say('of')} ${set.length}`;
}
function openShot(name, i = 0) { set = SHOTS[name]; show(i); box.showModal(); }
/** Close a window, once its panels have folded away. Without animations (reduced motion) it closes at once. */
async function fold(d) {
  if (!d.open || d.classList.contains('closing')) return;
  const panels = [...d.querySelectorAll('.panel')], seen = panels.filter((p) => { const r = p.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }); // no waiting for the ones out of sight
  panels.forEach((p) => p.classList.toggle('seen', seen.includes(p))); seen.reverse().forEach((p, i) => p.style.setProperty('--o', i));
  d.classList.add('closing');
  await Promise.race([Promise.allSettled(d.getAnimations({ subtree: true }).map((a) => a.finished)), new Promise((r) => setTimeout(r, 700))]); // a slow computer doesn't make you wait
  if (d.classList.contains('closing')) d.close();
}
$$('dialog').forEach((d) => {
  d.addEventListener('submit', (e) => { e.preventDefault(); fold(d); }); d.addEventListener('cancel', (e) => { e.preventDefault(); fold(d); }); // the Close button, then Escape
  d.addEventListener('close', () => d.classList.remove('closing'));
});
$$('[data-deck]').forEach((b) => b.addEventListener('click', () => { const d = $(`#${b.dataset.deck}-deck`); d.showModal(); d.querySelector('.deck__panels').scrollTop = 0; }));
$$('[data-shot]').forEach((b) => b.addEventListener('click', () => { const [name, i] = b.dataset.shot.split(':'); openShot(name, +i || 0); }));
$$('.deck').forEach((d) => d.addEventListener('close', () => d.querySelector('video')?.pause()));
$$('[data-step]').forEach((b) => b.addEventListener('click', () => show(shown + +b.dataset.step)));
box.addEventListener('keydown', (e) => { if (set.length > 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) show(shown + (e.key === 'ArrowRight' ? 1 : -1)); });
box.addEventListener('click', (e) => { if (e.target === box) fold(box); });
const faces = () => world.STONES.forEach((s, i) => { const g = $('#strip').getContext('2d'), p = g.createImageData(28, 30), big = $(`[data-stone='${i}']`); [...s].forEach((c, k) => { const q = parseInt(c, 16) / 15; p.data.set([58 + q * 190, 44 + q * 178, 34 + q * 142, 255], k * 4); }); g.putImageData(p, i * 30, 0); big.getContext('2d').putImageData(p, 0, 0); });
/** Which house is under the pointer? */
function houseAt(e) {
  if (!world || boot.on || afar || Math.abs(view.pos - 2) > 0.12 || e.target.closest('.plate, a, button, dialog')) return -1;
  let best = -1, near = Infinity;
  HOMES.forEach(({ u, v, g, tall }, i) => {
    const [x0, y0] = project(u, v - 4, g + tall + 7), [x1, y1, z] = project(u, v + 5, g);
    if (e.clientX > x0 && e.clientX < x1 && e.clientY > y0 && e.clientY < y1 && z < near) { near = z; best = i; }
  });
  return best;
}
const shotOf = (i) => SHOTS.cyedin.findIndex((s) => s.name === HOMES[i].name);
document.addEventListener('click', (e) => { const i = $('dialog[open]') ? -1 : houseAt(e); if (i >= 0) openShot('cyedin', shotOf(i)); });
document.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') document.body.style.cursor = !$('dialog[open]') && houseAt(e) >= 0 ? 'pointer' : ''; }, { passive: true });

{ let kept; try { kept = localStorage.lang; } catch { /* not allowed to look */ } if ((new URLSearchParams(location.search).get('lang') ?? kept) === 'fr') speak('fr').catch(() => { asked = 'en'; }); }

async function begin() {
  // phones keep the normal picture: it is made for them, and kinder to the battery
  const tries = wish === 'ultra' || (wish !== 'max' && !weak && !matchMedia('(pointer: coarse)').matches), high = home.replace('ring.js', 'ultra.js'); // the same ?v= as this file
  if (tries) for (const [href, as] of [[high, 'script'], [home.replace('ring.js', 'ultra.bin'), 'fetch']]) document.head.append(Object.assign(document.createElement('link'), { rel: 'preload', href, as, ...(as === 'fetch' && { crossOrigin: 'anonymous' }) }));
  compile();
  const file = await (await fetch('world.bin')).arrayBuffer();
  boot.step(0.1); setup(unpack(await new Response(new Blob([file]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()));
  measure(); view.pos = target();
  addEventListener('resize', () => { measure(); stir(); }); document.addEventListener('visibilitychange', stir);
  for (const e of ['pointermove', 'pointerdown', 'keydown']) addEventListener(e, stir, { passive: true });
  for (const page of [window, document.body]) page.addEventListener('scroll', stir, { passive: true });
  $$('dialog').forEach((d) => d.addEventListener('close', () => { if (!$('dialog[open]')) stir(); }));
  document.fonts?.ready.then(() => { measure(); stir(); });
  stir();
  if (!tries) return boot.done();
  boot.step(0.2, 'Checking your graphics card');
  document.head.append(Object.assign(document.createElement('script'), { src: high, onerror: () => boot.open() }));
}
if (gl && window.DecompressionStream) begin().catch((e) => { console.error('The world could not be loaded:', e); boot.open(); }); else boot.open(); // without it, the text still reads on the plain sky
