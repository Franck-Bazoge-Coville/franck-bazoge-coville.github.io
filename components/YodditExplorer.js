'use client';
import { useState } from 'react';
import { PARTS, SUMMARY } from '../lib/yoddit';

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

/** Tiny YAML colouring: comments dimmed, keys muted, values bright. */
function Code({ code }) {
  return (
    <pre className="code"><code>
      {code.split('\n').map((line, i) => {
        if (line.trimStart().startsWith('#')) return <span key={i} className="code__c">{line}{'\n'}</span>;
        const m = line.match(/^(\s*(?:-\s+)?)([A-Za-z_][\w.\-/]*:)(\s.*|)$/);
        if (m) return <span key={i}>{m[1]}<span className="code__k">{m[2]}</span>{m[3]}{'\n'}</span>;
        return <span key={i}>{line}{'\n'}</span>;
      })}
    </code></pre>
  );
}

const Shot = ({ shot }) => <img className="explore__shot" src={shot.src} alt={shot.alt || ''} loading="lazy" />;

export default function YodditExplorer() {
  const [sel, setSel] = useState(null); // null = summary
  const [hover, setHover] = useState(null); // part highlighted from the summary list
  const [touched, setTouched] = useState(false); // hides the ghost cursor after the first click
  const [view, setView] = useState('code');
  const p = sel && PARTS[sel];
  const hasShot = Boolean(p?.shot?.src);
  // clicking the open part again goes back to the summary
  const pick = (id) => { setSel((cur) => (cur === id ? null : id)); setView('code'); setHover(null); setTouched(true); };

  // every box and stage is a button: click, tap, or Tab + Enter (arrows move between parts)
  const hit = (id, extra = '') => ({
    className: `hit ${extra}${sel === id ? ' is-sel' : ''}${hover === id ? ' is-hint' : ''}`,
    role: 'button',
    tabIndex: 0,
    'aria-pressed': sel === id,
    'aria-label': sel === id ? `${PARTS[id].title}: back to summary` : `${PARTS[id].title}: show details`,
    'data-part': id,
    onClick: () => pick(id),
    onKeyDown: (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(id); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = ORDER[(ORDER.indexOf(id) + (e.key === 'ArrowRight' ? 1 : ORDER.length - 1)) % ORDER.length];
        pick(next);
        e.currentTarget.ownerSVGElement.querySelector(`[data-part="${next}"]`)?.focus();
      }
    },
  });

  return (
    <div className="explore-grid">
      <figure className="explore-grid__fig" data-live>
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
              <text x="486" y="246" className="d-s">alerts</text>
              <text x="486" y="266" className="d-s d-s--acc">deploy markers</text>
              {/* a tiny graph with two deploys marked as thin orange lines */}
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
                <circle cx={NODE_X[i]} cy="400" r="8" className={`pipe-node pipe-node--${i}`} />
                <text x={NODE_X[i]} y="430" textAnchor="middle" className="d-t">{s}</text>
              </g>
            ))}
            <circle cx={NODE_X[0]} cy="400" r="3.5" className="pipe-commit" />

            {/* deploy rolls out to the cluster and marks Grafana */}
            <path d={`M${NODE_X[3]} 391 V324`} className="d-line d-line--acc" markerEnd="url(#yod-b)" />
            <text x={NODE_X[3] + 10} y="360" className="d-l">rollout</text>
            <path d={`M${NODE_X[3] + 9} 400 H547 V292`} className="d-dash d-dash--acc" markerEnd="url(#yod-b)" />
            <text x="557" y="352" className="d-l">deploy</text>
            <text x="557" y="367" className="d-l">marker</text>

            {/* ghost cursor: shows the diagram is clickable, until the first click */}
            {!touched && (
              <g className="ghost" aria-hidden="true">
                <circle cx="322" cy="207" r="10" className="ghost__ring" />
                <path className="ghost__arrow" transform="translate(322 207) scale(1.25)"
                  d="M0 0 L0 16 L4.5 12 L7.5 19 L10.5 17.8 L7.6 10.9 L13 10.9 Z" />
              </g>
            )}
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
              <text x="112" y="352" className="d-s">alerts ·</text>
              <text x="180" y="352" className="d-s d-s--acc">deploy markers</text>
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
                <circle cx={P_NODE_X[i]} cy="430" r="8" className={`pipe-node pipe-node--${i}`} />
                <text x={P_NODE_X[i]} y="461" textAnchor="middle" className="d-t">{s}</text>
              </g>
            ))}
            <circle cx={P_NODE_X[0]} cy="430" r="3.5" className="pipe-commit pipe-commit--phone" />
            <path d={`M${P_NODE_X[3]} 421 V376`} className="d-dash d-dash--acc" markerEnd="url(#yod-pb)" />

            {!touched && (
              <g className="ghost" aria-hidden="true">
                <circle cx="282" cy="189" r="10" className="ghost__ring" />
                <path className="ghost__arrow" transform="translate(282 189) scale(1.25)"
                  d="M0 0 L0 16 L4.5 12 L7.5 19 L10.5 17.8 L7.6 10.9 L13 10.9 Z" />
              </g>
            )}
          </svg>
        </div>
        <figcaption className="caption">
          Production stack and CI · <span className="caption__hint">click any box or stage</span>
        </figcaption>
      </figure>

      <div className="explore" aria-live="polite">
        {!p ? (
          <div className="explore__text" key="summary">
            <p className="meta">overview</p>
            <h4 className="explore__title">What I did</h4>
            <ul className="summary">
              {SUMMARY.map((it) => (
                <li key={it.part}>
                  <button type="button" onClick={() => pick(it.part)}
                    onMouseEnter={() => setHover(it.part)} onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(it.part)} onBlur={() => setHover(null)}>
                    <span>{it.text}</span><span className="summary__go" aria-hidden="true">→</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="explore__hint">
              <svg viewBox="0 0 14 20" aria-hidden="true"><path d="M0 0 L0 16 L4.5 12 L7.5 19 L10.5 17.8 L7.6 10.9 L13 10.9 Z" /></svg>
              Click any box or stage in the diagram for details and config.
            </p>
          </div>
        ) : (
          <>
            <div className="explore__text" key={sel}>
              <div className="explore__top">
                <p className="meta">{p.kicker}</p>
                <button type="button" className="explore__back" onClick={() => pick(sel)}>← Summary</button>
              </div>
              <h4 className="explore__title">{p.title}</h4>
              <p className="explore__desc">{p.text}</p>
              {p.mine && (
                <div className="explore__mine">
                  <span className="label">My part</span>
                  <p>{p.mine}</p>
                </div>
              )}
            </div>
            <div className="explore__code frame" key={`${sel}-code`}>
              <div className="frame__bar">
                <i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" />
                {hasShot ? (
                  <span className="tabs" role="tablist" aria-label="Show">
                    <button type="button" role="tab" aria-selected={view === 'code'} onClick={() => setView('code')}>{p.file}</button>
                    <button type="button" role="tab" aria-selected={view === 'shot'} onClick={() => setView('shot')}>screenshot</button>
                  </span>
                ) : (
                  <span>{p.file}</span>
                )}
              </div>
              {view === 'shot' && hasShot ? <Shot shot={p.shot} /> : <Code code={p.code} />}
            </div>
            <p className="caption">Real excerpts from the repo, trimmed for length.</p>
          </>
        )}
      </div>
    </div>
  );
}
