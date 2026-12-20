/** Three projects, each laid out for what it has to show: a screen, a result, a set of files. */
export default function OtherProjects() {
  return (
    <div className="wrap others">
      <article id="cyedin" className="cyedin" aria-labelledby="cyedin-title">
        <div className="cyedin__text">
          <h2 id="cyedin-title">CYedin</h2>
          <div>
            <p className="big">
              An internship platform where students, companies, tutors, juries and admins each get their own dashboard.
              Three of us made it in 2026, and I built all five dashboards.
            </p>
            <p className="links">
              <a href="https://github.com/Franck-Bazoge-Coville/CYedin">Read the code</a>
              <a href="/assets/cyedin-demo.mp4">Watch the demo</a>
            </p>
          </div>
        </div>
        <img src="/assets/cyedin-dashboard.webp" width="1112" height="540" loading="lazy"
          alt="The CYedin company dashboard, in French: counts of offers and applications, two pending applications to accept or refuse, and recent notifications" />
      </article>

      <div className="pair">
        <article id="facerec" aria-labelledby="facerec-title">
          <h2 id="facerec-title">Eigenfaces</h2>
          <p className="big">
            A Java app that recognises faces, and says so when it doesn&apos;t know one. In our 2026 team of five, I
            built the interface and tuned the recognition from 85.3% to 94.1% accuracy on the test set.
          </p>
        </article>
        <article id="samedis" className="samedis" aria-labelledby="samedis-title">
          <h2 id="samedis-title">Samedis Neige</h2>
          <p>
            A ski association run by volunteers needed its spreadsheets turned into attendance sheets and ski groups.
            Four of us built the app in 2025. I made the interface and wrote the guide, so they can run it without us.
          </p>
          <div className="files">
            <ul aria-label="Files in"><li>members.csv</li><li>instructors.csv</li><li>trip export.csv</li></ul>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
            <ul aria-label="Documents out"><li>Attendance sheets</li><li>Level groups</li><li>Dated history</li></ul>
          </div>
        </article>
      </div>
    </div>
  );
}
