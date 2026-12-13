import { Meta, Role, Tags, Metrics } from './Project';
import YodditExplorer from './YodditExplorer';

/**
 * Featured project. Every number here is measured in the Yoddit repo:
 * docs/analysis/phase4-capacity.md (Analysis B) and docs/kubernetes.md (load testing).
 * Load-test script by Henri; the analysis, the deploy fix and the resource sizing are mine.
 */
const METRICS = [
  { value: '0 / 3,111', label: 'failed requests while deploying to production under load (12 before the fix)' },
  { value: <>2 → <span data-count="5">5</span></>, label: 'backend pods, autoscaled by KEDA in a spike: 0 of 5,484 failed' },
  { value: <><span data-count="773">773</span> ms</>, label: 'to open a DB connection under load (7 ms in a fast request): the bottleneck, found in traces' },
  { value: '< 250 ms', label: 'p95 latency SLO, checked with k6 load tests' },
];

function CaseStudy() {
  return (
    <details className="case">
      <summary>
        <span><span className="label">Case study</span>{' '}Zero failed requests during deploys</span>
        <span className="case__toggle">read</span>
      </summary>
      <dl className="case__body">
        <dt>Problem</dt>
        <dd>
          A production deploy under steady load (10 requests/s) failed <strong>12 of 3,146 requests</strong> (0.38%):
          502s and one 504, while old Pods stopped. Every release meant a burst of errors for users.
        </dd>
        <dt>Cause</dt>
        <dd>
          Only the backend waited before stopping. The frontend&apos;s nginx shut down while Traefik was still
          sending it traffic, a short race between endpoint updates and Pod termination.
        </dd>
        <dt>Fix</dt>
        <dd>
          The frontend now waits 5 s (<code>preStop</code>) before nginx stops, and the rollout starts a new Pod
          before it removes an old one (<code>maxSurge: 1</code>, <code>maxUnavailable: 0</code>).
        </dd>
        <dt>Result</dt>
        <dd>Same test after the fix: <strong>0 failed of 3,111</strong>, p95 26 ms.</dd>
        <dt>Trade-off</dt>
        <dd>
          Each rollout is a few seconds slower and needs room for one extra Pod. I sized CPU and memory limits from
          the load test, which also let the 5th autoscaled replica fit in the namespace quota.
        </dd>
        <dt>Next</dt>
        <dd>
          The capacity test found the real limit: every request opens a new PostgreSQL connection
          (7 ms in a fast request, 773 ms under load). A connection pool is the next fix.
        </dd>
        <dt>My part</dt>
        <dd>The before/after analysis, the fix and the resource sizing. Henri wrote the k6 load-test script.</dd>
      </dl>
    </details>
  );
}

export default function Yoddit() {
  return (
    <article className="card featured" id="yoddit" data-reveal aria-labelledby="yoddit-title">
      <div className="featured__head">
        <Meta items={['2026', 'University of Tartu', 'Team of 3', 'Featured']} />
        <h3 className="h3 h3--lg" id="yoddit-title">Yoddit: a web app taken all the way to production</h3>
        <p className="proj__summary">
          A Reddit-style app on Kubernetes: every merge to <code>main</code> is linted, tested, scanned for secrets
          and rolled out to staging. Production is one click away once staging passes.
        </p>
        <Role>CI/CD, monitoring, security</Role>
      </div>

      <Metrics items={METRICS} source="k6 load tests on staging and production, December 2026" />

      <YodditExplorer />

      <CaseStudy />

      <div className="featured__foot">
        <Tags items={['GitLab CI', 'Kubernetes', 'Helm', 'Docker', 'Ansible', 'Grafana', 'Traefik', 'Flask', 'Angular', 'PostgreSQL', 'Valkey', 'MinIO']} />
      </div>
    </article>
  );
}
