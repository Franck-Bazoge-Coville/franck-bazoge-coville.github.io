/**
 * What the explorable Yoddit diagram shows for each part.
 * `mine` = my part (leave it out where I did not work on that piece). `shot` = optional screenshot tab.
 * TODO: the snippets are simplified sketches. Replace each `code` with the real excerpt from the repo.
 */
const PIPELINE_SHOT = { label: 'green pipeline' }; // TODO: { src: '/assets/yoddit-pipeline.png', alt: 'A green GitLab pipeline' }
const GRAFANA_SHOT = { label: 'Grafana dashboard with deploy markers' }; // TODO: { src: '/assets/yoddit-grafana.png', alt: '...' }

export const PARTS = {
  l1: {
    kicker: 'L1 · ingress',
    title: 'Traefik ingress + TLS',
    text: 'Single entry point. cert-manager renews the TLS certificate on its own.',
    file: 'ingress.yaml',
    code: `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: yoddit
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt
spec:
  ingressClassName: traefik
  tls:
    - hosts: [yoddit.example]
      secretName: yoddit-tls`,
  },
  l2: {
    kicker: 'L2 · frontend pod',
    title: 'nginx serving Angular 21',
    text: 'nginx serves the Angular build.',
    mine: 'Readiness probe and resource limits.',
    file: 'frontend-deployment.yaml',
    code: `containers:
  - name: frontend
    image: $REGISTRY/frontend:$SHA
    readinessProbe:
      httpGet: { path: /, port: 80 }
      periodSeconds: 5
    resources:
      requests: { cpu: 50m, memory: 64Mi }
      limits:   { cpu: 200m, memory: 128Mi }`,
  },
  l3: {
    kicker: 'L3 · backend pod',
    title: 'gunicorn running Flask 3.1',
    text: 'The Flask API, behind gunicorn.',
    mine: 'Health probes, resource limits, backend tests ([N]% coverage).',
    file: 'backend-deployment.yaml',
    code: `containers:
  - name: backend
    image: $REGISTRY/backend:$SHA
    livenessProbe:
      httpGet: { path: /health, port: 8000 }
      failureThreshold: 3
    readinessProbe:
      httpGet: { path: /health, port: 8000 }
    resources:
      limits: { cpu: 500m, memory: 256Mi }`,
  },
  l4: {
    kicker: 'L4 · data',
    title: 'PostgreSQL 16 + MinIO',
    text: 'PostgreSQL run by the CloudNativePG operator; images in MinIO.',
    file: 'database.yaml',
    code: `apiVersion: postgresql.cnpg.io/v1
kind: Cluster
metadata:
  name: yoddit-db
spec:
  instances: 1
  imageName: ghcr.io/cloudnative-pg/postgresql:16
  storage:
    size: 1Gi`,
  },
  grafana: {
    kicker: 'monitoring',
    title: 'Grafana: thresholds and deploy markers',
    text: 'One dashboard for every layer.',
    mine: 'Designed it. The pipeline adds a deploy marker per release, so a bad release shows up within seconds of rollout.',
    shot: GRAFANA_SHOT,
    file: '.gitlab-ci.yml',
    code: `annotate:
  stage: deploy
  needs: [deploy]
  script:
    # one marker per release, tagged with the commit
    - >
      curl -sf -X POST "$GRAFANA_URL/api/annotations"
      -H "Authorization: Bearer $GRAFANA_TOKEN"
      -H "Content-Type: application/json"
      -d "{\\"tags\\":[\\"deploy\\"],\\"text\\":\\"$CI_COMMIT_SHORT_SHA\\"}"`,
  },
  lint: {
    kicker: 'stage 1 · lint',
    title: 'Lint: Ruff + ESLint',
    text: 'Ruff and ESLint run first, so obvious problems fail in seconds.',
    mine: 'Part of the pipeline I built and maintained.',
    shot: PIPELINE_SHOT,
    file: '.gitlab-ci.yml',
    code: `lint:backend:
  stage: lint
  script: ruff check backend/

lint:frontend:
  stage: lint
  script: npx eslint frontend/`,
  },
  test: {
    kicker: 'stage 2 · test',
    title: 'Tests + secret detection',
    text: 'pytest, Vitest and a secret scan on every commit.',
    mine: 'Made secret detection fail the build: a committed credential stops the pipeline before any image exists.',
    shot: PIPELINE_SHOT,
    file: '.gitlab-ci.yml',
    code: `include:
  - template: Jobs/Secret-Detection.gitlab-ci.yml

secret_detection:
  stage: test
  allow_failure: false
  # + a check on the report: any finding fails the pipeline

test:backend:
  stage: test
  script: pytest`,
  },
  build: {
    kicker: 'stage 3 · build',
    title: 'Build: Docker images',
    text: 'One image per service, tagged with the commit.',
    mine: 'Part of the pipeline I built and maintained.',
    shot: PIPELINE_SHOT,
    file: '.gitlab-ci.yml',
    code: `build:backend:
  stage: build
  script:
    - docker build -t $CI_REGISTRY_IMAGE/backend:$CI_COMMIT_SHORT_SHA backend/
    - docker push $CI_REGISTRY_IMAGE/backend:$CI_COMMIT_SHORT_SHA`,
  },
  deploy: {
    kicker: 'stage 4 · deploy',
    title: 'Deploy with least privilege',
    text: 'Every merge to main rolls out automatically.',
    mine: "Cut the pipeline's cluster access down to one Role: update deployments in one namespace, nothing else.",
    shot: PIPELINE_SHOT,
    file: 'ci-role.yaml',
    code: `# the pipeline can update its own deployments, and nothing else
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: ci-deployer
  namespace: yoddit
rules:
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list", "patch"]`,
  },
};

/** Shown before anything is clicked: the scannable version. Each line opens the matching part. */
export const SUMMARY = [
  { part: 'lint', text: <>Built the <strong>GitLab CI pipeline</strong>: lint → test → build → deploy on every merge.</> },
  { part: 'test', text: <><strong>Secret detection</strong> that fails the build.</> },
  { part: 'deploy', text: <><strong>Least-privilege</strong> Kubernetes Role for the pipeline.</> },
  { part: 'grafana', text: <><strong>Grafana deploy markers</strong>: a bad release shows up within seconds.</> },
  { part: 'l3', text: <>Health probes, resource limits, Ansible roles, most of the docs.</> },
];
