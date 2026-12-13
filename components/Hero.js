import { SITE, mailto } from '../lib/site';
import Terminal from './Terminal';
import { Chip, Flag } from './IdParts';
import { Pill, Headline } from './Rhythm';

const GitHubIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.49c-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" /></svg>
);
const LinkedInIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M0 1.15C0 .52.52 0 1.18 0h13.64C15.48 0 16 .52 16 1.15v13.7c0 .63-.52 1.15-1.18 1.15H1.18C.52 16 0 15.48 0 14.85V1.15Zm4.94 12.24V6.17H2.54v7.22h2.4Zm-1.2-8.2c.84 0 1.36-.56 1.36-1.25-.02-.71-.52-1.25-1.34-1.25-.82 0-1.36.54-1.36 1.25 0 .7.52 1.25 1.32 1.25h.02Zm4.9 8.2V9.36c0-.22.02-.43.08-.59.18-.43.57-.88 1.23-.88.87 0 1.22.66 1.22 1.63v3.87h2.4V9.25c0-2.22-1.18-3.25-2.76-3.25-1.27 0-1.84.7-2.16 1.19v.03h-.02l.02-.03V6.17h-2.4c.03.68 0 7.22 0 7.22h2.4Z" /></svg>
);

/** Measured facts, each linked to where the evidence is. */
const PROOF = [
  { value: '0 / 3,111', label: 'failed requests during a production deploy', href: '#yoddit' },
  { value: '2 → 5', label: 'pods autoscaled in a spike, 0 errors', href: '#yoddit' },
  { value: '39', label: 'security lab reports', href: '#lab' },
];

export default function Hero() {
  return (
    <>
    <section className="hero" id="hero" aria-labelledby="hero-title">
      <div className="wrap hero__grid">
        <div className="hero__text">
          <Pill dot={false}>DevSecOps · CY Tech × University of Tartu</Pill>
          <Headline as="h1" id="hero-title" className="hl--hero" a="From commit to prod." b="Secured at every step." />
          <p className="hero__sub">French engineering student who learned security in the world&apos;s most digital country.</p>
          <p className="status">
            <span className="dot" aria-hidden="true" />
            <span><strong>Seeking a DevSecOps / platform internship</strong> · 4–6 months from June 2027 · France / EU / remote</span>
          </p>
          <div className="actions">
            <a className="btn btn--primary" href={mailto}>Email me</a>
            {SITE.cv && <a className="btn btn--ghost" href={SITE.cv} download>Download CV</a>}
            <a className="btn btn--ghost" href={SITE.github}><GitHubIcon />GitHub</a>
            <a className="btn btn--ghost" href={SITE.linkedin}><LinkedInIcon />LinkedIn</a>
          </div>
          <p className="hero__ctf">
            <span aria-hidden="true">⚑</span> There&apos;s a flag hidden on this site.
          </p>
        </div>

        <div className="hero__aside">
          <Terminal />
          {/* the small ID card overlaps the terminal's corner: the hook in the first screen; the full card is in Contact */}
          <a className="minicard" href="#contact" aria-label="Contact card: email, LinkedIn, GitHub and CV">
            <span className="minicard__top"><span>DevSecOps · ID</span><span>FR → EE<Flag /></span></span>
            <span className="minicard__body">
              <span className="minicard__photo" aria-hidden="true">FB</span>
              <span className="minicard__id">
                <span className="minicard__name">Franck Bazoge-Coville</span>
                <span className="minicard__role">CY Tech × University of Tartu</span>
              </span>
              <Chip className="minicard__chip" />
            </span>
            <span className="minicard__foot">Contact card <span aria-hidden="true">↓</span></span>
          </a>
        </div>
      </div>
    </section>

    {/* numbers band: full width, right under the hero */}
    <nav className="band" aria-label="Proof, in numbers">
      <div className="wrap band__in">
        {PROOF.map((p) => (
          <a key={p.value} href={p.href}>
            <span className="band__value">{p.value}</span>
            <span className="band__label">{p.label}</span>
          </a>
        ))}
      </div>
    </nav>
    </>
  );
}
