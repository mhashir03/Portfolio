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
      <button type="button" className="br-video-toggle" onClick={toggle} aria-label={playing ? 'Pause the clip' : 'Play the clip'}>
        <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
          {playing ? <path d="M4 3h2.5v10H4zM9.5 3H12v10H9.5z" /> : <path d="M4.5 2.5v11l9-5.5z" />}
        </svg>
      </button>
    </>
  );
}

function TattleVisual() {
  return (
    <Clip name="tattle" label="Screen recording of a Tattle practice alarm: it rings, you hold to prove you're awake, and a friend is told if you don't">
      {(video) => <div className="br-phone">{video}</div>}
    </Clip>
  );
}

/* No device: the clip was recorded on this page's own colour, so the figure stands in the page. */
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
      {(video) => <div className="br-phone br-phone--browser">{video}</div>}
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
