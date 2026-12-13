/**
 * The page rhythm: every section is pill → two-line headline → one sentence → one visual.
 * Everything else sits one click deeper, in a <More> panel.
 */

/** Small rounded label above a headline: "● FEATURED PROJECT". */
export const Pill = ({ children, dot = true }) => (
  <p className="pill">{dot && <span className="pill__dot" aria-hidden="true" />}{children}</p>
);

/** Two-line headline: line 1 in ink (white on blue), line 2 in the accent. */
export const Headline = ({ as: Tag = 'h2', id, a, b, className = '' }) => (
  <Tag className={`hl ${className}`} id={id}>
    <span className="hl__a">{a}</span> <span className="hl__b">{b}</span>
  </Tag>
);

/** Details behind a click: a native <details>, so Enter/Space and screen readers work as-is. */
export const More = ({ label = 'Details', children, className = '' }) => (
  <details className={`more ${className}`}>
    <summary><span>{label}</span><span className="more__chev" aria-hidden="true">→</span></summary>
    <div className="more__body">{children}</div>
  </details>
);
