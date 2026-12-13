'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * The page as a CI run, drawn as a journey: a path weaves down the margins and swings across the gaps
 * between sections, from "commit" (hero) to "deploy" (contact). It draws itself as you scroll, with the
 * commit riding its tip. It only runs in the margins and in the empty space between sections.
 * Everything glides: the commit follows the scroll, and when the page changes height (a panel opens,
 * a card grows) the route morphs to its new shape instead of jumping.
 * 1024 to 1199px: a thin progress bar under the header. Below 1024px: nothing.
 */
const STAGES = [
  { id: 'hero', href: '#top', name: 'commit', sub: 'intro' },
  { id: 'work', href: '#work', name: 'build', sub: 'projects' },
  { id: 'lab', href: '#lab', name: 'scan', sub: 'security lab' },
  { id: 'about', href: '#about', name: 'review', sub: 'about' },
  { id: 'contact', href: '#contact', name: 'deploy', sub: 'contact' },
];
const LAST = STAGES.length - 1;
const WIDE = '(min-width: 1200px)';
const HALF_WAVE = 300; // px of page per bulge of a wave
const GAP = 100; // swings use the empty padding around each section boundary
const STEPS = 24; // samples per curve
const EASE_ROUTE = 180; // ms: how fast the route follows a layout change
const EASE_HEAD = 140; // ms: how fast the commit follows the scroll

const bez = (p0, p1, p2, p3, t) => {
  const u = 1 - t;
  return [0, 1].map((i) => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]);
};

/** Where things are on the page: the content column, the top of each section, the end of the page. */
function readLayout() {
  const main = document.querySelector('main');
  const wrap = document.querySelector('main .wrap');
  const els = STAGES.map((s) => document.getElementById(s.id));
  if (!main || !wrap || els.some((e) => !e)) return null;
  const top = (el) => el.getBoundingClientRect().top + window.scrollY;
  const r = wrap.getBoundingClientRect();
  const pad = parseFloat(getComputedStyle(wrap).paddingLeft) || 0;
  return {
    vw: document.documentElement.clientWidth,
    v: [r.left + pad, r.right - pad, ...els.map(top), top(main) + main.offsetHeight],
  };
}

/**
 * The route for a layout, as cubic curves. Down each margin it waves (as wide as the margin allows,
 * never into the text); between sections it swings across in a big S. Each joint keeps its tangent, so
 * there is no corner, and y only grows along the route (one height = one point).
 * `ns` keeps each wave's number of bulges stable while the layout moves, so the shape morphs smoothly.
 */
