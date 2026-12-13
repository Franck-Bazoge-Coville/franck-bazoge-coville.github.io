/** Shared building blocks: every project uses the same card style, so the content makes them different. */

/** Mono, muted top line: "2026 · University of Tartu · Team of 5". */
export const Meta = ({ items }) => {
  const list = items.filter(Boolean);
  const plain = list.filter((x) => x !== 'Featured');
  return (
    <p className="meta">
      {plain.join(' · ')}
      {list.includes('Featured') && <> · <span className="tag-acc">Featured</span></>}
    </p>
  );
};

/** Your part in a team project: a neutral pill (green is kept for actions and measured results). */
export const Role = ({ children }) => <p className="role"><span>Role </span>{children}</p>;

/**
 * A row of measured numbers, value first. A value may hold a <span data-count="3111">3,111</span>:
 * Behaviors counts it up once when it scrolls into view (the final value is in the HTML).
 */
export const Metrics = ({ items, source }) => (
  <div className="metrics">
    <dl className="metrics__grid">
      {items.map((m) => (
        <div key={m.label} className="metric"><dt>{m.label}</dt><dd>{m.value}</dd></div>
      ))}
    </dl>
    {source && <p className="caption">{source}</p>}
  </div>
);

/** "What I did": results first, numbers when there are some. */
export function Did({ items }) {
  return (
    <div className="did">
      <h4 className="label">What I did</h4>
      <ul>{items.map((it, i) => <li key={i}>{it}</li>)}</ul>
    </div>
  );
}

export const Tags = ({ items, label = 'Stack' }) => (
  <ul className="tags" aria-label={label}>{items.map((t) => <li key={t}>{t}</li>)}</ul>
);

/** Links at the bottom of a card: [{ label: 'Source', href }]. */
export const Links = ({ items }) => (
  <p className="links">{items.map((l) => <a key={l.label} href={l.href}>{l.label} ↗</a>)}</p>
);

/** Neutral window frame for screenshots and videos. */
export const Frame = ({ title, children }) => (
  <div className="frame">
    <div className="frame__bar" aria-hidden="true"><i /><i /><i />{title && <span>{title}</span>}</div>
    <div className="frame__body">{children}</div>
  </div>
);

/** Standard project card: text on one side, figure on the other. */
export default function Project({ id, meta, title, summary, role, did, stack, links, figure, caption }) {
  return (
    <article className="card proj" id={id} data-reveal aria-labelledby={`${id}-title`}>
      <div className="proj__text">
        <Meta items={meta} />
        <h3 className="h3" id={`${id}-title`}>{title}</h3>
        <p className="proj__summary">{summary}</p>
        <Role>{role}</Role>
        <Did items={did} />
        <Tags items={stack} />
        {links && <Links items={links} />}
      </div>
      <figure className="proj__fig">
        {figure}
        {caption && <figcaption className="caption">{caption}</figcaption>}
      </figure>
    </article>
  );
}
