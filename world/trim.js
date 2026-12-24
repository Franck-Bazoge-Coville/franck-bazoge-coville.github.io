/* Only for the ultra picture: what is bolted on, hung from and grown over the big walls of the ring. Each box: middle along the ring, middle across, foot, length, depth, height, colour, material (see SKINS in public/ultra.js; 100 + strength: it shines). */
const TRIM = [];
{
  const K = { plain: 0, leaf: 9, rock: 2, wood: 3, soft: 4, metal: 5, stone: 7, ice: 10 }, glow = (x) => 100 + x;
  const IRON = 'A7B4B8', DARK = '4C5860', DEEP = '333C44', RUST = '8A6A55', COPPER = 'B07A4E';
  const mood = [{ ivy: '3C6B48', lamp: 'FFC46B' }, { ivy: '6FA04C', lamp: '8FE8F0' }, { ivy: 'C98B45', lamp: 'FFC46B' }, { ivy: 'A08A54', lamp: 'FFD98A' }, { ivy: null, lamp: '8FE8F0' }, { ivy: '6E4F92', lamp: 'E07BFF' }, { ivy: '4B7A66', lamp: 'FFC46B' }, { ivy: '2F6A66', lamp: '8FF4FF' }];
  for (const [plane, way] of [[3, 1], [V - 3, -1]]) for (let m = 0; m < U; m += 22) {
    const b = biomeAt(m + 11, plane + way * 2), { ivy, lamp } = mood[b], r = (n) => hash(m, plane, n), snow = b === 4;
    /** u from the start of this stretch, how far it stands out (from, to), foot, length, height. */
    const box = (u, a, z, h, len, tall, c, kind = K.metal) => { const v = plane + way * (a + z) / 2, g = Math.min(ground(m + u, plane + way), ground(m + u, plane + way * 3)); if (h + tall > g - 0.5) TRIM.push([mod(m + u, U), v, h, len, Math.abs(z - a), tall, c, kind]); };
    // the pillar: three steps of stone, a collar, a lamp
    box(1.5, 0, 1.1, 0, 4.4, 24, DARK, K.stone); box(1.5, 1.1, 1.9, 0, 3, 19, IRON, K.stone); box(1.5, 0, 2.3, 19, 3.6, 0.8, DEEP); box(1.5, 0, 1.7, 23.6, 5.4, 0.9, IRON); box(1.5, 0, 1.2, 24.5, 4.6, 0.5, DARK); box(1.5, -2.6, 0.9, 28, 4, 0.7, IRON); box(1.5, -2, 0.4, 28.7, 2.6, 0.5, DEEP);
    box(1.5, 1.1, 1.9, 20.4, 1.5, 2.6, DEEP); box(1.5, 1.6, 2.15, 20.8, 0.9, 1.8, lamp, glow(1)); for (const h of [21.2, 21.9]) box(1.5, 1.6, 2.3, h, 1.2, 0.16, DEEP);
    for (const x of [-0.5, 3.5]) { box(x, 1.1, 1.5, 0, 0.5, 23, IRON); for (let h = 2; h < 23; h += 3) box(x, 1.5, 1.65, h, 0.24, 0.24, DEEP); }
    // between the pillars: ledge, hooks, the frame of the light line
    box(12.5, 0, 1.3, 23.5, 17.8, 0.55, IRON); box(12.5, 0, 0.8, 23.1, 17.8, 0.4, DEEP); for (let x = 5; x < 21; x += 2.5) { box(x, 0, 1.05, 22.5, 0.4, 0.7, DARK); box(x, 0, 0.6, 22.1, 0.4, 0.5, DARK); }
    box(12.5, 0, 0.55, 20.55, 17.8, 0.45, DARK); box(12.5, 0, 0.55, 22, 17.8, 0.3, DARK); for (let x = 6; x < 21; x += 4.4) box(x, 0, 0.7, 20.5, 0.35, 1.8, DEEP);
    // pipes, with their clamps, and a valve
    const hot = r(1) > 0.5 ? COPPER : IRON; box(12.5, 0.45, 1.15, 18.9, 18.4, 0.7, hot); box(12.5, 0.4, 0.85, 17.9, 18.4, 0.45, IRON); for (let x = 5; x < 21; x += 3.2) { box(x, 0, 1.3, 18.75, 0.45, 1, DEEP); box(x, 0, 1, 17.8, 0.35, 0.65, DEEP); }
    { const x = 7 + r(2) * 10; box(x, 0.4, 0.95, 9, 0.55, 9.2, hot); box(x, 0.3, 1.1, 13, 0.9, 0.35, DEEP); box(x, 0.95, 1.35, 15, 0.3, 0.3, DEEP); box(x, 1.3, 1.45, 14.6, 1.1, 0.25, 'C9503F', K.plain); box(x, 1.3, 1.45, 14.2, 0.25, 1.1, 'C9503F', K.plain); }
    // plates: framed, some with slats, some with a small window
    for (let i = 0; i < 4; i++) {
      const x = 5.6 + i * 4.5, kind = r(10 + i), h = 10.2, tall = 6.6; box(x, 0, 0.3, h, 3.9, tall, kind > 0.75 ? RUST : DARK);
      for (const s of [-1, 1]) { box(x + s * 1.85, 0, 0.55, h, 0.35, tall, IRON); for (const y of [h + 0.25, h + tall - 0.5]) box(x + s * 1.85, 0.55, 0.68, y, 0.2, 0.2, DEEP); }
      box(x, 0, 0.55, h - 0.1, 4, 0.35, IRON); box(x, 0, 0.55, h + tall - 0.25, 4, 0.35, IRON);
      if (kind < 0.35) for (let k = 0; k < 7; k++) box(x, 0.3, 0.62, h + 0.8 + k * 0.75, 2.9, 0.3, IRON); // slats
      else if (kind < 0.6) { box(x, 0.3, 0.5, h + 2.6, 2.4, 1.9, DEEP); box(x, 0.45, 0.56, h + 2.9, 1.9, 1.3, lamp, glow(0.75)); box(x, 0.5, 0.66, h + 2.8, 0.18, 1.5, DEEP); }
      else { box(x, 0.3, 0.44, h + 1, 2.6, 4.4, IRON); box(x, 0.44, 0.6, h + 3, 0.3, 1.2, DEEP); }
    }
    box(12.5, 0, 0.7, 8.8, 18, 0.7, IRON); box(12.5, 0, 1, 0, 18, 8.8, DARK, K.stone);
    // the walk on top: a rail, and now and then a mast
    for (let x = 4; x < 22; x += 3) box(x, -0.9, -0.6, 25, 0.3, 1.8, DARK); box(12.5, -0.95, -0.55, 26.7, 18, 0.25, IRON); box(12.5, -0.87, -0.63, 25.9, 18, 0.15, IRON);
    if (r(3) > 0.55) { const x = 6 + r(4) * 11; box(x, -2.2, -1, 25, 1.4, 1.6, DEEP); box(x, -1.75, -1.45, 26.6, 0.3, 5.5, IRON); for (const h of [28.6, 30.2]) box(x, -1.7, -1.5, h, 1.6, 0.2, IRON); box(x, -1.85, -1.35, 32.1, 0.45, 0.45, 'FF6A45', glow(1)); }
    // what grows on it
    if (ivy) for (let i = 0; i < 9; i++) { const x = 3 + r(20 + i) * 18, long = 2 + r(30 + i) * 7, top = r(40 + i) > 0.4 ? 24 : 20.6; let w = 0.9 + r(50 + i) * 1.2; for (let y = 0, k = 0; y < long; k++) { const tall = 0.8 + hash(m, i, 60 + k) * 0.8; box(x + (hash(m, i, 70 + k) - 0.5) * 0.7, top > 21 ? 1.1 : 0.5, (top > 21 ? 1.45 : 0.85) + hash(k, i, 5) * 0.3, top - y - tall, w, tall, hash(k, m, 6) > 0.5 ? ivy : rgb(ivy).map((c) => Math.round(c * 0.82).toString(16).padStart(2, '0')).join(''), K.leaf); y += tall * 0.85; w *= 0.86; } }
    if (snow) { box(12.5, 0, 1.4, 24.05, 17.8, 0.4, 'F2F7FA', K.soft); box(1.5, 0, 1.8, 25, 5.4, 0.45, 'F2F7FA', K.soft); for (let i = 0; i < 16; i++) box(3.5 + r(20 + i) * 17.5, 1, 1.25, 23.5 - 0.6 - r(40 + i) * 1.8, 0.24, 0.6 + r(40 + i) * 1.8, 'CFEAF6', K.ice); }
    if (b === 2 || b === 1) { const x = 9 + r(5) * 7, c = ['CF5A48', '4A7FC1', 'F0BE55', '4FA06B'][Math.floor(r(6) * 4)]; box(x, 1.2, 1.4, 23.3, 3, 0.25, '5A4334', K.wood); box(x, 1.25, 1.38, 17, 2.5, 6.4, c, K.plain); box(x, 1.38, 1.44, 17.6, 2.5, 0.4, 'F0BE55', K.plain); box(x, 1.38, 1.44, 20, 1, 1, 'F0BE55', K.plain); }
    if (b === 3) for (let i = 0; i < 5; i++) box(4 + r(20 + i) * 17, 0.2, 1.6 + r(25 + i), 8.5 + r(30 + i) * 3, 1.2 + r(35 + i) * 2, 1 + r(40 + i) * 1.4, 'C7A063', K.rock);
    if (b === 5) for (let i = 0; i < 5; i++) { const x = 4 + r(20 + i) * 17, c = ['B08CFF', 'F08AC0', '7FD8E8'][i % 3]; box(x, 0.6, 1.4, 9.4, 0.7, 1.4 + r(30 + i) * 2.4, c, glow(0.8)); box(x + 0.7, 0.6, 1.2, 9.4, 0.5, 0.9 + r(35 + i), c, glow(0.8)); }
  }
  TRIM.sort((a, b) => a[0] - b[0]);
}
