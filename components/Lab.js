'use client';
import { useState } from 'react';
import { Links } from './Project';

const COURSES = [
  {
    n: 13,
    unit: 'weekly implementations',
    title: 'Applied Cryptography',
    text: 'Primitives and protocols in Python, ending with a working TLS client.',
    syllabus: ['One-time pad', 'ASN.1 DER', 'HMAC', 'AES', 'RSA', 'ECDSA', 'X.509 CA', 'OCSP', 'ASiC-E', 'ID card', 'JavaCard', 'TLS'],
    links: [{ label: 'Write-up: a TLS client from scratch', href: '[write-up URL]' }],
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

/** The full topic list starts redacted (the code is private); hover the card or press "declassify" to read it. */
function Redacted({ items, title }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`redact${open ? ' is-open' : ''}`}>
      <div className="redact__head">
        <span className="label">{open ? 'syllabus · declassified' : 'syllabus · redacted'}</span>
        <button type="button" className="redact__btn" aria-pressed={open} onClick={() => setOpen((o) => !o)}>
          {open ? 'redact' : 'declassify'}
        </button>
      </div>
      <p className="redact__body" aria-label={`${title}: all topics`}>
        {items.map((t, i) => <span key={t} className="redact__bar" style={{ '--i': i }}>{t}</span>)}
      </p>
    </div>
  );
}

export default function Lab() {
  return (
    <section className="section" id="lab" data-nav="lab" aria-labelledby="lab-title">
      <div className="wrap">
        <h2 className="h2" id="lab-title">Security lab work</h2>
        <p className="intro">University of Tartu, autumn 2026. Course code stays private under course rules.</p>
        <ol className="lab">
          {COURSES.map((c) => (
            <li key={c.title} className="card lab__card" data-reveal>
              <p className="lab__num">{c.n}</p>
              <p className="label">{c.unit}</p>
              <h3 className="h3">{c.title}</h3>
              <p className="lab__text">{c.text}</p>
              <Redacted items={c.syllabus} title={c.title} />
              {c.links && <Links items={c.links} />}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
