const FILES = ['members.csv', 'instructors.csv', 'trip export.csv'];
const DOCS = ['Attendance sheets', 'Level groups', 'Dated history'];
const X = [93, 280, 467]; // the centres of the three columns

// every file skis into one shared slalom, which then splits into the three documents
const RUNS = X.map((x, i) => {
  const m = 280 + (i - 1) * 13;
  return `M${x} 0C${x} 34 ${m - 34} 26 ${m - 34} 54S${m + 34} 76 ${m + 34} 100S${m - 34} 122 ${m - 34} 146S${x} 166 ${x} 200`;
});
const PINES = [[36, 104, 50], [72, 128, 34], [150, 118, 40], [190, 88, 28], [372, 84, 30], [408, 122, 46], [490, 96, 36], [526, 126, 54]];

/** Spreadsheets at the top of the slope, finished documents at the bottom. */
export default function Piste() {
  return (
    <div className="panel piste">
      <ul className="piste__files" aria-label="Files in">{FILES.map((f) => <li key={f}>{f}</li>)}</ul>
      <svg viewBox="0 0 560 200" aria-hidden="true">
        {PINES.map(([x, y, h]) => (
          <path key={x} className="piste__pine" d={`M${x} ${y - h}l${h * 0.16} ${h * 0.44}h${-h * 0.08}l${h * 0.17} ${h * 0.46}h${-h * 0.5}l${h * 0.17} ${-h * 0.46}h${-h * 0.08}z`} />
        ))}
        <g className="piste__runs">
          {RUNS.map((d) => <g key={d}><path d={d} transform="translate(-3)" /><path d={d} transform="translate(3)" /></g>)}
        </g>
      </svg>
      <ul className="piste__docs" aria-label="Documents out">{DOCS.map((d) => <li key={d}>{d}</li>)}</ul>
    </div>
  );
}
