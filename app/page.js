import Header from '../components/Header';
import Hero from '../components/Hero';
import Yoddit from '../components/Yoddit';
import OtherProjects from '../components/OtherProjects';
import Lab from '../components/Lab';
import About from '../components/About';
import Contact from '../components/Contact';

export default function Page() {
  return (
    <div id="top">
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <div id="work">
          <Yoddit />
          <OtherProjects />
        </div>
        <Lab />
        <About />
        <Contact />
      </main>
    </div>
  );
}
