import { SITE, mailto } from '../lib/site';

export default function Contact() {
  return (
    <section className="section contact" id="contact" data-nav="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <h2 className="h2" id="contact-title">Contact</h2>
        <p className="intro">
          Looking for a 4 to 6 month DevSecOps or platform engineering internship from June 2027 (France, EU or remote). Email is the fastest way to
          reach me.
        </p>
        <ul className="contact__list">
          <li><span className="label">Email</span><a href={mailto}>{SITE.email}</a></li>
          <li><span className="label">CV</span><a href={SITE.cv} download>Download PDF ↓</a></li>
          <li><span className="label">LinkedIn</span><a href={SITE.linkedin}>{SITE.linkedin} ↗</a></li>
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
