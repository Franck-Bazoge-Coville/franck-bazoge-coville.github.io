'use client';
import dynamic from 'next/dynamic';
import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { sceneState } from '../lib/sceneState';
import Cursor from './Cursor';
import Header from './Header';
import Hero from './Hero';
import Marquee from './Marquee';
import Statement from './Statement';
import Yoddit from './Yoddit';
import Cyedin from './Cyedin';
import FaceRec from './FaceRec';
import Samedis from './Samedis';
import Coursework from './Coursework';
import Contact from './Contact';

const ParticleScene = dynamic(() => import('./ParticleScene'), { ssr: false });

export default function Site() {
  const root = useRef();

  // smooth scrolling, synced with ScrollTrigger
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    lenis.on('scroll', (e) => {
      sceneState.velocity = e.velocity;
      ScrollTrigger.update();
    });
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const onClick = (ev) => {
      const a = ev.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      ev.preventDefault();
      lenis.scrollTo(id === '#top' ? 0 : id, { duration: 1.6 });
    };
    document.addEventListener('click', onClick);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      document.removeEventListener('click', onClick);
    };
  }, []);

  // pointer position for the 3D parallax
  useEffect(() => {
    const move = (e) => {
      sceneState.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      sceneState.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);

  // each section tells the particle field which shape to become
  useGSAP(
    () => {
      gsap.utils.toArray('[data-scene]').forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 45%',
          onToggle: (self) => {
            if (self.isActive) sceneState.target = Number(el.dataset.scene);
          },
        });
      });
      // fonts and media change heights: recompute pin positions once they're in
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
    },
    { scope: root }
  );

  return (
    <div ref={root}>
      <ParticleScene />
      <div className="grain" aria-hidden="true" />
      <Cursor />
      <Header />
      <main>
        <Hero />
        <Marquee />
        <Statement />
        <Yoddit />
        <Cyedin />
        <FaceRec />
        <Samedis />
        <Coursework />
        <Contact />
      </main>
    </div>
  );
}
