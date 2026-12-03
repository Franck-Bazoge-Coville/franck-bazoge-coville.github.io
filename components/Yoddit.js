import { Meta, Role, Tags, Links } from './Project';
import YodditExplorer from './YodditExplorer';

/**
 * Featured project, sized to fit one screen: short intro, then the diagram with its detail panel beside it.
 * Screenshots live in the panel's "screenshot" tab (lib/yoddit.js).
 */
export default function Yoddit() {
  return (
    <article className="card featured" id="yoddit" data-reveal aria-labelledby="yoddit-title">
      <div className="featured__head">
        <Meta items={['2026', 'University of Tartu', 'Team of 5', 'Featured']} />
        <h3 className="h3 h3--lg" id="yoddit-title">Yoddit: a web app taken all the way to production</h3>
        <p className="proj__summary">
          A Reddit-style app on Kubernetes: every merge to <code>main</code> is tested, scanned and live in [X] min.
        </p>
        <Role>CI/CD, monitoring, security</Role>
      </div>

      <YodditExplorer />

      <div className="featured__foot">
        <Tags items={['GitLab CI', 'Kubernetes', 'Docker', 'Ansible', 'Grafana', 'Traefik', 'Flask', 'Angular', 'PostgreSQL']} />
        <Links items={[{ label: 'Write-up', href: '[write-up URL]' }]} />
      </div>
    </article>
  );
}
