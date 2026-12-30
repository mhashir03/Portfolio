import Link from 'next/link';
import NavBrutalist from '../../components/NavBrutalist';
import HeroBrutalist from '../../components/HeroBrutalist';
import WorkBrutalist from '../../components/WorkBrutalist';
import FooterBrutalist from '../../components/FooterBrutalist';
import TrackRecord from '../../components/TrackRecord';
import OffHours from '../../components/OffHours';
import StackBrutalist from '../../components/StackBrutalist';
import ContactBrutalist from '../../components/ContactBrutalist';
import Timeline from '../Timeline';
import Type from '../Type';
import Objects from '../Objects';
import '../directions.css';

const Current = () => <><TrackRecord /><OffHours /><StackBrutalist /><ContactBrutalist /></>;

const DIRECTIONS = { current: Current, objects: Objects, timeline: Timeline, type: Type };
type Name = keyof typeof DIRECTIONS;

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(DIRECTIONS).map(name => ({ name }));

/* Preview only: three directions for everything below the projects. */
export default async function Page({ params }: { params: Promise<{ name: string }> }) {
  const name = (await params).name as Name;
  const Rest = DIRECTIONS[name];
  return (
    <>
      <NavBrutalist />
      <HeroBrutalist />
      <WorkBrutalist />
      <Rest />
      <FooterBrutalist />
      <nav className="dx-switch" aria-label="Directions">
        {(Object.keys(DIRECTIONS) as Name[]).map(d => (
          <Link key={d} href={`/directions/${d}#experience`} aria-current={d === name ? 'page' : undefined}>{d[0].toUpperCase() + d.slice(1)}</Link>
        ))}
      </nav>
    </>
  );
}
