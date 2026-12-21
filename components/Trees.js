import { seeded } from '../lib/forest';

const W = 320, H = 88;
/** A small pine standing on the ground line, tip up, in three tiers. */
const pine = (x, h) => {
  const w = h * 0.23, y = (t) => (H - h + h * t).toFixed(1), at = (k) => (x + w * k).toFixed(1);
  return `M${at(0)} ${y(0)}L${at(0.5)} ${y(0.36)}H${at(0.24)}L${at(0.78)} ${y(0.64)}H${at(0.38)}L${at(1)} ${y(0.92)}H${at(0.12)}V${H}H${at(-0.12)}V${y(0.92)}H${at(-1)}L${at(-0.38)} ${y(0.64)}H${at(-0.78)}L${at(-0.24)} ${y(0.36)}H${at(-0.5)}Z`;
};

/** A count you can see: one tree for each piece of work. */
export default function Trees({ count }) {
  const rand = seeded(count * 31);
  const step = Math.min(24, (W - 24) / (count - 1));
  const trees = Array.from({ length: count }, (_, i) => ({ d: pine(12 + i * step, 34 + rand() * 48), far: i % 2 }));
  return (
    <svg className="trees" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      {[1, 0].map((far) => trees.filter((t) => t.far === far).map((t) => <path key={t.d} className={far ? 'trees__far' : undefined} d={t.d} />))}
    </svg>
  );
}
