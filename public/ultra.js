/* The level above "Max", for computers with power to spare: real sun shadows, reflections in the river, coloured lamplight, light in the air, a soft bloom, finer blocks and twice the plants.
 * ring.js asks for this file once the page has settled. The world starts on Max; a few ultra pictures are timed out of sight, and only if they are easy does the world fade up to them. */
ultra = (() => {
  const SURF = SEA + 1, WIDE = 188, HIGH = V + 0.625 * H + 2, LIT = 126; // the shadow map: how much it covers, and how far ahead it is used
  const text = (n) => n.toFixed(4);

  /* ---------- shaders ---------- */
  /** The sun shines along (0.55, 0.5, -0.8). Seen from the sun, the point (u, v, h) sits at (u + 0.6875 h, v + 0.625 h), and what is higher comes first. */
  const FROM_SUN = `
uniform float from, ring;
vec3 fromSun(vec3 p) { float d = mod(p.x - from + ring * 0.5, ring) - ring * 0.5; return vec3((d + 0.6875 * p.z + 14.0) / ${text(WIDE)}, (p.y + 0.625 * p.z + 1.0) / ${text(HIGH)}, 1.0 - p.z / ${text(H)}); }`;
  const SHADE_VS = {
    land: `${SIDE} ${FROM_SUN} void main() { vec3 p, base; float shine, ao, sunny, lamp; int f; side(p, base, shine, ao, sunny, lamp, f); gl_Position = vec4(fromSun(p) * 2.0 - 1.0, 1); }`,
    life: `${LIFE_VS.replace('out vec3 col;', '').split('vec3 w = place(b)')[0].replace('void main', `${FROM_SUN}\nvoid main`)} gl_Position = vec4(fromSun(b) * 2.0 - 1.0, 1); }`,
    crowd: `in vec4 i0, i1; ${CORNERS} ${FROM_SUN} void main() { vec3 k = vec3(CORNER[gl_VertexID]); gl_Position = vec4(fromSun(i0.xyz + (k - vec3(0.5, 0.5, 0)) * vec3(i1.x, i0.w, i1.y)) * 2.0 - 1.0, 1); }`,
  };
  const NOTHING_FS = 'void main() {}';
  const SUNLIGHT = `
precision highp sampler2DShadow; uniform sampler2DShadow shadow; ${FROM_SUN}
float sunlight(vec3 p, float baked, float dist) { // 1 in the sun, 0 in the shade; far away, the shadows of the normal picture take over
  if (dist > ${text(LIT)}) return baked;
  vec3 q = fromSun(p); vec2 t = 0.8 / vec2(textureSize(shadow, 0));
  float s = 0.25 * (texture(shadow, q + vec3(t.x, t.y * 0.4, 0)) + texture(shadow, q + vec3(-t.x * 0.4, t.y, 0)) + texture(shadow, q + vec3(-t.x, -t.y * 0.4, 0)) + texture(shadow, q + vec3(t.x * 0.4, -t.y, 0)));
  return mix(s, baked, smoothstep(${text(LIT - 24)}, ${text(LIT)}, dist));
}`;
  const LAMPS = `
precision highp sampler3D; uniform sampler3D lamps;
vec3 lampAt(vec3 p) { return texture(lamps, p.zyx / vec3(${text(H)}, ${text(V)}, ring)).rgb * 2.0; }
vec3 lit(vec3 base, float ao, float sunny, vec3 lamp) {
  vec3 col = base * (amb * ao * 0.95 + sun * sunny * 0.6 * (0.55 + 0.45 * ao));
  col = mix(vec3(dot(col, vec3(0.3, 0.59, 0.11))), col, 0.88);
  return col + (base * 0.92 + 0.08) * lamp * (0.1 + 1.25 * glow) * (0.5 + 0.5 * ao);
}`;
  const OUT = 'out vec3 vp, vw, base; out vec4 how; flat out ivec2 what;'; // how: corner shading, how much the side faces the sun, own light, baked shadow · what: side, material
  const VS = {
    land: `${OUT} uniform int kinds[64]; ${BEND} ${SIDE}
void main() {
  float shine, ao, sunny, lamp; int f, q = gl_VertexID >> 2; side(vp, base, shine, ao, sunny, lamp, f); vw = place(vp); gl_Position = screen(look(vw));
  how = vec4(ao, SUNNY[f], shine, step(0.001, sunny)); what = ivec2(f, kinds[int(texelFetch(sides, ivec2(q & 1023, q >> 10), 0).y) & 63]);
}`,
    life: `${LIFE_VS.replace('out vec3 col;', OUT).split('vec3 w = place(b)')[0]}
  vp = b; vw = place(b); gl_Position = screen(look(vw)); bool tinted = c.a > 0.9; base = tinted ? i1.rgb : c.rgb;
  how = vec4(l.x * 1.275, l.y, tinted ? i2.w : step(0.3, c.a), i2.y); what = ivec2(-1, cloud > 0.5 ? 9 : 0);
}`,
    crowd: `in vec4 i0, i1; ${OUT} ${BEND} ${CORNERS}
void main() {
  int f = gl_VertexID >> 2, c = int(i1.z); vec3 k = vec3(CORNER[gl_VertexID]); vp = i0.xyz + (k - vec3(0.5, 0.5, 0)) * vec3(i1.x, i0.w, i1.y); vw = place(vp); gl_Position = screen(look(vw));
  base = vec3(c >> 16, c >> 8 & 255, c & 255) / 255.0; how = vec4(f == 4 ? 1.0 : 0.784, SUNNY[f], i1.w, 1); what = ivec2(-1, 0);
}`,
  };
  /** Every material gets its own fine grain, 16 × 16 to a block, up close. */
  const DETAIL = `
float detail(vec3 p, int f, int kind, float dist) {
  float close = smoothstep(48.0, 16.0, dist); if (close <= 0.0) return 1.0;
  vec2 q = f < 2 ? p.yz : f < 4 ? p.xz : p.xy, t = floor(q * 16.0), k = fract(q), e = min(k, 1.0 - k); float deep = floor((f < 2 ? p.x : f < 4 ? p.y : p.z) + 0.5) + float(f) * 7.0, rim = min(e.x, e.y);
  float g = (rnd(vec3(t, deep)) - 0.5) * 0.09;
  if (kind == 1) g += (rnd(vec3(t.x, floor(t.y / 3.0), deep + 3.0)) - 0.5) * 0.17; // blades
  else if (kind == 2) g += 0.05 * step(rim, 0.0625) - 0.13 * step(0.88, rnd(vec3(floor(q * vec2(6, 8)), deep + 5.0))); // chips in the stone
  else if (kind == 3) g += (rnd(vec3(floor(q.x * 3.0), t.y, deep)) - 0.5) * 0.14 - 0.17 * step(fract(q.y * 4.0), 0.25) * step(0.3, rnd(vec3(floor(q.x * 2.0), floor(q.y * 4.0), deep))); // planks
  else if (kind == 4) g += 0.16 * step(0.985, rnd(vec3(t, deep + 9.0))); // glitter
  else if (kind == 5) g += 0.09 * step(rim, 0.0625) + 0.13 * step(max(abs(e.x - 0.156), abs(e.y - 0.156)), 0.0313); // plates and rivets
  else if (kind == 6) { float row = floor(q.y * 4.0); g -= 0.18 * max(step(fract(q.y * 4.0), 0.25), step(fract(q.x * 2.0 + row * 0.5), 0.125)); } // bricks
  return 1.0 + g * close;
}`;
  const SOLID_FS = `
in vec3 vp, vw, base; in vec4 how; flat in ivec2 what; out vec4 o; ${LIGHT.replace(/vec3 lit[\s\S]*?\n}\n/, '')} ${SUNLIGHT} ${LAMPS} ${GRAIN} ${DETAIL}
void main() {
  float dist = length(vw), s = how.w; int f = what.x; vec3 n = f < 0 ? vec3(0) : f < 2 ? vec3(1 - 2 * f, 0, 0) : f < 4 ? vec3(0, 5 - 2 * f, 0) : vec3(0, 0, 9 - 2 * f), b = base, turn = f < 0 ? normalize(cross(dFdx(vp), dFdy(vp)) + 1e-9) : n; if (dot(turn, vec3(-0.55, -0.5, 0.8)) < 0.0) turn = -turn; // which way the side faces, so that it cannot shade itself
  if (what.y != 9 && how.y > 0.0) s = sunlight(vp + turn * 0.14 + vec3(0, 0, 0.1), s, dist);
  if (f >= 0 && how.z < 0.5) b *= grain(vp, f, smoothstep(110.0, 40.0, dist)) * detail(vp, f, what.y, dist);
  vec3 col = lit(b, how.x, how.y * s, lampAt(vp + n * 0.8)), paint, air; if (what.y == 9) col = mix(col, sky(vw.y / dist, top, low), 0.62);
  shade(col, b, how.x, how.z, vw, paint, air); o = vec4(paint + air, how.z * (0.3 + 0.7 * glow)); // the last number is what the bloom takes
}`;
  const WET_FS = `
in vec3 vp, vw, base; in vec4 how; flat in ivec2 what; out vec4 o; uniform vec4 cam; uniform vec2 px; uniform float R, time; uniform sampler2D mirror; precision highp sampler2DShadow; uniform sampler2DShadow boats;
${LIGHT.replace(/vec3 lit[\s\S]*?\n}\n/, '')} ${SUNLIGHT} ${LAMPS} ${GRAIN}
void main() {
  float dist = length(vw), a = (vp.x - cam.x) / R; vec3 v = vw / dist, n = vec3(0, cos(a), sin(a));
  float s = sunlight(vp + vec3(0, 0, 0.1), how.w, dist); if (dist < ${text(LIT)}) s *= texture(boats, fromSun(vp + vec3(0, 0, 0.1)));
  float h = rnd(vec3(floor(vec2(vp.x * 1.5, vp.y * 3.0)), 3)), wave = sin(time * 1.5 + h * 6.28 + vp.x * 0.7), fine = sin(vp.x * 2.3 + time * 1.1 + sin(vp.y * 1.7 + time * 0.6) * 1.5);
  vec3 lamp = lampAt(vp + vec3(0, 0, 1)), c = lit(base * grain(vp, 4, smoothstep(95.0, 35.0, dist)), how.x, s, lamp), m = reflect(v, normalize(n + vec3(0.05 * wave, 0, 0.07 * wave)));
  float edge = pow(1.0 - clamp(dot(-v, n), 0.0, 1.0), 2.5);
  vec2 q = gl_FragCoord.xy * px + vec2(0.0035 * wave + 0.002 * fine, 0.007 * wave + 0.004 * fine) * min(1.0, 34.0 / dist);
  vec4 r = texture(mirror, q) * smoothstep(125.0, 95.0, dist); // the world upside down, or the sky where there is nothing
  vec3 seen = r.rgb * mix(vec3(1), base * 1.5, 0.55); // what it mirrors takes the colour of the water
  c = mix(c, sky(m.y, top, low) * 1.04 * (1.0 - r.a) + seen, 0.22 + 0.55 * edge);
  float crest = step(0.93, rnd(vec3(floor(vec2(vp.x * 2.0 - time * 1.4, vp.y * 4.0)), 5))) * smoothstep(120.0, 30.0, dist) * (0.35 + 0.65 * wave * wave);
  c += (sun * 0.3 * (0.4 + 0.6 * s) + 0.1 + lamp * 0.5 * glow) * crest;
  o = vec4(mix(c, sky(v.y, top, low), haze(dist)), 0);
}`;
  /** The same world, mirrored by the water. What lies under the surface is left out. */
  const flip = (s) => s.replace('vec3 place(vec3 p) {', `vec3 place(vec3 p) { p.z = ${text(2 * SURF)} - p.z;`);
  const FLIP_FS = LAND_FS.replace('void main() {', `void main() { if (vp.z < ${text(SURF - 0.02)}) discard;`);
  const FULL_VS = 'out vec2 q; void main() { q = vec2(gl_VertexID == 1 ? 2 : 0, gl_VertexID == 2 ? 2 : 0); gl_Position = vec4(q * 2.0 - 1.0, 0, 1); }';
  /** How much of the air between the eye and each point is in the sun. */
  const AIR_FS = `
in vec2 q; out vec4 o; uniform sampler2D deep; uniform vec4 cam, lens; uniform float R; precision highp sampler2DShadow; uniform sampler2DShadow shadow; ${FROM_SUN}
void main() {
  float z = min(1.0 / (1.002 - (texture(deep, q).r * 2.0 - 1.0)), 118.0), s = sin(cam.w), k = cos(cam.w); vec3 e = vec3((q * 2.0 - 1.0 - lens.zw) / lens.xy, -1), d = vec3(e.x, k * e.y - s * e.z, s * e.y + k * e.z);
  ivec2 i = ivec2(gl_FragCoord.xy) & 3; float jump = (float((i.x * 5 + i.y * 7 + (i.x ^ i.y) * 3) & 15) + 0.5) / 16.0, sum = 0.0, all = 0.0;
  for (int n = 0; n < 16; n++) {
    float x = (float(n) + jump) / 16.0, t = z * x * x + 1.0, w = x * exp(-t / 90.0); vec3 p = d * min(t, z); float y = p.y + cam.z - R, r = length(vec2(y, p.z));
    vec3 at = vec3(cam.x + atan(-p.z, -y) * R, p.x + cam.y, R - r); sum += w * (at.z > ${text(H)} ? 1.0 : texture(shadow, fromSun(at))); all += w;
  }
  o = vec4(sum / all, 0, 0, 1);
}`;
  const BLUR_FS = `in vec2 q; out vec4 o; uniform sampler2D pic; uniform vec2 px; void main() { o = 0.25 * (texture(pic, q + px * vec2(1, 1)) + texture(pic, q + px * vec2(-1, 1)) + texture(pic, q + px * vec2(1, -1)) + texture(pic, q + px * vec2(-1, -1))); }`;
  const SHINE_FS = `in vec2 q; out vec4 o; uniform sampler2D pic; uniform vec2 px; vec3 get(vec2 d) { vec4 c = texture(pic, q + px * d); return c.rgb * c.a; } void main() { o = vec4(0.25 * (get(vec2(1, 1)) + get(vec2(-1, 1)) + get(vec2(1, -1)) + get(vec2(-1, -1))), 1); }`;
  /** Smooth edges as before, then the light in the air and the bloom, and the fade from the picture that was there. */
  const LAST_FS = `
${EDGES_FS.replace('out vec4 o;', 'in vec2 q; out vec4 o; uniform sampler2D bloom, air, old; uniform vec3 sun; uniform float shafts, blend;').replace('void main() {', 'vec3 smoothed() {').replace('{ o = vec4(here, 1); return; }', 'return here;').replace(/o = vec4\(l < lo \|\| l > hi \? near : wide, 1\);/, 'return l < lo || l > hi ? near : wide;')}
void main() {
  vec3 c = smoothed(), b = texture(bloom, q).rgb; float s = texture(air, q).r - 0.9;
  c = s > 0.0 ? c + sun * s * shafts * (1.0 - c) : c * (1.0 + s * shafts * 0.75); // open air keeps its colours, shaded air is darker, and the rays show in between
  c += b * (1.0 - c * 0.6) + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0; // a touch of noise, against bands in the sky
  o = vec4(blend < 1.0 ? mix(texture(old, q).rgb, c, blend) : c, 1);
}`;

  const kit = { land: [VS.land, SOLID_FS], water: [VS.land, WET_FS], life: [VS.life, SOLID_FS], crowd: [VS.crowd, SOLID_FS], sky: [SKY_VS, SKY_FS.replace('o = vec4(col, 1);', 'o = vec4(col, 0);')] };
  const dim = { land: [SHADE_VS.land, NOTHING_FS], life: [SHADE_VS.life, NOTHING_FS], crowd: [SHADE_VS.crowd, NOTHING_FS] };
  const wet = { land: [flip(LAND_VS), FLIP_FS], life: [flip(LIFE_VS), PLAIN_FS], crowd: [flip(CUBE_VS), PLAIN_FS], halo: [flip(GLOW_VS), GLOW_FS] };
  const post = { air: [FULL_VS, AIR_FS], blur: [FULL_VS, BLUR_FS], shine: [FULL_VS, SHINE_FS], last: [FULL_VS, LAST_FS] };
  const groups = [kit, dim, wet, post];
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  /** Wait until the graphics card has done all it was given, without holding up the page. */
  async function done() { const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t = performance.now(); gl.flush(); while (gl.getSyncParameter(f, gl.SYNC_STATUS) !== gl.SIGNALED && performance.now() - t < 3000) await pause(1); gl.deleteSync(f); }

  /* ---------- pictures kept on the graphics card ---------- */
  const UNIT = { deep: 1, shadow: 2, boats: 3, lamps: 4, mirror: 5, bloom: 6, air: 7, old: 8 };
  const put = (unit, tex, kind = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(kind, tex); gl.activeTexture(gl.TEXTURE0); };
  const surface = (w, h, kind = gl.RGBA8) => {
    const s = { w, h, to: gl.createFramebuffer(), pic: gl.createTexture() }, deep = kind === gl.DEPTH_COMPONENT24; gl.bindTexture(gl.TEXTURE_2D, s.pic); gl.texStorage2D(gl.TEXTURE_2D, 1, kind, w, h);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE); for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);
    if (deep) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, s.to); gl.framebufferTexture2D(gl.FRAMEBUFFER, deep ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s.pic, 0);
    if (deep) { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); return s;
  };
  const drop = (s) => { if (!s) return; gl.deleteFramebuffer(s.to); gl.deleteTexture(s.pic); if (s.deep) gl.deleteTexture(s.deep); };
  let shadow, boatShadow, mirror, mirrorNow, chain = [], air = [], old = null, soft4 = null, size = '', center = null, blend = 1, faded = 0;
  function sheetsFor(w, h) {
    if (size === `${w} ${h}`) return; size = `${w} ${h}`;
    [mirror, mirrorNow, ...chain, ...air].forEach(drop); if (soft4) { gl.deleteFramebuffer(soft4.to); soft4.parts.forEach((r) => gl.deleteRenderbuffer(r)); soft4 = null; }
    const half = [Math.ceil(w / 2), Math.ceil(h / 2)]; mirror = Object.assign(sheet(...half), { w: half[0], h: half[1] }); mirrorNow = Object.assign(sheet(...half), { w: half[0], h: half[1] });
    chain = [4, 8, 16, 32, 64].map((k) => surface(Math.ceil(w / k), Math.ceil(h / k))); air = [0, 1].map(() => surface(Math.ceil(w / 4), Math.ceil(h / 4)));
    if (w * h < 6e6) { // the still picture is painted once, so its edges can be done properly: four points for each pixel
      const [a, b] = [gl.RGBA8, gl.DEPTH24_STENCIL8].map((kind) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 4, kind, w, h); return r; });
      soft4 = { to: gl.createFramebuffer(), parts: [a, b] }; gl.bindFramebuffer(gl.FRAMEBUFFER, soft4.to); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, a); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, b);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
  }
  /** All the lamps of the world in one small 3D picture, two blocks to a point. Light mixes smoothly between the points. */
  function lampBox() {
    const [w, h, d] = [H / 2, V / 2, U / 2], sum = new Float32Array(w * h * d * 3), g = halos.list;
    for (let i = 0; i < g.length; i += 8) {
      const [u, v, z, s, r, gr, b, power] = g.subarray(i, i + 8), far = (s < 4 ? 7 : s < 5 ? 11 : 12) / 2, top = Math.max(r, gr, b), c = [r, gr, b].map((x) => (x / top * 0.85 + 0.15) * power * (s < 4 ? 0.8 : 1)), at = [u / 2 - 0.5, v / 2 - 0.5, z / 2 - 0.5];
      for (let x = Math.ceil(at[0] - far); x <= at[0] + far; x++) for (let y = Math.max(0, Math.ceil(at[1] - far)); y <= Math.min(h - 1, at[1] + far); y++) for (let k = Math.max(0, Math.ceil(at[2] - far)); k <= Math.min(w - 1, at[2] + far); k++) {
        const l = 1 - Math.hypot(x - at[0], y - at[1], k - at[2]) / far; if (l > 0) for (let j = 0, e = ((mod(x, d) * h + y) * w + k) * 3; j < 3; j++) sum[e + j] += c[j] * l ** 1.7;
      }
    }
    const data = new Uint8Array(w * h * d * 4); for (let i = 0; i < w * h * d; i++) for (let j = 0; j < 3; j++) data[i * 4 + j] = Math.min(255, sum[i * 3 + j] * 127.5);
    const t = gl.createTexture(); put(UNIT.lamps, t, gl.TEXTURE_3D); gl.activeTexture(gl.TEXTURE0 + UNIT.lamps); gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, w, h, d, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_3D, f, gl.LINEAR); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_R, gl.REPEAT); gl.activeTexture(gl.TEXTURE0);
  }
  /** A second plant beside each one, on the same block. */
  const thick = [];
  function sow() {
    for (const k of clones) if (['grass', 'flower', 'reed', 'mushroom'].includes(k.kind)) {
      const n = k.count, list = new Uint16Array(n * 8), looks = new Uint8Array(n * 16);
      for (let i = 0; i < n; i++) {
        const at = k.list.subarray(i * 4, i * 4 + 4), as = k.looks.subarray(i * 8, i * 8 + 8), a = hash(i, 71), b = hash(i, 72), other = at.slice(), too = as.slice();
        other[0] = Math.floor(at[0] / 64) * 64 + 10 + a * 44; other[1] = Math.floor(at[1] / 64) * 64 + 10 + b * 44; other[3] = at[3] * (0.62 + 0.4 * hash(i, 73)); too[3] = (as[3] + 1 + (i & 1)) & 3; for (let j = 0; j < 3; j++) too[j] = Math.min(255, as[j] * (0.9 + 0.2 * a));
        list.set(at, i * 8); list.set(other, i * 8 + 4); looks.set(as, i * 16); looks.set(too, i * 16 + 8);
      }
      gl.bindVertexArray(null); const own = [buffer(gl.ARRAY_BUFFER, list), buffer(gl.ARRAY_BUFFER, looks)], { count, starts, own: was, some, list: l, looks: s } = k;
      const more = { count: n * 2, starts: starts.map((x) => x * 2), own, list, looks, some: k.sways ? [buffer(gl.ARRAY_BUFFER, list.byteLength, gl.DYNAMIC_DRAW), buffer(gl.ARRAY_BUFFER, looks.byteLength, gl.DYNAMIC_DRAW)] : null };
      thick.push([k, more, { count, starts, own: was, some, list: l, looks: s }]);
    }
  }

  /* ---------- drawing ---------- */
  const near = (from, to) => { const N = parts[0].groups.length, first = Math.floor(view.u / CHUNK), list = []; for (let j = from / CHUNK; j < to / CHUNK; j++) { const g = parts[0].groups[mod(first + j, N)]; list.push([g.start, g.count.reduce((a, n, f) => a + (f === 6 ? 0 : n), 0)]); } return list; }; // whole stretches of land, without the water
  function blocks(list) { gl.bindVertexArray(order); gl.bindTexture(gl.TEXTURE_2D, parts[0].tex); for (const [at, n] of list) gl.drawElements(gl.TRIANGLES, n * 6, gl.UNSIGNED_INT, at * 24); }
  function things(u, reach, ahead) { gl.uniform1f(u.around, U); gl.uniform1f(u.drift, 0); gl.uniform1f(u.cloud, 0); gl.uniform1f(u.reach, 1000); for (const k of clones) if (k.solid) { const d = mod(k.u - view.u + 60, U) - 60; if (d > -45 && d < ahead) some(k, 0, 1); } gl.uniform1f(u.reach, reach); if (rich) for (const k of clones) if (k.starts) for (const [a, b] of around(k)) some(k, a, b - a); }
  const crowdOf = () => { if (!cubes) return; gl.bindVertexArray(moving); gl.bindBuffer(gl.ARRAY_BUFFER, liveBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, live, 0, cubes * 8); gl.drawElementsInstanced(gl.TRIANGLES, 36, gl.UNSIGNED_INT, 0, cubes); };
  const into = (s) => { gl.bindFramebuffer(gl.FRAMEBUFFER, s ? s.to || s : null); gl.viewport(0, 0, s?.w || canvas.width, s?.h || canvas.height); };
  const seenFrom = (q) => { gl.useProgram(q.p); gl.uniform1f(q.u.from, center); gl.uniform1f(q.u.ring, U); return q.u; };
  /** The sun does not move, so its map only follows the camera, one stretch at a time. */
  function sunMap() {
    const at = Math.floor(view.u / CHUNK) * CHUNK; if (at === center) return; center = at;
    into(shadow); gl.clear(gl.DEPTH_BUFFER_BIT); let u = seenFrom(dim.land); gl.uniform1f(u.scale, 1); blocks(near(-60, 140));
    u = seenFrom(dim.life); gl.uniform4fv(u.cam, view.cam); gl.uniform1f(u.R, R); gl.uniform1f(u.time, 0); things(u, 130, 150);
  }
  /** Things that move: their shadows on the water, and their reflection over the still one. */
  function ripples(use) {
    into(boatShadow); gl.clear(gl.DEPTH_BUFFER_BIT); seenFrom(dim.crowd); crowdOf();
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, mirror.to); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, mirrorNow.to); gl.blitFramebuffer(0, 0, mirror.w, mirror.h, 0, 0, mirror.w, mirror.h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    into(mirrorNow); use(wet.crowd); crowdOf();
  }
  function step(q, to, pic, w, h, more) { into(to); gl.useProgram(q.p); gl.bindTexture(gl.TEXTURE_2D, pic); gl.uniform2f(q.u.px, 1 / w, 1 / h); more?.(q.u); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  const SHAFTS = [0.55, 0.26, 0.24, 0.42, 0.2, 0.6, 0.5, 0.55];

  const api = {
    kit, cap: 2, fading: () => blend < 1,
    sheets: sheetsFor,
    plants(up) { for (const [k, more, less] of thick) Object.assign(k, up ? more : less, { from: -1 }); center = null; },
    bind(u) { gl.uniform1f(u.from, center); gl.uniform1f(u.ring, U); gl.uniform2f(u.px, 1 / canvas.width, 1 / canvas.height); },
    /** Before the picture itself: shadows and reflections. */
    light(use, day) {
      sunMap();
      gl.clearColor(0, 0, 0, 0); into(mirror); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.frontFace(gl.CCW); gl.enable(gl.CULL_FACE); // mirrored, so the corners turn the other way
      use(wet.land); gl.uniform1f(wet.land.u.rich, 0); gl.uniform1f(wet.land.u.scale, 1); blocks(near(-10, 120)); use(wet.life); things(wet.life.u, 70, 130);
      gl.disable(gl.CULL_FACE); gl.frontFace(gl.CW);
      { const { p, u } = wet.halo; gl.useProgram(p); gl.uniform4fv(u.cam, view.cam); gl.uniform4fv(u.lens, view.lens); gl.uniform1f(u.R, R); gl.uniform1f(u.time, 0); gl.uniform1f(u.around, U); gl.uniform1f(u.night, day.stars); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.bindVertexArray(halos); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, halos.count); gl.depthMask(true); gl.disable(gl.BLEND); }
      ripples(use); put(UNIT.mirror, mirrorNow.pic); into(paper);
    },
    ripple(use) { ripples(use); into(null); },
    holder: () => (soft4 ? soft4.to : base.to),
    held() { if (!soft4) return; const w = canvas.width, h = canvas.height; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, soft4.to); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, base.to); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, base.to); },
    /** Falling leaves: pine needles at dawn, bright leaves over the river and the village. */
    extras(t, close) {
      for (const [stop, colours] of [[0, [C.leaf2, C.moss, C.leaf]], [1, [C.leaf, C.meadow, C.gold]], [2, [C.leaf, C.leaf2, C.red]]]) if (close(stop)) for (let i = 0; i < 44; i++) {
        const x = stop * STEP + 6 + hash(i, 62) * 70; if (x - view.u < 16) continue; // not in your face
        const z = 46 - mod(t * (1.5 + hash(i, 63) * 1.3) + hash(i, 61) * 46, 46), a = t * (1.2 + hash(i, 64)) + i; cube(x + Math.sin(a) * 1.6, 3 + hash(i, 65) * 46 + Math.cos(a * 0.8) * 1.2, z, 0.12 + 0.3 * Math.abs(Math.cos(a * 1.7)), colours[i % 3], 0.42, 0.1 + 0.22 * Math.abs(Math.sin(a * 1.7)));
      }
    },
    /** After the picture: light in the air, bloom, smooth edges. */
    finish(day, to) {
      const w = canvas.width, h = canvas.height; gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(null); put(UNIT.deep, paper.deep);
      step(post.air, air[0], paper.pic, w, h, (u) => { gl.uniform1f(u.from, center); gl.uniform1f(u.ring, U); gl.uniform4fv(u.cam, view.cam); gl.uniform4fv(u.lens, view.lens); gl.uniform1f(u.R, R); });
      step(post.blur, air[1], air[0].pic, air[0].w, air[0].h);
      step(post.shine, chain[0], paper.pic, w, h); for (let i = 1; i < chain.length; i++) step(post.blur, chain[i], chain[i - 1].pic, chain[i - 1].w, chain[i - 1].h);
      gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 0.62); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); for (let i = chain.length - 1; i > 0; i--) step(post.blur, chain[i - 1], chain[i].pic, chain[i].w * 2, chain[i].h * 2); gl.disable(gl.BLEND); // back up, each size over the next
      if (blend < 1) { const now = performance.now(); blend = Math.min(1, blend + Math.min(50, now - faded) / 900); faded = now; }
      put(UNIT.bloom, chain[0].pic); put(UNIT.air, air[1].pic); const i = Math.floor(view.pos);
      step(post.last, to ? { to, w, h } : null, paper.pic, w, h, (u) => { gl.uniform3fv(u.sun, day.sun); gl.uniform1f(u.shafts, lerp(SHAFTS[i], SHAFTS[Math.min(STOPS - 1, i + 1)], view.pos - i)); gl.uniform1f(u.blend, blend); });
      gl.enable(gl.DEPTH_TEST); gl.viewport(0, 0, w, h);
    },
  };

  /* ---------- may this computer have it? ---------- */
  const calm = () => !moved && !deploy && !document.hidden && canvas.style.opacity === '1' && !$('dialog[open]');
  /** Draw n ultra pictures out of sight, and give the milliseconds each one took. */
  async function time(n, warm = false) {
    const t = performance.now(), day = aim();
    try { gear(true); sheetsFor(canvas.width, canvas.height); trial = base.to; for (let i = 0; i < n; i++) draw(day, true); if (warm) draw(day, false); } finally { trial = null; gear(false); }
    await done(); return (performance.now() - t) / n;
  }
  let trial = null; { const finish = api.finish; api.finish = (day, to) => finish(day, to || trial); }
  async function climb() {
    for (const g of groups) for (const name in g) { // one program at a time, with a breath in between, so that the page never stops
      const q = g[name] = program(...g[name]); await done(); ready(q); gl.useProgram(q.p); for (const [n, unit] of Object.entries(UNIT)) if (q.u[n]) gl.uniform1i(q.u[n], unit); await pause(30);
    }
    const pal = new Float32Array(256), kinds = new Int32Array(64); world.pal.forEach(([r, g, b, glow], i) => pal.set([r / 255, g / 255, b / 255, glow], i * 4));
    [[1, 'grass moss meadow wheat night night2 dusk dusk2 pine pine2 leaf leaf2'], [2, 'rock rock2 stone stone2 path path2'], [3, 'wood trunk'], [4, 'sand sand2 snow snow2 dirt ice'], [5, 'metal metal2 dark dark2'], [6, 'brick']].forEach(([k, names]) => names.split(' ').forEach((n) => { kinds[C[n]] = k; }));
    for (const q of [kit.land, kit.water, wet.land]) { gl.useProgram(q.p); gl.uniform4fv(q.u['pal[0]'], pal); if (q.u['kinds[0]']) gl.uniform1iv(q.u['kinds[0]'], kinds); }
    shadow = surface(3072, 1600, gl.DEPTH_COMPONENT24); boatShadow = surface(1536, 800, gl.DEPTH_COMPONENT24); put(UNIT.shadow, shadow.pic); put(UNIT.boats, boatShadow.pic); await pause(30); lampBox(); await pause(30); sow();
    for (let quiet = 0; quiet < 4;) { await pause(200); quiet = calm() ? quiet + 1 : 0; }
    if (wish !== 'ultra') {
      if (sharp < 1 || !rich) return; // already struggling
      await time(1, true); await pause(60); const cost = Math.min(await time(4), await time(4)); canvas.dataset.cost = cost.toFixed(1); if (cost > 11) return;
      api.cap = Math.max(1.5, Math.min(2, 1.5 * Math.sqrt(11 / cost)));
      while (!calm()) await pause(200);
    }
    requestAnimationFrame(() => { // keep the picture that is there, then fade away from it
      if (!held) draw(aim(), false); old = surface(canvas.width, canvas.height); smooth(aim(), old.to); put(UNIT.old, old.pic);
      blend = 0; faded = performance.now(); try { level(true); draw(aim(), false); } catch (e) { level(false); console.error('Ultra stays off:', e); } stir();
      const tidy = () => { if (blend < 1) return setTimeout(tidy, 500); put(UNIT.old, null); drop(old); old = null; }; setTimeout(tidy, 1500);
    });
  }
  climb().catch((e) => console.error('Ultra stays off:', e));
  return api;
})();
