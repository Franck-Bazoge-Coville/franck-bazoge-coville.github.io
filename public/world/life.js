/* Small things that make the world feel lived in. Each one is built once, then cloned. Sizes are in blocks; TINT is replaced by each clone's own colour. */
const TINT = null, rgb = (s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
const blade = (x, y, h, w = 0.12) => [x, y, 0, x + w, y + w, h, TINT];
const MODELS = {
  grass: [blade(-0.3, -0.2, 0.7), blade(-0.1, 0.2, 1), blade(0.15, -0.1, 0.85), blade(0.3, 0.25, 0.55), blade(0, -0.35, 0.6)],
  flower: [[-0.05, -0.05, 0, 0.05, 0.05, 0.9, rgb('4F8A4A')], [0.05, -0.05, 0.3, 0.25, 0.05, 0.4, rgb('4F8A4A')], [-0.3, -0.1, 0.9, 0.3, 0.1, 1.08, TINT], [-0.1, -0.3, 0.9, 0.1, 0.3, 1.08, TINT], [-0.1, -0.1, 1.08, 0.1, 0.1, 1.2, rgb('F7E08A')]],
  mushroom: [[-0.14, -0.14, 0, 0.14, 0.14, 0.55, rgb('EFE6D2')], [-0.42, -0.42, 0.55, 0.42, 0.42, 0.8, TINT], [-0.28, -0.28, 0.8, 0.28, 0.28, 0.98, TINT], [-0.3, -0.44, 0.62, -0.12, -0.3, 0.76, rgb('FFFFFF')], [-0.46, 0.1, 0.62, -0.4, 0.28, 0.76, rgb('FFFFFF')]],
  stone: [[-0.5, -0.4, 0, 0.35, 0.45, 0.45, TINT], [-0.2, -0.5, 0, 0.55, 0.2, 0.3, TINT], [-0.3, -0.2, 0.45, 0.15, 0.25, 0.65, TINT]],
  bush: [[-0.8, -0.7, 0, 0.8, 0.7, 0.8, TINT], [-0.6, -0.9, 0.1, 0.5, 0.9, 0.7, TINT], [-0.5, -0.5, 0.8, 0.5, 0.4, 1.2, TINT], [-0.84, -0.3, 0.4, -0.78, -0.1, 0.6, rgb('E8685A')], [-0.84, 0.3, 0.2, -0.78, 0.5, 0.4, rgb('E8685A')], [-0.3, -0.94, 0.5, -0.1, -0.88, 0.66, rgb('E8685A')]],
  twig: [[-0.05, -0.05, 0, 0.05, 0.05, 1.1, TINT], [0.05, -0.05, 0.5, 0.45, 0.05, 0.6, TINT], [0.37, -0.05, 0.6, 0.45, 0.05, 0.95, TINT], [-0.05, -0.4, 0.7, 0.05, -0.05, 0.8, TINT], [-0.05, -0.4, 0.8, 0.05, -0.32, 1.2, TINT]],
  reed: [[-0.2, 0, 0, -0.1, 0.1, 1.7, rgb('6F9A56')], [0.1, -0.2, 0, 0.2, -0.1, 2.2, rgb('6F9A56')], [0.05, 0.2, 0, 0.15, 0.3, 1.4, rgb('86AE62')], [-0.25, -0.05, 1.5, -0.05, 0.15, 2, rgb('8B6242')], [0.05, -0.25, 2, 0.25, -0.05, 2.5, rgb('8B6242')]],
  lily: [[-0.5, -0.4, 0.02, 0.5, 0.4, 0.1, rgb('5DA05A')], [-0.4, -0.5, 0.02, 0.4, 0.5, 0.1, rgb('5DA05A')], [-0.18, -0.18, 0.1, 0.18, 0.18, 0.3, TINT], [-0.08, -0.08, 0.3, 0.08, 0.08, 0.42, rgb('F7E08A')]],
  crystal: [[-0.18, -0.18, 0, 0.18, 0.18, 1.7, TINT], [0.18, -0.1, 0, 0.42, 0.14, 0.9, TINT], [-0.4, 0, 0, -0.18, 0.22, 1.1, TINT], [-0.1, 0.18, 0, 0.12, 0.4, 0.6, TINT]],
  lantern: [[-0.12, -0.12, 0, 0.12, 0.12, 2, rgb('5A4334')], [-0.35, -0.35, 2, 0.35, 0.35, 2.15, rgb('3A4350')], [-0.27, -0.27, 2.15, 0.27, 0.27, 2.85, TINT], [-0.42, -0.42, 2.85, 0.42, 0.42, 3.05, rgb('3A4350')], [-0.2, -0.2, 3.05, 0.2, 0.2, 3.2, rgb('3A4350')]],
  fence: [[-0.12, -0.12, 0, 0.12, 0.12, 1.3, TINT], [0.12, -0.06, 0.45, 1.88, 0.06, 0.62, TINT], [0.12, -0.06, 0.9, 1.88, 0.06, 1.07, TINT]],
  cloud: [[-4, -2, 0, 4, 2, 1.4, TINT], [-2.6, -3, 0.2, 2.2, 3, 1.3, TINT], [-2.4, -1.4, 1.4, 1.6, 1.4, 2.4, TINT], [2, -1.2, 0.2, 5.4, 1, 1.1, TINT], [-5.2, -0.8, 0.3, -3, 1.4, 1, TINT]],
};
/** For each model, its clones, sorted along the ring: place, size, colour, quarter turn, lamplight, sunlight, how much it moves in the wind, glow. */
const LIFE = Object.fromEntries(Object.keys(MODELS).map((k) => [k, []]));
const SWAY = { grass: 0.2, flower: 0.13, reed: 0.09, twig: 0.04 };
function grow(kind, u, v, h, size, color, turn = Math.floor(hash(u * 3, v * 3, h) * 4), glow = 0) {
  const x = mod(Math.floor(u), U), y = Math.max(0, Math.min(V - 1, Math.floor(v))), z = Math.min(H - 1, Math.floor(h));
  let sun = 1; for (let k = 1; k < 30; k++) if (at(Math.floor(u - k * 0.55), Math.floor(v - k * 0.5), Math.floor(h + 0.4 + k * 0.8))) { sun = 0; break; }
  LIFE[kind].push([u, v, h, size, ...rgb(color).map((c) => c / 255), turn, lamp[(x * V + y) * H + z] / 255, sun, SWAY[kind] || 0, glow]);
}
const any = (list, r) => list[Math.floor(r * list.length)];
const PETALS = [['E9EEF6', 'B7A3E6', 'E8D26A'], ['F4F1E4', 'F0BE55', 'E8685A', 'E79AC0'], ['F0944D', 'E8685A', 'F0BE55'], [], [], ['D59AE0', '9A86F0'], ['8FA8F0', 'C8B0F0'], ['8FE8F0', 'B8F0E0']];
const BLADES = ['5E9A55', '8CC45C', 'C2B855', 'C9A75C', 'DCE8F0', '76628F', '4B7A66', '3F6F67'], SURFACE = new Set([...GROUND.flat(), C.path, C.path2]);
for (let u = 0; u < U; u++) for (let v = 4; v < V - 4; v++) {
  const g = ground(u, v), b = biomeAt(u, v), top = at(u, v, g), r = hash(u, v, 21), s = hash(u, v, 22), p = hash(u, v, 23), x = u + 0.25 + hash(u, v, 24) * 0.5, y = v + 0.25 + hash(u, v, 25) * 0.5;
  if (at(u, v, g + 1)) continue;
  if (top === C.water) { if (r < 0.035 && Math.abs(v - riverV(u)) > 1.3) grow('lily', x, y, g + 1, 0.8 + s * 0.7, any(['F8BACB', 'F4F1E4', 'E79AC0'], p)); continue; }
  if (!SURFACE.has(top)) continue;
  if (top === C.path || top === C.path2) { if (r < 0.05) grow('stone', x, y, g + 1, 0.3 + s * 0.3, '9A8C76'); continue; }
  const bank = Math.abs(v - riverV(u)), patch = noise(u, v, 8);
  if (bank < 5.4 && b !== 4 && b !== 3 && r < 0.3) { grow('reed', x, y, g + 1, 0.7 + s * 0.6, '6F9A56'); continue; }
  if (b === 3) { if (r < 0.03) grow('twig', x, y, g + 1, 0.9 + s, '8B6B4A'); else if (r < 0.06) grow('stone', x, y, g + 1, 0.5 + s, 'B99A74'); else if (r < 0.1) grow('grass', x, y, g + 1, 0.7 + s * 0.5, BLADES[3]); continue; }
  if (b === 4) { if (r < 0.018) grow('stone', x, y, g + 1, 0.6 + s, '8F9AA2'); else if (r < 0.03) grow('twig', x, y, g + 1, 0.8 + s * 0.8, '6B5648'); continue; }
  if (b === 5 && r < 0.022) { grow('crystal', x, y, g + 1, 0.8 + s * 1.1, any(['B08CFF', 'F08AC0', '7FD8E8'], p), undefined, 0.8); if (s > 0.7) GLOWS.push([x - 1, y, g + 2, 3.5, [0.7, 0.5, 1], 0.5]); continue; }
  if (patch > 0.62 && r < 0.3 && PETALS[b].length) grow('flower', x, y, g + 1, 0.8 + s * 0.6, any(PETALS[b], noise(u, v, 11) * 0.7 + p * 0.3), undefined, b === 7 ? 0.7 : 0);
  else if (r < 0.012) grow('stone', x, y, g + 1, 0.6 + s, b > 4 ? '5C6470' : '8A9296');
  else if (r < 0.024 && Math.abs(v - MID) > 8) grow('bush', x, y, g + 1, 0.7 + s * 0.5, b === 2 ? 'B58A3E' : b > 4 ? '3C6358' : '5B9050');
  else if ((b === 0 || b >= 6) && r > (b ? 0.988 : 0.97)) grow('mushroom', x, y, g + 1, 0.7 + s * 0.9, b === 0 ? 'C9503F' : '6FD0D8', undefined, b === 0 ? 0 : 0.75);
  else if (r > 0.34 && r < 0.34 + 0.5 * patch) grow('grass', x, y, g + 1, 0.7 + s * 0.6, BLADES[b]);
}
for (const [u, v, h] of LANTERNS) grow('lantern', u + 0.5, v + 0.5, h, 1.1, 'FFD08A', 0, 1);
for (let u = spot(2) - 34; u < spot(2) + 26; u += 2) { const v = Math.round(pathV(u) + 5), g = ground(u, v); if (Math.abs(g - ground(u + 2, v)) < 1 && !at(u, v, g + 1) && !at(u + 2, v, g + 1) && (u + 2) % 26 > 5) grow('fence', u + 0.5, v + 0.5, g + 1, 1, '8B6242', 0); }
for (let i = 0; i < 44; i++) { const left = hash(i, 41) < 0.6; LIFE.cloud.push([hash(i, 42) * U, left ? -8 - hash(i, 43) * 95 : V + 8 + hash(i, 43) * 80, 26 + hash(i, 44) * 44, 1 + hash(i, 45) * 1.6, 1, 1, 1, i % 2 ? 0 : 2, 0, 1, 0, 0]); }
for (const list of Object.values(LIFE)) list.sort((a, b) => a[0] - b[0]);
