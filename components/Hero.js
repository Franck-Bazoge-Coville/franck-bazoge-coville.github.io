import { SITE, mailto } from '../lib/site';
import Terminal from './Terminal';

export default function Hero() {
  return (
    <section className="hero" id="hero" aria-labelledby="hero-title">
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

        <Terminal />
      </div>
    </section>
  );
}
