'use client';
import { useRef } from 'react';
import { gsap, SplitText, useGSAP, MQ } from '../lib/gsap';
import Magnetic from './Magnetic';

export default function Contact() {
  const root = useRef();

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const split = SplitText.create(q('.contact__big'), { type: 'chars', charsClass: 'char' });
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        gsap.from(split.chars, {
          yPercent: 100,
          rotateX: -80,
          autoAlpha: 0,
          transformOrigin: '50% 100%',
          stagger: 0.04,
          duration: 1.2,
          ease: 'expo.out',
          scrollTrigger: { trigger: q('.contact__big')[0], start: 'top 85%' },
        });
        gsap.from(q('.contact__reveal'), {
          y: 24, autoAlpha: 0, stagger: 0.1, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: q('.contact__big')[0], start: 'top 70%' },
        });
      });

      // letters swell and lift when the pointer passes near them
      if (window.matchMedia('(pointer: fine)').matches) {
        const setters = split.chars.map((c) => ({
          el: c,
          y: gsap.quickTo(c, 'yPercent', { duration: 0.5, ease: 'power3' }),
          s: gsap.quickTo(c, 'scaleY', { duration: 0.5, ease: 'power3' }),
        }));
        const big = q('.contact__big')[0];
        const move = (e) => {
          setters.forEach(({ el, y, s }) => {
            const r = el.getBoundingClientRect();
            const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
            const f = Math.max(0, 1 - d / 260);
            y(-f * 18);
            s(1 + f * 0.25);
          });
        };
        const leave = () => setters.forEach(({ y, s }) => { y(0); s(1); });
        big.addEventListener('pointermove', move);
        big.addEventListener('pointerleave', leave);
        return () => {
          big.removeEventListener('pointermove', move);
          big.removeEventListener('pointerleave', leave);
          split.revert();
        };
      }
      return () => split.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} className="contact" id="contact" data-scene="6">
      <p className="mono contact__also contact__reveal">
        Also: <span>Crowd evacuation simulator</span>, a social-force model in Python with a Tkinter animation (CY Tech, 2025).
      </p>
      <h2 className="contact__big">Let&apos;s talk.</h2>
      <p className="contact__lede contact__reveal">Looking for an internship. The quickest way to reach me:</p>
      <div className="contact__actions contact__reveal">
        <Magnetic strength={0.5}>
          <a className="btn btn--big" href="https://github.com/Franck-Bazoge-Coville" data-cursor="Open">GitHub ↗</a>
        </Magnetic>
        {/* TODO: add email and LinkedIn once created, e.g.
        <Magnetic><a className="btn btn--ghost" href="mailto:...">Email</a></Magnetic>
        <Magnetic><a className="btn btn--ghost" href="https://www.linkedin.com/in/...">LinkedIn ↗</a></Magnetic> */}
      </div>
      <footer className="footer mono">
        <span>© 2026 Franck Bazoge--Coville</span>
        <span>Next.js · Three.js · GSAP</span>
        <a href="#top">Back to top ↑</a>
      </footer>
    </section>
  );
}
