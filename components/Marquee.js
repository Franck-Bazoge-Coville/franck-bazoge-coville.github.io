'use client';
import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP, MQ } from '../lib/gsap';

const WORDS = ['Laravel', 'React', 'Kubernetes', 'GitLab CI', 'Java', 'PCA', 'Grafana', 'Ansible', 'PHP', 'Python', 'Docker', 'PostgreSQL'];

/** Endless band whose speed and direction follow the scroll. */
export default function Marquee() {
  const root = useRef();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const loop = gsap.to('.marquee__track', { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
        let dir = 1;
        ScrollTrigger.create({
          onUpdate: (self) => {
            const v = self.getVelocity();
            dir = self.direction;
            gsap.to(loop, { timeScale: dir * (1 + Math.min(Math.abs(v) / 250, 6)), duration: 0.3, overwrite: true });
            gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.3, overwrite: false });
          },
        });
        gsap.fromTo(root.current, { rotate: -2.5 }, {
          rotate: 1.5,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });
    },
    { scope: root }
  );

  const row = WORDS.map((w, i) => (
    <span key={i} className="marquee__item">
      {w}<i>✦</i>
    </span>
  ));

  return (
    <div ref={root} className="marquee" aria-hidden="true">
      <div className="marquee__track">{row}{row}</div>
    </div>
  );
}
