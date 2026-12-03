'use client';
import { useEffect } from 'react';

/**
 * All the page's scripted behaviour, in one place:
 *  - [data-reveal] gets .is-in the first time it enters the viewport (short fade-in)
 *  - [data-live] gets .is-live while on screen (the pipeline animation only runs when visible)
 *  - the nav highlights the section you are reading
 *  - a soft light follows the mouse (.spot, via --mx / --my)
 */
export default function Behaviors() {
  useEffect(() => {
    // for the people who open the devtools
    console.log('%cFrom commit to prod.', 'font: 600 18px system-ui, sans-serif; color: #4ADE80');
    console.log('Looking under the hood? There is a flag hidden on this site.\nHint: robots are bad at keeping secrets.');

    // a soft light that follows the mouse (fine pointers only)
    const root = document.documentElement;
    let raf = 0, mx = 0, my = 0;
    const onMove = (e) => {
      mx = e.clientX; my = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        root.style.setProperty('--mx', `${mx}px`);
        root.style.setProperty('--my', `${my}px`);
        root.classList.add('has-spot');
      });
    };
    const onOut = (e) => { if (!e.relatedTarget) root.classList.remove('has-spot'); };
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (fine) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('mouseout', onOut);
    }
    const stopSpot = () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseout', onOut);
      cancelAnimationFrame(raf);
    };

    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
      return stopSpot;
    }

    const reveal = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); reveal.unobserve(e.target); }
      }),
      { rootMargin: '0px 0px -6% 0px' }
    );
    document.querySelectorAll('[data-reveal]').forEach((el) => reveal.observe(el));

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

    return () => { reveal.disconnect(); live.disconnect(); sections.disconnect(); stopSpot(); };
  }, []);

  return null;
}
