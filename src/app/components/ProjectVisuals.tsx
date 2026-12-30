'use client';

import React, { useEffect, useRef, useState } from 'react';

/* ── Shared ──────────────────────────────────────────────── */

function Phone({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`br-phone ${className}`}>
      <img src={src} alt={alt} loading="lazy" draggable={false} />
    </div>
  );
}

/* ── Tattle: real app recording, plays only while on screen ─ */

function TattleVisual() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const stoppedByVisitor = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    stoppedByVisitor.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
      else if (!stoppedByVisitor.current) video.play().catch(() => { /* poster stays */ });
    }, { threshold: 0.5 });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  function toggle() {
    const video = videoRef.current;
    if (!video) return;
    stoppedByVisitor.current = !video.paused;
    if (video.paused) video.play().catch(() => { /* poster stays */ });
    else video.pause();
  }

  return (
    <div className="br-stage-phones">
      <Phone className="br-phone--back br-phone--left" src="/projects/tattle-home.webp" alt="Tattle home screen with a 6:30 alarm set" />
      <Phone className="br-phone--back br-phone--right" src="/projects/tattle-told.webp" alt="Tattle screen reading: Maya knows" />
      <div className="br-phone br-phone--front">
        <video
          ref={videoRef}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          src="/projects/tattle-demo.mp4"
          poster="/projects/tattle-poster.webp"
          muted
          loop
          playsInline
          preload="none"
          aria-label="Screen recording of a Tattle practice alarm: it rings, you hold to prove you're awake, and a friend is told if you don't"
        />
      </div>
      <button type="button" className="br-video-toggle" onClick={toggle}>
        {playing ? 'Pause' : 'Play'}
      </button>
    </div>
  );
}

/* ── DevGraph: this site's own import graph ──────────────── */

type GraphNode = { id: string; x: number; y: number };

const NODES: GraphNode[] = [
  { id: 'page.tsx', x: 5, y: 50 },
  { id: 'NavBrutalist', x: 33, y: 8 },
  { id: 'HeroBrutalist', x: 33, y: 20 },
  { id: 'WorkBrutalist', x: 33, y: 32 },
  { id: 'TrackRecord', x: 33, y: 44 },
  { id: 'OffHours', x: 33, y: 56 },
  { id: 'StackBrutalist', x: 33, y: 68 },
  { id: 'ContactBrutalist', x: 33, y: 80 },
  { id: 'FooterBrutalist', x: 33, y: 92 },
  { id: 'useFitHeroName', x: 67, y: 20 },
  { id: 'ProjectVisuals', x: 67, y: 32 },
  { id: 'SpotifyBrutalist', x: 67, y: 56 },
];

// [importer, imported], as in src/app
const EDGES: [string, string][] = [
  ['page.tsx', 'NavBrutalist'],
  ['page.tsx', 'HeroBrutalist'],
  ['page.tsx', 'WorkBrutalist'],
  ['page.tsx', 'TrackRecord'],
  ['page.tsx', 'OffHours'],
  ['page.tsx', 'StackBrutalist'],
  ['page.tsx', 'ContactBrutalist'],
  ['page.tsx', 'FooterBrutalist'],
  ['HeroBrutalist', 'useFitHeroName'],
  ['WorkBrutalist', 'ProjectVisuals'],
  ['OffHours', 'SpotifyBrutalist'],
];

/** Everything that imports `id`, directly or through another file. */
function reachedBy(id: string): Set<string> {
  const reached = new Set([id]);
  const queue = [id];
  while (queue.length) {
    const current = queue.pop();
    for (const [importer, imported] of EDGES) {
      if (imported === current && !reached.has(importer)) {
        reached.add(importer);
        queue.push(importer);
      }
    }
  }
  return reached;
}

