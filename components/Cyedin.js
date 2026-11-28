'use client';
import { useRef, useState } from 'react';
import { gsap, SplitText, useGSAP, MQ } from '../lib/gsap';
import { ProjectHead, Did } from './ProjectHead';

const ROLES = ['Student', 'Company', 'Tutor', 'Jury', 'Admin'];

export default function Cyedin() {
  const root = useRef();
  const video = useRef();
  const [controls, setControls] = useState(false);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      // play only while visible
      const play = () => video.current?.play().catch(() => {});
      const pause = () => video.current?.pause();

      mm.add(`${MQ.motion} and ${MQ.desktop}`, () => {
        const split = SplitText.create(q('.cy__giant'), { type: 'chars' });
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: q('.cy__stage')[0],
            start: 'top top',
            end: '+=190%',
            pin: true,
            scrub: 0.5,
            onEnter: play,
            onEnterBack: play,
            onLeave: pause,
            onLeaveBack: pause,
          },
        });
        // the frame opens from a card to (almost) full screen
        tl.fromTo(q('.cy__frame'), { scale: 0.42, borderRadius: 28 }, { scale: 1, borderRadius: 14, duration: 1 }, 0)
          // giant title spreads apart and fades behind the frame
          .to(split.chars, {
            xPercent: (i) => (i - (split.chars.length - 1) / 2) * 38,
            autoAlpha: 0,
            duration: 0.8,
          }, 0)
          // role chips fly outward
          .to(q('.cy__role'), {
            x: (i) => [-1, 1, -1, 1, 0][i] * 320,
            y: (i) => [-1, -1, 1, 1, 1.3][i] * 220,
            autoAlpha: 0,
            duration: 0.8,
          }, 0.05)
          .to({}, { duration: 1.1 }); // hold at full size before unpinning
        return () => split.revert();
      });

      mm.add(`(max-width: 899px), ${MQ.reduce}`, () => {
        gsap.set(q('.cy__giant, .cy__role'), { autoAlpha: 0 });
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} className="proj cy" data-scene="2">
      <div className="cy__stage">
        <p className="cy__giant" aria-hidden="true">CYedin</p>
        {ROLES.map((r, i) => (
          <span key={r} className={`cy__role cy__role--${i}`} aria-hidden="true">{r}</span>
        ))}
        <div className="cy__frame" data-cursor={controls ? '' : 'Controls'} onClick={() => setControls(true)}>
          <video
            ref={video}
            src="/assets/cyedin-demo.mp4"
            muted
            loop
            playsInline
            preload="metadata"
            controls={controls}
            aria-label="Walkthrough of the CYedin platform"
          />
        </div>
      </div>

      <div className="proj__grid">
        <ProjectHead
          index="02"
          meta="Web platform · Full-stack developer · 3-person team · CY Tech · 2026"
          title="CYedin, internship platform"
        >
          One platform where students, companies, tutors, juries and administrators follow an internship from
          the job offer to the final report, each with their own dashboard.
        </ProjectHead>
        <Did
          items={[
            <>Built the <strong>dashboards for all five roles</strong> end to end: Laravel controllers and routes, React pages with Inertia.</>,
            <>Implemented the <strong>internship workflow</strong>: offers and applications, the student file, tutor follow-up, report submission and the jury space.</>,
            <>Added <strong>bulk user import from CSV/XLSX</strong> for administrators.</>,
            <>Led the UX and made the whole platform responsive.</>,
          ]}
          tags={['Laravel 12', 'React 19', 'Inertia.js', 'Tailwind', 'PostgreSQL']}
        />
        <a className="link" href="https://github.com/Franck-Bazoge-Coville/CYedin" data-cursor="GitHub">
          Source on GitHub <span>↗</span>
        </a>
      </div>
    </section>
  );
}
