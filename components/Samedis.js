import Project, { Did, Stack } from './Project';

const INPUTS = ['young members.csv', 'instructors.csv', 'trip export.csv'];
const OUTPUTS = ['attendance sheet', 'level groups', 'dated history'];
const ROWS = [60, 150, 240];
const inPath = (y) => `M180 ${y} C 250 ${y}, 250 150, 300 150`;
const outPath = (y) => `M400 150 C 450 150, 450 ${y}, 516 ${y}`;

function Diagram() {
  return (
    <svg className="diagram diagram--wide" viewBox="0 0 700 300" role="img"
      aria-label="Three spreadsheets go into the PHP processing, which produces attendance sheets, level groups and a dated history">
      <defs>
        <marker id="sn-a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L8 4L0 8z" className="d-head" />
        </marker>
        <marker id="sn-b" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L8 4L0 8z" className="d-head d-head--acc" />
        </marker>
      </defs>

      <text x="20" y="22" className="d-l">In · spreadsheets</text>
      <text x="680" y="22" textAnchor="end" className="d-l">Out · ready to print</text>

      {ROWS.map((y, i) => (
        <path key={`i${i}`} d={inPath(y)} className="d-line draw" pathLength="1" markerEnd="url(#sn-a)" />
      ))}
      {ROWS.map((y, i) => (
        <path key={`o${i}`} d={outPath(y)} className="d-line d-line--acc draw" pathLength="1" markerEnd="url(#sn-b)" />
      ))}

      {INPUTS.map((t, i) => (
        <g key={t}>
          <rect x="20" y={ROWS[i] - 20} width="160" height="40" rx="10" className="d-box d-box--dashed" />
          <text x="34" y={ROWS[i] + 5} className="d-s d-s--ink">{t}</text>
        </g>
      ))}

      <rect x="302" y="110" width="96" height="80" rx="10" className="d-box d-box--acc" />
      <text x="350" y="146" textAnchor="middle" className="d-t">PHP</text>
      <text x="350" y="164" textAnchor="middle" className="d-s">process</text>

      {OUTPUTS.map((t, i) => (
        <g key={t}>
          <rect x="520" y={ROWS[i] - 20} width="160" height="40" rx="10" className="d-box" />
          <text x="534" y={ROWS[i] + 5} className="d-s d-s--ink">{t}</text>
        </g>
      ))}
    </svg>
  );
}

export default function Samedis() {
  return (
    <Project
      layout="left"
      id="samedis"
      caption="What the app does every Saturday"
      figure={<Diagram />}
      text={
        <>
          <p className="proj__summary">
            For the Amicale laïque de Billère, which takes children skiing on Saturdays. The app turns the
            association&apos;s member and participant spreadsheets into attendance sheets and skill-level groups,
            a job volunteers used to do by hand every week.
          </p>
          <Did
            items={[
              <>Designed and built the <strong>interface</strong>: responsive layout, login, upload and history pages, following the association&apos;s brand guidelines.</>,
              <>Wrote the in-app <strong>help page</strong> and the user documentation, so volunteers can run it on their own.</>,
              <>Fixed the session and logout flow.</>,
            ]}
          />
          <Stack items={['PHP', 'JavaScript', 'CSS', 'CSV processing']} />
          <p className="note">Source on the school GitLab; available on request.</p>
        </>
      }
    />
  );
}
