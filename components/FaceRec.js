'use client';
import { useRef } from 'react';
import { gsap, useGSAP, MQ } from '../lib/gsap';
import { ProjectHead, Did } from './ProjectHead';

// measured accuracy vs share of variance kept (from the project report)
const DATA = [
  [0.8, 85.3],
  [0.85, 85.3],
  [0.9, 85.3],
  [0.95, 91.2],
  [0.98, 94.1],
];
const W = 520, H = 280, PAD = { l: 48, r: 24, t: 24, b: 44 };
const X = (v) => PAD.l + ((v - 0.78) / (1.0 - 0.78)) * (W - PAD.l - PAD.r);
const Y = (a) => H - PAD.b - ((a - 80) / (96 - 80)) * (H - PAD.t - PAD.b);
const linePath = DATA.map(([v, a], i) => `${i ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(a).toFixed(1)}`).join(' ');
const areaPath = `${linePath} L${X(0.98).toFixed(1)} ${H - PAD.b} L${X(0.8).toFixed(1)} ${H - PAD.b} Z`;

export default function FaceRec() {
  const root = useRef();
  const card = useRef();

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const line = q('.chart__line')[0];
      const len = line.getTotalLength();
      const counter = q('.chart__value b')[0];
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
        const state = { v: 80 };
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: q('.chart')[0], start: 'top 90%', end: 'center 62%', scrub: 0.4 },
        });
        tl.to(line, { strokeDashoffset: 0, duration: 1 }, 0)
          .from(q('.chart__area'), { autoAlpha: 0, duration: 0.6 }, 0.4)
          .from(q('.chart__pt'), { scale: 0, transformOrigin: 'center', stagger: 0.2, duration: 0.15 }, 0)
          .to(state, { v: 94.1, duration: 1, onUpdate: () => { counter.textContent = state.v.toFixed(1); } }, 0);

        // screenshot: slow parallax inside its frame
        gsap.fromTo(q('.shot img'), { yPercent: -6 }, {
          yPercent: 6,
          ease: 'none',
          scrollTrigger: { trigger: q('.shot')[0], start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });

      // 3D tilt following the pointer
      if (window.matchMedia('(pointer: fine)').matches) {
        const el = card.current;
        const rx = gsap.quickTo(el, 'rotateX', { duration: 0.6, ease: 'power3' });
        const ry = gsap.quickTo(el, 'rotateY', { duration: 0.6, ease: 'power3' });
        const glare = q('.shot__glare')[0];
        const move = (e) => {
          const r = el.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          ry(px * 12); rx(-py * 10);
          glare.style.setProperty('--gx', `${(px + 0.5) * 100}%`);
          glare.style.setProperty('--gy', `${(py + 0.5) * 100}%`);
        };
        const leave = () => { rx(0); ry(0); };
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerleave', leave);
        return () => {
          el.removeEventListener('pointermove', move);
          el.removeEventListener('pointerleave', leave);
        };
      }
    },
    { scope: root }
  );

  return (
    <section ref={root} className="proj fr" data-scene="3">
      <div className="proj__grid proj__grid--flip">
        <div className="fr__visual">
          <div className="shot-wrap">
            <div ref={card} className="shot" data-cursor="">
              <img src="/assets/facerec-app.png" alt="Home screen of the facial recognition app: drop a photo to identify a face" />
              <span className="shot__glare" />
            </div>
          </div>

          <figure className="chart">
            <figcaption className="chart__head">
              <span className="mono">Accuracy vs. variance kept</span>
              <span className="chart__value"><b>94.1</b>%</span>
            </figcaption>
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Accuracy rises from 85.3% to 94.1% as the variance kept goes from 80% to 98%">
              {[80, 84, 88, 92, 96].map((a) => (
                <g key={a}>
                  <line className="chart__grid" x1={PAD.l} x2={W - PAD.r} y1={Y(a)} y2={Y(a)} />
                  <text className="chart__tick" x={PAD.l - 10} y={Y(a) + 4} textAnchor="end">{a}</text>
                </g>
              ))}
              {DATA.map(([v]) => (
                <text key={v} className="chart__tick" x={X(v)} y={H - PAD.b + 22} textAnchor="middle">{Math.round(v * 100)}%</text>
              ))}
              <path className="chart__area" d={areaPath} />
              <path className="chart__line" d={linePath} />
              {DATA.map(([v, a]) => (
                <circle key={v} className="chart__pt" cx={X(v)} cy={Y(a)} r="5" />
              ))}
            </svg>
          </figure>
        </div>

        <div>
          <ProjectHead index="03" meta="Computer vision · Java · 5-person team · CY Tech · 2026" title="Facial recognition with PCA">
            A desktop app that identifies a person from a photo with eigenfaces: faces are projected onto their
            principal components and compared to a reference database, and unknown faces are rejected with a
            distance threshold.
          </ProjectHead>
          <Did
            items={[
              <>Built the <strong>JavaFX interface</strong>: main window, navigation, reference-database view and result view.</>,
              <>Worked on the <strong>recognition core</strong>: threshold methods, the retained-variance parameter, a normalisation fix and faster linear algebra.</>,
              <>Wrote the tests and the <strong>performance measurements</strong> behind the accuracy curve.</>,
            ]}
            tags={['Java 21', 'JavaFX', 'PCA / eigenfaces', 'Linear algebra']}
          />
          <p className="muted">Team repository is private; source available on request.</p>
        </div>
      </div>
    </section>
  );
}
