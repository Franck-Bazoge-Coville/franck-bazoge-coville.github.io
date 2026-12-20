/** Section label in the style of the strip under the hero: "01 / Selected Work". */
export default function Index({ n, id, children }) {
  return <h2 className="index wrap" id={id}><span><span className="index__n">{n} /</span> {children}</span></h2>;
}
