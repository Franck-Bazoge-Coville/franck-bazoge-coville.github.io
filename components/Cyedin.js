import Project, { Did, Stack } from './Project';
import DemoVideo from './DemoVideo';

const ROLES = ['Student', 'Company', 'Tutor', 'Jury', 'Admin'];

export default function Cyedin() {
  return (
    <Project
      id="cyedin"
      layout="left"
      caption="Walkthrough of the platform (mock data)"
      figure={
        <>
          <div className="video">
            <DemoVideo src="/assets/cyedin-demo.mp4" label="Walkthrough of the CYedin platform" />
          </div>
          <ul className="roles" aria-label="The five roles, each with its own dashboard">
            {ROLES.map((r) => <li key={r}>{r}</li>)}
          </ul>
        </>
      }
      text={
        <>
          <p className="proj__summary">
            One platform where students, companies, tutors, juries and administrators follow an internship from
            the job offer to the final report, each with their own dashboard.
          </p>
          <Did
            items={[
              <>Built the <strong>dashboards for all five roles</strong> end to end: Laravel controllers and routes, React pages with Inertia.</>,
              <>Implemented the <strong>internship workflow</strong>: offers and applications, the student file, tutor follow-up, report submission and the jury space.</>,
              <>Added <strong>bulk user import from CSV/XLSX</strong> for administrators.</>,
              <>Led the UX and made the whole platform responsive.</>,
            ]}
          />
          <Stack items={['Laravel 12', 'React 19', 'Inertia.js', 'Tailwind', 'PostgreSQL']} />
          <a className="pill link--block" href="https://github.com/Franck-Bazoge-Coville/CYedin">
            Source on GitHub <span className="pill__arrow" aria-hidden="true">↗</span>
          </a>
        </>
      }
    />
  );
}
