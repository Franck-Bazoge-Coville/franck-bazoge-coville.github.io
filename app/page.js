import Header from '../components/Header';
import Hero from '../components/Hero';
import Yoddit from '../components/Yoddit';
import OtherProjects from '../components/OtherProjects';
import Index from '../components/Index';
import Lab from '../components/Lab';
import About from '../components/About';
import Contact from '../components/Contact';

export default function Page() {
  return (
    <div id="top">
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <section className="work" id="work" aria-labelledby="work-title">
          <Index id="work-title">Selected work</Index>
          <Yoddit />
          <OtherProjects />
        </section>
        <Lab />
        <About />
        <Contact />
      </main>
    </div>
  );
}
