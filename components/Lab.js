import { Links } from './Project';

const COURSES = [
  {
    n: 13,
    unit: 'weekly implementations',
    title: 'Applied Cryptography',
    text: 'Primitives and protocols in Python, ending with a working TLS client.',
    syllabus: ['One-time pad', 'ASN.1 DER', 'HMAC', 'AES', 'RSA', 'ECDSA', 'X.509 CA', 'OCSP', 'ASiC-E', 'ID card', 'JavaCard', 'TLS'],
  },
  {
    n: 12,
    unit: 'weeks of attack & defence',
    title: 'Web Security',
    text: 'Attacked, then defended, my own site.',
    syllabus: ['Same-origin', 'CSRF', 'XSS', 'CSP', 'Clickjacking', 'XS-Leaks', 'Tracking', 'Extensions', 'Blind SQLi', 'File upload'],
  },
  {
    n: 39,
    unit: 'lab reports',
    title: 'Cyberattacks & Response',
    text: 'Exploitation, privilege escalation, Docker escape, forensics.',
    syllabus: ['Web exploitation', 'Reverse shells', 'Privilege escalation', 'Docker escape', 'Juice Shop pentest', 'Incident response', 'Malware analysis', 'Disk forensics'],
  },
];

/**
 * Every topic is readable by default. With JS and motion allowed, the bars start redacted and
 * declassify one by one when the card scrolls into view (the card gets .is-in from Behaviors).
 */
function Syllabus({ items, title }) {
  return (
    <div className="redact">
      <p className="label">syllabus · declassified</p>
      <ul className="redact__body" aria-label={`${title}: all topics`}>
        {items.map((t, i) => <li key={t} className="redact__bar" style={{ '--i': i }}>{t}</li>)}
      </ul>
    </div>
  );
}

export default function Lab() {
  return (
    <section className="section" id="lab" data-nav="lab" aria-labelledby="lab-title">
      <div className="wrap">
        <header className="section-head">
          <p className="eyebrow">02 <span>/ lab</span></p>
          <h2 className="h2" id="lab-title">Security lab work</h2>
        </header>
        <p className="intro">Three security courses at the University of Tartu, autumn 2026: what I built and broke in each.</p>
        <ol className="lab">
          {COURSES.map((c) => (
            <li key={c.title} className="card lab__card" data-reveal>
              <p className="lab__num">{c.n}</p>
              <p className="label">{c.unit}</p>
              <h3 className="h3">{c.title}</h3>
              <p className="lab__text">{c.text}</p>
              <Syllabus items={c.syllabus} title={c.title} />
              {c.links && <Links items={c.links} />}
            </li>
          ))}
        </ol>
        <p className="lab__note">Course code stays private under course rules. Happy to walk through any of it in an interview.</p>
      </div>
    </section>
  );
}
