import { SITE, mailto } from '../lib/site';
import CopyEmail from './CopyEmail';

export default function Contact() {
  return (
    <section className="section contact" id="contact" data-nav="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <header className="section-head">
          <p className="eyebrow">04 <span>/ contact</span></p>
          <h2 className="h2" id="contact-title">Contact</h2>
        </header>
        <p className="intro">
          Looking for a 4 to 6 month DevSecOps or platform internship from June 2027. Email is the fastest way to reach me.
        </p>
        <ul className="contact__list">
          <li>
            <span className="label">Email</span>
            <span className="contact__value"><a href={mailto}>{SITE.email}</a><CopyEmail /></span>
          </li>
          {SITE.cv && <li><span className="label">CV</span><a href={SITE.cv} download>Download PDF ↓</a></li>}
          <li><span className="label">LinkedIn</span><a href={SITE.linkedin}>{SITE.linkedinLabel} ↗</a></li>
          <li><span className="label">GitHub</span><a href={SITE.github}>github.com/Franck-Bazoge-Coville ↗</a></li>
        </ul>
      </div>
      <footer className="wrap footer">
        <span>© 2026 {SITE.name}</span>
        <span>Last updated {SITE.updated}</span>
        <a href={SITE.github}>GitHub activity ↗</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </section>
  );
}