function build({ vw, v }, ns) {
  const [cL, cR, hero, work, lab, about, contact] = v;
  const amp = (g) => Math.max(4, Math.min(60, (g - 30) / 2));
  const aL = amp(cL), aR = amp(vw - cR);
  const lane = { L: { x: cL - 16 - aL, a: aL }, R: { x: cR + 16 + aR, a: aR } };

  // a wave on one lane from ya to yb: first bulge starts heading `dirIn`, last one ends heading `out`
  const wave = (k, side, ya, yb, dirIn, out) => {
    const { x, a } = lane[side];
    const len = Math.max(1, yb - ya);
    const signAt = (i, n) => -out * ((n - 1 - i) % 2 ? -1 : 1);
    const ok = (n) => n >= 1 && (!dirIn || signAt(0, n) === dirIn) && (n === 1 || len / n > HALF_WAVE * 0.55) && len / n < HALF_WAVE * 1.6;
    let n = ns[k];
    if (!ok(n)) {
      n = Math.max(1, Math.round(len / HALF_WAVE));
      if (dirIn && signAt(0, n) !== dirIn) n = n > 1 && len / (n - 1) >= HALF_WAVE * 0.7 ? n - 1 : n + 1;
    }
    ns[k] = n;
    const h = len / n, c = (a * 4) / 3; // a bulge with handles at x±c peaks at x±a
    const curves = [];
    for (let i = 0; i < n; i++) {
      const s = signAt(i, n), y1 = ya + i * h, y2 = y1 + h;
      curves.push([[x, y1], [x + s * c, y1 + h / 3], [x + s * c, y2 - h / 3], [x, y2]]);
    }
    return { x, ya, yb: ya + len, curves, tin: [signAt(0, n) * c, h / 3], tout: [out * c, h / 3] };
  };
  // an S from p0 to p3, leaving along t0 and arriving along t3 (t3 flat: lands horizontally)
  const swing = (p0, t0, p3, t3) => {
    const k = (p3[1] - p0[1]) * 0.5;
    const p1 = [p0[0] + t0[0] * (k / t0[1]), p0[1] + k];
    const p2 = t3[1] ? [p3[0] - t3[0] * (k / t3[1]), p3[1] - k] : [p3[0] - t3[0] * Math.abs(p3[0] - p0[0]) * 0.5, p3[1]];
    return [p0, p1, p2, p3];
  };

  const y0 = hero + 36;
  const runs = [
    wave(0, 'L', y0, work - 20, 0, +1),
    wave(1, 'R', work + 100, lab - GAP, +1, -1),
    wave(2, 'L', lab + GAP, about - GAP, -1, +1),
    wave(3, 'R', about + GAP, contact - GAP, +1, -1),
  ];
  const end = [(cL + cR) / 2, contact + 56];
  const curves = [];
  const stops = [[runs[0].x, y0]];
  runs.forEach((run, i) => {
    curves.push(...run.curves);
    const nxt = runs[i + 1];
    const s = nxt ? swing([run.x, run.yb], run.tout, [nxt.x, nxt.ya], nxt.tin) : swing([run.x, run.yb], run.tout, end, [-1, 0]);
    curves.push(s);
    stops.push(nxt ? bez(...s, 0.5) : end);
  });

  // sample it: lengths and heights, to map a scroll height to a point on the route
  const xs = [curves[0][0][0]], ys = [curves[0][0][1]], ls = [0];
  for (const c of curves) {
    for (let j = 1; j <= STEPS; j++) {
      const [x, y] = bez(...c, j / STEPS);
      const i = xs.length - 1;
      ls.push(ls[i] + Math.hypot(x - xs[i], y - ys[i]));
      xs.push(x);
      ys.push(Math.max(y, ys[i])); // keep heights sorted for the search
    }
  }
  const f = (n) => n.toFixed(1);
  const d = `M${f(curves[0][0][0])} ${f(curves[0][0][1])} `
    + curves.map(([, a, b, c]) => `C${f(a[0])} ${f(a[1])} ${f(b[0])} ${f(b[1])} ${f(c[0])} ${f(c[1])}`).join(' ');
  return { d, stops, xs, ys, ls, total: ls[ls.length - 1] };
}

const search = (arr, v) => {
  let lo = 0, hi = arr.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (arr[mid] <= v) lo = mid; else hi = mid; }
  return lo;
};
/** Length along the route at which it reaches height y. */
const lengthAt = (r, y) => {
  const { ys, ls } = r;
  if (y <= ys[0]) return 0;
  if (y >= ys[ys.length - 1]) return r.total;
  const i = search(ys, y), f = ys[i + 1] === ys[i] ? 0 : (y - ys[i]) / (ys[i + 1] - ys[i]);
  return ls[i] + f * (ls[i + 1] - ls[i]);
};
/** Point at length L along the route. */
const pointAt = (r, L) => {
  const { xs, ys, ls } = r;
  const i = Math.min(search(ls, L), ls.length - 2), f = ls[i + 1] === ls[i] ? 0 : (L - ls[i]) / (ls[i + 1] - ls[i]);
  return [xs[i] + f * (xs[i + 1] - xs[i]), ys[i] + f * (ys[i + 1] - ys[i])];
};

