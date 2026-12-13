import { SITE, mailto } from '../lib/site';
import CopyEmail from './CopyEmail';

/**
 * Contact as an ID card: a nod to the Estonian ID card I implemented in Applied Cryptography
 * (JavaCard, X.509, OCSP). Deliberately a "DevSecOps ID", not a copy of any official document.
 */
const mrz = (s) => s.toUpperCase().replace(/[^A-Z0-9<]/g, '<').padEnd(30, '<').slice(0, 30);
const MRZ = [
  mrz('IDFRAEE<DEVSECOPS<INTERN'),
  mrz('2706<CYTECH<<UNITARTU'),
  mrz('BAZOGE<COVILLE<<FRANCK'),
];

/** Smart-card chip: eight contact pads around a centre, like the real thing. */
const Chip = () => (
  <svg className="idcard__chip" viewBox="0 0 48 38" aria-hidden="true">
    <rect x="0.75" y="0.75" width="46.5" height="36.5" rx="6" className="chip__body" />
    <path className="chip__line" d="M0.75 12.5 H15 V0.75 M0.75 25.5 H15 V37.25 M47.25 12.5 H33 V0.75 M47.25 25.5 H33 V37.25 M15 12.5 V25.5 M33 12.5 V25.5 M15 19 H33" />
    <rect x="18" y="10" width="12" height="18" rx="3" className="chip__core" />
  </svg>
);

export default function Contact() {
  const handle = SITE.linkedinLabel.replace('linkedin.com/in/', '');
  return (
    <section className="section contact" id="contact" data-nav="contact" aria-labelledby="contact-title">
      <div className="wrap contact__grid">
        <div className="contact__text">
          <header className="section-head">
            <p className="eyebrow">04 <span>/ contact</span></p>
            <h2 className="h2" id="contact-title">Contact</h2>
          </header>
          <p className="intro">
            Looking for a 4 to 6 month DevSecOps or platform internship from June 2027. Email is the fastest way to reach me.
          </p>
          <p className="contact__note">
            Why an ID card? In Applied Cryptography I implemented the Estonian ID card: JavaCard applet, X.509 certificates, OCSP.
          </p>
        </div>

        <article className="idcard" aria-label="Contact card">
          <div className="idcard__top">
            <span>DevSecOps · ID</span>
            <span>FR · EE<span className="idcard__flag" aria-hidden="true"><i /><i /><i /></span></span>
          </div>
          <div className="idcard__body">
            <div className="idcard__side">
              <div className="idcard__photo" aria-hidden="true">FB</div>
              <Chip />
            </div>
            <dl className="idcard__fields">
              <div><dt>Surname</dt><dd>Bazoge-Coville</dd></div>
              <div><dt>Given name</dt><dd>Franck</dd></div>
              <div className="idcard__wide"><dt>Role</dt><dd>DevSecOps · CY Tech × University of Tartu</dd></div>
              <div className="idcard__wide">
                <dt>Email</dt>
                <dd className="idcard__email"><a href={mailto}>{SITE.email}</a><CopyEmail /></dd>
              </div>
              <div><dt>LinkedIn</dt><dd><a href={SITE.linkedin}>{handle} ↗</a></dd></div>
              <div><dt>GitHub</dt><dd><a href={SITE.github}>Franck-Bazoge-Coville ↗</a></dd></div>
              {SITE.cv && <div><dt>CV</dt><dd><a href={SITE.cv} download>Download PDF ↓</a></dd></div>}
              <div><dt>Available</dt><dd>June 2027 · 4–6 months</dd></div>
            </dl>
          </div>
          <p className="idcard__mrz" aria-hidden="true">{MRZ.map((l) => <span key={l}>{l}</span>)}</p>
        </article>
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
