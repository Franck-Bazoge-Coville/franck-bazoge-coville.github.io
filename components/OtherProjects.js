import Faces from './Faces';
import Piste from './Piste';
import ProjectHead from './ProjectHead';

const OTHER_ROLES = ['Admins', 'Juries', 'Tutors', 'Students']; // back to front; the screenshot is the companies' one

/** Three projects with the same opening, then what each one has to show: five dashboards, a face, a ski slope. */
export default function OtherProjects() {
  return (
    <div className="wrap">
      <article id="cyedin" className="project" aria-labelledby="cyedin-title">
        <ProjectHead id="cyedin-title" title="CYedin" role="Full-stack" year="2026" stack="Laravel, React, Inertia, PostgreSQL">
          An internship platform where students, companies, tutors, juries and admins each get their own dashboard. Three
          of us made it, and I built <strong className="key">all five dashboards</strong>.
        </ProjectHead>
        <div className="evidence">
          <p className="links">
            <a href="https://github.com/Franck-Bazoge-Coville/CYedin">Read the code</a>
            <a href="/assets/cyedin-demo.mp4">Watch the demo</a>
          </p>
          <div className="sheets">
            <ul aria-label="The other dashboards">{OTHER_ROLES.map((r) => <li key={r}>{r}</li>)}</ul>
            <figure>
              <figcaption>Companies</figcaption>
              <img src="/assets/cyedin-dashboard.webp" width="1112" height="540" loading="lazy"
                alt="The CYedin company dashboard, in French: counts of offers and applications, two pending applications to accept or refuse, and recent notifications" />
            </figure>
          </div>
        </div>
      </article>

      <div className="pair">
        <article id="facerec" className="project" aria-labelledby="facerec-title">
          <ProjectHead id="facerec-title" title="Eigenfaces" role="Interface and recognition" year="2026" stack="Java, PCA">
            A desktop app that recognises faces, and says so when it doesn&apos;t know one. In our team of five, I built
            the interface and tuned the recognition.
          </ProjectHead>
          <Faces />
          <dl className="stats">
            <div><dt>Accuracy on the test set</dt><dd>85.3% <span aria-hidden="true">→</span><span className="sr">to</span> <strong className="key">94.1%</strong></dd></div>
            <div><dt>Desktop app</dt><dd>Java/JavaFX</dd></div>
          </dl>
        </article>

        <article id="samedis" className="project" aria-labelledby="samedis-title">
          <ProjectHead id="samedis-title" title="Samedis Neige" role="Interface and user guide" year="2025" stack="PHP, JavaScript">
            A web app that turns a ski association&apos;s spreadsheets into attendance sheets and ski groups. Four of us
            built it for a real client, and I made the interface.
          </ProjectHead>
          <Piste />
          <p className="handover">Handed over with the guide I wrote, so the volunteers <strong className="key">run it without us</strong>.</p>
        </article>
      </div>
    </div>
  );
}
