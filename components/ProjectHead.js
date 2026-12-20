/** The same opening for every project: role, year and stack on one line, then the name and the outcome. */
export default function ProjectHead({ id, title, role, year, stack, children }) {
  return (
    <header className="phead">
      <p className="phead__meta">{role} · {year} · {stack}</p>
      <h3 className="title" id={id}>{title}</h3>
      <p className="big">{children}</p>
    </header>
  );
}
