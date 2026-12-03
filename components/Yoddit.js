import { Meta, Role, Did, Tags, Links, Frame, Slot } from './Project';

const LAYERS = [
  { name: 'Traefik ingress', sub: 'TLS via cert-manager' },
  { name: 'nginx · Angular 21', sub: 'frontend pod' },
  { name: 'gunicorn · Flask 3.1', sub: 'backend pod' },
  { name: 'PostgreSQL 16 · MinIO', sub: 'CloudNativePG · image storage' },
];
const LAYER_Y = [58, 124, 190, 256];
const LAYER_H = 46;

const STAGES = [
  { name: 'lint', sub: 'Ruff · ESLint' },
  { name: 'test', sub: 'pytest · Vitest' },
  { name: 'build', sub: 'Docker images' },
  { name: 'deploy', sub: 'Kubernetes' },
];
const NODE_X = [70, 180, 290, 400];

function Diagram() {
  return (
    <svg className="diagram" viewBox="0 0 640 462" role="img"
      aria-label="Kubernetes stack: Traefik ingress, Angular frontend, Flask backend, PostgreSQL and MinIO, monitored by Grafana. A GitLab CI pipeline (lint, test, build, deploy) rolls out every merge and adds a deploy marker in Grafana.">
      <defs>
        <marker id="yod-a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L8 4L0 8z" className="d-head" />
        </marker>
        <marker id="yod-b" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L8 4L0 8z" className="d-head d-head--acc" />
        </marker>
      </defs>

      {/* cluster */}
      <rect x="20" y="20" width="430" height="300" rx="12" className="d-frame" />
      <text x="34" y="42" className="d-l">kubernetes cluster</text>

      {LAYERS.map((l, i) => {
        const y = LAYER_Y[i];
        return (
          <g key={l.name}>
            <rect x="50" y={y} width="360" height={LAYER_H} rx="8" className="d-box" />
            <text x="66" y={y + 20} className="d-t">{l.name}</text>
            <text x="66" y={y + 36} className="d-s">{l.sub}</text>
            <text x="394" y={y + 28} textAnchor="end" className="d-l">L{i + 1}</text>
            {i < 3 && <path d={`M230 ${y + LAYER_H} V${LAYER_Y[i + 1] - 2}`} className="d-line" markerEnd="url(#yod-a)" />}
            <path d={`M410 ${y + LAYER_H / 2} H436`} className="d-dash" />
          </g>
        );
      })}

      {/* metrics bus to Grafana */}
      <path d={`M436 ${LAYER_Y[0] + LAYER_H / 2} V${LAYER_Y[3] + LAYER_H / 2}`} className="d-dash" />
      <path d="M436 240 H468" className="d-dash" markerEnd="url(#yod-a)" />
      <rect x="470" y="200" width="150" height="86" rx="8" className="d-box" />
      <text x="486" y="226" className="d-t">Grafana</text>
      <text x="486" y="246" className="d-s">alert thresholds</text>
      <text x="486" y="262" className="d-s d-s--acc">deploy markers</text>

      {/* pipeline: the active path is the only thing in accent */}
      <text x="20" y="364" className="d-l">gitlab ci · every merge to main</text>
      <path d={`M${NODE_X[0]} 400 H${NODE_X[3]}`} className="d-line d-line--acc" />
      {STAGES.map((s, i) => (
        <g key={s.name}>
          <circle cx={NODE_X[i]} cy="400" r="8" className={`pipe-node pipe-node--${i}`} />
          <text x={NODE_X[i]} y="430" textAnchor="middle" className="d-t">{s.name}</text>
          <text x={NODE_X[i]} y="447" textAnchor="middle" className="d-s">{s.sub}</text>
        </g>
      ))}
      <circle cx={NODE_X[0]} cy="400" r="3.5" className="pipe-commit" />

      {/* deploy rolls out to the cluster and marks Grafana */}
      <path d={`M${NODE_X[3]} 391 V324`} className="d-line d-line--acc" markerEnd="url(#yod-b)" />
      <text x={NODE_X[3] + 10} y="362" className="d-s">rollout</text>
      <path d={`M${NODE_X[3] + 9} 400 H545 V290`} className="d-dash d-dash--acc" markerEnd="url(#yod-b)" />
      <text x="553" y="350" className="d-s">deploy marker</text>
    </svg>
  );
}

/** Featured project: full width, diagram right under the summary. */
export default function Yoddit() {
  return (
    <article className="card featured" id="yoddit" data-reveal aria-labelledby="yoddit-title">
      <div className="featured__head">
        <Meta items={['2026', 'University of Tartu', 'Team of 5', 'Featured']} />
        <h3 className="h3 h3--lg" id="yoddit-title">Yoddit: a web app taken all the way to production</h3>
        <p className="proj__summary">
          A Reddit-style app (posts, images, likes, live updates) running on Kubernetes. Every merge to{' '}
          <code>main</code> is linted, tested, scanned for secrets, built into images and rolled out automatically.
        </p>
        <Role>CI/CD, monitoring, security</Role>
      </div>

      <figure className="featured__fig" data-live>
        <div className="diagram-scroll"><Diagram /></div>
        <figcaption className="caption">Production stack and CI pipeline</figcaption>
      </figure>

      <div className="featured__body">
        <Did
          items={[
            <>Built the <strong>GitLab CI pipeline</strong> (lint → test → build → deploy): every merge reaches the cluster in [X] min with no manual step.</>,
            <>Added <strong>secret detection that fails the build</strong>, so a committed credential stops the pipeline before any image is built.</>,
            <>Audited the pipeline&apos;s cluster access and replaced it with a <strong>least-privilege Kubernetes Role</strong>.</>,
            <>Added <strong>deploy markers to Grafana</strong> so a bad release shows up on the dashboard within seconds of rollout.</>,
            <>Health probes and resource limits on every pod, Ansible roles, backend tests ([N]% coverage) and most of the docs.</>,
          ]}
        />
        <div className="featured__side">
          <Tags items={['GitLab CI', 'Kubernetes', 'Docker', 'Ansible', 'Grafana', 'Traefik', 'Flask', 'Angular', 'PostgreSQL']} />
          <Links items={[{ label: 'Write-up', href: '[write-up URL]' }]} />
        </div>
      </div>

      {/* Replace each Slot with <Frame title="..."><img src="/assets/yoddit-....png" ... /></Frame> (16:10 crops) */}
      <div className="shots">
        <Frame title="gitlab ci"><Slot>[screenshot: green pipeline]</Slot></Frame>
        <Frame title="grafana"><Slot>[screenshot: dashboard with deploy markers]</Slot></Frame>
      </div>
    </article>
  );
}
