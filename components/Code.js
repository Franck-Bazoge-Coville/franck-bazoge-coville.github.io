/** Tiny YAML colouring: comments and keys muted, values bright. */
export default function Code({ code }) {
  return (
    <pre className="code"><code>
      {code.split('\n').map((line, i) => {
        if (line.trimStart().startsWith('#')) return <span key={i} className="code__c">{line}{'\n'}</span>;
        const m = line.match(/^(\s*(?:-\s+)?)([A-Za-z_][\w.\-/]*:)(\s.*|)$/);
        if (m) return <span key={i}>{m[1]}<span className="code__k">{m[2]}</span>{m[3]}{'\n'}</span>;
        return <span key={i}>{line}{'\n'}</span>;
      })}
    </code></pre>
  );
}

/** A file path above an excerpt: it may wrap after a slash, never inside a name. */
export const FilePath = ({ path }) => (
  <p className="screen__file">{path.split('/').flatMap((x, i) => (i ? ['/', <wbr key={i} />, x] : [x]))}</p>
);
