import Behaviors from '../components/Behaviors';
import Header from '../components/Header';
import Intro from '../components/Intro';
import Yoddit from '../components/Yoddit';
import Cyedin from '../components/Cyedin';
import FaceRec from '../components/FaceRec';
import Samedis from '../components/Samedis';
import About from '../components/About';
import Coursework from '../components/Coursework';
import Contact from '../components/Contact';

export default function Page() {
  return (
    <div className="sheet">
      <Header />
      <main>
        <Intro />
        <Yoddit />
        <Cyedin />
        <FaceRec />
        <Samedis />
        <About />
        <Coursework />
        <Contact />
      </main>
      <Behaviors />
    </div>
  );
}
