'use client';
import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import Magnetic from './Magnetic';

export default function Header() {
  const ref = useRef();

  useGSAP(() => {
    // hide on scroll down, show on scroll up
    const show = gsap.quickTo(ref.current, 'yPercent', { duration: 0.5, ease: 'power3' });
    ScrollTrigger.create({
      start: 120,
      end: 'max',
      onUpdate: (self) => show(self.direction === 1 ? -130 : 0),
      onLeaveBack: () => show(0),
    });
    gsap.from(ref.current, { yPercent: -130, duration: 1.2, ease: 'expo.out', delay: 0.9 });
  });

  return (
    <header ref={ref} className="header">
      <a className="header__mark" href="#top" aria-label="Back to top">
        F<em>B</em>C
      </a>
      <nav className="header__nav">
        <Magnetic><a href="#work">Work</a></Magnetic>
        <Magnetic><a href="#coursework">Coursework</a></Magnetic>
        <Magnetic><a href="#contact">Contact</a></Magnetic>
      </nav>
    </header>
  );
}
