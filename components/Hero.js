'use client';
import { useRef } from 'react';
import { gsap, SplitText, useGSAP, MQ } from '../lib/gsap';
import Magnetic from './Magnetic';

export default function Hero() {
  const root = useRef();

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const split = SplitText.create(q('.hero__line'), { type: 'chars', charsClass: 'char' });
      gsap.set(q('.hero__name'), { autoAlpha: 1 });

      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const intro = gsap.timeline({ delay: 0.15 });
        intro
          .from(split.chars, {
            yPercent: 115,
            rotate: 14,
            transformOrigin: '0% 100%',
            duration: 1.3,
            ease: 'expo.out',
            stagger: 0.035,
          })
          .from(q('.hero__reveal'), { y: 28, autoAlpha: 0, duration: 1.1, ease: 'power3.out', stagger: 0.09 }, '-=0.95')
          .from(q('.hero__rule'), { scaleX: 0, transformOrigin: '0 50%', duration: 1.4, ease: 'expo.inOut' }, '-=1.1');

        // on scroll: letters float off at different speeds, the block drifts up
        gsap.to(split.chars, {
          yPercent: (i) => -60 - ((i * 37) % 7) * 22,
          rotate: (i) => ((i * 53) % 9) - 4,
          autoAlpha: 0,
          ease: 'none',
          stagger: { each: 0.015, from: 'center' },
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom 20%', scrub: 0.6 },
        });
        gsap.to(q('.hero__meta'), {
          yPercent: -60,
          autoAlpha: 0,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: '60% top', scrub: true },
        });
      });
      return () => split.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} className="hero" id="top" data-scene="0">
      <div className="hero__meta">
        <p className="hero__eyebrow hero__reveal mono">Engineering student · CY Tech → University of Tartu</p>
        <p className="hero__lede hero__reveal">
          I build web applications and the pipelines that test, ship and monitor them.
          Currently on exchange in Estonia, studying DevOps and security.
        </p>
        <div className="hero__actions hero__reveal">
          <Magnetic><a className="btn" href="#work">See the work</a></Magnetic>
          <Magnetic><a className="btn btn--ghost" href="https://github.com/Franck-Bazoge-Coville">GitHub ↗</a></Magnetic>
        </div>
      </div>

      <h1 className="hero__name" aria-label="Franck Bazoge--Coville">
        <span className="mask"><span className="hero__line">Franck</span></span>
        <span className="mask"><span className="hero__line hero__line--indent"><em>Bazoge</em>--Coville</span></span>
      </h1>

      <div className="hero__foot hero__reveal">
        <span className="hero__rule" />
        <span className="mono">Scroll</span>
        <span className="mono">Portfolio 2026</span>
      </div>
    </section>
  );
}
