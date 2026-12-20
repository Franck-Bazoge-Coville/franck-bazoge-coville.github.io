'use client';
import { useEffect, useRef, useState } from 'react';
import { RUNS } from '../lib/requests';

const SWEEP = 1500; // ms
const ease = (t) => 1 - (1 - t) ** 2.2;

/** Where the failed requests sit: spread over the field with a fixed seed, so every visit looks the same. */
function failedCells(cols, rows, count) {
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const gap = Math.sqrt((cols * rows) / count) * 0.62;
  const picked = [];
  for (let tries = 0; picked.length < count && tries < 5000; tries++) {
    const c = 2 + Math.floor(rand() * (cols - 4));
    const r = 2 + Math.floor(rand() * (rows - 5)); // never in the last, shorter row
    if (picked.every((p) => Math.hypot(p.c - c, p.r - r) > gap * (tries > 2000 ? 0.5 : 1))) picked.push({ c, r });
  }
  return new Set(picked.map((p) => p.r * cols + p.c));
}

/**
 * One dot per request of the deploy test, shown after the fix first. Dots fill from the bottom up and shrink towards the text.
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
    const red = css.getPropertyValue('--failed');
    let grid, raf = 0, from = null, to = 'after';

    const measure = () => {
      const w = el.clientWidth, h = el.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      el.width = w * dpr; el.height = h * dpr;
      const n = RUNS.before.total;
      // the largest cell that still fits every request
      let cell = Math.sqrt((w * h) / n);
      while (Math.floor(w / cell) * Math.floor(h / cell) < n) cell *= 0.995;
      const cols = Math.floor(w / cell), rows = Math.ceil(n / cols);
      grid = { w, h, dpr, cell, cols, rows, left: (w - cols * cell) / 2, failed: failedCells(cols, rows, RUNS.before.failed) };
    };

    const look = (state, i) => {
      if (!state || i >= RUNS[state].total) return 0; // no request here
      return state === 'before' && grid.failed.has(i) ? 2 : 1;
    };

    const draw = (p) => {
      const { w, h, dpr, cell, cols, rows, left } = grid;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const front = p * (cols + 10) - 5;
      const layers = [new Path2D(), new Path2D()];
      for (let i = 0; i < RUNS.before.total; i++) {
        const c = i % cols, d = c - front;
        const kind = look(d < 0 ? to : from, i);
        if (!kind) continue;
        const swell = p < 1 ? Math.exp(-(d * d) / 10) : 0; // dots grow as the sweep passes
        const row = Math.floor(i / cols); // 0 is the bottom row
        const size = 0.4 - 0.28 * (row / (rows - 1));
        const r = cell * (kind === 2 ? 0.46 : size + (0.46 - size) * swell);
        const x = left + (c + 0.5) * cell, y = h - (row + 0.6) * cell;
        const path = layers[kind - 1];
        path.moveTo(x + r, y);
        path.arc(x, y, r, 0, Math.PI * 2);
      }
      ctx.fillStyle = ivory; ctx.fill(layers[0]);
      ctx.fillStyle = red; ctx.fill(layers[1]);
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
