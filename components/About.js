const SKILLS = [
  // Only keep tools you can talk about in an interview.
  ['CI/CD', 'GitLab CI, Docker, Helm, secret detection'],
  ['Infrastructure', 'Kubernetes, Ansible, Traefik, Grafana, PostgreSQL'],
  ['Security', 'TLS and PKI, web security, pentesting, forensics'],
  ['Web', 'Python and Flask, Angular, Laravel, React, Java'],
  ['Languages', 'French (native), English (fluent), Estonian (learning)'],
  ['Studies', 'CY Tech, France: preparatory classes from 2023, engineering cycle in computer science since 2025. University of Tartu, Estonia: exchange, autumn 2026'],
];

export default function About() {
  return (
    <section className="wrap about" id="about" aria-labelledby="about-title">
      <h2 id="about-title">Skills and studies</h2>
      <dl className="kv">
        {SKILLS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
    </section>
  );
}
