import Project, { Frame } from './Project';

// measured accuracy vs share of variance kept (from the project report)
const DATA = [
  [0.8, 85.3],
  [0.85, 85.3],
  [0.9, 85.3],
  [0.95, 91.2],
  [0.98, 94.1],
];
const W = 560, H = 240, PAD = { l: 44, r: 20, t: 16, b: 40 };
const X = (v) => PAD.l + ((v - 0.78) / (1.0 - 0.78)) * (W - PAD.l - PAD.r);
const Y = (a) => H - PAD.b - ((a - 80) / (96 - 80)) * (H - PAD.t - PAD.b);
const linePath = DATA.map(([v, a], i) => `${i ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(a).toFixed(1)}`).join(' ');

function Chart() {
  return (
    <div className="chart">
      <div className="chart__head">
        <span className="label">Accuracy vs. variance kept</span>
        <span className="chart__value">94.1%</span>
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
        <path className="d-line d-line--acc" d={linePath} />
        {DATA.map(([v, a]) => <circle key={v} className="d-pt" cx={X(v)} cy={Y(a)} r="4" />)}
      </svg>
    </div>
  );
}

export default function FaceRec() {
  return (
    <Project
      id="facerec"
      meta={['2026', 'CY Tech', 'Team of 5']}
      title="Eigenfaces: facial recognition"
      summary="A desktop app that identifies a person from a photo: faces are projected onto their principal components, compared to a reference database, and unknown faces are rejected with a distance threshold."
      role="interface, recognition core"
      did={[
        <>Tuned the <strong>recognition core</strong> (threshold methods, retained variance, a normalisation fix): accuracy went from 85.3% to <strong>94.1%</strong> on the test set.</>,
        <>Sped up the linear algebra ([N]× faster [training / matching]).</>,
        <>Built the <strong>JavaFX interface</strong>: drop a photo, get a match or a rejection, browse the reference database.</>,
        <>Wrote the tests and the performance measurements behind the accuracy curve.</>,
      ]}
      stack={['Java 21', 'JavaFX', 'PCA / eigenfaces', 'Linear algebra']}
      figure={
        <>
          <Frame title="reconnaissance faciale · pca">
            <img src="/assets/facerec-app-crop.png" loading="lazy" width="896" height="560"
              alt="The app's home screen: drop a photo to identify a face" />
          </Frame>
          <Chart />
        </>
      }
      caption="App home screen, and accuracy measured on the test set"
    />
  );
}
