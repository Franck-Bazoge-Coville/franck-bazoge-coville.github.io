import { SITE, mailto } from '../lib/site';

// A real CI run from Yoddit, as a terminal block: the only visual in the hero.
const RUN = [
  ['lint', 'ruff · eslint'],
  ['test', 'pytest · vitest · secret detection'],
  ['build', 'docker images'],
  ['deploy', 'kubernetes rollout'],
];

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="wrap hero__grid">
        <div className="hero__text">
          <h1 className="hero__title" id="hero-title">From commit to prod.</h1>
          <p className="hero__lede">I build web apps and secure the pipelines that ship them.</p>
          <p className="hero__sub">
            Engineering student at CY Tech, on exchange at the University of Tartu (Estonia).
            Focus: DevSecOps, CI/CD, web security.
          </p>
          <p className="status">
            <span className="dot" aria-hidden="true" />
            Open to internships · from June 2027 · France / EU / remote
          </p>
          <div className="actions">
            <a className="btn btn--primary" href={mailto}>Email me</a>
            <a className="btn" href={SITE.cv} download>Download CV</a>
            <a className="link" href={SITE.github}>GitHub ↗</a>
            <a className="link" href={SITE.linkedin}>LinkedIn ↗</a>
          </div>
        </div>

        <figure className="term" aria-label="A Yoddit CI run: lint, test, build and deploy all pass">
          <div className="frame__bar" aria-hidden="true"><i /><i /><i /><span>yoddit · gitlab ci</span></div>
          <pre className="term__body">
            <span className="term__prompt">$</span> git push origin main{'\n'}
            {RUN.map(([stage, what]) => (
              <span key={stage} className="term__line">
                <span className="term__ok">✓</span> {stage.padEnd(8)}<span className="term__muted">{what}</span>{'\n'}
              </span>
            ))}
            <span className="term__line"><span className="term__dot">●</span> {'grafana'.padEnd(8)}<span className="term__muted">deploy marker added</span></span>
          </pre>
        </figure>
      </div>
    </section>
  );
}
