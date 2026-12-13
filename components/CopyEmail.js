'use client';
import { useState } from 'react';
import { SITE } from '../lib/site';

/** Copies the email address: easier than a mailto on a phone or a machine without a mail app. */
export default function CopyEmail() {
  const [done, setDone] = useState(false);
  const copy = () =>
    navigator.clipboard?.writeText(SITE.email).then(() => { setDone(true); setTimeout(() => setDone(false), 1600); });
  return (
    <button type="button" className="copy" onClick={copy} data-done={done || undefined} aria-live="polite">
      {done ? 'copied ✓' : 'copy'}
    </button>
  );
}
