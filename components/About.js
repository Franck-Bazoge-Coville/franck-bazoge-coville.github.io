import Lettering from './Lettering';
import { Underline, Sparkle, Star } from './Doodles';

const STEPS = [
  {
    when: 'Home school',
    title: 'CY Tech, France',
    text: 'Engineering degree. Where the team projects started.',
    color: 'var(--cream)',
  },
  {
    when: '2025',
    title: 'First real client',
    text: 'Samedis Neige, a web app for a ski association’s volunteers. Plus a crowd evacuation simulator in Python.',
    color: 'var(--sky)',
    href: '#samedis',
  },
  {
    when: '2026',
    title: 'Full-stack & Java',
    text: 'CYedin, a five-role internship platform (Laravel + React), and an eigenfaces app in Java.',
    color: 'var(--mint)',
    href: '#cyedin',
  },
  {
    when: 'Autumn 2026',
    title: 'Exchange in Estonia',
    text: 'University of Tartu: Yoddit taken to production on Kubernetes, and three security courses.',
    color: 'var(--yellow)',
    href: '#yoddit',
  },
  {
    when: 'Next',
    title: 'Your team?',
    text: 'I’m looking for an internship where I can ship real things.',
    next: true,
    href: '#contact',
  },
];

export default function About() {
  return (
    <section className="about" id="about" data-nav="about" data-live>
      <div className="section-head" data-reveal>
        <Lettering as="h2" className="section-title" text="About me" />
        <Underline className="section-head__line" />
      </div>

      <div className="about__body">
        <div className="about__text" data-reveal>
          <p className="about__lead">
            I&apos;m Franck, an engineering student at CY Tech, currently on exchange at the University of Tartu
            in Estonia.
          </p>
          <p>
            I like taking a project all the way: the interface people click, the backend behind it, and the
            pipeline that tests and ships it. In team projects I usually end up owning the parts that make the
            whole team faster: CI, documentation and UX.
          </p>
          <p>
            <strong>Looking for:</strong> an internship in software engineering, web development or DevOps.
          </p>
        </div>

        <dl className="facts" data-reveal>
          <div><dt>Status</dt><dd><span className="dot" aria-hidden="true" />Open to internships</dd></div>
          <div><dt>School</dt><dd>CY Tech, France</dd></div>
          <div><dt>Exchange</dt><dd>University of Tartu, autumn 2026</dd></div>
          <div><dt>Focus</dt><dd>Web · CI/CD · Security</dd></div>
          <Sparkle className="boil facts__doodle" />
        </dl>
      </div>

      <h3 className="mini timeline__label" data-reveal>My path so far</h3>
      <ol className="timeline">
        {STEPS.map((s, i) => {
          const Tag = s.href ? 'a' : 'div';
          return (
            <li key={s.when} data-reveal style={{ '--bg': s.color || 'transparent', transitionDelay: `${i * 0.06}s` }}>
              <span className="timeline__dot" aria-hidden="true" />
              <Tag className={`timeline__card${s.next ? ' timeline__card--next' : ''}`} {...(s.href ? { href: s.href } : {})}>
                <span className="timeline__when">{s.when}</span>
                <span className="timeline__title">{s.title}</span>
                <span className="timeline__text">{s.text}</span>
                {s.next && <Star className="boil timeline__star" />}
              </Tag>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
