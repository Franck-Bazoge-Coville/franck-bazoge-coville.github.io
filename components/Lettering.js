/**
 * Hand-lettered headline: every letter gets a small, fixed tilt and baseline shift,
 * so the display font looks drawn rather than typed. Lines are separated by "\n".
 */
export default function Lettering({ text, as: Tag = 'span', className = '' }) {
  let i = 0;
  const lines = text.split('\n');
  return (
    <Tag className={`lettering ${className}`} aria-label={lines.join(' ')}>
      {lines.map((line, li) => (
        <span key={li} className="lettering__line" aria-hidden="true">
          {line.split(' ').map((word, wi) => (
            <span key={wi} className="lettering__word">
              {[...word].map((ch, ci) => {
                const n = i++;
                const r = (((n * 37) % 9) - 4) * 1.1;
                const y = (((n * 53) % 7) - 3) * 0.014;
                return (
                  <span key={ci} className="ch" style={{ '--r': `${r}deg`, '--y': `${y}em` }}>{ch}</span>
                );
              })}
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
}