export default function PipelineRail() {
  const root = useRef(null);
  const box = useRef(null);
  const svg = useRef(null);
  const lines = useRef([]); // case, track, fill
  const head = useRef(null);
  const stopEls = useRef([]);
  const [wide, setWide] = useState(false);
  const [cur, setCur] = useState(0);
  const [passed, setPassed] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(WIDE);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let target = null; // the layout the page has now
    let shown = null; // the layout the route is drawn for (eases toward target)
    let route = null;
    let ns = [0, 0, 0, 0];
    let L = null; // drawn length (eases toward the scroll position)
    let raf = 0, last = 0;

    const apply = () => {
      route = build(shown, ns);
      const h = Math.ceil(target.v[target.v.length - 1]);
      box.current.style.height = `${h}px`;
      svg.current.setAttribute('width', target.vw);
      svg.current.setAttribute('height', h);
      lines.current.forEach((p) => p.setAttribute('d', route.d));
      const fill = lines.current[2];
      fill.setAttribute('pathLength', route.total.toFixed(1)); // dash maths in our own length units
      fill.style.strokeDasharray = `${route.total.toFixed(1)}`;
      route.stops.forEach(([x, y], k) => {
        const el = stopEls.current[k];
        if (el) { el.style.left = `${x}px`; el.style.top = `${y}px`; }
      });
    };

    const draw = () => {
      lines.current[2].style.strokeDashoffset = `${(route.total - L).toFixed(1)}`;
      const [x, y] = pointAt(route, L);
      head.current.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      let i = 0;
      route.stops.forEach(([, sy], k) => { if (y >= sy - 1) i = k; });
      setCur(i);
      setPassed(L >= route.total - 1);
    };

    const frame = (now) => {
      raf = 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      root.current?.style.setProperty('--p', Math.min(1, window.scrollY / max).toFixed(4));
      if (!target) { last = 0; return; }
      if (!svg.current) { raf = requestAnimationFrame(frame); return; } // the journey is about to render
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      const k = (ms) => (still.matches ? 1 : 1 - Math.exp(-dt / ms)); // frame-rate independent easing

      let moving = false;
      if (!shown || shown.vw !== target.vw) {
        shown = { vw: target.vw, v: [...target.v] }; // first draw or a new width: no morph
        ns = [0, 0, 0, 0];
        L = null;
        apply();
      } else {
        const a = k(EASE_ROUTE);
        let changed = false;
        shown.v = shown.v.map((s, i) => {
          const t = target.v[i];
          if (s === t) return s;
          changed = true;
          const n = s + (t - s) * a;
          return Math.abs(t - n) < 0.5 ? t : n;
        });
        if (changed) { apply(); moving = shown.v.some((s, i) => s !== target.v[i]); }
      }

      const goal = lengthAt(route, window.scrollY + window.innerHeight * 0.5); // the commit aims for mid-screen
      if (L === null) L = goal;
      else { L += (goal - L) * k(EASE_HEAD); if (Math.abs(goal - L) < 0.5) L = goal; }
      draw();
      if (moving || L !== goal) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const remeasure = () => {
      setWide(mq.matches);
      target = mq.matches ? readLayout() : null;
      if (!target) shown = null;
      kick();
    };

    // panels opening, cards growing, images loading and resizes all move the sections
    const ro = new ResizeObserver(remeasure);
    const main = document.querySelector('main');
    if (main) ro.observe(main);
    remeasure();
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', remeasure);
    window.addEventListener('load', remeasure);
    mq.addEventListener('change', remeasure);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', remeasure);
      window.removeEventListener('load', remeasure);
      mq.removeEventListener('change', remeasure);
    };
  }, []);

  const stage = STAGES[cur];
  return (
    <nav className={`journey-nav${passed ? ' is-passed' : ''}`} ref={root} aria-label="Page pipeline">
      <span className="rail-bar" aria-hidden="true" />
      {wide && (
        <div className="journey" ref={box}>
          <svg className="journey__svg" ref={svg} aria-hidden="true">
            <path className="journey__case" ref={(el) => { lines.current[0] = el; }} />
            <path className="journey__track" ref={(el) => { lines.current[1] = el; }} />
            <path className="journey__fill" ref={(el) => { lines.current[2] = el; }} />
            <g ref={head} className="journey__head">
              <circle className="journey__pulse" r="7" />
              <circle className="journey__dot" r="7" />
            </g>
          </svg>
          <ol className="journey__stops">
            {STAGES.map((s, k) => {
              const state = passed || k < cur ? 'done' : k === cur ? 'run' : 'wait';
              return (
                <li key={s.id} ref={(el) => { stopEls.current[k] = el; }}
                  className={`journey__stop is-${state}${k === 0 ? ' journey__stop--first' : ''}`}>
                  <a href={s.href} aria-current={k === cur ? 'step' : undefined}>
                    <span className="journey__mark" aria-hidden="true" />
                    <span className="journey__label">
                      {k === LAST && passed ? '✓ deployed' : s.name} <span className="journey__sub">· {s.sub}</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </div>
      )}
      <p className="visually-hidden" aria-live="polite">
        {passed ? 'Pipeline passed: ready to ship' : `Stage ${cur + 1} of ${STAGES.length}: ${stage.name}`}
      </p>
    </nav>
  );
}
