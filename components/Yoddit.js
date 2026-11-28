'use client';
import { useRef } from 'react';
import { gsap, useGSAP, MQ } from '../lib/gsap';
import { ProjectHead, Did } from './ProjectHead';

const LAYERS = [
  { name: 'Traefik ingress', sub: 'TLS via cert-manager' },
  { name: 'nginx · Angular 21', sub: 'frontend pod' },
  { name: 'gunicorn · Flask 3.1', sub: 'backend pod' },
  { name: 'PostgreSQL 16 · MinIO', sub: 'CloudNativePG · image storage' },
];

const STAGES = [
  { name: 'lint', sub: 'Ruff · ESLint' },
  { name: 'test', sub: 'pytest · Vitest' },
  { name: 'build', sub: 'Docker images' },
  { name: 'deploy', sub: 'Kubernetes' },
];
const NODE_X = [40, 213, 387, 560];

export default function Yoddit() {
  const root = useRef();

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const path = q('.pipe__line')[0];
      const len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });

      const mm = gsap.matchMedia();

      // desktop: pinned, scroll-scrubbed scene
      mm.add(`${MQ.motion} and ${MQ.desktop}`, () => {
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: root.current, start: 'top top', end: '+=280%', pin: q('.yod__pin')[0], scrub: 0.5 },
        });

        // 1) the stack rotates into view and explodes into its layers
        tl.fromTo(q('.stack'), { rotateX: 0, rotateZ: 0, scale: 0.8 }, { rotateX: 58, rotateZ: -36, scale: 1, duration: 1 }, 0);
        q('.slab').forEach((slab, i) => {
          tl.fromTo(slab, { z: i * 10 }, { z: i * 78, duration: 1.4 }, 0.6);
        });
        tl.from(q('.slab__label'), { autoAlpha: 0, x: -20, stagger: 0.12, duration: 0.6 }, 1.2);
        tl.from(q('.stack__beam i'), { scaleY: 0, transformOrigin: '50% 0%', duration: 1 }, 1.1);

        // 2) the CI pipeline draws, a commit travels through it, stages light up
        const dot = q('.pipe__commit')[0];
        const proxy = { p: 0 };
        tl.to(path, { strokeDashoffset: 0, duration: 2 }, 2.2);
        tl.to(proxy, {
          p: 1,
          duration: 2,
          onUpdate: () => {
            const pt = path.getPointAtLength(proxy.p * len);
            dot.setAttribute('cx', pt.x);
            dot.setAttribute('cy', pt.y);
          },
        }, 2.2);
        q('.pipe__node').forEach((node, i) => {
          tl.to(node, { '--on': 1, duration: 0.2 }, 2.2 + (i / 3) * 2 - 0.05);
        });
        tl.from(q('.pipe__label'), { autoAlpha: 0, y: 8, stagger: 0.66, duration: 0.3 }, 2.2);
        tl.to(q('.stack'), { rotateZ: -24, duration: 2 }, 2.2);
        tl.to({}, { duration: 1.2 }); // hold the finished state before unpinning
      });

      // mobile / reduced motion: show the finished state
      mm.add(`(max-width: 899px), ${MQ.reduce}`, () => {
        gsap.set(path, { strokeDashoffset: 0 });
        gsap.set(q('.pipe__node'), { '--on': 1 });
        gsap.set(q('.stack'), { rotateX: 58, rotateZ: -30 });
        q('.slab').forEach((slab, i) => gsap.set(slab, { z: i * 60 }));
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} className="proj yod" id="work" data-scene="1">
      <div className="yod__pin">
        <div className="yod__text">
          <ProjectHead
            index="01"
            meta="DevOps · CI/CD · Kubernetes · 5-person team · University of Tartu · 2026"
            title="Yoddit"
          >
            A Reddit-style app (posts, images, likes, live updates) taken all the way to production: every merge
            to <code>main</code> is linted, tested, built into images and deployed to Kubernetes automatically.
          </ProjectHead>
          <Did
            items={[
              <>Built and maintained the <strong>GitLab CI pipeline</strong>, with secret detection that fails the build.</>,
              <>Designed the <strong>Grafana dashboard</strong>: alert thresholds and deploy markers so regressions line up with releases.</>,
              <>Audited CI access and replaced it with a <strong>least-privilege</strong> Kubernetes Role.</>,
              <>Health probes, resource limits, Ansible roles, backend tests and most of the documentation.</>,
            ]}
            tags={['GitLab CI', 'Kubernetes', 'Docker', 'Ansible', 'Grafana', 'Flask', 'Angular', 'PostgreSQL']}
          />
        </div>

        <div className="yod__visual" aria-label="Exploded view of the Yoddit architecture and its CI pipeline">
          <div className="stack-wrap">
            <div className="stack">
              <span className="stack__beam"><i /></span>
              {LAYERS.map((l, i) => (
                <div key={l.name} className="slab" style={{ '--i': i }}>
                  <div className="slab__face" />
                  <div className="slab__label">
                    <b>{l.name}</b>
                    <small>{l.sub}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <svg className="pipe" viewBox="0 0 600 130" role="img" aria-label="CI pipeline: lint, test, build, deploy">
            <path className="pipe__track" d="M40 50 L560 50" />
            <path className="pipe__line" d="M40 50 L560 50" />
            {STAGES.map((s, i) => (
              <g key={s.name} className="pipe__node" transform={`translate(${NODE_X[i]} 50)`}>
                <circle r="11" className="pipe__ring" />
                <circle r="5" className="pipe__core" />
                <g className="pipe__label">
                  <text y="-22" textAnchor="middle" className="pipe__name">{s.name}</text>
                  <text y="34" textAnchor="middle" className="pipe__sub">{s.sub}</text>
                </g>
              </g>
            ))}
            <circle className="pipe__commit" r="4" cx="40" cy="50" />
          </svg>
        </div>
      </div>
    </section>
  );
}
