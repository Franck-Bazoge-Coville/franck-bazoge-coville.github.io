import Project, { Did, Stack } from './Project';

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
    <svg className="diagram diagram--wide" viewBox="0 0 640 462" role="img"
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
      <rect x="20" y="20" width="430" height="300" rx="18" className="d-frame" />
      <text x="34" y="42" className="d-l">Kubernetes cluster</text>

      {LAYERS.map((l, i) => {
        const y = LAYER_Y[i];
        return (
          <g key={l.name}>
            <rect x="50" y={y} width="360" height={LAYER_H} rx="10" className="d-box" />
            <text x="66" y={y + 20} className="d-t">{l.name}</text>
            <text x="66" y={y + 36} className="d-s">{l.sub}</text>
            <text x="394" y={y + 28} textAnchor="end" className="d-l">L{i + 1}</text>
            {i < 3 && <path d={`M230 ${y + LAYER_H} V${LAYER_Y[i + 1] - 2}`} className="d-line draw" pathLength="1" markerEnd="url(#yod-a)" />}
            <path d={`M410 ${y + LAYER_H / 2} H436`} className="d-dash d-dash--acc" />
          </g>
        );
      })}

      {/* metrics bus to Grafana */}
      <path d={`M436 ${LAYER_Y[0] + LAYER_H / 2} V${LAYER_Y[3] + LAYER_H / 2}`} className="d-dash d-dash--acc" />
      <path d="M436 240 H468" className="d-dash d-dash--acc" markerEnd="url(#yod-b)" />
      <rect x="470" y="200" width="150" height="86" rx="10" className="d-box d-box--acc" />
      <text x="486" y="226" className="d-t">Grafana</text>
      <text x="486" y="246" className="d-s">alert thresholds</text>
      <text x="486" y="262" className="d-s">deploy markers</text>

      {/* pipeline */}
      <text x="20" y="364" className="d-l">GitLab CI · every merge to main</text>
      <path d={`M${NODE_X[0]} 400 H${NODE_X[3]}`} className="d-line d-line--soft" />
      <path d={`M${NODE_X[0]} 400 H${NODE_X[3]}`} className="d-line d-line--acc draw" pathLength="1" />
      {STAGES.map((s, i) => (
        <g key={s.name}>
          <circle cx={NODE_X[i]} cy="400" r="8" className={`pipe-node pipe-node--${i}`} />
          <text x={NODE_X[i]} y="430" textAnchor="middle" className="d-t">{s.name}</text>
          <text x={NODE_X[i]} y="447" textAnchor="middle" className="d-s">{s.sub}</text>
        </g>
      ))}
      <circle cx={NODE_X[0]} cy="400" r="3.5" className="pipe-commit" />

      {/* deploy rolls out to the cluster and marks Grafana */}
      <path d={`M${NODE_X[3]} 391 V324`} className="d-line d-line--acc draw" pathLength="1" markerEnd="url(#yod-b)" />
      <text x={NODE_X[3] + 10} y="362" className="d-s">rollout</text>
      <path d={`M${NODE_X[3] + 9} 400 H545 V290`} className="d-dash d-dash--acc" markerEnd="url(#yod-b)" />
      <text x="553" y="350" className="d-s">deploy marker</text>
    </svg>
  );
}

export default function Yoddit() {
  return (
    <Project
      id="yoddit"
      caption="Production stack and CI pipeline"
      figure={<div data-live><Diagram /></div>}
      text={
        <>
          <p className="proj__summary">
            A Reddit-style app (posts, images, likes, live updates) taken all the way to production. Every merge
            to <code>main</code> is linted, tested, built into images and deployed to Kubernetes automatically.
          </p>
          <Did
            items={[
              <>Built and maintained the <strong>GitLab CI pipeline</strong>, with secret detection that fails the build.</>,
              <>Designed the <strong>Grafana dashboard</strong>: alert thresholds and deploy markers so regressions line up with releases.</>,
              <>Audited CI access and replaced it with a <strong>least-privilege</strong> Kubernetes Role.</>,
              <>Health probes, resource limits, Ansible roles, backend tests and most of the documentation.</>,
            ]}
          />
          <Stack items={['GitLab CI', 'Kubernetes', 'Docker', 'Ansible', 'Grafana', 'Flask', 'Angular', 'PostgreSQL']} />
          {/* TODO: screenshots (live app, green pipeline, Grafana dashboard) -> public/assets/yoddit-*.png */}
          <p className="note">Team repository is private; source available on request.</p>
        </>
      }
    />
  );
}
