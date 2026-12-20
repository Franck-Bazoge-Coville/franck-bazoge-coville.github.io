'use client';
import { useState } from 'react';
import { SITE } from '../lib/site';

const LABEL = { idle: 'Copy', done: 'Copied', failed: 'Select the address to copy it' };

/** Copies the email address: easier than a mailto on a phone or a machine without a mail app. */
export default function CopyEmail() {
  const [state, setState] = useState('idle');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setState('done');
    } catch {
      setState('failed');
    }
    setTimeout(() => setState('idle'), 2500);
  };
  return (
    <button type="button" className="copy" onClick={copy} aria-live="polite" aria-label={state === 'idle' ? 'Copy email address' : undefined}>
      {LABEL[state]}
    </button>
  );
}
