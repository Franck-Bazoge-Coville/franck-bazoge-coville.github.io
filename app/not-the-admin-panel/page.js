import AdminGate from './AdminGate';

export const metadata = {
  title: '403 · Not the admin panel',
  robots: { index: false, follow: false },
};

// The little CTF: console / terminal hint → robots.txt → here → forge the role cookie.
export default function NotTheAdminPanel() {
  return (
    <main className="ctf">
      <figure className="term ctf__term">
        <div className="frame__bar" aria-hidden="true"><i /><i /><i /><span>/not-the-admin-panel/</span></div>
        <div className="term__body ctf__body">
          <div><span className="term__prompt">$</span> curl -I {'https://franck-bazoge-coville.github.io/not-the-admin-panel/'}</div>
          <AdminGate />
        </div>
      </figure>
      <p className="ctf__back"><a href="/">← Back to the portfolio</a></p>
    </main>
  );
}
