/**
 * Target positions for the particle field. Every particle has one position per shape,
 * and the vertex shader blends between two of them. Each shape is a picture of a section:
 *   0 hero        sphere
 *   1 Yoddit      a CI/CD pipeline: a flowing tube through four stage clusters
 *   2 CYedin      five user roles as clusters, linked to each other
 *   3 Facial rec. a data cloud with its three principal axes (what PCA finds)
 *   4 Samedis N.  a snowy mountain range, with flakes in the air
 *   5 Coursework  a 4x4x4 lattice of cubes, like the AES state
 *   6 Contact     a ring in a field of stars
 */
export const SHAPE_COUNT = 7;

const TAU = Math.PI * 2;

function gauss() {
  let u = 0, v = 0;
  while (!u) u = Math.random();
  while (!v) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
}

function inBall(r) {
  const u = Math.random(), th = Math.random() * TAU, ph = Math.acos(2 * Math.random() - 1);
  const rr = r * Math.cbrt(u);
  return [rr * Math.sin(ph) * Math.cos(th), rr * Math.cos(ph), rr * Math.sin(ph) * Math.sin(th)];
}

function set(arr, k, x, y, z) {
  arr[k] = x; arr[k + 1] = y; arr[k + 2] = z;
}

// five role clusters on a tilted pentagon
const ROLES = Array.from({ length: 5 }, (_, i) => {
  const a = (i / 5) * TAU + 0.3;
  return [Math.cos(a) * 2.1, Math.sin(a) * 1.5, (i % 2 ? 0.6 : -0.6)];
});
const EDGES = [];
for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) EDGES.push([a, b]);

function mountain(x, z) {
  return (
    1.7 * Math.exp(-(x * x) / 2.0 - (z * z) / 1.4) +
    0.9 * Math.exp(-((x - 2.0) ** 2) / 0.7 - ((z + 0.5) ** 2) / 0.8) +
    0.7 * Math.exp(-((x + 2.2) ** 2) / 0.8 - ((z - 0.3) ** 2) / 0.9) +
    0.06 * Math.sin(x * 5.1) * Math.cos(z * 4.3) - 1.1
  );
}

export function buildShapes(n) {
  const shapes = Array.from({ length: SHAPE_COUNT }, () => new Float32Array(n * 3));
  const cosA = Math.cos(0.45), sinA = Math.sin(0.45);

  for (let i = 0; i < n; i++) {
    const k = i * 3;

    // 0 — Fibonacci sphere
    {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = i * 2.399963229728653;
      const R = 2.0 + (Math.random() - 0.5) * 0.1;
      set(shapes[0], k, Math.cos(th) * r * R, y * R, Math.sin(th) * r * R);
    }

    // 1 — pipeline: lint → test → build → deploy
    {
      const s = shapes[1];
      if (i % 3 === 0) {
        const stage = Math.floor(i / 3) % 4;
        const p = inBall(0.45);
        set(s, k, -2.7 + stage * 1.8 + p[0], p[1], p[2]);
      } else {
        const t = Math.random();
        const x = -3.8 + t * 7.6;
        const y = Math.sin(t * TAU) * 0.25;
        const a = Math.random() * TAU;
        const rr = 0.1 + Math.random() * 0.05;
        set(s, k, x, y + Math.cos(a) * rr, Math.sin(a) * rr);
      }
    }

    // 2 — role graph
    {
      const s = shapes[2];
      if (Math.random() < 0.62) {
        const c = ROLES[i % 5];
        set(s, k, c[0] + gauss() * 0.2, c[1] + gauss() * 0.2, c[2] + gauss() * 0.2);
      } else {
        const [ea, eb] = EDGES[i % EDGES.length];
        const a = ROLES[ea], b = ROLES[eb], t = Math.random();
        set(s, k, a[0] + (b[0] - a[0]) * t + gauss() * 0.015, a[1] + (b[1] - a[1]) * t + gauss() * 0.015, a[2] + (b[2] - a[2]) * t);
      }
    }

    // 3 — PCA: correlated Gaussian cloud + principal axes
    {
      let x, y, z;
      if (i % 7 === 0) {
        const axis = Math.floor(i / 7) % 3;
        const t = Math.random() * 2 - 1;
        const L = [3.1, 1.3, 0.7][axis];
        x = axis === 0 ? t * L : 0;
        y = axis === 1 ? t * L : 0;
        z = axis === 2 ? t * L : 0;
      } else {
        x = gauss() * 1.15; y = gauss() * 0.45; z = gauss() * 0.22;
      }
      set(shapes[3], k, x * cosA - y * sinA, x * sinA + y * cosA, z);
    }

    // 4 — mountain + snow
    {
      const x = Math.random() * 7.6 - 3.8, z = Math.random() * 4 - 2;
      const h = mountain(x, z);
      const y = i % 9 === 0 ? h + Math.random() * 2.8 : h;
      set(shapes[4], k, x, y, z);
    }

    // 5 — 4x4x4 cube lattice (points on cube edges)
    {
      const c = i % 64;
      const cx = ((c % 4) - 1.5) * 0.95, cy = ((Math.floor(c / 4) % 4) - 1.5) * 0.95, cz = (Math.floor(c / 16) - 1.5) * 0.95;
      const h = 0.3, edge = Math.floor(Math.random() * 12), axis = edge % 3, q = Math.floor(edge / 3);
      const p = [0, 0, 0];
      p[axis] = (Math.random() * 2 - 1) * h;
      p[(axis + 1) % 3] = q & 1 ? h : -h;
      p[(axis + 2) % 3] = q & 2 ? h : -h;
      set(shapes[5], k, cx + p[0], cy + p[1], cz + p[2]);
    }

    // 6 — ring + stars
    {
      if (i % 4) {
        const a = Math.random() * TAU, r = 2.6 + gauss() * 0.05;
        set(shapes[6], k, Math.cos(a) * r, Math.sin(a) * r, gauss() * 0.05);
      } else {
        const p = inBall(7);
        set(shapes[6], k, p[0], p[1], p[2] - 2.5);
      }
    }
  }
  return shapes;
}
