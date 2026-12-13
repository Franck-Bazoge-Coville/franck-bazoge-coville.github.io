import Behaviors from '../components/Behaviors';
import Header from '../components/Header';
import Hero from '../components/Hero';
import Yoddit from '../components/Yoddit';
import OtherProjects from '../components/OtherProjects';
import Lab from '../components/Lab';
import About from '../components/About';
import Contact from '../components/Contact';
import PipelineRail from '../components/PipelineRail';

export default function Page() {
  return (
    <>
      <Header />
      <main id="top">
        <Hero />
        <section className="section" id="work" data-nav="work" aria-labelledby="work-title">
          <div className="wrap">
            <Yoddit />
            <OtherProjects />
          </div>
        </section>
        <Lab />
        <About />
        <Contact />
      </main>
      <PipelineRail />
      <Behaviors />
    </>
  );
}
