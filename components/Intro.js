import { PROJECTS } from '../lib/projects';
import Lettering from './Lettering';
import Rocket from './Rocket';
import { Star, Sparkle, Crown, Squiggle, Swoosh, Asterisk, Underline, ICONS } from './Doodles';

const TILT = [-1.2, 0.8, -0.6, 1];

/** First screen (hand-lettered headline + rocket), then the four projects as cards. */
export default function Intro() {
  return (
    <>
      <section className="hero" id="top" data-live>
        <div className="hero__text">
          <Lettering as="h1" className="hero__title" text={'From\ncommit\nto prod.'} />
          <p className="hero__lede">
            Hi, I&apos;m <strong>Franck Bazoge--Coville</strong>, an engineering student at CY Tech (France), on
            exchange at the University of Tartu. I build web apps and the pipelines that test, ship and monitor them.
          </p>
          <div className="hero__actions">
            <a className="pill" href="#work">
              See my work <span className="pill__arrow" aria-hidden="true">↓</span>
            </a>
            <a className="pill pill--ghost" href="#contact">Contact me</a>
          </div>
          <p className="hero__status"><span className="dot" aria-hidden="true" />Open to internships</p>
        </div>

        <div className="hero__art" aria-hidden="true">
          <Crown className="boil hero__crown" />
          <Star className="boil hero__d1" />
          <Sparkle className="boil hero__d2" />
          <Asterisk className="boil hero__d3" />
          <Swoosh className="boil hero__d4" />
          <Rocket className="hero__rocket" />
        </div>
        <Squiggle className="boil hero__squiggle" />

        <div className="hero__foot">
          <span>CY Tech → University of Tartu</span>
          <span className="hero__rule" aria-hidden="true" />
          <a href="#work" className="hero__scroll">Scroll <span className="round" aria-hidden="true">↓</span></a>
        </div>
      </section>

      <section className="work" id="work">
        <div className="section-head" data-reveal>
          <Lettering as="h2" className="section-title" text="The work" />
          <Underline className="section-head__line" />
          <p>Four team projects, from a real client&apos;s app to a production Kubernetes cluster.</p>
        </div>
        <ol className="cards">
          {PROJECTS.map((p, i) => {
            const Icon = ICONS[p.id];
            return (
              <li key={p.id} data-reveal>
                <a className="card" href={`#${p.id}`} style={{ '--bg': p.color, '--tilt': `${TILT[i]}deg` }}>
                  <span className="card__top">
                    <Icon className="card__icon" />
                    <span className="card__no">{p.no}</span>
                  </span>
                  <span className="card__title">{p.title}</span>
                  <span className="card__kind">{p.kind}</span>
                  <span className="card__role">{p.role} · {p.year}</span>
                  <span className="round card__go" aria-hidden="true">↓</span>
                </a>
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}
