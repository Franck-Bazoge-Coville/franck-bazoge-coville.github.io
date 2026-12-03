import { SITE, mailto } from '../../lib/site';

export const metadata = {
  title: '403 · Not the admin panel',
  robots: { index: false, follow: false },
};

// The end of the little CTF: console hint → robots.txt → here.
const FLAG = 'FB{r0b0ts_txt_1s_n0t_4cc3ss_c0ntr0l}';

export default function NotTheAdminPanel() {
  return (
    <main className="ctf">
      <figure className="term ctf__term">
        <div className="frame__bar" aria-hidden="true"><i /><i /><i /><span>/not-the-admin-panel/</span></div>
        <div className="term__body ctf__body">
          <div><span className="term__prompt">$</span> curl -I {'https://franck-bazoge-coville.github.io/not-the-admin-panel/'}</div>
          <div>HTTP/2 403 Forbidden</div>
          <div className="term__muted">…just kidding. You found it.</div>
          <br />
          <div><span className="term__ok">flag</span>  <span className="ctf__flag">{FLAG}</span></div>
          <br />
          <div className="term__muted ctf__wrap">
            Lesson: robots.txt is a public list of the places a site does not want you to look.
            Access control belongs on the server, never in a file that asks nicely.
          </div>
        </div>
      </figure>
      <p className="ctf__cta">
        Send me the flag at <a href={mailto}>{SITE.email}</a>. I would like to know who found it.
      </p>
      <p className="ctf__back"><a href="/">← Back to the portfolio</a></p>
    </main>
  );
}
