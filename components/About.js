import { Pill, Headline, More } from './Rhythm';

const SKILLS = [
  // Only keep tools you can talk about in an interview.
  ['CI/CD', ['GitLab CI', 'Docker', 'Secret detection']],
  ['Infra', ['Kubernetes', 'Ansible', 'Traefik', 'Grafana', 'PostgreSQL']],
  ['Security', ['TLS / PKI', 'Web security', 'Pentesting', 'Forensics']],
  ['Web', ['Python / Flask', 'Angular', 'Laravel', 'React', 'Java']],
];

const LANGUAGES = [
  ['French', 'native'],
  ['English', 'fluent: semester taught in English'],
  ['Estonian', 'learning'],
];

const STEPS = [
  ['2023', 'CY Tech, France: preparatory classes'],
  ['2025', 'Engineering cycle, first real client'],
  ['2026', 'CYedin, Eigenfaces'],
  ['Autumn 2026', 'Tartu exchange: Yoddit, security'],
];

export default function About() {
  return (
    <section className="section" id="about" data-nav="about" aria-labelledby="about-title">
      <div className="wrap">
        <header className="block-head" data-reveal>
          <Pill>About</Pill>
          <Headline id="about-title" a="End to end." b="Interface, backend, pipeline." />
          <p className="lead">In teams I take CI, monitoring and docs, the parts that keep everyone else shipping.</p>
        </header>
        <div className="about">
          <dl className="kv" data-reveal aria-label="Languages">
            {LANGUAGES.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <ol className="timeline" data-reveal aria-label="Path so far">
            {STEPS.map(([when, what]) => (
              <li key={when}><span className="timeline__when">{when}</span><span>{what}</span></li>
            ))}
            <li className="timeline__next">
              <span className="timeline__when">Next</span>
              <span>DevSecOps internship, 2027</span>
            </li>
          </ol>
        </div>
        <More label="Skills">
          <dl className="kv kv--skills">
            {SKILLS.map(([area, tools]) => (
              <div key={area}><dt>{area}</dt><dd>{tools.join(' · ')}</dd></div>
            ))}
          </dl>
        </More>
      </div>
    </section>
  );
}
