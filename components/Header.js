import { SITE } from '../lib/site';

export default function Header() {
  return (
    <header className="header">
      <a className="skip" href="#main">Skip to content</a>
      <div className="wrap header__in">
        <p className="header__name">{SITE.name}</p>
        <nav className="header__nav" aria-label="Main">
          <a href="#work">Projects</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
          {SITE.cv && <a href={SITE.cv}>CV</a>}
        </nav>
      </div>
    </header>
  );
}
