import YodditExplorer from './YodditExplorer';
import Race from './Race';
import Requests from './Requests';

/**
 * Featured project. Every number here is measured in the Yoddit repo:
 * docs/analysis/phase4-capacity.md (Analysis B) and docs/kubernetes.md (load testing).
 */
export default function Yoddit() {
  return (
    <article id="yoddit" aria-labelledby="work-title">
      <div className="wrap story">
        <h2 id="work-title">Yoddit</h2>
        <div className="story__text">
          <p className="big">
            A Reddit-style app that three of us built and run on Kubernetes in Tartu in 2026. I took the pipeline, the
            monitoring and the security.
          </p>
          <p>
            Under steady load, a production deploy failed 12 of 3,146 requests. The backend waited before stopping, but the
            frontend didn&apos;t: nginx shut down while Traefik was still sending it traffic.
          </p>
        </div>
        <Race />
        <div className="story__text">
          <p>
            Now nginx waits 5 seconds, and a new Pod starts before an old one goes. I ran the same test again: no
            failures, and 95% of requests answered within 26 ms. Each deploy takes a few seconds longer, which is a fair
            price.
          </p>
          <p>
            The next limit is the database. Every request opens a new PostgreSQL connection: 7 ms in a fast request,
            773 ms under load. Henri wrote the load-test script; the analysis and the fix are mine.
          </p>
        </div>
      </div>
      <Requests />
      <YodditExplorer />
    </article>
  );
}