function DevGraphVisual() {
  const [picked, setPicked] = useState('SpotifyBrutalist');
  const reached = reachedBy(picked);
  const at = (id: string) => NODES.find(n => n.id === id)!;
  const others = reached.size - 1;

  return (
    <div className="br-graph">
      <div className="br-graph-canvas">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {EDGES.map(([from, to]) => {
            const a = at(from);
            const b = at(to);
            const ax = a.x + 10; // starts behind the label, which covers it
            const mid = (ax + b.x) / 2;
            return (
              <path
                key={`${from}-${to}`}
                className={reached.has(from) && reached.has(to) ? 'is-hit' : undefined}
                d={`M${ax} ${a.y} C${mid} ${a.y} ${mid} ${b.y} ${b.x} ${b.y}`}
              />
            );
          })}
        </svg>
        {NODES.map(n => (
          <button
            key={n.id}
            type="button"
            className={`br-graph-node${reached.has(n.id) ? ' is-hit' : ''}${n.id === picked ? ' is-picked' : ''}`}
            style={{ left: `${n.x}%`, top: `${n.y}%` }}
            aria-pressed={n.id === picked}
            onMouseEnter={() => setPicked(n.id)}
            onFocus={() => setPicked(n.id)}
            onClick={() => setPicked(n.id)}
          >
            {n.id}
          </button>
        ))}
      </div>
      <p className="br-stage-note" aria-live="polite">
        Change {picked} and {others === 0 ? 'no other file is' : others === 1 ? '1 other file is' : `${others} other files are`} affected.
        <span>The idea behind DevGraph, drawn with this site&rsquo;s own files. Pick one.</span>
      </p>
    </div>
  );
}

/* ── Open Politic: one real bill's route to law ──────────── */

const BILL_STEPS = [
  { date: 'JUL 1, 2021', label: 'Introduced in the House' },
  { date: 'JUL 28, 2021', label: 'Passed the House' },
  { date: 'JUL 27, 2022', label: 'Passed the Senate, amended' },
  { date: 'JUL 28, 2022', label: 'House agreed to the changes' },
  { date: 'AUG 9, 2022', label: 'Signed into law' },
];

function PoliticVisual() {
  return (
    <div className="br-bill">
      <p className="br-bill-id">H.R. 4346</p>
      <p className="br-bill-name">CHIPS and Science Act</p>
      <ol>
        {BILL_STEPS.map(s => (
          <li key={s.label}>
            <span>{s.date}</span>
            {s.label}
          </li>
        ))}
      </ol>
      <p className="br-stage-note">
        <span>A real bill, illustrated: the kind of record Open Politic makes searchable.</span>
      </p>
    </div>
  );
}

/* ── Kira and Ozzy: the real apps, run from their repos ──── */

function KiraVisual() {
  return (
    <div className="br-stage-web">
      <img className="br-web-shot" src="/projects/kira-desktop.webp" alt="Kira on desktop: a microphone button under the heading Speak Your Symptoms" loading="lazy" draggable={false} />
      <Phone className="br-phone--corner" src="/projects/kira-mobile.webp" alt="Kira on a phone" />
    </div>
  );
}

function OzzyVisual() {
  return (
    <div className="br-stage-phones br-stage-phones--pair">
      <Phone src="/projects/ozzy-home.webp" alt="Ozzy home screen with its logo and a Start Speaking button" />
      <Phone src="/projects/ozzy-speech.webp" alt="Ozzy speech screen with a microphone button" />
    </div>
  );
}

/* ── Recoil Script: the script's loop, traced ────────────── */

const LOOP = [
  'Sleep(3)',
  'MoveMouseRelative(0, 5)',
  'Sleep(1)',
  'MoveMouseRelative(-2, 0)',
  'Sleep(1)',
  'MoveMouseRelative(2, 0)',
  'Sleep(1)',
  'MoveMouseRelative(0, 5)',
];
const PASSES = 16;
const TRACE = `M12 6 ${'v5 h-2 h2 v5 '.repeat(PASSES)}`;

function RecoilVisual() {
  return (
    <div className="br-recoil">
      <svg viewBox="0 0 22 172" aria-label={`Path the cursor takes over ${PASSES} passes of the loop`} role="img">
        <path d={TRACE} />
      </svg>
      <div>
        <pre>{`repeat\n${LOOP.map(l => `  ${l}`).join('\n')}\nuntil not\n  IsMouseButtonPressed(1)`}</pre>
        <p className="br-stage-note">
          <span>The script&rsquo;s real loop, and the path it draws: 10 px down per pass, with a 2 px tick to the left.</span>
        </p>
      </div>
    </div>
  );
}

const VISUALS = {
  tattle: TattleVisual,
  devgraph: DevGraphVisual,
  politic: PoliticVisual,
  kira: KiraVisual,
  ozzy: OzzyVisual,
  recoil: RecoilVisual,
};

export type VisualId = keyof typeof VISUALS;

export default function ProjectVisual({ id }: { id: VisualId }) {
  const Visual = VISUALS[id];
  return (
    <div className={`br-works-stage br-works-stage--${id}`}>
      <Visual />
    </div>
  );
}
