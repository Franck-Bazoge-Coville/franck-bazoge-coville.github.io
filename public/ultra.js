/* The level above "Max", for computers with power to spare. Same blocks, but lit the way light behaves: a strong sun that travels as you scroll, a cold sky in the shade, light that bounces (traced beforehand by
 * world/bake.mjs into ultra.bin), stone, planks and metal with relief and roughness, water that mirrors, haze with rays in it, and machinery on the walls of the ring (world/trim.js).
 * ring.js asks for this file once the page has settled. A few ultra pictures are timed out of sight, and only if they are easy enough does the world fade up to them. */
ultra = (() => {
  const SURF = SEA + 1, LIT = 104, text = (n) => n.toFixed(4); // LIT: how far ahead real shadows reach

  /* ---------- the light at each stop ----------
   * sun: where it stands (along the ring, across it, up), its colour and strength · sky: above and at the horizon · shade: how strong the light of the sky is · exposure · rays · mist over the ground */
  const linear = (s) => hex(s).map((x) => x ** 2.2);
  const MOODS = [
    { sun: [0.8, 0.46, 0.4], c: 'FFAA70', power: 4.4, top: '16324F', low: 'A35F58', shade: 0.95, expo: 0.8, rays: 0.8, mist: 0.16 },
    { sun: [-0.42, -0.62, 0.6], c: 'FFE6BE', power: 5.2, top: '1F6FC8', low: 'A6D4EE', shade: 0.5, expo: 0.55, rays: 0.3, mist: 0 },
    { sun: [-0.5, 0.55, 0.52], c: 'FFDCA6', power: 5.4, top: '2A79CE', low: 'B4D9EA', shade: 0.5, expo: 0.55, rays: 0.3, mist: 0 },
    { sun: [-0.34, -0.78, 0.46], c: 'FFE2BE', power: 5, top: 'A67552', low: 'EBCBA0', shade: 0.46, expo: 0.52, rays: 0.4, mist: 0.04 },
    { sun: [-0.4, 0.66, 0.5], c: 'FFF0DC', power: 4.6, top: '2F78C6', low: 'C4DFF2', shade: 0.6, expo: 0.66, rays: 0.3, mist: 0.02 },
    { sun: [0.84, -0.4, 0.34], c: 'FFB088', power: 4, top: '21194E', low: 'AE5A76', shade: 1.5, expo: 0.95, rays: 0.7, mist: 0.14 },
    { sun: [0.746, -0.533, 0.42], c: 'A9BCFF', power: 1.5, top: '141B48', low: '5E4A7E', shade: 1.3, expo: 1.45, rays: 0.45, mist: 0.2 },
    { sun: [0.746, -0.533, 0.42], c: '8FC4FF', power: 1.5, top: '071233', low: '1F5068', shade: 1.5, expo: 1.5, rays: 0.45, mist: 0.24 },
  ].map((m) => ({ ...m, c: linear(m.c), top: linear(m.top), low: linear(m.low) }));
  let mood = null; const lamp5 = new Float32Array(20), map2 = new Float32Array(8);
  function setMood() {
    const i = Math.floor(view.pos), k = soft(view.pos - i), a = MOODS[i], b = MOODS[Math.min(STOPS - 1, i + 1)], one = (n) => lerp(a[n], b[n], k), many = (n) => mix(a[n], b[n], k);
    const s = many('sun'); s[2] += 0.45 * Math.sin(k * Math.PI); const long = Math.hypot(...s), night = lerp(DAY[i].stars, DAY[Math.min(STOPS - 1, i + 1)].stars, k); mood = { sun: s.map((x) => x / long), c: many('c'), rays: one('rays'), night };
    lamp5.set([...mood.sun, one('power'), ...mood.c, mood.rays, ...many('top'), one('mist'), ...many('low'), night, one('shade'), one('expo'), 0, 0]);
  }

  /* ---------- shaders ---------- */
  /** Seen from the sun, a point slides over the ground by its height; what is higher comes first. */
  const FROM_SUN = `
uniform vec4 map[2]; uniform float ring;
vec3 fromSun(vec3 p) { float d = mod(p.x - map[0].z + ring * 0.5, ring) - ring * 0.5; return vec3((d + map[0].x * p.z - map[1].x) * map[1].y, (p.y + map[0].y * p.z - map[1].z) * map[1].w, 1.0 - p.z / ${text(H)}); }`;
  const SHADE_VS = {
    land: `${SIDE} ${FROM_SUN} void main() { vec3 p, base; float shine, ao, sunny, lamp; int f; side(p, base, shine, ao, sunny, lamp, f);
  if (f == 0 ? map[0].x > 0.0 : f == 1 ? map[0].x < 0.0 : f == 2 ? map[0].y > 0.0 : f == 3 ? map[0].y < 0.0 : f == 5) p[f >> 1] += (f & 1) == 0 && f != 5 ? -scale : scale; // a side turned away from the sun stands in for the opposite side of its block, which the file may leave out
  gl_Position = vec4(fromSun(p) * 2.0 - 1.0, 1); }`,
    life: `${LIFE_VS.replace('out vec3 col;', '').split('vec3 w = place(b)')[0].replace('void main', `${FROM_SUN}\nvoid main`)} gl_Position = vec4(fromSun(b) * 2.0 - 1.0, 1); }`,
    crowd: `in vec4 i0, i1; ${CORNERS} ${FROM_SUN} void main() { vec3 k = vec3(CORNER[gl_VertexID]); gl_Position = vec4(fromSun(i0.xyz + (k - vec3(0.5, 0.5, 0)) * vec3(i1.x, i0.w, i1.y)) * 2.0 - 1.0, 1); }`,
  };
  const NOTHING_FS = 'void main() {}';
  const FILM = `
uniform vec4 mood[5];
#define SUN mood[0].xyz
#define POWER (mood[1].rgb * mood[0].w)
#define NIGHT mood[3].w
vec3 tone(vec3 c) { c *= mood[4].y; c = max(mix(vec3(dot(c, vec3(0.25, 0.65, 0.1))), c, 1.07), 0.0); c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14); return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)); } // as on film: bright light goes white softly
vec3 air(vec3 d) { // the sky in this direction, with the glow around the sun
  float s = max(dot(d, vec3(SUN.y, SUN.z, -SUN.x)), 0.0); vec3 c = mix(mood[3].rgb, mood[2].rgb, smoothstep(-0.05, 0.7, d.y));
  return c + POWER * (pow(s, 5.0) * 0.045 + pow(s, 40.0) * 0.11) * (1.0 - 0.75 * NIGHT);
}`;
  const LIGHTS = `
uniform vec4 cam; uniform float R; ${FILM} ${FROM_SUN}
precision highp sampler3D; precision highp sampler2DShadow; precision highp sampler2DArray; uniform sampler3D open, lamps; uniform sampler2DShadow shadow; uniform sampler2DArray skin;
float sunlight(vec3 p, float baked, float dist) {
  if (dist > ${text(LIT)}) return baked; vec3 q = fromSun(p);
#ifdef LOW
  float s = texture(shadow, q);
#else
  vec2 t = 0.85 / vec2(textureSize(shadow, 0)); float s = 0.25 * (texture(shadow, q + vec3(t.x, t.y * 0.4, 0)) + texture(shadow, q + vec3(-t.x * 0.4, t.y, 0)) + texture(shadow, q + vec3(-t.x, -t.y * 0.4, 0)) + texture(shadow, q + vec3(t.x * 0.4, -t.y, 0)));
#endif
  return mix(s, baked, smoothstep(${text(LIT - 20)}, ${text(LIT)}, dist));
}
vec3 cell(vec3 p) { return p.zyx / vec3(${text(H)}, ${text(V)}, ring); }
/** Haze: thin far away, thicker close to the ground. */
vec3 veil(vec3 c, vec3 w, float h) { float dist = length(w), f = min(1.0 - exp(-pow(dist / 250.0, 1.6)), 0.78), low = mood[2].w * (1.0 - exp(-dist / 70.0)) * exp(-max(h - 8.0, 0.0) / 9.0); return mix(c, air(w / dist), 1.0 - (1.0 - f) * (1.0 - low)); }`;
  const OUT = 'out vec3 vp, vw, base; out vec4 how; flat out ivec2 what;'; // how: corner shading, -, own light, baked shadow · what: side, material
  const VS = {
    land: `${OUT} uniform int kinds[64]; uniform vec4 spots; ${BEND} ${SIDE}
void main() {
  float shine, ao, sunny, lamp; int f, q = gl_VertexID >> 2, c = int(texelFetch(sides, ivec2(q & 1023, q >> 10), 0).y) & 63, k = kinds[c]; side(vp, base, shine, ao, sunny, lamp, f); vw = place(vp); gl_Position = screen(look(vw));
  if (k == 5 && vp.y > 3.01 && vp.y < ${text(V - 3.01)}) k = 7; // towers are masonry, only the ring itself is metal
  if (k == 8) { if (abs(vp.x - spots.z) < 16.0) k = 3; else if (c == int(spots.w) && abs(vp.x - spots.x) > 6.0 && abs(vp.x - spots.y) > 34.0) k = 9; } // painted crates, tiled roofs, green trees
  how = vec4(ao / (f == 4 ? 1.0 : f == 5 ? 0.5 : 0.8), 0, shine, step(0.001, sunny)); what = ivec2(f, k);
}`,
    life: `${LIFE_VS.replace('out vec3 col;', OUT).split('vec3 w = place(b)')[0]}
  vp = b; vw = place(b); gl_Position = screen(look(vw)); bool tinted = c.a > 0.9; base = tinted ? i1.rgb : c.rgb;
  how = vec4(min(1.0, l.x * 1.275), 0, tinted ? i2.w : step(0.3, c.a), i2.y); what = ivec2(-1, cloud > 0.5 ? 15 : i2.z > 0.0 ? 14 : 0);
}`,
    crowd: `in vec4 i0, i1; ${OUT} ${BEND} ${CORNERS}
void main() {
  int f = gl_VertexID >> 2, c = int(i1.z), k = 0; vec3 s = vec3(CORNER[gl_VertexID]); vp = i0.xyz + (s - vec3(0.5, 0.5, 0)) * vec3(i1.x, i0.w, i1.y); vw = place(vp); gl_Position = screen(look(vw));
  float shine = i1.w; if (shine >= 99.0) shine -= 100.0; else if (shine > 1.5) { k = int(shine); shine = 0.0; }
  base = vec3(c >> 16, c >> 8 & 255, c & 255) / 255.0; how = vec4(1, 0, shine, 1); what = ivec2(f, k);
}`,
  };
  const SOLID_FS = `
in vec3 vp, vw, base; in vec4 how; flat in ivec2 what; out vec4 o; ${LIGHTS}
void main() {
#ifdef LOW
  if (vp.z < ${text(SURF - 0.02)}) discard;
#endif
  float dist = length(vw), a = (vp.x - cam.x) / R; int f = what.x, kind = what.y; vec3 along = vec3(0, sin(a), -cos(a)), up = vec3(0, cos(a), sin(a)), eye = normalize(vec3(dot(-vw, along), -vw.x, dot(-vw, up)));
  vec3 g; if (f < 0) { g = normalize(cross(dFdx(vp), dFdy(vp)) + 1e-9); if (dot(g, eye) < 0.0) g = -g; } else g = f < 2 ? vec3(1 - 2 * f, 0, 0) : f < 4 ? vec3(0, 5 - 2 * f, 0) : vec3(0, 0, 9 - 2 * f);
  vec3 paint = pow(base, vec3(2.2)), n = g; float rough = 0.85, metal = 0.0, leaf = 0.0;
  if (kind == 15) { // clouds: soft, lit from the sun's side
    vec3 c = POWER * (0.16 + 0.2 * max(dot(g, SUN), 0.0)) + mood[2].rgb * 0.5 + mood[3].rgb * 0.35, s = air(vw / dist); o = vec4(tone(mix(c, s, 0.55)), 0); return;
  }
#ifndef LOW
  if (how.z < 0.5) { // relief, stain and roughness of the material
    vec3 b = abs(g); vec2 q = b.x > 0.6 ? vp.yz : b.y > 0.6 ? vp.xz : vp.xy; vec4 s = texture(skin, vec3(q * 0.25, kind == 14 ? 1 : kind)); vec2 t = s.rg * 2.0 - 1.0;
    n = normalize(g + (b.x > 0.6 ? vec3(0, t) : b.y > 0.6 ? vec3(t.x, 0, t.y) : vec3(t, 0))); paint *= s.b * 2.0; rough = s.a; if (kind == 5) metal = 0.55;
    float damp = smoothstep(${text(SURF + 1.7)}, ${text(SURF + 0.2)}, vp.z) * step(0.5, float(kind != 10 && kind != 4)); paint *= 1.0 - 0.5 * damp; rough *= 1.0 - 0.6 * damp; // wet along the river
  }
#endif
  if (kind == 14) { n = normalize(g * 0.45 + vec3(0, 0, 1)); leaf = 1.0; } else if (kind == 1 || kind == 9) leaf = 0.35;
  float facing = dot(g, SUN), s = facing > 0.0 || leaf > 0.9 ? sunlight(vp + g * 0.15 * sign(facing) + SUN * 0.12, how.w, dist) * (leaf > 0.9 ? 1.0 : smoothstep(0.0, 0.12, facing)) : 0.0, d = dot(n, SUN);
  vec4 light = texture(open, cell(vp + g * 1.25)); light *= light; vec3 glow = texture(lamps, cell(vp + g * 1.1)).rgb; glow *= glow * 4.0;
  float sky = light.a * how.x, corner = 0.35 + 0.65 * how.x; vec3 ambient = mix(mood[3].rgb * 0.75, mood[2].rgb + mood[3].rgb * 0.35, n.z * 0.5 + 0.5) * mood[4].x;
  vec3 c = paint * (1.0 - metal * 0.6) * (POWER * s * (max(d, 0.0) + leaf * (0.18 + 0.5 * pow(max(dot(-eye, SUN), 0.0), 3.0))) + ambient * (0.06 + 0.94 * sky) + POWER * light.rgb * 0.75 * corner + glow * (0.35 + 1.5 * NIGHT) * (0.45 + 0.55 * corner));
#ifndef LOW
  vec3 h = normalize(eye + SUN), f0 = mix(vec3(0.045), paint, metal); float r = rough * rough, nh = max(dot(n, h), 0.0), k = nh * nh * (r * r - 1.0) + 1.0, lh = max(dot(SUN, h), 0.1), edge = pow(1.0 - max(dot(n, eye), 0.0), 5.0) * (1.0 - rough);
  c += POWER * s * max(d, 0.0) * f0 * min(r * r / (k * k * lh * lh * (4.0 * r + 2.0)), 12.0); // the shine of the sun
  vec3 m = reflect(-eye, n), w = m.y * vec3(1, 0, 0) + m.x * along + m.z * up; c += air(w) * (f0 + edge * 0.6) * (1.0 - rough) * sky * 1.4 + glow * f0 * (1.0 - rough) * 2.0; // and of all around
#endif
  o = vec4(mix(tone(veil(c, vw, vp.z)), base, how.z * exp(-dist / 260.0)), how.z * (0.3 + 0.7 * NIGHT)); // what shines keeps its own colour, and the bloom does the rest
}`;
  const WET_FS = `
in vec3 vp, vw, base; in vec4 how; flat in ivec2 what; out vec4 o; uniform vec2 px; uniform float time; uniform sampler2D mirror; precision highp sampler2DShadow; uniform sampler2DShadow boats; ${LIGHTS}
void main() {
  float dist = length(vw), a = (vp.x - cam.x) / R; vec3 along = vec3(0, sin(a), -cos(a)), up = vec3(0, cos(a), sin(a)), v = -vw / dist, eye = vec3(dot(v, along), v.x, dot(v, up));
  float s = sunlight(vp + SUN * 0.15, how.w, dist); if (dist < ${text(LIT)}) s *= texture(boats, fromSun(vp + SUN * 0.15));
  vec2 t = texture(skin, vec3(vp.xy * vec2(0.10, 0.16) - vec2(time * 0.045, 0), 13)).rg + texture(skin, vec3(vp.yx * vec2(0.23, 0.17) + vec2(time * 0.02, -time * 0.05), 13)).rg - 1.0; // two sheets of ripples, going with the river
  vec3 n = normalize(vec3(t * 0.55 * (1.0 - smoothstep(30.0, 120.0, dist) * 0.7), 1)); float fresnel = 0.06 + 0.94 * pow(1.0 - max(dot(n, eye), 0.0), 4.0);
  vec4 light = texture(open, cell(vp + vec3(0, 0, 1.2))); light *= light; vec3 glow = texture(lamps, cell(vp + vec3(0, 0, 1))).rgb; glow *= glow * 4.0;
  vec3 deep = pow(base, vec3(2.2)) * vec3(0.34, 0.56, 0.68), c = deep * (POWER * s * max(dot(n, SUN), 0.0) * 0.8 + (mood[2].rgb + mood[3].rgb * 0.4) * mood[4].x * light.a + POWER * light.rgb * 0.6 + glow * (0.3 + NIGHT));
  vec3 m = reflect(-eye, n), w = m.y * vec3(1, 0, 0) + m.x * along + max(m.z, 0.0) * up; vec4 seen = texture(mirror, gl_FragCoord.xy * px + n.xy * vec2(0.05, 0.075) * min(1.0, 45.0 / dist)) * smoothstep(82.0, 62.0, dist);
  float glint = min(pow(max(dot(m, SUN), 0.0), 700.0), 0.16) * s, crest = smoothstep(0.16, 0.24, t.x * t.y * 4.0) * 0.12; c += POWER * (glint + crest * s) + glow * crest;
  vec3 look = mix(tone(c), tone(air(w)) * (1.0 - seen.a) + seen.rgb, clamp(fresnel * 1.3 + 0.16, 0.0, 0.92)); // the mirror is already developed
  float clear = 1.0 - min(1.0 - exp(-pow(dist / 250.0, 1.6)), 0.78);
  o = vec4(mix(tone(air(-v)), look + tone(POWER * glint) * 0.8, clear), min(glint * 0.15, 0.6));
}`;
  /** The same world, mirrored by the water, with simpler light. */
  const flip = (s) => s.replace('vec3 place(vec3 p) {', `vec3 place(vec3 p) { p.z = ${text(2 * SURF)} - p.z;`), LOW_FS = `#define LOW\n${SOLID_FS}`;
  const SKY_HIGH_FS = `
in vec2 q; out vec4 o; uniform vec4 cam, lens; uniform float stars; ${FILM}
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 e = normalize(vec3((q - lens.zw) / lens.xy, -1)); float s = sin(cam.w), k = cos(cam.w); vec3 d = vec3(e.x, k * e.y - s * e.z, s * e.y + k * e.z), col = tone(air(d)); float own = 0.0;
  vec2 g = vec2(atan(d.x, -d.z), d.y) * 90.0, i = floor(g), f = abs(fract(g) - 0.5); float n = h(i); col += stars * step(0.982, n) * step(max(f.x, f.y), 0.08 + 0.14 * h(i + 7.0)) * (0.45 + 0.55 * h(i + 3.0));
  vec3 u = vec3(SUN.y, SUN.z, -SUN.x), r = normalize(cross(u, vec3(0, 1, 0))); vec2 m = vec2(dot(d, r), dot(d, cross(r, u))) / 0.058; // a square sun by day, and a square moon at night
  if (dot(d, u) > 0.0 && max(abs(m.x), abs(m.y)) < 1.0) {
    vec2 b = floor((m + 1.0) * 4.0); float moon = smoothstep(0.55, 0.75, stars);
    if (moon < 0.5 || max(abs(m.x), abs(m.y)) < 0.75 || min(abs(m.x), abs(m.y)) < 0.5) { col = mix(min(vec3(1), mood[1].rgb * 0.5 + 0.62), vec3(0.93, 0.95, 0.98) * (h(b + 3.0) > 0.72 ? 0.8 : 1.0), moon); own = mix(1.0, 0.45, moon); }
  }
  o = vec4(col, own);
}`;
  const FULL_VS = 'out vec2 q; void main() { q = vec2(gl_VertexID == 1 ? 2 : 0, gl_VertexID == 2 ? 2 : 0); gl_Position = vec4(q * 2.0 - 1.0, 0, 1); }';
  const DEPTH = 'uniform sampler2D deep; uniform vec4 lens; uniform vec2 part; vec3 at(vec2 p) { vec2 full = vec2(textureSize(deep, 0)); ivec2 i = clamp(ivec2(p * part * full), ivec2(0), ivec2(part * full) - 1); p = (vec2(i) + 0.5) / (part * full); return vec3((p * 2.0 - 1.0 - lens.zw) / lens.xy, -1) / (1.002 - (texelFetch(deep, i, 0).r * 2.0 - 1.0)); }';
  /** Where things meet, less of the sky gets in. */
  const NOOK_FS = `
in vec2 q; out vec4 o; uniform vec2 px; ${DEPTH}
void main() {
  vec3 p = at(q); float z = -p.z; if (z > 115.0) { o = vec4(1); return; }
  vec3 r = at(q + vec2(px.x, 0)) - p, l = p - at(q - vec2(px.x, 0)), u = at(q + vec2(0, px.y)) - p, d = p - at(q - vec2(0, px.y)), n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(u.z) < abs(d.z) ? u : d));
  ivec2 i = ivec2(gl_FragCoord.xy) & 3; float turn = float((i.x * 5 + i.y * 7 + (i.x ^ i.y) * 3) & 15) / 16.0, sum = 0.0, far = 2.4; vec2 size = min(far * 0.5 * lens.xy / z, vec2(0.12, 0.2));
  for (int k = 0; k < 9; k++) { float t = (float(k) + turn + 0.3) / 9.3, b = (float(k) * 2.4 + turn * 6.283); vec3 s = at(q + vec2(cos(b), sin(b)) * size * t) - p; float w = dot(s, s); sum += max(dot(n, s) / sqrt(w + 1e-4) - 0.12, 0.0) * max(1.0 - w / (far * far), 0.0); }
  o = vec4(clamp(1.0 - sum * 0.27, 0.0, 1.0), z / 128.0, 0, 1);
}`;
  const EASE_FS = `in vec2 q; out vec4 o; uniform sampler2D pic; uniform vec2 px; void main() { vec2 here = texture(pic, q).rg; float sum = here.r, all = 1.0; for (int i = 0; i < 8; i++) { vec2 d = vec2(i & 1, i >> 1 & 1) * 2.0 - 1.0; vec2 s = texture(pic, q + px * (i < 4 ? d : vec2(d.x * 2.0, d.y * 0.5))).rg; float w = max(0.0, 1.0 - abs(s.g - here.g) * 64.0); sum += s.r * w; all += w; } o = vec4(sum / all, 0, 0, 1); }`;
  /** How much sunlight the air scatters towards the eye. */
  const AIR_FS = `
in vec2 q; out vec4 o; uniform vec4 cam; uniform float R; ${DEPTH} ${FILM} precision highp sampler2DShadow; uniform sampler2DShadow shadow; ${FROM_SUN}
void main() {
  vec3 e = at(q); float z = min(-e.z, ${text(LIT)}), s = sin(cam.w), k = cos(cam.w); e = vec3((q * 2.0 - 1.0 - lens.zw) / lens.xy, -1); vec3 d = vec3(e.x, k * e.y - s * e.z, s * e.y + k * e.z);
  ivec2 i = ivec2(gl_FragCoord.xy) & 3; float jump = (float((i.x * 5 + i.y * 7 + (i.x ^ i.y) * 3) & 15) + 0.5) / 16.0, sum = 0.0;
  for (int n = 0; n < 14; n++) { float x = (float(n) + jump) / 14.0, t = z * x * x + 0.5; vec3 p = d * min(t, z); float y = p.y + cam.z - R, r = length(vec2(y, p.z)); vec3 c = vec3(cam.x + atan(-p.z, -y) * R, p.x + cam.y, R - r); sum += 2.0 * x * z / 14.0 * exp(-max(c.z - 14.0, 0.0) / 34.0) * (c.z > ${text(H - 1)} ? 1.0 : texture(shadow, fromSun(c))); }
  float c = max(dot(normalize(d), vec3(SUN.y, SUN.z, -SUN.x)), 0.0); o = vec4((1.0 - exp(-sum / 62.0)) * (0.05 + 0.3 * c * c + 0.6 * pow(c, 7.0)), 0, 0, 1);
}`;
  const BLUR_FS = `in vec2 q; out vec4 o; uniform sampler2D pic; uniform vec2 px; void main() { o = 0.25 * (texture(pic, q + px * vec2(1, 1)) + texture(pic, q + px * vec2(-1, 1)) + texture(pic, q + px * vec2(1, -1)) + texture(pic, q + px * vec2(-1, -1))); }`;
  const SHINE_FS = `in vec2 q; out vec4 o; uniform sampler2D pic; uniform vec2 px, part; vec3 get(vec2 d) { vec4 c = texture(pic, min(q * part + px * d, part - px)); return c.rgb * c.a; } void main() { o = vec4(0.25 * (get(vec2(1, 1)) + get(vec2(-1, 1)) + get(vec2(1, -1)) + get(vec2(-1, -1))), 1); }`;
  const LAST_FS = `
${EDGES_FS.replace('out vec4 o;', `in vec2 q; out vec4 o; uniform sampler2D bloom, haze, nook, old; uniform vec2 part; uniform float blend; ${FILM}`).replace('vec2 p = gl_FragCoord.xy * px;', 'vec2 p = min(q * part, part - px);').replace('void main() {', 'vec3 smoothed() {').replace('{ o = vec4(here, 1); return; }', 'return here;').replace(/o = vec4\(l < lo \|\| l > hi \? near : wide, 1\);/, 'return l < lo || l > hi ? near : wide;')}
void main() {
  vec3 c = smoothed(), ray = min(mood[1].rgb * 0.75 + 0.25, 1.0); float own = texture(pic, q * part).a, dark = mix(texture(nook, q).r, 1.0, clamp(own * 2.0, 0.0, 1.0));
  c *= mix(vec3(dark), vec3(1), 0.25 * light(c)); c = 1.0 - (1.0 - c) * (1.0 - ray * min(texture(haze, q).r * mood[1].w, 0.85)); c = 1.0 - (1.0 - c) * (1.0 - min(texture(bloom, q).rgb * 1.15, 0.9));
  vec2 r = q - 0.5; c *= 1.0 - 0.42 * dot(r, r); c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0; // darker towards the corners, and a touch of noise against bands
  o = vec4(blend < 1.0 ? mix(texture(old, q).rgb, c, blend) : c, 1);
}`;
  const kit = { land: [VS.land, SOLID_FS], water: [VS.land, WET_FS], life: [VS.life, SOLID_FS], crowd: [VS.crowd, SOLID_FS], sky: [SKY_VS, SKY_HIGH_FS] };
  const dim = { land: [SHADE_VS.land, NOTHING_FS], life: [SHADE_VS.life, NOTHING_FS], crowd: [SHADE_VS.crowd, NOTHING_FS] };
  const wet = { land: [flip(VS.land), LOW_FS], life: [flip(VS.life), LOW_FS], crowd: [flip(VS.crowd), LOW_FS], halo: [flip(GLOW_VS), GLOW_FS] };
  const post = { nook: [FULL_VS, NOOK_FS], ease: [FULL_VS, EASE_FS], air: [FULL_VS, AIR_FS], blur: [FULL_VS, BLUR_FS], shine: [FULL_VS, SHINE_FS], last: [FULL_VS, LAST_FS] };
  const groups = [kit, dim, wet, post], pause = (ms) => new Promise((r) => setTimeout(r, ms)), breath = (ms) => pause(boot.on ? 0 : ms); // behind the curtain of the arrival there is no need to be gentle
  /** Wait until the graphics card has done all it was given, without holding up the page. */
  async function done() { const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t = performance.now(); gl.flush(); while (gl.getSyncParameter(f, gl.SYNC_STATUS) !== gl.SIGNALED && performance.now() - t < 3000) await pause(1); gl.deleteSync(f); }

  /* ---------- materials: 4 × 4 blocks of each, 32 points to a block. Slope across, slope up, stain, roughness ---------- */
  const SKINS = 14;
  /** Runs in a worker of its own, so that the page does not wait for it. */
  function paintSkins(SKINS) {
    const N = 128, mod = (n, m) => ((n % m) + m) % m, clamp = (x) => Math.min(1, Math.max(0, x)), lerp = (a, b, k) => a + (b - a) * k, soft = (k) => k * k * (3 - 2 * k);
    const hash = (a, b) => { let n = Math.imul(a, 374761393) ^ Math.imul(b, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }, rnd = (x, y, n, s) => hash(mod(x, n) * 57 + s * 1013, mod(y, n) * 131 + s * 17);
    const wave = (x, y, n, s) => { const i = Math.floor(x), j = Math.floor(y), a = soft(x - i), b = soft(y - j); return lerp(lerp(rnd(i, j, n, s), rnd(i + 1, j, n, s), a), lerp(rnd(i, j + 1, n, s), rnd(i + 1, j + 1, n, s), a), b); };
    const fbm = (x, y, n, s) => wave(x * n / 4, y * n / 4, n, s) * 0.55 + wave(x * n / 2, y * n / 2, n * 2, s + 1) * 0.3 + wave(x * n, y * n, n * 4, s + 2) * 0.15; // x, y: blocks, 0 to 4
    const stones = (x, y, n, s) => { x *= n / 4; y *= n / 4; const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, id = 0; for (let p = i - 1; p <= i + 1; p++) for (let q = j - 1; q <= j + 1; q++) { const d = Math.hypot(p + 0.15 + rnd(p, q, n, s) * 0.7 - x, q + 0.15 + rnd(p, q, n, s + 1) * 0.7 - y); if (d < a) { b = a; a = d; id = rnd(p, q, n, s + 2); } else if (d < b) b = d; } return [Math.min(1, (b - a) * 2.6), id]; };
    const wall = (x, y, rows, long, s, gap) => { const r = Math.floor(y * rows / 4), k = x / long + (r % 2) * 0.5 + rnd(r, 3, rows, s) * 0.3, n = 4 / long, i = Math.floor(k), a = k - i, b = y * rows / 4 - r, e = Math.min(Math.min(a, 1 - a) * long, Math.min(b, 1 - b) * 4 / rows); return [clamp((e - gap) / 0.07), rnd(i, r, n, s + 5), a, b]; };
    // each gives [height, stain (1 = as painted), roughness]
    const makers = {
      0: (x, y) => { const f = fbm(x, y, 16, 1); return [f * 0.3, 0.9 + f * 0.2, 0.9]; },
      1: (x, y) => { const a = rnd(Math.floor(x * 16), Math.floor(y * 8), 64, 2), f = fbm(x, y, 8, 3); return [a * 0.7 + f * 0.5, 0.62 + a * 0.45 + f * 0.35, 0.85]; },
      2: (x, y) => { const [e, id] = stones(x, y, 7, 4), f = fbm(x, y, 12, 5), c = Math.abs(fbm(x, y, 5, 6) - 0.5) < 0.022 ? 1 : 0; return [e * 0.5 + f * 0.9 + id * 0.3 - c * 0.5, (0.72 + f * 0.4 + id * 0.18) * (0.68 + 0.32 * Math.min(1, e * 2)) * (1 - c * 0.4), 0.72 + f * 0.25]; },
      3: (x, y) => { const r = Math.floor(y * 2), b = y * 2 - r, f = wave(x * 1.5 + r * 7, y * 24, 96, 7), g = wave(x * 6, y * 32, 128, 8), end = Math.abs(mod(x + rnd(r, 1, 8, 9) * 4, 2) - 1), e = Math.min(b, 1 - b) < 0.07 || end < 0.03 ? 0 : 1; return [e * 0.9 + f * 0.35 + g * 0.15, (0.72 + f * 0.36 + rnd(r, 2, 8, 9) * 0.22) * (0.45 + 0.55 * e), 0.55 + f * 0.25]; },
      4: (x, y) => { const f = fbm(x, y, 4, 10), g = rnd(Math.floor(x * 32), Math.floor(y * 32), 128, 11); return [f * 0.9 + Math.sin((y + f * 1.6) * Math.PI * 4) * 0.07 + g * 0.1, 0.93 + f * 0.1 + g * 0.05, 0.75 + g * 0.2]; },
      5: (x, y) => { const px = mod(x, 2), py = mod(y, 2), e = Math.min(px, 2 - px, py, 2 - py), bx = Math.min(px, 2 - px) - 0.22, by = Math.min(py, 2 - py) - 0.22, bolt = Math.hypot(bx, by) < 0.075 ? 1 : 0, f = fbm(x, y, 8, 12), br = wave(x * 2, y * 32, 128, 13), id = rnd(Math.floor(x / 2), Math.floor(y / 2), 2, 14), drip = bx * bx < 0.006 ? wave(x * 8, y * 1.5, 32, 15) * 0.25 : 0, seam = e < 0.045 ? 0 : e < 0.085 ? 0.6 : 1; return [seam * 0.8 + bolt * 0.6 + f * 0.12, (0.66 + id * 0.16 + f * 0.36 + br * 0.08 - drip) * (0.35 + 0.65 * seam) + bolt * 0.12, 0.3 + f * 0.4 + drip]; },
      6: (x, y) => { const [e, id] = wall(x, y, 16, 0.5, 16, 0.02), f = fbm(x, y, 16, 17); return [e * 0.8 + f * 0.35, (0.7 + id * 0.4 + f * 0.15) * (0.6 + 0.4 * e), 0.8]; },
      7: (x, y) => { const [e, id, a, b] = wall(x, y, 6, 1, 18, 0.025), f = fbm(x, y, 12, 19), chip = fbm(x, y, 9, 20) > 0.66 ? 0.3 : 0; return [e * 1.1 + f * 0.55 - chip + id * 0.2, (0.68 + id * 0.3 + f * 0.28) * (0.42 + 0.58 * e) - chip * 0.25, 0.66 + f * 0.3]; },
      8: (x, y) => { const r = Math.floor(y * 2), b = y * 2 - r, k = x * 2 + (r % 2) * 0.5, a = k - Math.floor(k), id = rnd(Math.floor(k), r, 8, 21), e = Math.min(a, 1 - a) < 0.05 || b < 0.08 ? 0 : 1; return [e * (0.5 + (1 - b) * 0.8) + id * 0.12, (0.72 + id * 0.36 + (1 - b) * 0.14) * (0.5 + 0.5 * e), 0.45 + id * 0.2]; },
      9: (x, y) => { const a = rnd(Math.floor(x * 8), Math.floor(y * 8), 32, 22), g = rnd(Math.floor(x * 16), Math.floor(y * 16), 64, 23), f = fbm(x, y, 6, 24), hole = a > 0.86 ? 0.5 : 1; return [(a * 0.32 + g * 0.18 + f * 0.6) * hole, (0.62 + a * 0.2 + g * 0.16 + f * 0.3) * (0.55 + 0.45 * hole), 0.75]; },
      10: (x, y) => { const f = fbm(x, y, 5, 24), c = Math.abs(fbm(x, y, 6, 25) - 0.5) < 0.015 ? 1 : 0; return [f * 0.25 - c * 0.15, 0.88 + f * 0.16 + c * 0.25, 0.14 + c * 0.4 + f * 0.12]; },
      11: (x, y) => { const [e, id] = stones(x, y, 11, 26), f = fbm(x, y, 16, 27); return [e * 0.9 + id * 0.3 + f * 0.2, (0.7 + id * 0.35 + f * 0.15) * (0.5 + 0.5 * e), 0.75]; },
      12: (x, y) => { const f = fbm(x, y, 12, 28), [e, id] = stones(x, y, 18, 29), p = id > 0.82 ? e : 0; return [f * 0.9 + p * 0.5, 0.66 + f * 0.5 + p * 0.35, 0.92]; },
      13: (x, y) => { const f = fbm(x, y, 4, 30); return [f * 2.2 + wave(x * 4, y * 4, 16, 31) * 0.25, 1, 0.1]; },
    };
    for (let k = 0; k < SKINS; k++) {
      const all = new Float32Array(N * N * 3), out = new Uint8Array(N * N * 4), deep = k === 13 ? 2.2 : 2.6; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) all.set(makers[k]((x + 0.5) / 32, (y + 0.5) / 32), (y * N + x) * 3);
      const h = (x, y) => all[(mod(y, N) * N + mod(x, N)) * 3];
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, near = (h(x - 2, y) + h(x + 2, y) + h(x, y - 2) + h(x, y + 2)) / 4, low = clamp(1 - (near - h(x, y)) * 0.9); out.set([(h(x - 1, y) - h(x + 1, y)) * deep, (h(x, y - 1) - h(x, y + 1)) * deep].map((s) => clamp(s * 0.5 + 0.5) * 255).concat(clamp(all[i * 3 + 1] * (0.55 + 0.45 * low) * 0.5) * 255, clamp(all[i * 3 + 2]) * 255), i * 4); }
      postMessage(out, [out.buffer]);
    }
  }
  async function skins() {
    const N = 128, tex = gl.createTexture(), from = URL.createObjectURL(new Blob([`(${paintSkins})(${SKINS})`], { type: 'text/javascript' })), worker = new Worker(from), all = [];
    await new Promise((r, x) => { worker.onmessage = ({ data }) => { all.push(data); if (all.length === SKINS) r(); }; worker.onerror = () => x(new Error('the materials could not be painted')); }); worker.terminate(); URL.revokeObjectURL(from);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 8, gl.RGBA8, N, N, SKINS); all.forEach((out, k) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, k, N, N, 1, gl.RGBA, gl.UNSIGNED_BYTE, out));
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const slant = gl.getExtension('EXT_texture_filter_anisotropic'); if (slant) gl.texParameteri(gl.TEXTURE_2D_ARRAY, slant.TEXTURE_MAX_ANISOTROPY_EXT, 4); put(UNIT.skin, tex, gl.TEXTURE_2D_ARRAY);
  }

  /* ---------- pictures kept on the graphics card ---------- */
  const UNIT = { deep: 1, shadow: 2, boats: 3, open: 4, mirror: 5, bloom: 6, haze: 7, old: 8, lamps: 9, skin: 10, nook: 11 };
  const put = (unit, tex, kind = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(kind, tex); gl.activeTexture(gl.TEXTURE0); };
  const surface = (w, h, kind = gl.RGBA8) => {
    const s = { w, h, to: gl.createFramebuffer(), pic: gl.createTexture() }, deep = kind === gl.DEPTH_COMPONENT24; gl.bindTexture(gl.TEXTURE_2D, s.pic); gl.texStorage2D(gl.TEXTURE_2D, 1, kind, w, h);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE); for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);
    if (deep) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, s.to); gl.framebufferTexture2D(gl.FRAMEBUFFER, deep ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s.pic, 0);
    if (deep) { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); return s;
  };
  const drop = (s) => { if (!s) return; gl.deleteFramebuffer(s.to); gl.deleteTexture(s.pic); if (s.deep) gl.deleteTexture(s.deep); };
  let shadow, boatShadow, mirror, mirrorNow, chain = [], haze = [], nook = [], old = null, soft4 = null, size = '', blend = 1, faded = 0, trim = null, turnOf = 0, turning = false, spots;
  let scale = 1, k = 1, tick = 16.7; // while the ring turns, the picture may be drawn a little smaller: k is what is used now
  function sheetsFor(w, h) {
    if (size === `${w} ${h}`) return; size = `${w} ${h}`;
    [mirror, mirrorNow, ...chain, ...haze, ...nook].forEach(drop); if (soft4) { gl.deleteFramebuffer(soft4.to); soft4.parts.forEach((r) => gl.deleteRenderbuffer(r)); soft4 = null; }
    const at = (n) => [Math.ceil(w / n), Math.ceil(h / n)], third = at(3), pair = { w: third[0], h: third[1] }; mirror = Object.assign(sheet(...third), pair); mirrorNow = Object.assign(sheet(...third), pair);
    chain = [4, 8, 16, 32, 64].map((n) => surface(...at(n))); haze = [0, 1].map(() => surface(...at(4))); nook = [0, 1].map(() => surface(...third));
    if (w * h < 6e6) { // the still picture is painted once, so its edges can be done properly: four points for each pixel
      const [a, b] = [gl.RGBA8, gl.DEPTH24_STENCIL8].map((kind) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 4, kind, w, h); return r; });
      soft4 = { to: gl.createFramebuffer(), parts: [a, b] }; gl.bindFramebuffer(gl.FRAMEBUFFER, soft4.to); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, a); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, b); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
  }
  /** The light that was traced beforehand, and the pieces on the walls. */
  function lightBox({ info: { size: [w, h, d] }, data }) {
    const cells = w * h * d;
    for (const [name, n] of [['open', 4], ['lamps', 3]]) {
      const out = new Uint8Array(cells * 4); for (let j = 0; j < n; j++) for (let i = 0, x = 0; i < cells; i++) { x = x + data[name][j * cells + i] & 255; out[i * 4 + j] = x; }
      const t = gl.createTexture(); put(UNIT[name], t, gl.TEXTURE_3D); gl.activeTexture(gl.TEXTURE0 + UNIT[name]); gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, w, h, d, 0, gl.RGBA, gl.UNSIGNED_BYTE, out);
      for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_3D, f, gl.LINEAR); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_R, gl.REPEAT); gl.activeTexture(gl.TEXTURE0);
    }
    const list = data.trim, vao = gl.createVertexArray(), starts = [0], n = list.length / 8; for (let c = 1; c <= U / CHUNK; c++) { let i = starts[c - 1]; while (i < n && list[i * 8] < c * CHUNK) i++; starts.push(i); }
    gl.bindVertexArray(order); const index = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING); gl.bindVertexArray(vao); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index); const buf = buffer(gl.ARRAY_BUFFER, list); attr(3, 4, gl.FLOAT, false, 32, 0, 1); attr(4, 4, gl.FLOAT, false, 32, 16, 1); gl.bindVertexArray(null); trim = { vao, buf, starts };
  }

  /* ---------- drawing ---------- */
  const near = (from, to) => { const N = parts[0].groups.length, first = Math.floor(view.u / CHUNK), list = []; for (let j = from / CHUNK; j < to / CHUNK; j++) { const g = parts[0].groups[mod(first + j, N)]; list.push([g.start, g.count.reduce((a, n, f) => a + (f === 6 ? 0 : n), 0)]); } return list; }; // whole stretches of land, without the water
  function blocks(list) { gl.bindVertexArray(order); gl.bindTexture(gl.TEXTURE_2D, parts[0].tex); for (const [at, n] of list) gl.drawElements(gl.TRIANGLES, n * 6, gl.UNSIGNED_INT, at * 24); }
  function things(u, reach, ahead, small = true) { gl.uniform1f(u.around, U); gl.uniform1f(u.drift, 0); gl.uniform1f(u.cloud, 0); gl.uniform1f(u.reach, 1000); for (const c of clones) if (c.solid) { const d = mod(c.u - view.u + 60, U) - 60; if (d > -45 && d < ahead) some(c, 0, 1); } gl.uniform1f(u.reach, reach); if (rich && small) for (const c of clones) if (c.starts) for (const [a, b] of around(c)) some(c, a, b - a); }
  function walls(from, to) { const N = U / CHUNK, first = Math.floor(view.u / CHUNK); let a = mod(first + from / CHUNK, N), left = (to - from) / CHUNK; gl.bindVertexArray(trim.vao); gl.bindBuffer(gl.ARRAY_BUFFER, trim.buf); while (left > 0) { const b = Math.min(N, a + left), i = trim.starts[a], n = trim.starts[b] - i; if (n) { gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 32, i * 32); gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 32, i * 32 + 16); gl.drawElementsInstanced(gl.TRIANGLES, 36, gl.UNSIGNED_INT, 0, n); } left -= b - a; a = 0; } }
  const crowdOf = () => { if (!cubes) return; gl.bindVertexArray(moving); gl.bindBuffer(gl.ARRAY_BUFFER, liveBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, live, 0, cubes * 8); gl.drawElementsInstanced(gl.TRIANGLES, 36, gl.UNSIGNED_INT, 0, cubes); };
  const into = (s) => { gl.bindFramebuffer(gl.FRAMEBUFFER, s ? s.to || s : null); gl.viewport(0, 0, s?.w || canvas.width, s?.h || canvas.height); };
  const seenFrom = (q) => { gl.useProgram(q.p); gl.uniform4fv(q.u['map[0]'], map2); gl.uniform1f(q.u.ring, U); return q.u; };
  function sunMap() {
    const [l, v, h] = mood.sun, a = -l / h, b = -v / h, at = Math.floor(view.u / CHUNK) * CHUNK, x0 = -14 + Math.min(0, a * 46), x1 = LIT + 12 + Math.max(0, a * 46), y0 = Math.min(0, b * 46) - 1, y1 = V + Math.max(0, b * 46) + 1; // what stands above 46 blocks only throws its shadow at the edge
    map2.set([a, b, at, 0, x0, 1 / (x1 - x0), y0, 1 / (y1 - y0)]);
    into(shadow); gl.clear(gl.DEPTH_BUFFER_BIT); let u = seenFrom(dim.land); gl.uniform1f(u.scale, 1); blocks(near(a < -0.3 ? -20 : -50, 120)); // where the sun stands decides what can throw a shadow into view
    u = seenFrom(dim.life); gl.uniform4fv(u.cam, view.cam); gl.uniform1f(u.R, R); gl.uniform1f(u.time, 0); things(u, 64, 120); seenFrom(dim.crowd); walls(-20, 100);
  }
  /** Things that move: their shadows on the water, and their reflection over the still one. */
  function ripples(use) {
    into(boatShadow); gl.clear(gl.DEPTH_BUFFER_BIT); seenFrom(dim.crowd); crowdOf();
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, mirror.to); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, mirrorNow.to); gl.blitFramebuffer(0, 0, mirror.w, mirror.h, 0, 0, mirror.w, mirror.h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    into(mirrorNow); use(wet.crowd); crowdOf();
  }
  function step(q, to, pic, w, h, more) { into(to); gl.useProgram(q.p); gl.bindTexture(gl.TEXTURE_2D, pic); const { u } = q; gl.uniform2f(u.px, 1 / w, 1 / h); gl.uniform2f(u.part, k, k); if (u['mood[0]']) gl.uniform4fv(u['mood[0]'], lamp5); more?.(u); gl.drawArrays(gl.TRIANGLES, 0, 3); }

  const api = {
    kit, cap: 1.5, fading: () => blend < 1, sheets: sheetsFor, plants() {},
    bind(u) { if (u['mood[0]']) gl.uniform4fv(u['mood[0]'], lamp5); if (u['map[0]']) { gl.uniform4fv(u['map[0]'], map2); gl.uniform1f(u.ring, U); } if (u.px) gl.uniform2f(u.px, 1 / (canvas.width * k), 1 / (canvas.height * k)); if (u.spots) gl.uniform4fv(u.spots, spots); },
    /** Before the picture itself: shadows and reflections. While the ring turns, shadows, reflections and glow take turns, one for each picture. */
    light(use, day, moves) {
      k = moves ? scale : 1; setMood(); turning = moves; if (moves) turnOf = (turnOf + 1) % 3; if (!moves || turnOf === 0) sunMap();
      gl.clearColor(0, 0, 0, 0); if (!moves || turnOf === 1 || trial) { into(mirror); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.frontFace(gl.CCW); gl.enable(gl.CULL_FACE); // mirrored, so the corners turn the other way
      use(wet.land); gl.uniform1f(wet.land.u.scale, 1); blocks(near(-10, 80)); use(wet.life); things(wet.life.u, 50, 90, !moves); use(wet.crowd); walls(0, 50); gl.disable(gl.CULL_FACE); gl.frontFace(gl.CW);
      { const { p, u } = wet.halo; gl.useProgram(p); gl.uniform4fv(u.cam, view.cam); gl.uniform4fv(u.lens, view.lens); gl.uniform1f(u.R, R); gl.uniform1f(u.time, 0); gl.uniform1f(u.around, U); gl.uniform1f(u.night, day.stars); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.bindVertexArray(halos); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, halos.count); gl.depthMask(true); gl.disable(gl.BLEND); }
      ripples(use); } put(UNIT.mirror, mirrorNow.pic); into(paper); gl.viewport(0, 0, Math.round(canvas.width * k), Math.round(canvas.height * k));
    },
    ripple(use) { ripples(use); into(null); },
    walls(use) { use(kit.crowd); gl.enable(gl.CULL_FACE); walls(-10, 140); gl.disable(gl.CULL_FACE); },
    holder: () => (soft4 ? soft4.to : base.to),
    held() { if (!soft4) return; const w = canvas.width, h = canvas.height; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, soft4.to); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, base.to); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, base.to); },
    /** Falling leaves over the forest, the river and the village. */
    extras(t, close) {
      for (const [stop, colours] of [[0, [C.leaf2, C.moss, C.leaf]], [1, [C.leaf, C.meadow, C.gold]], [2, [C.leaf, C.leaf2, C.red]]]) if (close(stop)) for (let i = 0; i < 26; i++) {
        const x = stop * STEP + 6 + hash(i, 62) * 70; if (x - view.u < 18) continue; // not in your face
        const z = 46 - mod(t * (1.5 + hash(i, 63) * 1.3) + hash(i, 61) * 46, 46), a = t * (1.2 + hash(i, 64)) + i; cube(x + Math.sin(a) * 1.6, 3 + hash(i, 65) * 46 + Math.cos(a * 0.8) * 1.2, z, 0.12 + 0.3 * Math.abs(Math.cos(a * 1.7)), colours[i % 3], 0.42, 0.1 + 0.22 * Math.abs(Math.sin(a * 1.7)));
      }
    },
    /** Too slow while the ring turns? Draw a little smaller first. Says false when that is no longer enough. */
    lighter() { if (scale <= 0.55) return false; scale = Math.max(0.55, scale - 0.1); return true; },
    /** After the picture: dark corners, light in the air, bloom, smooth edges. */
    finish(day, to) {
      const w = canvas.width, h = canvas.height, sees = (u) => { gl.uniform4fv(u.cam, view.cam); gl.uniform4fv(u.lens, view.lens); gl.uniform1f(u.R, R); if (u['map[0]']) gl.uniform4fv(u['map[0]'], map2); gl.uniform1f(u.ring, U); }; gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(null); put(UNIT.deep, paper.deep);
      step(post.nook, nook[0], paper.pic, nook[0].w, nook[0].h, sees); step(post.ease, nook[1], nook[0].pic, nook[0].w, nook[0].h);
      if (!turning || turnOf === 2) {
      step(post.air, haze[0], paper.pic, w, h, sees); step(post.blur, haze[1], haze[0].pic, haze[0].w, haze[0].h);
      step(post.shine, chain[0], paper.pic, w, h); for (let i = 1; i < chain.length; i++) step(post.blur, chain[i], chain[i - 1].pic, chain[i - 1].w, chain[i - 1].h);
      gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 0.62); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); for (let i = chain.length - 1; i > 0; i--) step(post.blur, chain[i - 1], chain[i].pic, chain[i].w * 2, chain[i].h * 2); gl.disable(gl.BLEND); } // back up, each size over the next
      if (blend < 1) { const now = performance.now(); blend = Math.min(1, blend + Math.min(50, now - faded) / 1400); faded = now; }
      put(UNIT.bloom, chain[0].pic); put(UNIT.haze, haze[1].pic); put(UNIT.nook, nook[1].pic); step(post.last, to || trial ? { to: to || trial, w, h } : null, paper.pic, w, h, (u) => gl.uniform1f(u.blend, blend)); gl.enable(gl.DEPTH_TEST); gl.viewport(0, 0, w, h);
    },
  };

  /* ---------- may this computer have it? ---------- */
  let trial = null; const calm = () => boot.on || !moved && !deploy && !document.hidden && canvas.style.opacity === '1' && !$('dialog[open]');
  /** Draw n ultra pictures out of sight, and give the milliseconds each one took. */
  async function time(n, warm = false, after) {
    const t = performance.now(), day = aim();
    try { gear(true); sheetsFor(canvas.width, canvas.height); trial = base.to; for (let i = 0; i < n; i++) draw(day, true); if (warm) draw(day, false); } finally { trial = null; gear(false); after?.(); }
    await done(); return (performance.now() - t) / n;
  }
  /** The driver finishes a program again when it meets the real sheets: one program per picture, so that the page never stops for long. */
  async function warm() {
    const known = new Set(), draws = ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced'];
    for (const q of [...Object.values(kit), null]) {
      while (!calm()) await pause(150);
      if (q) known.add(q.p); let now = null;
      if (q) { gl.useProgram = (p) => { now = p; WebGL2RenderingContext.prototype.useProgram.call(gl, p); }; for (const f of draws) gl[f] = (...a) => { if (known.has(now)) WebGL2RenderingContext.prototype[f].apply(gl, a); }; }
      await time(1, true, () => { delete gl.useProgram; for (const f of draws) delete gl[f]; });
      boot.step(boot.p + 0.03); await breath(60);
    }
  }
  async function climb() {
    const file = fetch(home.replace('ring.js', 'ultra.bin')).then((r) => { if (!r.ok) throw new Error(`ultra.bin: ${r.status}`); return r.blob(); });
    const spare = surface(1, 1, gl.DEPTH_COMPONENT24), total = groups.reduce((n, g) => n + Object.keys(g).length, 0), painted = skins(); let made = 0; painted.catch(() => {});
    for (const g of groups) for (const name in g) { // one program at a time, with a breath in between, so that the page never stops
      while (!calm()) await pause(150);
      const q = g[name] = program(...g[name]); await done(); ready(q); gl.useProgram(q.p); for (const [n, unit] of Object.entries(UNIT)) if (q.u[n]) gl.uniform1i(q.u[n], unit);
      gl.bindVertexArray(null); gl.bindTexture(gl.TEXTURE_2D, q.u.sides ? parts[0].tex : null); put(UNIT.deep, null); if (g === dim) into(spare); else { gl.bindFramebuffer(gl.FRAMEBUFFER, base.to); gl.viewport(0, 0, 1, 1); } gl.drawArrays(gl.TRIANGLES, 0, 3); held = ''; await done(); boot.step(0.2 + 0.5 * ++made / total); await breath(40); // the driver only finishes a program when it is first used
    }
    const pal = new Float32Array(256), kinds = new Int32Array(64); world.pal.forEach(([r, g, b, glow], i) => pal.set([r / 255, g / 255, b / 255, glow], i * 4)); spots = [BU, spot(2), spot(6), C.green];
    [[1, 'grass moss meadow wheat night night2 dusk dusk2'], [2, 'rock rock2'], [3, 'wood trunk'], [4, 'sand sand2 snow snow2'], [5, 'metal metal2'], [6, 'brick'], [7, 'stone stone2 dark dark2'], [8, 'red blue green gold violet'], [9, 'pine pine2 leaf leaf2'], [10, 'ice'], [11, 'path path2'], [12, 'dirt']].forEach(([n, names]) => names.split(' ').forEach((c) => { kinds[C[c]] = n; }));
    for (const q of [kit.land, kit.water, wet.land]) { gl.useProgram(q.p); gl.uniform4fv(q.u['pal[0]'], pal); if (q.u['kinds[0]']) gl.uniform1iv(q.u['kinds[0]'], kinds); }
    shadow = surface(3072, 1536, gl.DEPTH_COMPONENT24); boatShadow = surface(1536, 768, gl.DEPTH_COMPONENT24); put(UNIT.shadow, shadow.pic); put(UNIT.boats, boatShadow.pic); await painted;
    const box = unpack(await new Response((await file).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); await pause(20); lightBox(box);
    { const t = []; let last = await new Promise(requestAnimationFrame); for (let i = 0; i < 12; i++) { const now = await new Promise(requestAnimationFrame); t.push(now - last); last = now; } tick = t.sort((a, b) => a - b)[4]; } // the rhythm of the screen
    for (let quiet = 0; quiet < 4 && !boot.on;) { await pause(200); quiet = calm() ? quiet + 1 : 0; }
    if (wish !== 'ultra' && (sharp < 1 || !rich)) return; // already struggling
    const beat = Math.min(tick, 16.7); await warm(); // full size, then small: what is left at any size, and what grows with it
    let full = 1e3, small = 1e3; await time(4); for (let i = 0; i < 4; i++) { scale = 1; full = Math.min(full, await time(4)); scale = 0.6; small = Math.min(small, await time(4)); await breath(30); } // in turns, since the clock of the graphics chip rises and falls
    /* this first place is the lightest one: others take up to 1.7 times as long */ const grows = Math.max(full * 0.25, (full - small) / 0.64); canvas.dataset.cost = `${full.toFixed(1)} ${small.toFixed(1)}`;
    if (wish !== 'ultra' && small > beat * 0.55) { scale = 1; return; } // scrolling would not be smooth
    scale = Math.max(0.6, Math.min(full < 3 ? 1 : 0.7, Math.sqrt(Math.max(0, beat * 0.3 - full + grows) / grows))); if (full < 4) api.cap = 2; canvas.dataset.cost += ` scale ${scale.toFixed(2)}`; while (!calm()) await pause(200);
    if (boot.on) { level(true); draw(aim(), false); await done(); return; } // nobody has seen the normal picture yet
    requestAnimationFrame(() => { // keep the picture that is there, then fade away from it
      if (!held) draw(aim(), false); old = surface(canvas.width, canvas.height); smooth(aim(), old.to); put(UNIT.old, old.pic);
      blend = 0; faded = performance.now(); try { level(true); draw(aim(), false); } catch (e) { level(false); console.error('Ultra stays off:', e); } stir();
      const tidy = () => { if (blend < 1) return setTimeout(tidy, 500); put(UNIT.old, null); drop(old); old = null; }; setTimeout(tidy, 2000);
    });
  }
  climb().catch((e) => console.error('Ultra stays off:', e)).finally(() => boot.done());
  return api;
})();
