'use client';
import { useRef } from 'react';
import { gsap, SplitText, useGSAP, MQ } from '../lib/gsap';

/** Large statement whose words light up as you read down the page. */
export default function Statement() {
  const root = useRef();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const split = SplitText.create(root.current.querySelector('.statement__text'), { type: 'words', wordsClass: 'word' });
        gsap.fromTo(
          split.words,
          { opacity: 0.12 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.08,
            scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'center 55%', scrub: 0.4 },
          }
        );
        return () => split.revert();
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} className="statement">
      <p className="mono statement__label">( About )</p>
      <p className="statement__text">
        Four projects, four teams, one habit: <em>take it all the way</em>. From the first commit to a running
        system: the interface people click, the backend behind it, and the pipeline that ships it.
      </p>
    </section>
  );
}
