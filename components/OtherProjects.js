'use client';
import { useEffect, useRef, useState } from 'react';
import { Frame, Tags, Links } from './Project';
import { Pill, Headline, More } from './Rhythm';
import DemoVideo from './DemoVideo';
import Chart from './FaceRec';
import Diagram from './Samedis';

/**
 * Other projects, one per screen. Desktop: the text scrolls on the left while a sticky "screen" on the
 * right cross-fades to the active project's visual. Below 1024px: each visual sits inline under its project.
 * Both versions are in the HTML; CSS shows one, so there is no flash on load.
 */
const PROJECTS = [
  {
    id: 'cyedin',
    meta: '2026 · CY Tech · Team of 3 · Full-stack',
    a: 'Five roles.', b: 'One platform.',
    sentence: 'Students, companies, tutors, juries and admins each get their own dashboard, from internship offer to jury.',
    fact: <>Built <strong>all five role dashboards</strong> end to end.</>,
    did: [
      <>Built <strong>all five role dashboards</strong> end to end (Laravel + React/Inertia).</>,
      <><strong>Bulk CSV/XLSX import</strong>: admins upload a file, check a preview, then create every account at once.</>,
      <>Led the UX; responsive down to phone width.</>,
    ],
    stack: ['Laravel 12', 'React 19', 'Inertia.js', 'Tailwind', 'PostgreSQL'],
    links: [{ label: 'Source', href: 'https://github.com/Franck-Bazoge-Coville/CYedin' }],
    screens: [
      { key: 'cyedin', title: 'cyedin · demo · mock data', kind: 'video' },
    ],
  },
  {
    id: 'facerec',
    meta: '2026 · CY Tech · Team of 5 · Interface + recognition core',
    a: 'Faces, recognised.', b: '94.1% on the test set.',
    sentence: "A Java desktop app that identifies faces with PCA and rejects the ones it doesn't know.",
    fact: <>Tuned the recognition core from <strong>85.3% to 94.1%</strong>.</>,
    did: [
      <>Tuned the <strong>recognition core</strong>: measured accuracy against the share of variance kept, from 85.3% at 80% to <strong>94.1%</strong> at 98%.</>,
      <>Built the <strong>JavaFX interface</strong>.</>,
      <>Wrote the tests and the measurements behind the curve.</>,
    ],
    stack: ['Java 21', 'JavaFX', 'PCA / eigenfaces', 'Linear algebra'],
    screens: [
      { key: 'facerec-app', title: 'eigenfaces · app', kind: 'img' },
      { key: 'facerec-chart', title: 'eigenfaces · accuracy', kind: 'chart' },
    ],
  },
  {
    id: 'samedis',
    meta: '2025 · CY Tech · Team of 4 · Real client',
    a: 'A Saturday chore,', b: 'automated.',
    sentence: 'Spreadsheets in, attendance sheets and ski groups out, for a volunteer-run ski association.',
    fact: <>Wrote the <strong>user docs</strong>, so volunteers run it without us.</>,
    did: [
      <>Wrote the <strong>help page and user docs</strong>, so volunteers can run it without us.</>,
      <>Built the <strong>interface</strong> (login, upload, history) in the association&apos;s brand.</>,
      <>Fixed the session and logout flow.</>,
    ],
    stack: ['PHP', 'JavaScript', 'CSS', 'CSV processing'],
    screens: [
      { key: 'samedis', title: 'samedis neige · workflow', kind: 'diagram' },
    ],
  },
];
const SCREENS = PROJECTS.flatMap((p) => p.screens);

/** One visual. `where` keeps ids unique, since each visual exists in the sticky screen and inline. */
function Visual({ s, where, active = true }) {
  if (s.kind === 'video') return <DemoVideo src="/assets/cyedin-demo.mp4" label="Walkthrough of the CYedin platform (mock data)" active={active} />;
  if (s.kind === 'img') return <img src="/assets/facerec-app-crop.png" loading="lazy" width="896" height="560" alt="The Eigenfaces app's home screen: drop a photo to identify a face" />;
  if (s.kind === 'chart') return <Chart />;
  return <Diagram p={`sn-${where}`} />;
}

