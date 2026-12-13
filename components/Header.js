import { SITE } from '../lib/site';
import CommandPalette from './CommandPalette';

export default function Header() {
  return (
    <header className="header">
      <div className="header__in">
        <a className="header__name" href="#top">
          Franck<span className="header__surname"> Bazoge-Coville</span>
        </a>
        <nav className="header__nav" aria-label="Sections">
          <a href="#work">Work</a>
          <a href="#lab">Lab</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
          {SITE.cv && <a href={SITE.cv} className="header__cv" download>CV <span aria-hidden="true">↓</span></a>}
          <CommandPalette />
        </nav>
      </div>
    </header>
  );
}
