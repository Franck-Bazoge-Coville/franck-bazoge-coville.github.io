'use client';
import { useEffect, useRef, useState } from 'react';
import { PARTS } from '../lib/yoddit';
import Code, { FilePath } from './Code';

const LAYERS = [
  { id: 'l1', name: 'Traefik ingress', sub: 'TLS via cert-manager' },
  { id: 'l2', name: 'nginx · Angular 21', sub: 'frontend pod' },
  { id: 'l3', name: 'gunicorn · Flask 3.1', sub: 'backend pod' },
  { id: 'l4', name: 'PostgreSQL 16 · MinIO', sub: 'CloudNativePG · image storage' },
];
const STAGES = ['lint', 'test', 'build', 'deploy'];
const ORDER = [...LAYERS.map((l) => l.id), 'grafana', ...STAGES];
const LINKS = { '#kubernetes': 'l2', '#ci-cd': 'deploy' };

/** One diagram made of buttons. CSS rearranges it for phones, so it is in the page only once. */
export default function YodditExplorer() {
  const [sel, setSel] = useState('l2');
  const [focusable, setFocusable] = useState('l2'); // one Tab stop for the diagram; arrows move inside it
  const [open, setOpen] = useState(false); // the config excerpt stays as you left it when you pick another part
  const diagram = useRef(null);
  const p = PARTS[sel];
  const config = p.file.endsWith('.json') ? 'config' : 'YAML';

  const pick = (id) => { setSel(id); setFocusable(id); };

  // links such as #ci-cd (the strip under the hero) select the matching part
  useEffect(() => {
    const follow = (hash) => LINKS[hash] && pick(LINKS[hash]);
    const onClick = (e) => follow(e.target.closest?.('a[href^="#"]')?.hash);
    follow(window.location.hash);
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  const part = (id, className) => ({
    type: 'button',
    className,
    'data-part': id,
    'aria-pressed': sel === id,
    tabIndex: focusable === id ? 0 : -1,
    onClick: () => pick(id),
    onKeyDown: (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = ORDER[(ORDER.indexOf(id) + step + ORDER.length) % ORDER.length];
      setFocusable(next);
      diagram.current.querySelector(`[data-part="${next}"]`).focus();
    },
  });

  return (
    <section className="system" id="kubernetes" aria-labelledby="explore-title">
      <div className="wrap">
        <h4 className="sub" id="explore-title">Pick any part to see what I did there</h4>
        <div className="explore-grid">
          <div className="stack" id="ci-cd" ref={diagram} role="group" aria-label="Yoddit production stack and CI pipeline. Use the arrow keys to move between parts.">
            <div className="stack__cluster">
              <p className="stack__label">kubernetes cluster</p>
              {LAYERS.map((l, i) => (
                <button key={l.id} {...part(l.id, 'part')}>
                  <span className="part__name">{l.name}</span>
                  <span className="part__n" aria-hidden="true">L{i + 1}</span>
                  <span className="part__sub">{l.sub}</span>
                </button>
              ))}
            </div>
            <div className="stack__grafana">
              <button {...part('grafana', 'part')}>
                <span className="part__name">Grafana</span>
                <span className="part__sub">thresholds, deploy markers</span>
              </button>
            </div>
            <div className="stack__pipe">
              {STAGES.map((s) => <button key={s} {...part(s, 'stage')}>{s}</button>)}
              <p className="stack__label">gitlab ci · every merge to main</p>
              <span className="wire wire--rollout" aria-hidden="true">rollout</span>
              <span className="wire wire--marker" aria-hidden="true">deploy marker</span>
            </div>
          </div>

          <div className="explore">
            <div className="explore__text" aria-live="polite">
              <h5>{p.title}</h5>
              <p>{p.text}</p>
              <p>{p.mine ? <><strong>My part:</strong> {p.mine}</> : 'Built by my teammates.'}</p>
              {p.shot && <p><a href={p.shot.src}>Open the dashboard</a></p>}
            </div>
            <button type="button" className="toggle" aria-expanded={open} aria-controls="part-config" onClick={() => setOpen(!open)}>
              {open ? 'Hide' : 'Show'} {config}
            </button>
            <div className="screen" id="part-config" hidden={!open}>
              <FilePath path={p.file} />
              <Code code={p.code} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
