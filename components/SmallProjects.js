import { Meta, Tags, Links } from './Project';

export default function SmallProjects() {
  return (
    <div className="small-grid">
      {/* TODO: one solo project outside coursework, in the DevSecOps angle
          (e.g. a hardened self-hosted service with its own CI pipeline, a small security scanner, a homelab write-up) */}
      <article className="card small" id="personal" data-reveal>
        <Meta items={['[year]', 'Personal project', 'Solo']} />
        <h3 className="h3">[Personal project name]</h3>
        <p>[One sentence: what it is and what it proves, e.g. a self-hosted service hardened and deployed by its own CI pipeline.]</p>
        <Tags items={['[stack]']} />
        <Links items={[{ label: 'Source', href: '[repo URL]' }, { label: 'Write-up', href: '[write-up URL]' }]} />
      </article>

      <article className="card small" id="simulator" data-reveal>
        <Meta items={['2025', 'CY Tech']} />
        <h3 className="h3">Crowd evacuation simulator</h3>
        <p>A social-force model of a crowd leaving a room, animated live in Tkinter.</p>
        <Tags items={['Python', 'Tkinter', 'Simulation']} />
      </article>
    </div>
  );
}
