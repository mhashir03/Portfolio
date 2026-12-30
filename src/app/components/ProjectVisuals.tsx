'use client';

import React, { useEffect, useRef, useState } from 'react';

/* Every clip is a recording of the real app. It plays only while on screen. */
function useClip() {
  const ref = useRef<HTMLVideoElement>(null);
  const stoppedByVisitor = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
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
    const video = ref.current;
    if (!video) return;
    stoppedByVisitor.current = !video.paused;
    if (video.paused) video.play().catch(() => { /* poster stays */ });
    else video.pause();
  }

  return { ref, playing, setPlaying, toggle };
}

type ClipProps = { name: string; label: string; children: (video: React.ReactNode) => React.ReactNode };

function Clip({ name, label, children }: ClipProps) {
  const { ref, playing, setPlaying, toggle } = useClip();
  return (
    <>
      {children(
        <video
          ref={ref}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          src={`/projects/${name}-demo.mp4`}
          poster={`/projects/${name}-poster.webp`}
          muted
          loop
          playsInline
          preload="none"
          aria-label={label}
        />
      )}
      <button type="button" className="br-video-toggle" onClick={toggle}>{playing ? 'Pause' : 'Play'}</button>
    </>
  );
}

function TattleVisual() {
  return (
    <Clip name="tattle" label="Screen recording of a Tattle practice alarm: it rings, you hold to prove you're awake, and a friend is told if you don't">
      {(video) => (
        <div className="br-stage-phones">
          <div className="br-phone br-phone--back br-phone--left"><img src="/projects/tattle-home.webp" alt="Tattle home screen with a 6:30 alarm set" loading="lazy" draggable={false} /></div>
          <div className="br-phone br-phone--back br-phone--right"><img src="/projects/tattle-told.webp" alt="Tattle screen reading: Maya knows" loading="lazy" draggable={false} /></div>
          <div className="br-phone br-phone--front">{video}</div>
        </div>
      )}
    </Clip>
  );
}

/* No frame: the stage is the same colour as the app, so the figure stands in the page. */
function KiraVisual() {
  return (
    <Clip name="kira" label="Screen recording of Kira with a sample answer: someone types that their right knee is swollen, the knee lights up on a figure made of dots, and Kira says to see an orthopedist this week">
      {(video) => <div className="br-stage-bare">{video}</div>}
    </Clip>
  );
}

function OzzyVisual() {
  return (
    <Clip name="ozzy" label="Screen recording of Ozzy with a sample sentence: a rough line moves while someone talks, smooths out, and becomes the words Could I get an oat milk latte, please, shown both ways up for two people">
      {(video) => (
        <div className="br-stage-phones br-stage-phones--browser">
          {/* The app's own voice line, carried on past the phone */}
          <svg className="br-stage-line" viewBox="0 0 1000 200" preserveAspectRatio="none" fill="none" aria-hidden="true">
            <path d="M0 96C120 20 210 20 330 100S560 190 680 100 890 10 1000 84" stroke="#5271FF" strokeOpacity=".22" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <path d="M0 120C110 190 220 180 340 100S570 24 690 104 890 180 1000 124" stroke="#5271FF" strokeOpacity=".4" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <path d="M0 104C130 60 230 20 340 96S560 178 690 92 900 40 1000 104" stroke="#5271FF" strokeWidth="3" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="br-phone br-phone--front">{video}</div>
        </div>
      )}
    </Clip>
  );
}

const VISUALS = {
  tattle: TattleVisual,
  kira: KiraVisual,
  ozzy: OzzyVisual,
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
