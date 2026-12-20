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
const LAYER_Y = [58, 124, 190, 256];
const LAYER_H = 46;

const STAGES = ['lint', 'test', 'build', 'deploy'];
const NODE_X = [70, 180, 290, 400];
const ORDER = ['l1', 'l2', 'l3', 'l4', 'grafana', ...STAGES];

// phone layout (CSS shows it below 600px): same parts, stacked, so nothing needs a sideways swipe
const P_LAYER_Y = [46, 106, 166, 226];
const P_NODE_X = [50, 137, 224, 311];

const LINKS = { '#kubernetes': 'l2', '#ci-cd': 'deploy' };

export default function YodditExplorer() {
  const [sel, setSel] = useState('l2');
  const [focusable, setFocusable] = useState('l2'); // one Tab stop for the diagram; arrows move inside it
  const figure = useRef(null);
  const p = PARTS[sel];

  // the diagram exists twice (desktop and phone): focus the one that is shown
  const focusPart = (id) =>
    [...figure.current.querySelectorAll(`[data-part="${id}"]`)].find((el) => el.getClientRects().length)?.focus();
  const pick = (id) => { setSel(id); setFocusable(id); };

  // links such as #ci-cd (the strip under the hero) open the matching part
  useEffect(() => {
    const open = (hash) => LINKS[hash] && pick(LINKS[hash]);
    const onClick = (e) => open(e.target.closest?.('a[href^="#"]')?.hash);
    open(window.location.hash);
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // every box and stage is a button: click, tap, or Tab + Enter (the arrow keys move between parts)
  const hit = (id, extra = '') => ({
    className: `hit ${extra}${sel === id ? ' is-sel' : ''}`,
    role: 'button',
    tabIndex: focusable === id ? 0 : -1,
    'aria-pressed': sel === id,
    'aria-label': PARTS[id].title,
    'data-part': id,
    onClick: () => pick(id),
    onKeyDown: (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(id); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = ORDER[(ORDER.indexOf(id) + (e.key === 'ArrowRight' ? 1 : ORDER.length - 1)) % ORDER.length];
        setFocusable(next);
        focusPart(next);
      }
    },
  });

  return (
    <section className="system" id="kubernetes" aria-labelledby="explore-title">
      <div className="wrap">
      <h3 id="explore-title">Pick any part to see its config and what I did there</h3>
      <div className="explore-grid">
      <figure className="explore-grid__fig" id="ci-cd" ref={figure}>
        <div className="diagram-scroll">
          <svg className="diagram diagram--explore" viewBox="0 0 640 440" role="group"
            aria-label="Yoddit production stack and CI pipeline. Each part is a button that shows what it does and my part in it.">
            <defs>
              <marker id="yod-a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0L8 4L0 8z" className="d-head" />
              </marker>
              <marker id="yod-b" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0L8 4L0 8z" className="d-head d-head--acc" />
              </marker>
            </defs>

            {/* cluster */}
            <rect x="20" y="20" width="430" height="300" rx="12" className="d-frame" />
            <text x="34" y="42" className="d-l">kubernetes cluster</text>

            {LAYERS.map((l, i) => {
              const y = LAYER_Y[i];
              return (
                <g key={l.id}>
                  {i < 3 && <path d={`M230 ${y + LAYER_H} V${LAYER_Y[i + 1] - 2}`} className="d-line" markerEnd="url(#yod-a)" />}
                  <path d={`M410 ${y + LAYER_H / 2} H436`} className="d-dash" />
                  <g {...hit(l.id)}>
                    <rect x="50" y={y} width="360" height={LAYER_H} rx="8" className="d-box" />
                    <text x="66" y={y + 20} className="d-t">{l.name}</text>
                    <text x="66" y={y + 38} className="d-s">{l.sub}</text>
                    <text x="394" y={y + 28} textAnchor="end" className="d-l">L{i + 1}</text>
                  </g>
                </g>
              );
            })}

            {/* metrics bus to Grafana */}
            <path d={`M436 ${LAYER_Y[0] + LAYER_H / 2} V${LAYER_Y[3] + LAYER_H / 2}`} className="d-dash" />
            <path d="M436 240 H468" className="d-dash" markerEnd="url(#yod-a)" />
            <g {...hit('grafana')}>
              <rect x="470" y="196" width="154" height="92" rx="8" className="d-box" />
              <text x="486" y="224" className="d-t">Grafana</text>
              <text x="486" y="246" className="d-s">thresholds</text>
              <text x="486" y="266" className="d-s d-s--acc">deploy markers</text>
              {/* a tiny graph with two deploys marked as thin blue lines */}
              <g aria-hidden="true">
                <polyline points="566,230 576,222 586,226 596,212 606,217 614,214" className="d-spark" />
                <path d="M581 206 V236 M601 206 V236" className="d-marker" />
              </g>
            </g>

            {/* pipeline */}
            <text x="20" y="364" className="d-l">gitlab ci · every merge to main</text>
            {STAGES.map((s, i) => (
              <g key={s} {...hit(s, 'hit--stage')}>
                <rect x={NODE_X[i] - 50} y="383" width="100" height="52" rx="8" className="d-hitbox" />
              </g>
            ))}
            <path d={`M${NODE_X[0]} 400 H${NODE_X[3]}`} className="d-line d-line--acc" />
            {STAGES.map((s, i) => (
              <g key={s} className={`stage${sel === s ? ' is-sel' : ''}`} aria-hidden="true">
                <circle cx={NODE_X[i]} cy="400" r="8" className="pipe-node" />
                <text x={NODE_X[i]} y="430" textAnchor="middle" className="d-t">{s}</text>
              </g>
            ))}

            {/* deploy rolls out to the cluster and marks Grafana */}
            <path d={`M${NODE_X[3]} 391 V324`} className="d-line d-line--acc" markerEnd="url(#yod-b)" />
            <text x={NODE_X[3] + 10} y="360" className="d-l">rollout</text>
            <path d={`M${NODE_X[3] + 9} 400 H547 V292`} className="d-dash d-dash--acc" markerEnd="url(#yod-b)" />
            <text x="557" y="352" className="d-l">deploy</text>
            <text x="557" y="367" className="d-l">marker</text>
          </svg>

          <svg className="diagram diagram--phone" viewBox="0 0 360 480" role="group"
            aria-label="Yoddit production stack and CI pipeline. Each part is a button that shows what it does and my part in it.">
            <defs>
              <marker id="yod-pa" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0L8 4L0 8z" className="d-head" />
              </marker>
              <marker id="yod-pb" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0L8 4L0 8z" className="d-head d-head--acc" />
              </marker>
            </defs>

            <rect x="8" y="8" width="344" height="282" rx="12" className="d-frame" />
            <text x="22" y="32" className="d-l">kubernetes cluster</text>
            {LAYERS.map((l, i) => {
              const y = P_LAYER_Y[i];
              return (
                <g key={l.id}>
                  {i < 3 && <path d={`M180 ${y + LAYER_H} V${P_LAYER_Y[i + 1] - 2}`} className="d-line" markerEnd="url(#yod-pa)" />}
                  <g {...hit(l.id)}>
                    <rect x="22" y={y} width="316" height={LAYER_H} rx="8" className="d-box" />
                    <text x="36" y={y + 20} className="d-t">{l.name}</text>
                    <text x="36" y={y + 37} className="d-s">{l.sub}</text>
                    <text x="324" y={y + 28} textAnchor="end" className="d-l">L{i + 1}</text>
                  </g>
                </g>
              );
            })}

            <path d="M290 290 V318" className="d-dash" markerEnd="url(#yod-pa)" />
            <g {...hit('grafana')}>
              <rect x="8" y="322" width="344" height="50" rx="8" className="d-box" />
              <text x="24" y="352" className="d-t">Grafana</text>
              <text x="112" y="352" className="d-s d-s--acc">deploy markers</text>
              <g aria-hidden="true">
                <polyline points="294,356 304,348 314,352 324,338 334,343 342,340" className="d-spark" />
                <path d="M309 332 V362 M329 332 V362" className="d-marker" />
              </g>
            </g>

            <text x="8" y="400" className="d-l">gitlab ci · every merge to main</text>
            {STAGES.map((s, i) => (
              <g key={s} {...hit(s, 'hit--stage')}>
                <rect x={P_NODE_X[i] - 40} y="410" width="80" height="62" rx="8" className="d-hitbox" />
              </g>
            ))}
            <path d={`M${P_NODE_X[0]} 430 H${P_NODE_X[3]}`} className="d-line d-line--acc" />
            {STAGES.map((s, i) => (
              <g key={s} className={`stage${sel === s ? ' is-sel' : ''}`} aria-hidden="true">
                <circle cx={P_NODE_X[i]} cy="430" r="8" className="pipe-node" />
                <text x={P_NODE_X[i]} y="461" textAnchor="middle" className="d-t">{s}</text>
              </g>
            ))}
            <path d={`M${P_NODE_X[3]} 421 V376`} className="d-dash d-dash--acc" markerEnd="url(#yod-pb)" />
          </svg>
        </div>
      </figure>

      <div className="explore" aria-live="polite">
        <h4>{p.title}</h4>
        <p>{p.text}</p>
        <p>{p.mine ? <><strong>My part:</strong> {p.mine}</> : 'Built by my teammates.'}</p>
        {p.shot && <p className="links"><a href={p.shot.src}>Open the dashboard</a></p>}
        <div className="screen">
          <FilePath path={p.file} />
          <Code code={p.code} />
        </div>
      </div>
      </div>
      </div>
    </section>
  );
}
