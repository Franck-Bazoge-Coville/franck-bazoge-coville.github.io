/** Opening screen: one forest photo behind one sentence, with the three areas of work below it.
 * The photo runs on past the fold, so Selected Work starts inside the forest. */
const PILLARS = [
  ['Kubernetes', '#kubernetes'],
  ['CI/CD', '#ci-cd'],
  ['Security', '#lab'],
];
const Arrow = () => <span aria-hidden="true">→</span>;

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      {/* Photo credit (CC BY 4.0) is in the footer: keep it as long as this photo is used. */}
      <img className="hero__photo" alt="" width="2400" height="1594" fetchPriority="high" decoding="async"
        src="/assets/forest-1500.webp"
        srcSet="/assets/forest-900.webp 900w, /assets/forest-1500.webp 1500w, /assets/forest-2400.webp 2400w"
        sizes="(max-width: 960px) 150vw, 80vw" />

      <div className="wrap hero__body">
        <h1 id="hero-title"><span>Architecting</span> <span>quiet reliability.</span></h1>
        <p className="hero__text">
          French engineering student at CY Tech, on exchange in Estonia. Open for a <strong className="key">DevSecOps internship · June 2027</strong>.
        </p>
        <div className="actions">
          <a className="btn btn--primary" href="#work">Explore Work <Arrow /></a>
          <a className="btn" href="#contact">Get in Touch <Arrow /></a>
        </div>
      </div>

      <div className="wrap hero__foot">
        <p className="hero__place">Now in Tartu, Estonia · 58.3780° N</p>
        <nav className="strip" aria-label="Areas of work">
          {PILLARS.map(([name, href]) => (
            <a key={href} href={href}>{name}</a>
          ))}
        </nav>
      </div>
      <a className="hero__cue" href="#work">Scroll to explore <Arrow /></a>
    </section>
  );
}
