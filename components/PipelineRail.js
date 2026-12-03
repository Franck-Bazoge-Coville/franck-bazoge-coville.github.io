'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * The page as a CI run: each section is a stage, and stages pass as you scroll.
 * Wide screens: a vertical rail beside the content. Narrower screens: a thin bar under the header.
 */
const STAGES = [
  { id: 'hero', href: '#top', name: 'commit', sub: 'intro' },
  { id: 'work', href: '#work', name: 'build', sub: 'projects' },
  { id: 'lab', href: '#lab', name: 'scan', sub: 'security lab' },
  { id: 'about', href: '#about', name: 'review', sub: 'about' },
  { id: 'contact', href: '#contact', name: 'deploy', sub: 'contact' },
];
const LAST = STAGES.length - 1;

export default function PipelineRail() {
  const ref = useRef(null);
  const [cur, setCur] = useState(0);
  const [passed, setPassed] = useState(false);

  useEffect(() => {
    const els = STAGES.map((s) => document.getElementById(s.id));
    let raf = 0;

    const update = () => {
      raf = 0;
      const mark = window.innerHeight * 0.5;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let i = 0;
      els.forEach((el, k) => { if (el && el.getBoundingClientRect().top <= mark) i = k; });
      const r = els[i]?.getBoundingClientRect();
      const f = r ? Math.min(1, Math.max(0, (mark - r.top) / r.height)) : 0;
      const p = atEnd ? 1 : Math.min(1, (i + f) / LAST);
      ref.current?.style.setProperty('--p', p.toFixed(4));
      setCur(atEnd ? LAST : i);
      setPassed(atEnd);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <nav className={`rail${passed ? ' is-passed' : ''}`} ref={ref} aria-label="Page pipeline">
      <p className="rail__head">pipeline · this page</p>
      <div className="rail__body">
        <span className="rail__track" aria-hidden="true" />
        <span className="rail__fill" aria-hidden="true" />
        <ol className="rail__list">
          {STAGES.map((s, k) => {
            const state = passed || k < cur ? 'done' : k === cur ? 'run' : 'wait';
            return (
              <li key={s.id} className={`rail__stage is-${state}`}>
                <a href={s.href} aria-current={k === cur ? 'step' : undefined}>
                  <span className="rail__dot" aria-hidden="true" />
                  <span className="rail__name">{s.name}</span>
                  <span className="rail__sub">{s.sub}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </div>
      <p className="rail__status" aria-live="polite">
        {passed ? <><span className="rail__ok">✓ passed</span><br />ready to ship</> : <>running · {cur + 1}/{STAGES.length}</>}
      </p>
    </nav>
  );
}
