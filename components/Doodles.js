/** Hand-drawn marker doodles, all in currentColor. Add className="boil" to make one wobble. */

const base = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const Star = ({ className = '', style }) => (
  <svg viewBox="0 0 64 64" className={`doodle ${className}`} style={style} strokeWidth="3.5" {...base}>
    <path d="M32 5 L39.5 24 L59 25.5 L43.5 38 L49 58 L32 46.5 L14.5 58.5 L21 38.5 L5 25 L25 23.5 Z" />
  </svg>
);

export const Sparkle = ({ className = '', style }) => (
  <svg viewBox="0 0 64 64" className={`doodle ${className}`} style={style} strokeWidth="3.5" {...base}>
    <path d="M32 3 C34 24 40 30 61 32 C40 34 34 40 32 61 C30 40 24 34 3 32 C24 30 30 24 32 3 Z" />
  </svg>
);

export const Crown = ({ className = '', style }) => (
  <svg viewBox="0 0 64 56" className={`doodle ${className}`} style={style} strokeWidth="4" {...base}>
    <path d="M7 50 L9 12 L23 32 L32 5 L42 32 L56 12 L58 50 Z" />
    <path d="M12 42 C 26 39, 40 39, 53 42" />
  </svg>
);

export const Squiggle = ({ className = '', style }) => (
  <svg viewBox="0 0 100 60" className={`doodle ${className}`} style={style} strokeWidth="4" {...base}>
    <path d="M4 30 C 14 4, 24 56, 34 30 S 54 4, 64 30 S 84 56, 96 28" />
  </svg>
);

export const Swoosh = ({ className = '', style }) => (
  <svg viewBox="0 0 100 70" className={`doodle ${className}`} style={style} strokeWidth="4" {...base}>
    <path d="M8 46 C 30 18, 60 8, 94 12" />
    <path d="M20 62 C 40 38, 66 28, 92 30" />
  </svg>
);

export const Loop = ({ className = '', style }) => (
  <svg viewBox="0 0 100 60" className={`doodle ${className}`} style={style} strokeWidth="3.5" {...base}>
    <path d="M4 44 C 18 12, 50 10, 46 30 C 42 50, 20 42, 30 26 C 44 6, 74 10, 92 26" />
    <path d="M78 14 L92 26 L76 32" />
  </svg>
);

export const Asterisk = ({ className = '', style }) => (
  <svg viewBox="0 0 64 64" className={`doodle ${className}`} style={style} strokeWidth="4" {...base}>
    <path d="M32 6 V58 M9 19 L55 45 M55 19 L9 45" />
  </svg>
);

export const Underline = ({ className = '', style }) => (
  <svg viewBox="0 0 200 24" className={`doodle ${className}`} style={style} strokeWidth="4" preserveAspectRatio="none" {...base}>
    <path d="M4 14 C 60 4, 130 20, 196 8 C 150 16, 90 20, 40 18" />
  </svg>
);

export const Bubble = ({ className = '', style }) => (
  <svg viewBox="0 0 80 70" className={`doodle ${className}`} style={style} strokeWidth="3.5" {...base}>
    <path d="M40 6 C 62 6, 76 18, 76 32 C 76 46, 62 56, 42 56 C 36 56, 30 55, 26 53 L 10 64 L 15 48 C 8 43, 4 37, 4 31 C 4 17, 20 6, 40 6 Z" />
    <path d="M26 31 h0.1 M40 31 h0.1 M54 31 h0.1" strokeWidth="6" />
  </svg>
);

/* project icons */
export const Wheel = ({ className = '' }) => (
  <svg viewBox="0 0 64 64" className={`doodle ${className}`} strokeWidth="3.5" {...base}>
    <circle cx="32" cy="32" r="15" />
    <circle cx="32" cy="32" r="5" />
    {Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
      const c = Math.cos(a), s = Math.sin(a);
      return (
        <g key={i}>
          <path d={`M${(32 + c * 5).toFixed(1)} ${(32 + s * 5).toFixed(1)} L${(32 + c * 24).toFixed(1)} ${(32 + s * 24).toFixed(1)}`} />
          <circle cx={(32 + c * 27).toFixed(1)} cy={(32 + s * 27).toFixed(1)} r="3" />
        </g>
      );
    })}
  </svg>
);

export const Cap = ({ className = '' }) => (
  <svg viewBox="0 0 64 64" className={`doodle ${className}`} strokeWidth="3.5" {...base}>
    <path d="M5 26 L32 14 L59 26 L32 38 Z" />
    <path d="M16 31 V44 C 24 51, 40 51, 48 44 V31" />
    <path d="M59 26 V41 M56 45 L59 40 L62 45" />
  </svg>
);

export const FaceScan = ({ className = '' }) => (
  <svg viewBox="0 0 64 64" className={`doodle ${className}`} strokeWidth="3.5" {...base}>
    <path d="M7 19 V8 H18 M46 8 H57 V19 M57 45 V56 H46 M18 56 H7 V45" />
    <circle cx="32" cy="32" r="14" />
    <path d="M26 29 h0.1 M38 29 h0.1" strokeWidth="5" />
    <path d="M26 37 C 29 41, 35 41, 38 37" />
  </svg>
);

export const Mountain = ({ className = '' }) => (
  <svg viewBox="0 0 64 64" className={`doodle ${className}`} strokeWidth="3.5" {...base}>
    <path d="M3 54 L23 20 L34 36 L42 26 L61 54 Z" />
    <path d="M16 32 L23 20 L30 31 L26 29 L23 33 L20 29 Z" />
    <path d="M50 6 V18 M44 9 L56 15 M56 9 L44 15" strokeWidth="2.5" />
  </svg>
);

export const ICONS = { yoddit: Wheel, cyedin: Cap, facerec: FaceScan, samedis: Mountain };
