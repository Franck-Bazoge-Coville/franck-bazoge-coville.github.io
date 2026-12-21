/** The heading that opens a part of the page. */
export default function Index({ id, children }) {
  return <h2 className="index wrap" id={id}>{children}</h2>;
}
