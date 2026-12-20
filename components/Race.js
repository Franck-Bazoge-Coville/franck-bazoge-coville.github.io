/** Why requests failed: nginx stopped before Traefik stopped sending. Drawn in CSS, not to scale. */
const Lane = ({ who, children }) => (
  <div className="race__lane"><span className="race__who">{who}</span><div className="race__track">{children}</div></div>
);

export default function Race() {
  return (
    <div className="race" role="img"
      aria-label="Two timelines, not to scale. Before the fix, nginx stopped as soon as its Pod was told to stop, while Traefik was still sending requests, so those requests failed. After the fix, nginx waits 5 seconds and outlasts Traefik.">
      <div className="race__run" aria-hidden="true">
        <p className="race__title">Before</p>
        <Lane who="Traefik"><i className="race__bar" style={{ width: '66%' }}>sends requests</i></Lane>
        <Lane who="nginx">
          <i className="race__bar race__bar--on" style={{ width: '42%' }}>answers</i>
          <i className="race__bar race__bar--lost" style={{ left: '42%', width: '24%' }}>lost</i>
        </Lane>
      </div>
      <div className="race__run" aria-hidden="true">
        <p className="race__title">After</p>
        <Lane who="Traefik"><i className="race__bar" style={{ width: '66%' }}>sends requests</i></Lane>
        <Lane who="nginx">
          <i className="race__bar race__bar--on" style={{ width: '42%' }}>answers</i>
          <i className="race__bar race__bar--wait" style={{ left: '42%', width: '46%' }}>waits 5 seconds</i>
        </Lane>
        <p className="race__stop"><span>Pod told to stop</span></p>
      </div>
    </div>
  );
}
