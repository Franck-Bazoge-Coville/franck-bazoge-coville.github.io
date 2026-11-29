'use client';
import { useEffect, useRef } from 'react';

/** Muted demo that plays only while on screen (and never on its own with reduced motion). */
export default function DemoVideo({ src, label }) {
  const ref = useRef();

  useEffect(() => {
    const v = ref.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()),
      { threshold: 0.35 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return <video ref={ref} src={src} muted loop playsInline controls preload="metadata" aria-label={label} />;
}
