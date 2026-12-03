/** Shared building blocks: every project uses the same card style, so the content makes them different. */

/** Mono, muted top line: "2026 · University of Tartu · Team of 5". */
export const Meta = ({ items }) => <p className="meta">{items.filter(Boolean).join(' · ')}</p>;

/** Your part in a team project, in an accent outline. */
export const Role = ({ children }) => <p className="role">Role: {children}</p>;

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

/** A slot for a screenshot that does not exist yet. */
export const Slot = ({ children }) => <div className="slot">{children}</div>;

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
