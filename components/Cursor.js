'use client';
import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';

/** Dot + ring cursor. The ring grows and shows a label over [data-cursor] elements. */
export default function Cursor() {
  const dot = useRef();
  const ring = useRef();
  const label = useRef();

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    document.documentElement.classList.add('has-cursor');
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.08, ease: 'power3' });
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.08, ease: 'power3' });
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3' });
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3' });

    const move = (e) => {
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
    };
    const over = (e) => {
      const t = e.target.closest('a, button, [data-cursor]');
      if (!t) return;
      const text = t.getAttribute('data-cursor') || '';
      label.current.textContent = text;
      ring.current.classList.toggle('is-label', !!text);
      ring.current.classList.add('is-hover');
    };
    const out = (e) => {
      const t = e.target.closest('a, button, [data-cursor]');
      if (!t || t.contains(e.relatedTarget)) return;
      ring.current.classList.remove('is-hover', 'is-label');
    };
    const down = () => ring.current.classList.add('is-down');
    const up = () => ring.current.classList.remove('is-down');

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over);
    document.addEventListener('pointerout', out);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      document.removeEventListener('pointerout', out);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
    };
  }, []);

  return (
    <div className="cursor" aria-hidden="true">
      <div ref={ring} className="cursor__ring"><span ref={label} /></div>
      <div ref={dot} className="cursor__dot" />
    </div>
  );
}
