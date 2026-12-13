/** Shared parts of the ID card (Contact) and its small version (hero). */

/** Smart-card chip: eight contact pads around a centre, like the real thing. */
export const Chip = ({ className = 'idcard__chip' }) => (
  <svg className={className} viewBox="0 0 48 38" aria-hidden="true">
    <rect x="0.75" y="0.75" width="46.5" height="36.5" rx="6" className="chip__body" />
    <path className="chip__line" d="M0.75 12.5 H15 V0.75 M0.75 25.5 H15 V37.25 M47.25 12.5 H33 V0.75 M47.25 25.5 H33 V37.25 M15 12.5 V25.5 M33 12.5 V25.5 M15 19 H33" />
    <rect x="18" y="10" width="12" height="18" rx="3" className="chip__core" />
  </svg>
);

/** Estonian flag: blue, black, white. */
export const Flag = () => <span className="idcard__flag" aria-hidden="true"><i /><i /><i /></span>;
