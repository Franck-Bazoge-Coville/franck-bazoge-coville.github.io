import { Pill, Headline } from './Rhythm';
import LabTopics from './LabTopics';

const COURSES = [
  {
    n: 13,
    unit: 'weekly implementations',
    title: 'Applied Cryptography',
    text: 'Ending with a working TLS client.',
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
    text: 'From exploitation to forensics.',
    syllabus: ['Web exploitation', 'Reverse shells', 'Privilege escalation', 'Docker escape', 'Juice Shop pentest', 'Incident response', 'Malware analysis', 'Disk forensics'],
  },
];

export default function Lab() {
  return (
    <section className="section" id="lab" data-nav="lab" aria-labelledby="lab-title">
      <div className="wrap">
        <header className="block-head" data-reveal>
          <Pill>Security lab · Tartu, autumn 2026</Pill>
          <Headline id="lab-title" a="Three courses." b="Built, broken, defended." />
          <p className="lead">Cryptography from scratch, attacking my own site, and 39 hands-on labs.</p>
        </header>
        <ol className="lab">
          {COURSES.map((c) => (
            <li key={c.title} className="card lab__card" data-reveal>
              <p className="lab__num">{c.n}</p>
              <p className="label">{c.unit}</p>
              <h3 className="h3">{c.title}</h3>
              <p className="lab__text">{c.text}</p>
              <LabTopics items={c.syllabus} title={c.title} />
            </li>
          ))}
        </ol>
        <p className="lab__note">Course code stays private under course rules. Happy to walk through it in an interview.</p>
      </div>
    </section>
  );
}
