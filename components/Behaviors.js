'use client';
import { useEffect } from 'react';

/**
 * All the page's scripted behaviour, in one place:
 *  - [data-reveal] gets .is-in the first time it enters the viewport (fade-up, diagram lines draw in)
 *  - [data-live] gets .is-live while on screen (looping diagram animations only run when visible)
 *  - the nav highlights the section you are reading
 */
export default function Behaviors() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
      return;
    }

    // triggers as soon as the element is a little inside the screen, so it is done long before it is centred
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

    const links = document.querySelectorAll('.header__nav a');
    const sheets = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const group = e.target.dataset.nav;
        links.forEach((a) => a.toggleAttribute('aria-current', a.getAttribute('href') === `#${group}`));
      }),
      { rootMargin: '-45% 0px -54% 0px' }
    );
    document.querySelectorAll('[data-nav]').forEach((el) => sheets.observe(el));

    return () => { reveal.disconnect(); live.disconnect(); sheets.disconnect(); };
  }, []);

  return null;
}
