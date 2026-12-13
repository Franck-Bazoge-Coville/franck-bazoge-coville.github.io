import Project, { Frame, Tags } from './Project';
import DemoVideo from './DemoVideo';

export default function Cyedin() {
  return (
    <Project
      id="cyedin"
      meta={['2026', 'CY Tech', 'Team of 3']}
      title="CYedin: internship platform"
      summary="An internship platform where students, companies, tutors, juries and admins each get their own dashboard."
      role="full-stack developer"
      did={[
        <>Built <strong>all five role dashboards</strong> end to end (Laravel + React/Inertia).</>,
        <><strong>Bulk CSV/XLSX import</strong>: admins upload a file, check a preview, then create every account at once.</>,
        <>Led the UX; responsive down to phone width.</>,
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
