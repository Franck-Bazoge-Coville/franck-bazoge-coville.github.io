import Index from './Index';
import Trees from './Trees';

const COURSES = [
  [12, ' weeks', 'Web Security', 'Twelve weeks of pentesting my own site, then defending it.'],
  [13, '', 'Applied Cryptography', 'Weekly implementations in Python, up to a working TLS client, and the Estonian ID card with its JavaCard applet and certificates.'],
  [39, '', 'Cyberattacks & Response', 'Lab reports, from Docker escapes to disk forensics.'],
];

/** Coursework at the University of Tartu, autumn 2026. */
export default function Lab() {
  return (
    <section className="lab" id="lab" aria-labelledby="lab-title">
      <Index id="lab-title">Security labs</Index>
      <div className="wrap">
        <ul className="labs">
          {COURSES.map(([n, unit, course, text]) => (
            <li key={course}>
              <Trees count={n} />
              <p className="labs__n">{n}{unit}</p>
              <h3>{course}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
        <p className="lab__note">One tree for each week, implementation or report. University of Tartu, 2026. Repositories are private under course rules; I can walk through any of it in an interview.</p>
      </div>
    </section>
  );
}
