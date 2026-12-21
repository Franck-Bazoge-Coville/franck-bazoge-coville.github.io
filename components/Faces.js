const spot = (x, y, cx, cy, rx, ry) => Math.exp(-(((x - cx) / rx) ** 2) - ((y - cy) / ry) ** 2);
const clamp = (v) => Math.min(1, Math.max(0, v));

/** How bright an invented face is at a point: x from -1 to 1, y from -1.2 (hair) to 1.2 (shoulders). Lit from the left. */
function light(x, y) {
  const head = (x / 0.62) ** 2 + ((y + 0.1) / (y > -0.1 ? 0.88 : 0.8)) ** 2;
  const hairline = -0.5 + 0.35 * x * x + 0.12 * x;
  if (head < 1) {
    if (y < hairline || (Math.abs(x) > 0.53 && y < -0.1)) return 0.14 + 0.16 * spot(x, y, -0.25, -0.75, 0.25, 0.12);
    let v = 0.92 - 0.42 * clamp(x + 0.1) - 0.35 * head ** 3;
    v -= 0.75 * (spot(x, y, -0.25, -0.16, 0.12, 0.055) + spot(x, y, 0.25, -0.16, 0.12, 0.055)); // eyes
    v -= 0.5 * (spot(x, y, -0.26, -0.32, 0.17, 0.04) + spot(x, y, 0.26, -0.32, 0.17, 0.04)); // brows
    v -= 0.35 * spot(x, y, 0.09, 0.08, 0.06, 0.18) + 0.45 * spot(x, y, 0.01, 0.23, 0.13, 0.04); // nose
    v -= 0.65 * spot(x, y, 0, 0.43, 0.2, 0.045) + 0.2 * spot(x, y, 0, 0.56, 0.14, 0.04); // mouth
    return clamp(v);
  }
  if (Math.abs(x) < 0.27 && y > 0.5 && y < 0.95) return 0.32 - 0.2 * clamp(x);
  if (y > 0.9 + 0.35 * x * x) return 0.5 - 0.25 * clamp(x);
  return 0;
}

const LEVELS = 6;
/** The same face as a halftone, `cols` dots wide. Dots are grouped by size, so each group is one short path. */
function Halftone({ cols }) {
  const cell = 100 / cols, rows = Math.round(120 / cell);
  const paths = Array(LEVELS + 1).fill('');
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = (c + 0.5) * cell, py = (r + 0.5) * cell;
      paths[Math.round(light(px / 50 - 1, py / 50 - 1.2) * LEVELS)] += `M${+px.toFixed(1)} ${+py.toFixed(1)}h0`;
    }
  }
  return (
    <svg viewBox="0 0 100 120">
      {paths.map((d, i) => i > 0 && d && <path key={i} d={d} strokeWidth={(cell * (0.2 + (0.75 * i) / LEVELS)).toFixed(2)} />)}
    </svg>
  );
}

/** What PCA does, drawn: the more components are added, the clearer the face. Not output from the app. */
export default function Faces() {
  return (
    <figure className="panel faces">
      <div className="faces__row" aria-hidden="true">{[9, 18, 40].map((cols) => <Halftone key={cols} cols={cols} />)}</div>
      <figcaption>With more components, a face becomes clear. A drawing, not a real person.</figcaption>
    </figure>
  );
}
