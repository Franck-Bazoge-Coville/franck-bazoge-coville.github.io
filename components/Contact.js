import { SITE, mailto } from '../lib/site';
import CopyEmail from './CopyEmail';
import { Chip, Flag } from './IdParts';
import { Pill, Headline } from './Rhythm';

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

export default function Contact() {
  const handle = SITE.linkedinLabel.replace('linkedin.com/in/', '');
  return (
    <section className="section contact" id="contact" data-nav="contact" aria-labelledby="contact-title">
      <div className="wrap contact__grid">
        <header className="block-head contact__text" data-reveal>
          <Pill>Contact</Pill>
          <Headline id="contact-title" className="hl--contact" a="Let's ship something." b="Securely." />
          <p className="lead">4 to 6 month DevSecOps or platform internship from June 2027. Email is fastest.</p>
        </header>

        <div className="contact__card">
        <article className="idcard" aria-label="Contact card">
          <div className="idcard__top">
            <span>DevSecOps · ID</span>
            <span>FR · EE<Flag /></span>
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
          <p className="contact__note">
            Why an ID card? In Applied Cryptography I implemented the Estonian ID card: JavaCard applet, X.509 certificates, OCSP.
          </p>
        </div>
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
