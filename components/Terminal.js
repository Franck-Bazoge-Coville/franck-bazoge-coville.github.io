'use client';
import { useEffect, useRef, useState } from 'react';
import { SITE, mailto } from '../lib/site';
import { SECTIONS, findSection, goTo } from '../lib/nav';

/**
 * Hero terminal: replays a Yoddit CI run on load, then takes commands.
 * Without JS (or with reduced motion) the whole run is shown at once.
 * Other components can run a command with: window.dispatchEvent(new CustomEvent('terminal:run', { detail: 'hint' })).
 */
const BOOT = 'git push origin main';
const RUN = [
  ['✓', 'lint', 'ruff · eslint · helm lint'],
  ['✓', 'test', 'pytest · vitest · secret scan'],
  ['✓', 'build', 'buildah images'],
  ['✓', 'deploy', 'helm upgrade · staging'],
  ['●', 'grafana', 'deploy marker on the dashboard'],
];

const HELP = [
  ['help', 'this list'],
  ['whoami', 'who I am'],
  ['ls', 'projects and sections'],
  ['open <name>', 'jump to one of them'],
  ['contact', 'how to reach me'],
  ...(SITE.cv ? [['cv', 'download my CV']] : []),
  ['clear', 'clear the screen'],
];

const Muted = ({ children }) => <span className="term__muted">{children}</span>;

// the CTF's breadcrumbs: ls -a shows them, cat reads them
const FILES = {
  '.hint': [
    'Two steps to the flag.',
    <Muted>1. Robots are bad at keeping secrets.</Muted>,
    <Muted>2. So are cookies.</Muted>,
  ],
  '.env': [
    <Muted># nice try. A real one would fail the build: secret detection, remember?</Muted>,
    'ADMIN_AUTH=cookie',
    'COOKIE_ENCODING=base64   # TODO: sign it. Someday.',
  ],
  'robots.txt': [
    '# Hello, human. Robots are bad at keeping secrets.',
    'User-agent: *',
    'Allow: /',
    'Disallow: /not-the-admin-panel/',
  ],
};
const PAST = ['git push origin main', 'kubectl get pods -n yoddit', 'vim .env', 'git rm --cached .env', 'cat robots.txt'];

