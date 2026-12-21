/** Everything is drawn from fixed seeds, so every visit shows the same forest. */
export function seeded(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

/** Is this point inside a pine? x and y are measured from the tip, h is the height. Branches come in tiers. */
function inPine(x, y, h, spread, tiers) {
  if (y < 0 || y > h) return false;
  const t = y / h;
  const step = (t * tiers) % 1;
  return Math.abs(x) <= h * spread * (t * 0.62 + step * 0.3 * (0.35 + t)) + 0.35;
}

/**
 * A pine forest made of exactly `total` cells of a grid that fills w × h pixels.
 * near: 1 for a tree in front, 0 for a tree in the mist behind. The last cells are always in the mist.
 */
export function plantForest(w, h, total) {
  const rand = seeded(11);
  const row = (near, every, min, max) => {
    const n = Math.max(3, Math.round(w / (h * every)));
    return Array.from({ length: n + 1 }, (_, i) => ({
      near, x: ((i + (rand() - 0.5) * 0.7) / n) * w, h: h * (min + (max - min) * rand()), spread: 0.24 + rand() * 0.07, tiers: 5 + Math.floor(rand() * 3),
    }));
  };
  const back = row(0, 0.27, 0.5, 0.8);
  const front = row(1, 0.5, 0.55, 0.98);
  const hit = (trees, x, y) => trees.some((t) => inPine(x - t.x, y - (h - t.h), t.h, t.spread, t.tiers));

  const plant = (cell) => {
    const cols = Math.floor(w / cell), rows = Math.floor(h / cell), left = (w - cols * cell) / 2;
    const cells = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = left + (c + 0.5) * cell, y = h - (r + 0.5) * cell;
        const near = hit(front, x, y);
        if (near || r < 2 || hit(back, x, y)) cells.push({ x, y, near: near || r < 2 ? 1 : 0 });
      }
    }
    return cells;
  };
  // the largest cell that still gives every request a dot
  let cell = Math.sqrt((w * h) / total), cells = plant(cell);
  while (cells.length < total) { cell *= 0.99; cells = plant(cell); }

  const mist = cells.filter((c) => !c.near);
  for (let i = mist.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [mist[i], mist[j]] = [mist[j], mist[i]]; }
  return { cell, cells: [...cells.filter((c) => c.near), ...mist].slice(0, total) };
}
