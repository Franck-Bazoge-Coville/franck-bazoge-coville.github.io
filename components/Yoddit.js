import ProjectHead from './ProjectHead';
import Race from './Race';
import Requests from './Requests';
import YodditExplorer from './YodditExplorer';

/**
 * Every number here is measured in the Yoddit repo:
 * docs/analysis/phase4-capacity.md (Analysis B) and docs/kubernetes.md (load testing).
 */
export default function Yoddit() {
  return (
    <article id="yoddit" aria-labelledby="yoddit-title">
      <div className="wrap project project--lead">
        <ProjectHead id="yoddit-title" title="Yoddit" role="CI/CD, monitoring and security" year="2026" stack="Kubernetes, GitLab CI, Helm, Grafana">
          A Reddit-style app that three of us built and run on Kubernetes in Tartu. My fix took failed requests during a
          deploy from 12&nbsp;of&nbsp;3,146 to <strong className="key">0&nbsp;of&nbsp;3,111</strong>.
        </ProjectHead>
      </div>
      <Requests />
      <div className="wrap">
        <div className="incident">
          <div className="incident__text">
            <p>
              The failures came from a shutdown race under steady load. The backend waited before stopping, but the
              frontend didn&apos;t: nginx shut down while Traefik was still sending it traffic.
            </p>
            <p>
              Now nginx waits 5 seconds, and a new Pod starts before an old one goes. In the same test, 95% of requests
              were answered within 26 ms. Each deploy takes a few seconds longer, which is a fair price.
            </p>
            <p>
              The next limit is the database. Every request opens a new PostgreSQL connection: 7 ms in a fast request,
              773 ms under load. Henri wrote the load-test script; the analysis and the fix are mine.
            </p>
          </div>
          <Race />
        </div>
      </div>
      {/* Spike test, production, 9 December 2026: phase4-capacity.md, section 4. The blue band is the scale-up, not a deploy. */}
      <div className="wrap evidence evidence--wide">
        <div className="evidence__text">
          <p>
            I built the Grafana dashboard that watches it all. Here it is in production during a load spike: the
            backend grew from 2 to 5 pods, and none of the 5,484 requests failed. The blue band marks the scale-up.
          </p>
          <p className="links"><a href="/assets/yoddit-grafana.png">Open the full dashboard</a></p>
        </div>
        <img src="/assets/yoddit-dashboard.webp" width="1028" height="544" loading="lazy"
          alt="Grafana panels for Yoddit in production: requests rising to about 40 per second with no server errors, response times under the 250 ms threshold, database and backend up, and a table showing 5 of 5 backend pods ready" />
      </div>
      <YodditExplorer />
    </article>
  );
}
