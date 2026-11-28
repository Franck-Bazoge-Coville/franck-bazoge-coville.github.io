'use client';
import { useRef } from 'react';
import { gsap, useGSAP, MQ } from '../lib/gsap';

const COURSES = [
  {
    n: 13,
    unit: 'weekly implementations',
    title: 'Applied Cryptography',
    text: 'Built from scratch in Python, one per week, and ending with a TLS client.',
    chips: ['One-time pad', 'ASN.1 DER', 'HMAC', 'AES', 'RSA', 'ECDSA', 'X.509 CA', 'OCSP', 'ASiC-E', 'ID card', 'JavaCard', 'TLS'],
  },
  {
    n: 12,
    unit: 'weeks of attack & defence',
    title: 'Web Security',
    text: 'Attacked and then defended my own site on the course server.',
    chips: ['Same-origin', 'CSRF', 'XSS', 'CSP', 'Clickjacking', 'XS-Leaks', 'Tracking', 'Extensions', 'Blind SQLi', 'File upload'],
  },
  {
    n: 39,
    unit: 'lab reports',
    title: 'Cyberattacks & Response',
    text: 'Hands-on labs in isolated VMs, from web exploitation to forensics, each written up as a report.',
    chips: ['Web exploitation', 'Reverse shells', 'Privilege escalation', 'Docker escape', 'Juice Shop pentest', 'Incident response', 'Malware analysis', 'Disk forensics'],
  },
];

export default function Coursework() {
  const root = useRef();

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const track = q('.cw__track')[0];
      const counters = q('.cw__num b');
      const mm = gsap.matchMedia();

      const count = (el, to) => {
        const s = { v: 0 };
        gsap.to(s, { v: to, duration: 1.6, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(s.v); } });
      };

      mm.add(`${MQ.motion} and ${MQ.desktop}`, () => {
        const distance = () => track.scrollWidth - window.innerWidth;
        const scroll = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: q('.cw__pin')[0],
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });
        // panels react as they cross the screen
        q('.cw__panel').forEach((panel, i) => {
          gsap.from(panel.querySelectorAll('.cw__chip'), {
            y: 30,
            autoAlpha: 0,
            stagger: 0.04,
            duration: 0.6,
            ease: 'power3.out',
            scrollTrigger: { trigger: panel, containerAnimation: scroll, start: 'left 92%' },
          });
          gsap.fromTo(panel.querySelector('.cw__num'), { xPercent: 30 }, {
            xPercent: -20,
            ease: 'none',
            scrollTrigger: { trigger: panel, containerAnimation: scroll, start: 'left right', end: 'right left', scrub: true },
          });
          if (counters[i]) {
            gsap.timeline({ scrollTrigger: { trigger: panel, containerAnimation: scroll, start: 'left 90%', onEnter: () => count(counters[i], COURSES[i].n) } });
          }
        });
        gsap.to(q('.cw__progress i'), {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: q('.cw__pin')[0], start: 'top top', end: () => `+=${distance()}`, scrub: true },
        });
      });

      mm.add(`(max-width: 899px), ${MQ.reduce}`, () => {
        counters.forEach((el, i) => { el.textContent = COURSES[i].n; });
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} className="cw" id="coursework" data-scene="5">
      <div className="cw__pin">
        <div className="cw__track">
          <div className="cw__panel cw__panel--intro">
            <p className="mono cw__kicker">( Exchange semester · autumn 2026 )</p>
            <h2 className="cw__title">Coursework,<br /><em>University of Tartu</em></h2>
            <p className="cw__lede">Three security-heavy courses, sorted week by week.<span className="cw__hint"> Scroll sideways →</span></p>
          </div>

          {COURSES.map((c) => (
            <article key={c.title} className="cw__panel">
              <p className="cw__num"><b>{c.n}</b></p>
              <p className="mono cw__unit">{c.unit}</p>
              <h3 className="cw__name">{c.title}</h3>
              <p className="cw__text">{c.text}</p>
              <ul className="cw__chips">
                {c.chips.map((t) => <li key={t} className="cw__chip">{t}</li>)}
              </ul>
            </article>
          ))}

          <div className="cw__panel cw__panel--note">
            <p>
              All the code and 39 lab reports are in a private repository, as the course rules ask.
              I can give access on request or walk through them in an interview.
            </p>
          </div>
        </div>
        <div className="cw__progress"><i /></div>
      </div>
    </section>
  );
}
