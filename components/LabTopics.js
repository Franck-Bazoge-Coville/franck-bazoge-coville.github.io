'use client';
import { useId, useState } from 'react';

/**
 * A course's topics: hidden by default, shown on hover (desktop) or with the "Topics +" button.
 * They appear redacted, then declassify one by one. Without JS, they are simply visible.
 */
export default function LabTopics({ items, title }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={`topics${open ? ' is-open' : ''}`}>
      <button type="button" className="topics__btn" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        Topics <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      <div className="topics__panel" id={id}>
        <p className="label">syllabus · declassified</p>
        <ul className="redact__body" aria-label={`${title}: all topics`}>
          {items.map((t, i) => <li key={t} className="redact__bar" style={{ '--i': i }}>{t}</li>)}
        </ul>
      </div>
    </div>
  );
}
