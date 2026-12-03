const SKILLS = [
  // Only keep tools you can talk about in an interview.
  ['CI/CD', ['GitLab CI', 'Docker', 'Secret detection']],
  ['Infra', ['Kubernetes', 'Ansible', 'Traefik', 'Grafana', 'PostgreSQL']],
  ['Security', ['TLS / PKI', 'Web security', 'Pentesting', 'Forensics']],
  ['Web', ['Python / Flask', 'Angular', 'Laravel', 'React', 'Java']],
];

const LANGUAGES = [
  ['French', 'native'],
  ['English', '[level]'],
  ['Estonian', 'learning'],
];

const STEPS = [
  ['[year]', 'CY Tech, France: engineering degree.'],
  ['2025', 'First real client: Samedis Neige. Crowd evacuation simulator.'],
  ['2026', 'CYedin (Laravel + React) and an eigenfaces app in Java.'],
  ['Autumn 2026', 'Exchange at the University of Tartu: Yoddit in production, three security courses.'],
];

export default function About() {
  return (
    <section className="section" id="about" data-nav="about" aria-labelledby="about-title">
      <div className="wrap">
        <h2 className="h2" id="about-title">About</h2>
        <div className="about">
          <div className="about__text" data-reveal>
            <p>
              I like taking a project all the way: the interface, the backend, and the pipeline that tests,
              secures and ships it. In team projects I usually own the parts that make everyone faster: CI,
              monitoring and docs.
            </p>
            <dl className="kv">
              {LANGUAGES.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
          </div>
          <dl className="kv kv--skills" data-reveal>
            {SKILLS.map(([area, tools]) => (
              <div key={area}><dt>{area}</dt><dd>{tools.join(' · ')}</dd></div>
            ))}
          </dl>
        </div>

        <ol className="timeline" data-reveal aria-label="Path so far">
          {STEPS.map(([when, what]) => (
            <li key={when}><span className="timeline__when">{when}</span><span>{what}</span></li>
          ))}
          <li className="timeline__next">
            <span className="timeline__when">Next</span>
            <span>DevSecOps / platform engineering internship, 2027.</span>
          </li>
        </ol>
      </div>
    </section>
  );
}
