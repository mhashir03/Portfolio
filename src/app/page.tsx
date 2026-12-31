import NavBrutalist     from './components/NavBrutalist';
import HeroBrutalist    from './components/HeroBrutalist';
import WorkBrutalist    from './components/WorkBrutalist';
import WorkHistory      from './components/WorkHistory';
import AboutMe          from './components/AboutMe';
import Drawings         from './components/Drawings';
import ForFun           from './components/ForFun';
import Toolkit          from './components/Toolkit';
import SayHello         from './components/SayHello';
import FooterBrutalist  from './components/FooterBrutalist';

export default function Home() {
  return (
    <>
      <NavBrutalist />
      <HeroBrutalist />
      <WorkBrutalist />
      <WorkHistory />
      <AboutMe />
      <Drawings />
      <ForFun />
      <Toolkit />
      <SayHello />
      <FooterBrutalist />
    </>
  );
}
