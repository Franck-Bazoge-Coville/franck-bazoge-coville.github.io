import Project, { Did, Stack } from './Project';

// measured accuracy vs share of variance kept (from the project report)
const DATA = [
  [0.8, 85.3],
  [0.85, 85.3],
  [0.9, 85.3],
  [0.95, 91.2],
  [0.98, 94.1],
];
const W = 560, H = 260, PAD = { l: 44, r: 20, t: 18, b: 40 };
const X = (v) => PAD.l + ((v - 0.78) / (1.0 - 0.78)) * (W - PAD.l - PAD.r);
const Y = (a) => H - PAD.b - ((a - 80) / (96 - 80)) * (H - PAD.t - PAD.b);
const linePath = DATA.map(([v, a], i) => `${i ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(a).toFixed(1)}`).join(' ');

function Chart() {
  return (
    <div className="chart">
      <div className="chart__head">
        <span className="label">Accuracy vs. variance kept</span>
        <span className="chart__value">94.1<small>%</small></span>
      </div>
      <svg className="diagram" viewBox={`0 0 ${W} ${H}`} role="img"
        aria-label="Accuracy rises from 85.3% to 94.1% as the variance kept goes from 80% to 98%">
        {[80, 84, 88, 92, 96].map((a) => (
          <g key={a}>
            <line className="d-grid" x1={PAD.l} x2={W - PAD.r} y1={Y(a)} y2={Y(a)} />
            <text className="d-s" x={PAD.l - 10} y={Y(a) + 4} textAnchor="end">{a}</text>
          </g>
        ))}
        {DATA.map(([v]) => (
          <text key={v} className="d-s" x={X(v)} y={H - PAD.b + 22} textAnchor="middle">{Math.round(v * 100)}%</text>
        ))}
        <path className="d-line d-line--acc d-line--thick draw" pathLength="1" d={linePath} />
        {DATA.map(([v, a]) => (
          <circle key={v} className="d-pt" cx={X(v)} cy={Y(a)} r="4" />
        ))}
      </svg>
    </div>
  );
}

export default function FaceRec() {
  return (
    <Project
      id="facerec"
      caption="App home screen, and accuracy measured on the test set"
      figure={
        <>
          <img className="shot" src="/assets/facerec-app.png" loading="lazy" width="1842" height="1157"
            alt="Home screen of the facial recognition app: drop a photo to identify a face" />
          <Chart />
        </>
      }
      text={
        <>
          <p className="proj__summary">
            A desktop app that identifies a person from a photo with eigenfaces: faces are projected onto their
            principal components and compared to a reference database, and unknown faces are rejected with a
            distance threshold.
          </p>
          <Did
            items={[
              <>Built the <strong>JavaFX interface</strong>: main window, navigation, reference-database view and result view.</>,
              <>Worked on the <strong>recognition core</strong>: threshold methods, the retained-variance parameter, a normalisation fix and faster linear algebra.</>,
              <>Wrote the tests and the <strong>performance measurements</strong> behind the accuracy curve.</>,
            ]}
          />
          <Stack items={['Java 21', 'JavaFX', 'PCA / eigenfaces', 'Linear algebra']} />
          <p className="note">Team repository is private; source available on request.</p>
        </>
      }
    />
  );
}
