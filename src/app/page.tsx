import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import NavBrutalist     from './components/NavBrutalist';
import HeroBrutalist    from './components/HeroBrutalist';
import WorkBrutalist    from './components/WorkBrutalist';
import WorkHistory      from './components/WorkHistory';
import AboutMe          from './components/AboutMe';
import Drawings         from './components/Drawings';
import Toolkit          from './components/Toolkit';
import SayHello         from './components/SayHello';
import FooterBrutalist  from './components/FooterBrutalist';

/* Any picture put in public/art shows up in the gallery. */
function drawings() {
  const folder = join(process.cwd(), 'public', 'art');
  if (!existsSync(folder)) return [];
  return readdirSync(folder)
    .filter(f => /\.(jpe?g|png|webp|avif)$/i.test(f))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
}

export default function Home() {
  return (
    <>
      <NavBrutalist />
      <HeroBrutalist />
      <WorkBrutalist />
      <WorkHistory />
      <AboutMe />
      <Drawings files={drawings()} />
      <Toolkit />
      <SayHello />
      <FooterBrutalist />
    </>
  );
}
