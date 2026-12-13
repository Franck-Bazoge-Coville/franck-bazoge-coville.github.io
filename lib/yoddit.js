/**
 * What the explorable Yoddit diagram shows for each part.
 * `mine` = my part (leave it out where I did not work on that piece). `shot` = optional screenshot tab (needs a src).
 * Every `code` is a real excerpt from the Yoddit repo (charts/, k8s_manual/, .gitlab-ci.yml, monitoring/), trimmed.
 * Every claim here must be checkable in the repo's history: do not add numbers that are not measured there.
 */
const GRAFANA_SHOT = {
  src: '/assets/yoddit-grafana.png',
  alt: 'The Yoddit Grafana dashboard in production during a load test: request rate, latency percentiles, pods, CPU and memory, with a blue band marking a deploy',
};

export const PARTS = {
  l1: {
    kicker: 'L1 · ingress',
    title: 'Traefik ingress + TLS',
    text: 'Single entry point. cert-manager gets the Let’s Encrypt certificate and renews it on its own.',
    file: 'charts/templates/yoddit_ingress.yaml',
    code: `kind: Ingress
metadata:
  name: yoddit-ingress
  annotations:
    # cert-manager gets a Let's Encrypt certificate and renews it
    cert-manager.io/cluster-issuer: {{ .Values.ingress.clusterIssuer }}
spec:
  ingressClassName: traefik
  tls:
    - hosts:
        - {{ .Values.ingress.host }}
      secretName: {{ .Values.ingress.tlsSecretName }}`,
  },
  l2: {
    kicker: 'L2 · frontend pod',
    title: 'nginx serving Angular 21',
    text: 'nginx serves the Angular build and forwards /api and /ws to the backend.',
    mine: 'Liveness and readiness probes, resource requests and limits.',
    file: 'charts/templates/frontend_deployment.yaml',
    code: `containers:
  - name: frontend
    # nginx serves the page from its own files, so / answers without the backend
    livenessProbe:
      httpGet: { path: /, port: http }
      periodSeconds: 10
    readinessProbe:
      httpGet: { path: /, port: http }
      periodSeconds: 5
    # wait until Traefik stops sending traffic before nginx shuts down
    lifecycle:
      preStop:
        sleep: { seconds: 5 }`,
  },
  l3: {
    kicker: 'L3 · backend pod',
    title: 'gunicorn running Flask 3.1',
    text: 'The Flask API behind gunicorn. Live updates reach every backend Pod through Valkey pub/sub.',
    mine: 'Health probes (/healthz, /readyz with a database ping), the Valkey live updates with Sentinel failover, and backend tests, including database tests on a real PostgreSQL in CI.',
    file: 'charts/templates/backend_deployment.yaml',
    code: `containers:
  - name: backend
    image: "...:{{ required "image.tag must be set" .Values.image.tag }}"
    startupProbe:
      httpGet: { path: /healthz, port: api }
      failureThreshold: 12
    livenessProbe:
      httpGet: { path: /healthz, port: api }
      failureThreshold: 3
    # /readyz pings the database: no traffic until it answers
    readinessProbe:
      httpGet: { path: /readyz, port: api }
      failureThreshold: 2`,
  },
  l4: {
    kicker: 'L4 · data',
    title: 'PostgreSQL 16 + MinIO',
    text: 'PostgreSQL run by the CloudNativePG operator (3 instances in production). Images in MinIO, through the S3 API.',
    mine: 'Moved image storage to MinIO: the browser never talks to the bucket, the backend checks the post is visible first.',
    file: 'charts/templates/database_cluster.yaml',
    code: `apiVersion: postgresql.cnpg.io/v1
kind: Cluster
metadata:
  name: {{ .Values.database.name }}
spec:
  instances: {{ .Values.database.instances }}
  bootstrap:
    initdb:
      database: {{ .Values.database.databaseName }}
      secret:
        name: {{ .Values.secrets.postgres }}
  storage:
    size: {{ .Values.database.storage.size }}`,
  },
  grafana: {
    kicker: 'monitoring',
    title: 'Grafana: thresholds and deploy markers',
    text: 'One dashboard for every layer: traffic, latency percentiles, pods, CPU, memory, storage. Dashed lines mark the watch and act thresholds.',
    mine: 'Built the dashboard and the app metrics behind it. Every rollout shows up as a band on all panels, so a latency or error spike can be matched to the release that caused it.',
    shot: GRAFANA_SHOT,
    file: 'monitoring/yoddit-dashboard.json',
    code: `# deploy markers: a band wherever a Deployment got a new spec
name: Deployments
expr: >
  max by (deployment) (
    changes(kube_deployment_metadata_generation{
      namespace="$namespace",
      deployment=~"backend-deployment|frontend-deployment"
    }[2m])
  ) > 0
titleFormat: Deploy {{deployment}}
textFormat: New image rolled out`,
  },
  lint: {
    kicker: 'stage 1 · lint',
    title: 'Lint: code and manifests',
    text: 'Ruff and ESLint for the code; helm lint, kubeconform and pluto check the Kubernetes manifests before anything is built.',
    mine: 'Set up the first lint, test and build stages of the pipeline.',
    file: '.gitlab-ci.yml',
    code: `backend-lint:
  stage: lint
  image: python:3.12-alpine
  script:
    - ruff check src tests db_tests
    - ruff format --check src tests db_tests

validate-kubeconform:
  stage: lint
  needs: ["helm-lint-and-render"]
  script:
    - kubeconform -strict -summary staging-rendered.yaml prod-rendered.yaml`,
  },
  test: {
    kicker: 'stage 2 · test',
    title: 'Tests + secret detection',
    text: 'pytest, Vitest and a secret scan on every merge request. Backend coverage under 50% fails the build.',
    mine: 'Made secret detection fail the build: as shipped, GitLab’s job passes even when it finds a secret. Now a committed credential stops the pipeline before any image exists.',
    file: '.gitlab-ci.yml',
    code: `secret_detection:
  # a failure stops the pipeline: nothing is built or deployed
  allow_failure: false
  script:
    - /analyzer run
    # fail unless the report is clean; print where, never the secret
    - |
      if ! grep -q '"vulnerabilities":\\[\\]' gl-secret-detection-report.json; then
        grep -o -E '"(file|sha|start_line)":("[^"]*"|[0-9]+)' gl-secret-detection-report.json
        exit 1
      fi`,
  },
  build: {
    kicker: 'stage 3 · build',
    title: 'Build: container images',
    text: 'One image per service, built with Buildah (no Docker daemon in the runner) and tagged with the commit. No latest tag.',
    file: '.gitlab-ci.yml',
    code: `backend-build:
  stage: build
  image: quay.io/buildah/stable:v1.43
  script:
    - buildah build -t $CI_REGISTRY_IMAGE/backend:$CI_COMMIT_SHORT_SHA
        -f backend/Dockerfile backend/
    - buildah push $CI_REGISTRY_IMAGE/backend:$CI_COMMIT_SHORT_SHA`,
  },
  deploy: {
    kicker: 'stage 4 · deploy',
    title: 'Deploy with least privilege',
    text: 'Helm rolls out to staging on every merge to main, and rolls back if the release fails. Production is a manual job that waits for staging.',
    mine: 'Audited what the pipeline could do in the cluster, then cut its Role down: one namespace, only the kinds the Helm chart creates, read-only on Pods.',
    file: 'k8s_manual/cicd_role.yaml',
    code: `kind: Role
metadata:
  name: cicd-role
  namespace: ns-yoghurt3-s-2
# only what the deploy job does with kubectl and Helm, in this namespace only
rules:
  - apiGroups: ["apps"]
    resources: ["deployments", "statefulsets"]
    verbs: ["get", "list", "watch", "create", "update", "patch", "delete"]
  # read only, to follow a rollout and see why it failed
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list", "watch"]`,
  },
};

/** Shown before anything is clicked: the scannable version. Each line opens the matching part. */
export const SUMMARY = [
  { part: 'lint', short: 'CI stages', text: <>Set up the first <strong>GitLab CI stages</strong>: lint, test, build.</> },
  { part: 'test', short: 'Secret scan', text: <><strong>Secret detection</strong> that fails the build.</> },
  { part: 'deploy', short: 'Least-privilege role', text: <><strong>Least-privilege</strong> Kubernetes Role for the pipeline.</> },
  { part: 'grafana', short: 'Grafana', text: <><strong>Grafana dashboard</strong> with thresholds and a marker on every deploy.</> },
  { part: 'l3', short: 'Probes, Valkey, MinIO', text: <>Health probes, <strong>Valkey live updates</strong> with failover, MinIO image storage.</> },
];
