'use client';
import { useEffect, useRef } from 'react';

/** Muted demo that plays only while on screen (and never on its own with reduced motion). */
export default function DemoVideo({ src, label, active = true }) {
  const ref = useRef();
  const seen = useRef(false);

  const sync = () => {
    const v = ref.current;
    if (!v || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (seen.current && active && v.offsetParent !== null) v.play().catch(() => {}); else v.pause();
  };

  useEffect(() => {
    const v = ref.current;
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; sync(); }, { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  });

  useEffect(sync, [active]);

  return <video ref={ref} src={src} muted loop playsInline controls preload="metadata" aria-label={label} />;
}
