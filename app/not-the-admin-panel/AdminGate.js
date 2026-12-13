'use client';
import { useEffect, useState } from 'react';
import { SITE, mailto } from '../../lib/site';

/**
 * Step 2 of the CTF. The page hands out role=base64("guest") and "checks" it in the browser.
 * Set the cookie to base64("admin") and the flag appears: the lesson is that a client-side role is user input.
 * The flag is stored reversed and base64-encoded so it does not show up in a plain-text search of the bundle.
 */
const FLAG_B64 = 'fWwwcnRuMGNfc3MzY2M0X3Qwbl8zcjRfczMxazAwY19kbjRfc3QwYjBye0JG';
const GUEST = 'Z3Vlc3Q='; // base64("guest")
const PATH = '/not-the-admin-panel/';

const decode = (v) => { try { return atob(decodeURIComponent(v)).trim().toLowerCase(); } catch { return ''; } };
const roles = () => document.cookie.split(';').map((c) => c.trim()).filter((c) => c.startsWith('role=')).map((c) => c.slice(5));

export default function AdminGate() {
  const [state, setState] = useState('checking'); // checking | guest | admin
  const [cookie, setCookie] = useState(GUEST);

  const check = () => {
    let found = roles();
    if (!found.length) {
      document.cookie = `role=${GUEST}; path=${PATH}; SameSite=Lax`;
      found = [GUEST];
    }
    const admin = found.find((v) => decode(v) === 'admin');
    setCookie(admin || found[0]);
    setState(admin ? 'admin' : 'guest');
  };

  useEffect(() => {
    check();
    // edited the cookie in the devtools and came back? check again
    window.addEventListener('focus', check);
    return () => window.removeEventListener('focus', check);
  }, []);

  if (state === 'checking') {
    return <div className="term__muted">checking session…</div>;
  }

  if (state === 'guest') {
    return (
      <>
        <div>HTTP/2 403 Forbidden</div>
        <div className="term__muted">admin role required.</div>
        <br />
        <div><span className="term__muted">your session  </span>Cookie: role={cookie}</div>
        <br />
        <div className="term__muted ctf__wrap">
          Step 1 done: robots.txt led you here. Step 2: convince this page you are an admin.
        </div>
        <button type="button" className="ctf__retry" onClick={check}>$ retry</button>
      </>
    );
  }

  const flag = atob(FLAG_B64).split('').reverse().join('');
  return (
    <>
      <div>HTTP/2 200 OK</div>
      <div className="term__muted">role=admin. Welcome. Nobody checked.</div>
      <br />
      <div><span className="term__ok">flag</span>  <span className="ctf__flag">{flag}</span></div>
      <br />
      <div className="term__muted ctf__wrap">
        Lesson 1: robots.txt is a public list of the places a site does not want you to look.
        Access control belongs on the server, never in a file that asks nicely.
      </div>
      <br />
      <div className="term__muted ctf__wrap">
        Lesson 2: a role stored in a cookie is user input. Base64 is an encoding, not a signature.
        The server has to decide who you are, from a session the client cannot forge.
      </div>
      <p className="ctf__cta ctf__wrap">
        Send me the flag at <a href={mailto}>{SITE.email}</a>. I would like to know who found it.
      </p>
    </>
  );
}
