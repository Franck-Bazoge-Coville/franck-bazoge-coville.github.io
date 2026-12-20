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
      <div className="wrap project">
        <ProjectHead id="yoddit-title" title="Yoddit" role="CI/CD, monitoring and security" year="2026" stack="Kubernetes, GitLab CI, Helm, Grafana">
          A Reddit-style app that three of us built and run on Kubernetes in Tartu. My fix took failed requests during a
          deploy from 12&nbsp;of&nbsp;3,146 to <strong className="key">0&nbsp;of&nbsp;3,111</strong>.
        </ProjectHead>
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
      <Requests />
      <YodditExplorer />
    </article>
  );
}
