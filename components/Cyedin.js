import Project, { Frame, Tags } from './Project';
import DemoVideo from './DemoVideo';

export default function Cyedin() {
  return (
    <Project
      id="cyedin"
      meta={['2026', 'CY Tech', 'Team of 3']}
      title="CYedin: internship platform"
      summary="One platform where students, companies, tutors, juries and admins follow an internship from the job offer to the final report."
      role="full-stack developer"
      did={[
        <>Built the <strong>dashboards for all five roles</strong> end to end (Laravel controllers, React pages via Inertia), so one app covers the whole internship.</>,
        <>Added <strong>bulk user import from CSV/XLSX</strong>: admins onboard [N] users in one upload instead of one by one.</>,
        <>Implemented the internship workflow: offers, applications, student file, tutor follow-up, reports and the jury space.</>,
        <>Led the UX; every page works down to phone width.</>,
      ]}
      stack={['Laravel 12', 'React 19', 'Inertia.js', 'Tailwind', 'PostgreSQL']}
      links={[{ label: 'Source', href: 'https://github.com/Franck-Bazoge-Coville/CYedin' }]}
      figure={
        <>
          <Frame title="cyedin · demo">
            <DemoVideo src="/assets/cyedin-demo.mp4" label="Walkthrough of the CYedin platform" />
          </Frame>
          <Tags label="Roles, each with its own dashboard" items={['Student', 'Company', 'Tutor', 'Jury', 'Admin']} />
        </>
      }
      caption="Walkthrough of the platform (mock data)"
    />
  );
}
