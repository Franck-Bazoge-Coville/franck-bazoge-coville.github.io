'use client';
import { useEffect } from 'react';

/**
 * All the page's scripted behaviour, in one place:
 *  - [data-reveal] gets .is-in the first time it enters (or is scrolled past) the viewport: short fade-in
 *  - [data-count] numbers count up once when they come into view (the final value is already in the HTML)
 *  - [data-live] gets .is-live while on screen (the pipeline animation only runs when visible)
 *  - the nav highlights the section you are reading
 *  - cards get --cx / --cy under the cursor, for their soft hover light
 */
export default function Behaviors() {
  useEffect(() => {
    // for the people who open the devtools
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    console.log('%cFrom commit to prod.', `font: 600 18px system-ui, sans-serif; color: ${accent}`);
    console.log('Looking under the hood? There is a flag hidden on this site, two steps away.\nHint: robots are bad at keeping secrets.');

    const cleanups = [];
    const motion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // card light (fine pointers only)
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const onMove = (e) => {
        const card = e.target.closest?.('.card');
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty('--cx', `${e.clientX - r.left}px`);
        card.style.setProperty('--cy', `${e.clientY - r.top}px`);
      };
      document.addEventListener('pointermove', onMove, { passive: true });
      cleanups.push(() => document.removeEventListener('pointermove', onMove));
    }

    const revealAll = () => document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
    window.addEventListener('beforeprint', revealAll);
    cleanups.push(() => window.removeEventListener('beforeprint', revealAll));

    if (!('IntersectionObserver' in window)) {
      revealAll();
      return () => cleanups.forEach((f) => f());
    }

    const reveal = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); reveal.unobserve(e.target); }
      }),
      { threshold: 0.1 }
    );
    document.querySelectorAll('[data-reveal]').forEach((el) => reveal.observe(el));

    // a jump (End key, a link, a restored scroll position) can skip a section without it ever intersecting
    let raf = 0;
    const catchUp = () => {
      raf = 0;
      document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) { el.classList.add('is-in'); reveal.unobserve(el); }
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(catchUp); };
    window.addEventListener('scroll', onScroll, { passive: true });
    cleanups.push(() => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); });

    // count-ups
    const count = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        count.unobserve(e.target);
        const el = e.target;
        const to = Number(el.dataset.count);
        if (!motion || !to) return;
        const start = performance.now();
        const step = (t) => {
          const k = Math.min(1, (t - start) / 900);
          el.textContent = Math.round(to * (1 - (1 - k) ** 3)).toLocaleString('en-US');
          if (k < 1) requestAnimationFrame(step);
        };
        el.textContent = '0';
        requestAnimationFrame(step);
      }),
      { threshold: 0.6 }
    );
    document.querySelectorAll('[data-count]').forEach((el) => count.observe(el));

    const live = new IntersectionObserver((entries) =>
      entries.forEach((e) => e.target.classList.toggle('is-live', e.isIntersecting))
    );
    document.querySelectorAll('[data-live]').forEach((el) => live.observe(el));

    const links = document.querySelectorAll('.header__nav a[href^="#"]');
    const sections = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const id = e.target.dataset.nav;
        links.forEach((a) => a.toggleAttribute('aria-current', a.getAttribute('href') === `#${id}`));
      }),
      { rootMargin: '-45% 0px -54% 0px' }
    );
    document.querySelectorAll('[data-nav]').forEach((el) => sections.observe(el));

    return () => {
      reveal.disconnect(); count.disconnect(); live.disconnect(); sections.disconnect();
      cleanups.forEach((f) => f());
    };
  }, []);

  return null;
}
