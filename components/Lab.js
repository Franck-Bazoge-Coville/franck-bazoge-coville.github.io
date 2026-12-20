import Index from './Index';

const COURSES = [
  ['12 wks', 'Web Security', 'Twelve weeks of pentesting my own site, then defending it.'],
  ['13', 'Applied Cryptography', 'Weekly implementations in Python, up to a working TLS client, and the Estonian ID card with its JavaCard applet and certificates.'],
  ['39', 'Cyberattacks & Response', 'Lab reports, from Docker escapes to disk forensics.'],
];

/** Coursework at the University of Tartu, autumn 2026. */
export default function Lab() {
  return (
    <section className="lab" id="lab" aria-labelledby="lab-title">
      <Index n="02" id="lab-title">Security Labs</Index>
      <div className="wrap">
        <ul className="labs">
          {COURSES.map(([n, course, text]) => (
            <li key={course}>
              <p className="labs__n">{n}</p>
              <h3>{course}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
        <p className="lab__note">University of Tartu, 2026. Repositories are private under course rules; I can walk through any of it in an interview.</p>
      </div>
    </section>
  );
}
