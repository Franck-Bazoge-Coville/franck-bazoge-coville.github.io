'use client';
import { useRef } from 'react';
import { gsap, SplitText, useGSAP, MQ } from '../lib/gsap';

/** Shared project header: index, meta line, title reveal by line, summary. */
export function ProjectHead({ index, meta, title, children }) {
  const root = useRef();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        const split = SplitText.create(q('.proj__title'), { type: 'lines,words', mask: 'lines' });
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 88%' } });
        tl.from(q('.proj__index'), { yPercent: 100, autoAlpha: 0, duration: 0.8, ease: 'power3.out' })
          .from(split.words, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.06 }, '-=0.5')
          .from(q('.proj__meta, .proj__summary'), { y: 20, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1 }, '-=0.8');
        return () => split.revert();
      });
    },
    { scope: root }
  );

  return (
    <div ref={root} className="proj__head">
      <p className="proj__index mono">
        <span>{index}</span> / 04
      </p>
      <p className="proj__meta mono">{meta}</p>
      <h2 className="proj__title">{title}</h2>
      <div className="proj__summary">{children}</div>
    </div>
  );
}

/** "What I did" list: items slide in one after another. */
export function Did({ items, tags }) {
  const root = useRef();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        gsap.from(q('li'), {
          x: -24,
          autoAlpha: 0,
          duration: 0.8,
          ease: 'power3.out',
          stagger: 0.08,
          scrollTrigger: { trigger: root.current, start: 'top 92%' },
        });
      });
    },
    { scope: root }
  );

  return (
    <div ref={root} className="did">
      <h3 className="did__title mono">What I did</h3>
      <ul className="did__list">
        {items.map((it, i) => (
          <li key={i}>
            <span className="did__n mono">{String(i + 1).padStart(2, '0')}</span>
            <span>{it}</span>
          </li>
        ))}
      </ul>
      <ul className="tags">
        {tags.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}
