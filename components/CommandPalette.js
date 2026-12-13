'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SITE, mailto } from '../lib/site';
import { SECTIONS, goTo } from '../lib/nav';

/** ⌘K / Ctrl+K (or "/"): jump anywhere, copy the email, open the terminal. Built on the native <dialog>. */
const follow = (href, download) => {
  const a = document.createElement('a');
  a.href = href;
  if (download) a.download = '';
  a.click();
};
const toTerminal = (cmd = '') => {
  goTo('top');
  setTimeout(() => window.dispatchEvent(new CustomEvent('terminal:run', { detail: cmd })), 350);
};

export default function CommandPalette() {
  const dialog = useRef(null);
  const input = useRef(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [mac, setMac] = useState(true);
  const [copied, setCopied] = useState(false);

  const items = useMemo(() => [
    ...SECTIONS.map((s) => ({ label: s.label, group: s.group, keys: s.keys, run: () => goTo(s.id) })),
    { label: 'Email me', group: 'Contact', keys: 'mail contact', run: () => follow(mailto) },
    {
      label: 'Copy email address', group: 'Contact', keys: 'clipboard mail', keep: true,
      run: () => navigator.clipboard?.writeText(SITE.email).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1400); }),
    },
    ...(SITE.cv ? [{ label: 'Download CV', group: 'Contact', keys: 'resume pdf', run: () => follow(SITE.cv, true) }] : []),
    { label: 'GitHub', group: 'Links', keys: 'code source', run: () => follow(SITE.github) },
    { label: 'LinkedIn', group: 'Links', keys: 'profile', run: () => follow(SITE.linkedin) },
    { label: 'Open the terminal', group: 'Extras', keys: 'shell cli command', run: () => toTerminal() },
    { label: 'Hint for the hidden flag', group: 'Extras', keys: 'ctf easter egg secret', run: () => toTerminal('hint') },
  ], []);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results = items.filter((it) => {
    const hay = `${it.label} ${it.group} ${it.keys}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });

  const open = () => {
    setQuery('');
    setActive(0);
    if (!dialog.current.open) dialog.current.showModal();
    input.current?.focus();
  };
  const close = () => dialog.current?.close();
  const choose = (it) => {
    if (!it) return;
    if (!it.keep) close();
    it.run();
  };

  useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
    const onKey = (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); open(); }
      else if (e.key === '/' && !typing && !dialog.current?.open) { e.preventDefault(); open(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (dialog.current?.open) document.getElementById(`pal-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(results.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(results[active]); }
  };

  return (
    <>
      <button type="button" className="kbd-btn" onClick={open} aria-haspopup="dialog" aria-label="Open the command menu">
        <kbd>{mac ? '⌘' : 'Ctrl'}</kbd><kbd>K</kbd>
      </button>

      <dialog
        ref={dialog}
        className="palette"
        aria-label="Command menu"
        onClick={(e) => { if (e.target === dialog.current) close(); }}
      >
        <div className="palette__in">
          <input
            ref={input}
            className="palette__input"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActive(0); }}
            onKeyDown={onKeyDown}
            placeholder="Jump to a project, copy my email, open the terminal…"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={results.length ? `pal-${active}` : undefined}
            autoComplete="off"
            spellCheck="false"
          />
          <ul id="palette-list" role="listbox" className="palette__list">
            {results.map((it, i) => (
              <li
                key={it.label}
                id={`pal-${i}`}
                role="option"
                aria-selected={i === active}
                className="palette__item"
                onMouseMove={() => setActive(i)}
                onClick={() => choose(it)}
              >
                <span>{it.label === 'Copy email address' && copied ? 'Copied ✓' : it.label}</span>
                <span className="palette__group">{it.group}</span>
              </li>
            ))}
            {!results.length && <li className="palette__empty">No match. Try “terminal” or “email”.</li>}
          </ul>
          <p className="palette__foot"><span>↑↓ move</span><span>↵ open</span><span>esc close</span></p>
        </div>
      </dialog>
    </>
  );
}