/** Inline version (under 1024px): a frame for media, a dark box for drawings. */
function Inline({ s }) {
  const media = s.kind === 'video' || s.kind === 'img';
  return (
    <figure className="op__inline">
      {media ? <Frame title={s.title}><Visual s={s} where="inline" /></Frame> : <div className="figbox"><Visual s={s} where="inline" /></div>}
    </figure>
  );
}

export default function OtherProjects() {
  const [active, setActive] = useState(SCREENS[0].key);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    // a project (or half of one) is active while it crosses the middle 10% of the viewport
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.dataset.step); }),
      { rootMargin: '-45% 0px -45% 0px' }
    );
    document.querySelectorAll('.op__step').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // the screen follows the scroll with a little lag, so it feels carried along (CSS sticky is the fallback)
  const grid = useRef(null);
  const screen = useRef(null);
  useEffect(() => {
    const col = grid.current, el = screen.current;
    if (!col || !el) return;
    const wide = window.matchMedia('(min-width: 1024px)');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let shown = null, raf = 0, last = 0;

    const goal = () => {
      const top = col.getBoundingClientRect().top + window.scrollY;
      const sh = el.offsetHeight, vh = window.innerHeight;
      const want = window.scrollY + Math.max(84, (vh - sh) / 2); // centred on screen, below the header
      return Math.min(Math.max(0, want - top), Math.max(0, col.offsetHeight - sh));
    };
    const frame = (now) => {
      raf = 0;
      if (!wide.matches) { el.style.transform = ''; shown = null; last = 0; return; }
      const g = goal();
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      if (shown === null || still.matches) shown = g;
      else { shown += (g - shown) * (1 - Math.exp(-dt / 200)); if (Math.abs(g - shown) < 0.3) shown = g; }
      el.style.transform = `translate3d(0, ${shown.toFixed(1)}px, 0)`;
      if (shown !== g) raf = requestAnimationFrame(frame); else last = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

    el.classList.add('is-follow'); // switches the CSS sticky off: JS moves it now
    const ro = new ResizeObserver(kick);
    ro.observe(col);
    kick();
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);
    wide.addEventListener('change', kick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.classList.remove('is-follow');
      el.style.transform = '';
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', kick);
      wide.removeEventListener('change', kick);
    };
  }, []);

  const cur = SCREENS.find((s) => s.key === active) || SCREENS[0];

  return (
    <div className="others">
      <header className="block-head" data-reveal>
        <Pill>Other projects</Pill>
      </header>
      <div className="op" ref={grid}>
        <div className="op__list">
          {PROJECTS.map((p) => (
            <article key={p.id} className="op__item" id={p.id} aria-labelledby={`${p.id}-title`}>
              {p.screens.map((s, i) => (
                <span key={s.key} className="op__step" data-step={s.key} aria-hidden="true"
                  style={{ top: `${(i / p.screens.length) * 100}%`, height: `${100 / p.screens.length}%` }} />
              ))}
              <div className="op__text" data-reveal>
                <p className="meta">{p.meta}</p>
                <Headline as="h3" id={`${p.id}-title`} className="hl--sm" a={p.a} b={p.b} />
                <p className="lead">{p.sentence}</p>
                <p className="fact">{p.fact}</p>
                <More>
                  <div className="did">
                    <h4 className="label">What I did</h4>
                    <ul>{p.did.map((d, i) => <li key={i}>{d}</li>)}</ul>
                  </div>
                  <Tags items={p.stack} />
                  {p.links && <Links items={p.links} />}
                </More>
              </div>
              {/* shown below 1024px only (CSS); a hidden video never plays */}
              {p.screens.map((s) => <Inline key={s.key} s={s} />)}
            </article>
          ))}
        </div>

        {/* shown from 1024px only (CSS) */}
        {(
          <figure className="op__screen" ref={screen} aria-label="Project visuals">
            <div className="frame">
              <div className="frame__bar" aria-hidden="true"><i /><i /><i /><span key={cur.key} className="op__title">{cur.title}</span></div>
              <div className="op__layers">
                {SCREENS.map((s) => (
                  <div key={s.key} className={`op__layer op__layer--${s.kind}${s.key === active ? ' is-on' : ''}`} aria-hidden={s.key !== active}>
                    <Visual s={s} where="screen" active={s.key === active} />
                  </div>
                ))}
              </div>
            </div>
          </figure>
        )}
      </div>
      <p className="also">Also built: a crowd evacuation simulator (Python, social-force model, 2025).</p>
    </div>
  );
}
