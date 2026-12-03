import Project from './Project';

// Redrawn top-to-bottom so it stays readable at half the page width.
const INPUTS = ['members.csv', 'instructors.csv', 'trip export.csv'];
const OUTPUTS = ['attendance sheet', 'level groups', 'dated history'];
const COL_X = [20, 170, 320]; // box x, width 140
const BOX_W = 140;
const mid = (x) => x + BOX_W / 2;

function Diagram() {
  return (
    <svg className="diagram" viewBox="0 0 480 330" role="img"
      aria-label="Three spreadsheets go into the PHP processing, which produces attendance sheets, level groups and a dated history">
      <defs>
        <marker id="sn-a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L8 4L0 8z" className="d-head" />
        </marker>
        <marker id="sn-b" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L8 4L0 8z" className="d-head d-head--acc" />
        </marker>
      </defs>

      <text x="20" y="18" className="d-l">in · spreadsheets</text>
      {INPUTS.map((t, i) => (
        <g key={t}>
          <rect x={COL_X[i]} y="30" width={BOX_W} height="40" rx="8" className="d-box d-box--dashed" />
          <text x={mid(COL_X[i])} y="55" textAnchor="middle" className="d-s d-s--ink">{t}</text>
          <path d={`M${mid(COL_X[i])} 70 C ${mid(COL_X[i])} 100, 240 100, 240 126`} className="d-line" markerEnd="url(#sn-a)" />
        </g>
      ))}

      <rect x="190" y="130" width="100" height="56" rx="8" className="d-box d-box--acc" />
      <text x="240" y="155" textAnchor="middle" className="d-t">PHP</text>
      <text x="240" y="173" textAnchor="middle" className="d-s">process</text>

      {OUTPUTS.map((t, i) => (
        <g key={t}>
          <path d={`M240 186 C 240 214, ${mid(COL_X[i])} 214, ${mid(COL_X[i])} 240`} className="d-line d-line--acc" markerEnd="url(#sn-b)" />
          <rect x={COL_X[i]} y="244" width={BOX_W} height="40" rx="8" className="d-box" />
          <text x={mid(COL_X[i])} y="269" textAnchor="middle" className="d-s d-s--ink">{t}</text>
        </g>
      ))}
      <text x="20" y="316" className="d-l">out · ready to print</text>
    </svg>
  );
}

export default function Samedis() {
  return (
    <Project
      id="samedis"
      meta={['2025', 'CY Tech', 'Team of 4', 'Real client']}
      title="Samedis Neige: web app for a ski association"
      summary="The Amicale laïque de Billère takes children skiing on Saturdays. The app turns its spreadsheets into attendance sheets and skill-level groups, a job volunteers used to do by hand every week."
      role="interface, documentation"
      did={[
        <>Designed and built the <strong>interface</strong> (login, upload, history, responsive) in the association&apos;s brand.</>,
        <>Wrote the in-app <strong>help page and user docs</strong>, so volunteers run the weekly job without the dev team.</>,
        <>Fixed the session and logout flow.</>,
      ]}
      stack={['PHP', 'JavaScript', 'CSS', 'CSV processing']}
      figure={<div className="figbox"><Diagram /></div>}
      caption="What the app does every Saturday"
    />
  );
}
