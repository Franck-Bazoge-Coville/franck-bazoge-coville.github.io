/** The hero mascot: a deploy rocket with a cloud-print body, drawn in marker style. */

const INK = '#111';
const cloud = (x, y, s) => (
  <g key={`${x}-${y}`} fill="#fff">
    <circle cx={x} cy={y} r={16 * s} />
    <circle cx={x + 18 * s} cy={y - 9 * s} r={20 * s} />
    <circle cx={x + 38 * s} cy={y - 2 * s} r={15 * s} />
    <rect x={x} y={y - 2 * s} width={38 * s} height={16 * s} rx={8 * s} />
  </g>
);

const BODY = 'M300 50 C 392 130, 410 260, 398 430 L 202 430 C 190 260, 208 130, 300 50 Z';

export default function Rocket({ className = '' }) {
  return (
    <svg className={className} viewBox="-80 -40 760 860" aria-hidden="true">
      <defs>
        <clipPath id="rocket-body"><path d={BODY} /></clipPath>
      </defs>
      <g transform="rotate(26 300 380)" stroke={INK} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round">
        {/* speed lines */}
        <path d="M196 560 L166 650 M404 560 L434 650 M246 640 L232 740 M356 640 L370 740" fill="none" />
        {/* flame */}
        <g className="rocket__flame">
          <path d="M256 470 C 244 545, 284 598, 300 700 C 316 598, 356 545, 344 470 Z" fill="#ff7a2f" />
          <path d="M278 470 C 276 522, 294 560, 300 626 C 306 560, 324 522, 322 470 Z" fill="#ffd84d" stroke="none" />
        </g>
        {/* fins */}
        <path d="M214 316 C 148 352, 126 432, 138 496 L 206 448 Z" fill="#ffd84d" />
        <path d="M386 316 C 452 352, 474 432, 462 496 L 394 448 Z" fill="#ffd84d" />
        {/* body with cloud print */}
        <path d={BODY} fill="#3f66e0" />
        <g clipPath="url(#rocket-body)" stroke="none">
          {cloud(214, 150, 1)}
          {cloud(318, 120, 0.8)}
          {cloud(332, 318, 1.1)}
          {cloud(196, 304, 0.9)}
          {cloud(262, 404, 1)}
        </g>
        <path d={BODY} fill="none" />
        <path d="M206 344 C 262 362, 338 362, 394 344" fill="none" />
        {/* window with a face */}
        <circle cx="300" cy="222" r="54" fill="#fff" />
        <circle cx="300" cy="222" r="40" fill="none" strokeWidth="4" />
        <path d="M282 214 v6 M318 214 v6" strokeWidth="9" />
        <path d="M280 236 C 290 250, 310 250, 320 236" fill="none" strokeWidth="6" />
        <circle cx="270" cy="236" r="7" fill="#f6b8d1" stroke="none" />
        <circle cx="330" cy="236" r="7" fill="#f6b8d1" stroke="none" />
        {/* nozzle */}
        <path d="M238 430 L362 430 L348 472 L252 472 Z" fill="#222" />
      </g>
    </svg>
  );
}
