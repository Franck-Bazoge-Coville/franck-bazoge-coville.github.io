import Behaviors from '../components/Behaviors';
import Header from '../components/Header';
import Hero from '../components/Hero';
import Yoddit from '../components/Yoddit';
import Cyedin from '../components/Cyedin';
import FaceRec from '../components/FaceRec';
import Samedis from '../components/Samedis';
import SmallProjects from '../components/SmallProjects';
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
            <header className="section-head">
              <p className="eyebrow">01 <span>/ work</span></p>
              <h2 className="h2" id="work-title">Work</h2>
            </header>
            <Yoddit />
            <h3 className="sub">Other projects</h3>
            <div className="stack-y">
              <Cyedin />
              <FaceRec />
              <Samedis />
              <SmallProjects />
            </div>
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
