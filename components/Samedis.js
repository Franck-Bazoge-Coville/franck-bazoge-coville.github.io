'use client';
import { useRef } from 'react';
import { gsap, useGSAP, MQ } from '../lib/gsap';
import { ProjectHead, Did } from './ProjectHead';

const INPUTS = ['young members.csv', 'instructors.csv', 'trip export.csv'];
const OUTPUTS = ['attendance sheet', 'level groups', 'dated history'];
const ROWS = [70, 160, 250];
const inPath = (y) => `M180 ${y} C 260 ${y}, 270 160, 330 160`;
const outPath = (y) => `M370 160 C 430 160, 440 ${y}, 520 ${y}`;

export default function Samedis() {
  const root = useRef();

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const wires = q('.flow__wire');
      wires.forEach((p) => {
        const l = p.getTotalLength();
        gsap.set(p, { strokeDasharray: l, strokeDashoffset: l });
      });
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: q('.flow')[0], start: 'top 90%', end: 'center 62%', scrub: 0.4 },
        });
        tl.from(q('.flow__in'), { x: -40, autoAlpha: 0, stagger: 0.15, duration: 0.4 }, 0)
          .to(wires.slice(0, 3), { strokeDashoffset: 0, stagger: 0.1, duration: 0.6 }, 0.3)
          .from(q('.flow__engine'), { scale: 0.6, autoAlpha: 0, transformOrigin: '350px 160px', duration: 0.4 }, 0.7)
          .to(wires.slice(3), { strokeDashoffset: 0, stagger: 0.1, duration: 0.6 }, 1.0)
          .from(q('.flow__out'), { x: 40, autoAlpha: 0, stagger: 0.15, duration: 0.4 }, 1.3)
          .from(q('.flow__packets'), { autoAlpha: 0, duration: 0.3 }, 1.6);
      });
      mm.add(MQ.reduce, () => gsap.set(wires, { strokeDashoffset: 0 }));
    },
    { scope: root }
  );

  return (
    <section ref={root} className="proj sn" data-scene="4">
      <div className="proj__grid">
        <div>
          <ProjectHead index="04" meta="Web app for a real client · 4-person team · CY Tech · 2025" title="Samedis Neige">
            For the Amicale laïque de Billère, which takes children skiing on Saturdays. The app turns the
            association&apos;s member and participant spreadsheets into attendance sheets and skill-level groups,
            a job volunteers used to do by hand every week.
          </ProjectHead>
          <Did
            items={[
              <>Designed and built the <strong>interface</strong>: responsive layout, login, upload and history pages, following the association&apos;s brand guidelines.</>,
              <>Wrote the in-app <strong>help page</strong> and the user documentation, so volunteers can run it on their own.</>,
              <>Fixed the session and logout flow.</>,
            ]}
            tags={['PHP', 'JavaScript', 'CSS', 'CSV processing']}
          />
          <p className="muted">Source on the school GitLab; available on request.</p>
        </div>

        <figure className="flow">
          <svg viewBox="0 0 700 320" role="img" aria-label="Three spreadsheets go into the PHP processing, which produces attendance sheets, level groups and a dated history">
            {ROWS.map((y, i) => (
              <path key={`i${i}`} id={`win${i}`} className="flow__wire" d={inPath(y)} />
            ))}
            {ROWS.map((y, i) => (
              <path key={`o${i}`} id={`wout${i}`} className="flow__wire flow__wire--out" d={outPath(y)} />
            ))}

            {INPUTS.map((t, i) => (
              <g key={t} className="flow__in" transform={`translate(20 ${ROWS[i] - 20})`}>
                <rect width="160" height="40" rx="8" className="flow__file" />
                <text x="14" y="25" className="flow__text">{t}</text>
              </g>
            ))}

            <g className="flow__engine">
              <circle cx="350" cy="160" r="44" className="flow__core" />
              <circle cx="350" cy="160" r="58" className="flow__halo" />
              <text x="350" y="156" textAnchor="middle" className="flow__text flow__text--b">PHP</text>
              <text x="350" y="173" textAnchor="middle" className="flow__text flow__text--s">process</text>
            </g>

            {OUTPUTS.map((t, i) => (
              <g key={t} className="flow__out" transform={`translate(520 ${ROWS[i] - 20})`}>
                <rect width="160" height="40" rx="8" className="flow__file flow__file--out" />
                <text x="14" y="25" className="flow__text">{t}</text>
              </g>
            ))}

            <g className="flow__packets">
              {ROWS.map((_, i) => (
                <circle key={`pi${i}`} r="3.5" className="flow__packet">
                  <animateMotion dur="2.4s" begin={`${i * 0.8}s`} repeatCount="indefinite">
                    <mpath href={`#win${i}`} />
                  </animateMotion>
                </circle>
              ))}
              {ROWS.map((_, i) => (
                <circle key={`po${i}`} r="3.5" className="flow__packet flow__packet--out">
                  <animateMotion dur="2.4s" begin={`${1.2 + i * 0.8}s`} repeatCount="indefinite">
                    <mpath href={`#wout${i}`} />
                  </animateMotion>
                </circle>
              ))}
            </g>
          </svg>
        </figure>
      </div>
    </section>
  );
}
