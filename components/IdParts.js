/** Parts of the ID card in Contact. */

/** Contact chip, drawn like the module on a real card: eight gold pads around a centre. */
export const Chip = () => (
  <svg className="idcard__chip" viewBox="0 0 52 42" aria-hidden="true">
    <defs>
      <linearGradient id="chip-gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F2DDA0" /><stop offset=".35" stopColor="#CFA647" />
        <stop offset=".6" stopColor="#E9CD84" /><stop offset="1" stopColor="#A87F2B" />
      </linearGradient>
    </defs>
    <rect x=".5" y=".5" width="51" height="41" rx="6.5" fill="url(#chip-gold)" stroke="#8A6720" strokeWidth=".6" />
    <path fill="none" stroke="#7A5A1A" strokeWidth=".9"
      d="M.5 11H15Q18 11 18 14V28Q18 31 15 31H.5M51.5 11H37Q34 11 34 14V28Q34 31 37 31H51.5M.5 21H18M34 21H51.5M18 14Q18 8 24 8H28Q34 8 34 14M18 28Q18 34 24 34H28Q34 34 34 28M26 .5V8M26 34V41.5" />
  </svg>
);

/** The sign for a chip that can be read without contact. */
export const Contactless = () => (
  <svg className="idcard__rfid" viewBox="0 0 32 20" aria-hidden="true">
    <path d="M1 1H31V8.5H21.2A5.4 5.4 0 0 0 10.8 8.5H1ZM1 19H31V11.5H21.2A5.4 5.4 0 0 1 10.8 11.5H1Z" fill="currentColor" />
    <circle cx="16" cy="10" r="3.4" fill="currentColor" />
  </svg>
);

/** French flag: blue, white, red. */
export const Flag = () => <span className="idcard__flag" aria-hidden="true"><i /><i /><i /></span>;

/** Initials engraved like a banknote portrait: the same lines everywhere, thicker inside the letters. */
const LINES = Array.from({ length: 46 }, (_, i) => `M-4 ${i * 3} q 14 -5 28 0 t 28 0 t 28 0 t 28 0`).join('');
export const Engraving = () => (
  <svg viewBox="0 0 105 135" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <clipPath id="fb"><text x="52.5" y="82" textAnchor="middle" fontSize="54" className="idcard__initials">FB</text></clipPath>
    </defs>
    <path d={LINES} fill="none" stroke="#2F4A3D" strokeWidth=".55" />
    <path d={LINES} fill="none" stroke="#16281F" strokeWidth="2.1" clipPath="url(#fb)" />
  </svg>
);
