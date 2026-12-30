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
