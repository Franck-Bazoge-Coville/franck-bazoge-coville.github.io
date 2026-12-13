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

/** Accuracy vs. share of variance kept, measured on the test set (from the project report). */
export default function Chart() {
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
        <path className="d-line d-line--ink" d={linePath} />
        {DATA.map(([v, a], i) => <circle key={v} className={`d-pt${i === DATA.length - 1 ? ' d-pt--acc' : ''}`} cx={X(v)} cy={Y(a)} r={i === DATA.length - 1 ? 5 : 4} />)}
      </svg>
    </div>
  );
}
