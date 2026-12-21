/** The same opening for every project: the name, then role, year and stack, with the outcome beside them. */
export default function ProjectHead({ id, title, role, year, stack, children }) {
  return (
    <header className="phead">
      <h3 className="title" id={id}>{title}</h3>
      <p className="phead__meta">{role} · {year}<br />{stack}</p>
      <p className="big">{children}</p>
    </header>
  );
}