function exec(raw, { clear, past }) {
  const [first = '', ...rest] = raw.trim().split(/\s+/);
  const cmd = first.toLowerCase();
  const arg = rest.join(' ');
  switch (cmd) {
    case '':
      return [];
    case 'help':
      return [
        ...HELP.map(([c, d]) => <><span className="term__cmd">{c.padEnd(13)}</span><Muted>{d}</Muted></>),
        <Muted>…and a few that are not on the list.</Muted>,
      ];
    case 'whoami':
      return [SITE.name, <Muted>engineering student · DevSecOps, CI/CD, web security</Muted>, <Muted>open to internships from June 2027</Muted>];
    case 'ls':
    case 'dir':
      if (/^-\w*a/.test(arg)) return [['.', '..', ...Object.keys(FILES), ...SECTIONS.map((s) => s.name)].join('  ')];
      return [['robots.txt', ...SECTIONS.map((s) => s.name)].join('  ')];
    case 'cat':
    case 'less':
    case 'more': {
      if (!arg) return [`usage: ${cmd} <file>   (try ls -a)`];
      const name = arg.replace(/^\.\//, '');
      if (FILES[name]) return FILES[name];
      if (findSection(name)) return [`${cmd}: ${name}: Is a directory. Try open ${name}`];
      return [`${cmd}: ${name}: No such file or directory`];
    }
    case 'history':
      return [...PAST, ...past].map((c, i) => <><Muted>{String(i + 1).padStart(4)}  </Muted>{c}</>);
    case 'open':
    case 'cd': {
      if (!arg) return ['usage: open <name>   (try ls)'];
      const s = findSection(arg);
      if (!s) return [`open: ${arg}: no such project or section`];
      setTimeout(() => goTo(s.id), 150);
      return [<Muted>→ {s.label}</Muted>];
    }
    case 'contact':
    case 'email':
      return [
        <>{'email     '}<a href={mailto}>{SITE.email}</a></>,
        <>{'linkedin  '}<a href={SITE.linkedin}>{SITE.linkedinLabel}</a></>,
        <>{'github    '}<a href={SITE.github}>github.com/Franck-Bazoge-Coville</a></>,
      ];
    case 'cv':
      if (!SITE.cv) return [<>CV on request: <a href={mailto}>{SITE.email}</a></>];
      return [<a href={SITE.cv} download>download cv ↓</a>];
    case 'clear':
      clear();
      return null;
    // not on the list
    case 'sudo':
      return ['franck is not in the sudoers file. This incident will be reported.'];
    case 'rm':
      return ['rm: permission denied. Least privilege, remember?'];
    case 'hint':
    case 'flag':
      return ['There is a flag hidden on this site, two steps away.', <Muted>Hint: ls -a</Muted>];
    case 'exit':
      return [<>There is no exit. Only <a href={mailto}>email</a>.</>];
    case 'ping':
      return ['pong'];
    default:
      return [`command not found: ${first}. Try help.`];
  }
}

export default function Terminal() {
  // first render (server and hydration) = the whole run, so there is no flash and no-JS still works
  const [chars, setChars] = useState(BOOT.length);
  const [lines, setLines] = useState(RUN.length);
  const [booting, setBooting] = useState(true);
  const [ready, setReady] = useState(false);
  const [log, setLog] = useState([]);
  const [value, setValue] = useState('');
  const history = useRef([]);
  const hIndex = useRef(0);
  const input = useRef(null);
  const body = useRef(null);

  const run = (raw) => {
    const out = exec(raw, { clear: () => setLog([]), past: history.current });
    if (out === null) return;
    if (raw.trim()) history.current.push(raw);
    hIndex.current = history.current.length;
    setLog((l) => [...l, { cmd: raw, out }].slice(-30));
  };

  // replay the CI run once
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setBooting(false);
      setReady(true);
      return;
    }
    setChars(0);
    setLines(0);
    setBooting(false);
    const timers = [];
    let t = 400;
    for (let i = 1; i <= BOOT.length; i++) timers.push(setTimeout(() => setChars(i), (t += 38)));
    t += 300;
    for (let i = 1; i <= RUN.length; i++) timers.push(setTimeout(() => setLines(i), (t += i === RUN.length ? 450 : 320)));
    timers.push(setTimeout(() => setReady(true), t + 250));
    return () => timers.forEach(clearTimeout);
  }, []);

  // let the ⌘K palette drive the terminal
  useEffect(() => {
    const onRun = (e) => {
      setChars(BOOT.length);
      setLines(RUN.length);
      setReady(true);
      if (e.detail) run(e.detail);
      setTimeout(() => input.current?.focus({ preventScroll: true }), 50);
    };
    window.addEventListener('terminal:run', onRun);
    return () => window.removeEventListener('terminal:run', onRun);
  }, []);

  useEffect(() => {
    if (body.current) body.current.scrollTop = body.current.scrollHeight;
  }, [log, lines, ready]);

  const onKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      run(value);
      setValue('');
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const h = history.current;
      hIndex.current = Math.max(0, Math.min(h.length, hIndex.current + (e.key === 'ArrowUp' ? -1 : 1)));
      setValue(h[hIndex.current] ?? '');
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLog([]);
    }
  };

  const focusInput = (e) => {
    if (e.target.closest('a') || window.getSelection()?.toString()) return;
    input.current?.focus({ preventScroll: true });
  };

  return (
    <figure className={`term${booting ? ' term--boot' : ''}`}>
      <div className="frame__bar" aria-hidden="true"><i /><i /><i /><span>yoddit · gitlab ci</span></div>
      <div className="term__body" ref={body} onClick={focusInput}>
        <div className="term__run" aria-label="A Yoddit CI run: lint, test, build and deploy all pass">
          <div><span className="term__prompt">$</span> {BOOT.slice(0, chars)}{chars < BOOT.length && <span className="term__caret" aria-hidden="true" />}</div>
          {RUN.slice(0, lines).map(([mark, stage, what]) => (
            <div key={stage} className="term__in">
              <span className={mark === '✓' ? 'term__ok' : 'term__dot'}>{mark}</span> {stage.padEnd(8)}<Muted>{what}</Muted>
            </div>
          ))}
        </div>

        <div aria-live="polite">
          {log.map((entry, i) => (
            <div key={i} className="term__entry">
              <div><span className="term__prompt">$</span> {entry.cmd}</div>
              {entry.out.map((l, j) => <div key={j}>{l}</div>)}
            </div>
          ))}
        </div>

        {ready && (
          <label className="term__input">
            <span className="term__prompt" aria-hidden="true">$</span>
            <span className="visually-hidden">Terminal command</span>
            <input
              id="term-input"
              ref={input}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={log.length ? '' : 'type help'}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck="false"
            />
          </label>
        )}
      </div>
    </figure>
  );
}
