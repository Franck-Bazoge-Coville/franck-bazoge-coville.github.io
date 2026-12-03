import { Tags, Links } from './Project';

const COURSES = [
  {
    n: 13,
    unit: 'weekly implementations',
    title: 'Applied Cryptography',
    text: 'Implemented 13 primitives and protocols in Python, ending with a working TLS client.',
    topics: ['AES', 'RSA', 'ECDSA', 'X.509', 'TLS'],
    links: [{ label: 'Write-up: a TLS client from scratch', href: '[write-up URL]' }],
  },
  {
    n: 12,
    unit: 'weeks of attack & defence',
    title: 'Web Security',
    text: 'Attacked and defended my own site for 12 weeks (XSS, CSRF, CSP, blind SQLi).',
    topics: ['XSS', 'CSRF', 'CSP', 'Blind SQLi'],
  },
  {
    n: 39,
    unit: 'lab reports',
    title: 'Cyberattacks & Response',
    text: '39 lab reports: exploitation, privilege escalation, Docker escape, forensics.',
    topics: ['Privilege escalation', 'Docker escape', 'Forensics'],
  },
];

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
              <p>{c.text}</p>
              <Tags label={`${c.title} topics`} items={c.topics} />
              {c.links && <Links items={c.links} />}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
