import { byId } from '../lib/projects';
import Lettering from './Lettering';
import { ICONS } from './Doodles';

/**
 * A project as a big coloured card: header pills, hand-lettered title, text and a figure.
 * layout: 'right' (figure on the right), 'left' (figure on the left) or 'wide' (figure above the details).
 */
export default function Project({ id, layout = 'right', figure, caption, text, details }) {
  const p = byId[id];
  const Icon = ICONS[id];
  return (
    <section className={`proj proj--${layout}`} id={id} data-nav="work" data-live style={{ '--bg': p.color }}>
      <div className="proj__card">
        <div className="proj__meta">
          <span className="proj__no">{p.no}</span>
          <span className="tag">{p.kind}</span>
          <span className="tag">{p.where} · {p.year}</span>
          <span className="tag">{p.team}</span>
          <span className="tag tag--role"><b>Role</b> {p.role}</span>
          <Icon className="proj__icon boil" />
        </div>

        <div className="proj__body">
          <div className="proj__text" data-reveal>
            <Lettering as="h2" className="proj__title" text={p.fullTitle || p.title} />
            {text}
          </div>
          <figure className="fig" data-reveal>
            <div className="fig__body">{figure}</div>
            <figcaption className="fig__cap"><b>Fig. {Number(p.no)}</b> {caption}</figcaption>
          </figure>
          {details && <div className="proj__details" data-reveal>{details}</div>}
        </div>
      </div>
    </section>
  );
}

/** Numbered "What I did" list. */
export function Did({ items }) {
  return (
    <div className="did">
      <h3 className="mini">What I did</h3>
      <ol>
        {items.map((it, i) => <li key={i}><span>{it}</span></li>)}
      </ol>
    </div>
  );
}

/** Technologies as pills. */
export function Stack({ items }) {
  return (
    <div className="stack">
      <h3 className="mini">Stack</h3>
      <ul>
        {items.map((t) => <li key={t}>{t}</li>)}
      </ul>
    </div>
  );
}
