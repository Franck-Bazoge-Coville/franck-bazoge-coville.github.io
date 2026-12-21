'use client';
import { useEffect, useRef, useState } from 'react';
import { plantForest, seeded } from '../lib/forest';
import { RUNS } from '../lib/requests';

const SWEEP = 1500; // ms
const ease = (t) => 1 - (1 - t) ** 2.2;

/** Which requests failed: spread over the trees in front, where they are easy to see. */
function failedCells(cells, w, h, count) {
  const rand = seeded(7);
  const near = cells.filter((c) => c.near).length;
  const picked = [];
  for (let tries = 0; picked.length < count && tries < 9000; tries++) {
    const i = Math.floor(rand() * near);
    const gap = (w / count) * (tries > 6000 ? 0 : tries > 3000 ? 0.4 : 0.75);
    const { x, y } = cells[i];
    if (x < 16 || x > w - 16 || y > h - 24) continue; // never cut by the edge
    if (!picked.includes(i) && picked.every((k) => Math.hypot(cells[k].x - cells[i].x, cells[k].y - cells[i].y) > gap)) picked.push(i);
  }
  return new Set(picked);
}

/**
 * One dot per request of the deploy test, shown after the fix first. Together they make the forest from the opening photo.
 * Terracotta means a lost request, and it is used for nothing else on the site.
 */
export default function Requests() {
  const canvas = useRef(null);
  const play = useRef(() => {});
  const [run, setRun] = useState('after');

  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const css = getComputedStyle(el);
    const ivory = css.getPropertyValue('--dot');
    const mist = css.getPropertyValue('--mist');
    const red = css.getPropertyValue('--failed');
    let grid, raf = 0, from = null, to = 'after';

    const measure = () => {
      const w = el.clientWidth, h = el.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      el.width = w * dpr; el.height = h * dpr;
      const { cell, cells } = plantForest(w, h, RUNS.before.total);
      grid = { w, h, dpr, cell, cells, failed: failedCells(cells, w, h, RUNS.before.failed) };
    };

    const draw = (p) => {
      const { w, h, dpr, cell, cells, failed } = grid;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const reach = cell * 5;
      const front = p * (w + reach * 2) - reach;
      const layers = [new Path2D(), new Path2D(), new Path2D()]; // mist, near, failed
      cells.forEach(({ x, y, near }, i) => {
        const d = x - front;
        const state = d < 0 ? to : from;
        if (!state || i >= RUNS[state].total) return; // no request here
        const lost = state === 'before' && failed.has(i);
        const swell = p < 1 ? Math.exp(-((d / cell) ** 2) / 10) : 0; // dots grow as the sweep passes, like wind
        const size = near ? 0.36 : 0.2;
        const r = lost ? Math.max(cell * 0.62, 4.5) : cell * (size + (0.46 - size) * swell);
        const path = layers[lost ? 2 : near];
        path.moveTo(x + r, y);
        path.arc(x, y, r, 0, Math.PI * 2);
      });
      ctx.fillStyle = mist; ctx.fill(layers[0]);
      ctx.fillStyle = ivory; ctx.fill(layers[1]);
      ctx.fillStyle = red; ctx.fill(layers[2]);
    };

    play.current = (next) => {
      cancelAnimationFrame(raf);
      from = next === to ? null : to;
      to = next;
      if (still.matches) { draw(1); return; }
      let start = 0;
      const step = (t) => {
        start ||= t;
        const k = Math.min(1, (t - start) / SWEEP);
        draw(ease(k));
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    measure();
    if (still.matches) draw(1);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (!still.matches) play.current(to);
    }, { threshold: 0.3 });
    io.observe(el);
    let width = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === width) return; // phones change the height while scrolling
      width = el.clientWidth;
      cancelAnimationFrame(raf);
      measure();
      draw(1);
    });
    ro.observe(el);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, []);

  const toggle = () => {
    const next = run === 'before' ? 'after' : 'before';
    setRun(next);
    play.current(next);
  };
  const count = (n) => n.toLocaleString('en-US');

  return (
    <figure className="req">
      <figcaption className="wrap req__bar">
        <p aria-live="polite">
          {run === 'after'
            ? <>Each dot is a request sent during a production deploy. All {count(RUNS.after.total)} were answered.</>
            : <>Before my fix, the same test lost <strong>{RUNS.before.failed}</strong> of {count(RUNS.before.total)} requests.</>}
        </p>
        <button type="button" className="btn" onClick={toggle}>
          {run === 'after' ? 'See it before my fix' : 'Apply the fix'}
        </button>
      </figcaption>
      <canvas ref={canvas} className="req__field" aria-hidden="true" />
    </figure>
  );
}
