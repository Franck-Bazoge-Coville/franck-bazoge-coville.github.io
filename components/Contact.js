import { SITE, mailto } from '../lib/site';
import CopyEmail from './CopyEmail';
import IdCard from './IdCard';

export default function Contact() {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <div className="wrap contact__grid">
        <header className="contact__text">
          <h2 id="contact-title">Need someone on your pipeline from June 2027?</h2>
          <p>I&apos;m free for 4 to 6 months, in France, the EU or remote. Email is fastest.</p>
          <div className="actions">
            <a className="btn btn--primary" href={mailto}>Email me</a>
            {SITE.cv && <a className="btn" href={SITE.cv} download>Download CV</a>}
          </div>
          <ul className="contact__links">
            <li><a href={mailto}>{SITE.email}</a> <CopyEmail /></li>
            <li><a href={SITE.linkedin}>LinkedIn</a></li>
            <li><a href={SITE.github}>GitHub</a></li>
          </ul>
        </header>
        <IdCard />
      </div>

      <footer className="wrap footer">
        <span>© 2026 {SITE.name}</span>
        <span>Updated {SITE.updated}</span>
        <span>
          Forest: <a href="https://commons.wikimedia.org/wiki/File:2017-09-24_Austria,_Sch%C3%B6ckl_DSC_5004_DxO.jpg">Laurens R. Krol</a>,
          Schöckl, Austria, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, recoloured
        </span>
        <a href="/world/">Explore this portfolio as a block world</a>
        <a href="#top">Back to top</a>
      </footer>
    </section>
  );
}
