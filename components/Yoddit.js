import { Tags, Metrics } from './Project';
import YodditExplorer from './YodditExplorer';
import { Pill, Headline, More } from './Rhythm';
import { SUMMARY } from '../lib/yoddit';

/**
 * Featured project. Every number here is measured in the Yoddit repo:
 * docs/analysis/phase4-capacity.md (Analysis B) and docs/kubernetes.md (load testing).
 * Load-test script by Henri; the analysis, the deploy fix and the resource sizing are mine.
 */
const METRICS = [
  { value: '0 / 3,111', label: 'failed requests during a production deploy (12 before the fix)' },
  { value: <>2 → <span data-count="5">5</span></>, label: 'pods autoscaled by KEDA: 0 of 5,484 failed' },
  { value: '< 250 ms', label: 'p95 latency SLO, checked with k6' },
];

function CaseStudy() {
  return (
    <details className="more case">
      <summary><span>Read the case study</span><span className="more__chev" aria-hidden="true">→</span></summary>
      <h4 className="case__title">Zero failed requests during deploys</h4>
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

const STACK = ['GitLab CI', 'Kubernetes', 'Helm', 'Docker', 'Ansible', 'Grafana', 'Traefik', 'Flask', 'Angular', 'PostgreSQL', 'Valkey', 'MinIO'];

/** Featured project: pill, headline, one sentence, the numbers and the diagram. The rest is one click deeper. */
export default function Yoddit() {
  return (
    <article className="feature" id="yoddit" aria-labelledby="work-title">
      <header className="block-head" data-reveal>
        <Pill>Featured project</Pill>
        <Headline id="work-title" a="Every merge deploys." b="Zero requests dropped." />
        <p className="lead">A Reddit-style app on Kubernetes: linted, tested, scanned and rolled out to staging on every merge to <code>main</code>.</p>
        <p className="meta">2026 · University of Tartu · Team of 3 · Role: CI/CD, monitoring, security</p>
      </header>

      <div data-reveal><Metrics items={METRICS} /></div>

      <div data-reveal><YodditExplorer /></div>

      <div className="toggles">
        <More label="Details">
          <div className="did">
            <h4 className="label">What I did</h4>
            <ul>{SUMMARY.map((it) => <li key={it.part}>{it.text}</li>)}</ul>
          </div>
          <p className="did__note">Production is one click away once staging passes. Numbers from k6 load tests on staging and production, December 2026.</p>
          <Tags items={STACK} />
        </More>
        <CaseStudy />
      </div>
    </article>
  );
}
