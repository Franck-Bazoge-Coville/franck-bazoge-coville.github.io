const SKILLS = [
  // Only keep tools you can talk about in an interview.
  ['CI/CD', ['GitLab CI', 'Docker', 'Secret detection']],
  ['Infra', ['Kubernetes', 'Ansible', 'Traefik', 'Grafana', 'PostgreSQL']],
  ['Security', ['TLS / PKI', 'Web security', 'Pentesting', 'Forensics']],
  ['Web', ['Python / Flask', 'Angular', 'Laravel', 'React', 'Java']],
];

const LANGUAGES = [
  ['French', 'native'],
  ['English', 'fluent: exchange semester taught in English'],
  ['Estonian', 'learning'],
];

const STEPS = [
  ['2023', 'CY Tech, France: integrated preparatory classes.'],
  ['2025', 'CY Tech engineering cycle. First real client: Samedis Neige.'],
  ['2026', 'CYedin and Eigenfaces.'],
  ['Autumn 2026', 'Tartu exchange: Yoddit, three security courses.'],
];

export default function About() {
  return (
    <section className="section" id="about" data-nav="about" aria-labelledby="about-title">
      <div className="wrap">
        <header className="section-head">
          <p className="eyebrow">03 <span>/ about</span></p>
          <h2 className="h2" id="about-title">About</h2>
        </header>
        <div className="about">
          <div className="about__text" data-reveal>
            <p>
              I like owning a project end to end: the interface, the backend, and the pipeline that tests,
              secures and ships it. In teams, I take CI, monitoring and docs.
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
