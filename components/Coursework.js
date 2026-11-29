import Lettering from './Lettering';
import { Underline } from './Doodles';

const COURSES = [
  {
    n: 13,
    unit: 'weekly implementations',
    title: 'Applied Cryptography',
    text: 'Built from scratch in Python, one per week, ending with a TLS client.',
    topics: ['One-time pad', 'ASN.1 DER', 'HMAC', 'AES', 'RSA', 'ECDSA', 'X.509 CA', 'OCSP', 'ASiC-E', 'ID card', 'JavaCard', 'TLS'],
    color: 'var(--yellow)',
  },
  {
    n: 12,
    unit: 'weeks of attack & defence',
    title: 'Web Security',
    text: 'Attacked and then defended my own site on the course server.',
    topics: ['Same-origin', 'CSRF', 'XSS', 'CSP', 'Clickjacking', 'XS-Leaks', 'Tracking', 'Extensions', 'Blind SQLi', 'File upload'],
    color: 'var(--sky)',
  },
  {
    n: 39,
    unit: 'lab reports',
    title: 'Cyberattacks & Response',
    text: 'Hands-on labs in isolated VMs, from web exploitation to forensics, each written up as a report.',
    topics: ['Web exploitation', 'Reverse shells', 'Privilege escalation', 'Docker escape', 'Juice Shop pentest', 'Incident response', 'Malware analysis', 'Disk forensics'],
    color: 'var(--mint)',
  },
];
const TILT = [-1.2, 0.8, -0.6];

export default function Coursework() {
  return (
    <section className="cw" id="coursework" data-nav="coursework">
      <div className="section-head" data-reveal>
        <Lettering as="h2" className="section-title" text="Coursework" />
        <Underline className="section-head__line" />
        <p>Exchange semester at the University of Tartu, autumn 2026: three security-heavy courses.</p>
      </div>

      <ol className="cw__list">
        {COURSES.map((c, i) => (
          <li key={c.title} className="cw__card" data-reveal style={{ '--bg': c.color, '--tilt': `${TILT[i]}deg` }}>
            <p className="cw__num">{c.n}</p>
            <p className="mini">{c.unit}</p>
            <h3 className="cw__title">{c.title}</h3>
            <p className="cw__text">{c.text}</p>
            <ul className="cw__topics" aria-label={`${c.title} topics`}>
              {c.topics.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </li>
        ))}
      </ol>

      <p className="note cw__note">
        All the code and lab reports are in a private repository, as the course rules ask. I can give access on
        request or walk through them in an interview.
      </p>
    </section>
  );
}
