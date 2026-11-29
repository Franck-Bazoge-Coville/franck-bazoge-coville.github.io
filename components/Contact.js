import Lettering from './Lettering';
import { Bubble, Loop, Star, Sparkle } from './Doodles';

export default function Contact() {
  return (
    <section className="contact" id="contact" data-nav="contact" data-live>
      <Bubble className="boil contact__d1" />
      <Star className="boil contact__d2" />
      <Sparkle className="boil contact__d3" />

      <div className="contact__body" data-reveal>
        <Lettering as="h2" className="contact__title" text={"Let's\ntalk."} />
        <p className="contact__lede">I&apos;m looking for an internship. The quickest way to reach me:</p>
        <div className="contact__actions">
          <Loop className="boil contact__loop" />
          <a className="pill" href="https://github.com/Franck-Bazoge-Coville">
            GitHub <span className="pill__arrow" aria-hidden="true">↗</span>
          </a>
          {/* TODO: add email and LinkedIn once created, e.g.
          <a className="pill pill--ghost" href="mailto:...">Email</a>
          <a className="pill pill--ghost" href="https://www.linkedin.com/in/...">LinkedIn ↗</a> */}
        </div>
        <p className="contact__also">
          <span className="mini">Also built</span>
          <strong>Crowd evacuation simulator</strong>: a social-force model in Python with a Tkinter animation
          (CY Tech, 2025).
        </p>
      </div>

      <footer className="footer">
        <span>© 2026 Franck Bazoge--Coville</span>
        <span>Made with Next.js and a lot of markers</span>
        <a href="#top">Back to top ↑</a>
      </footer>
    </section>
  );
}
