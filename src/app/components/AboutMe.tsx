'use client';

import React, { useEffect, useRef, useState } from 'react';

type Track = { title?: string; artist?: string; albumImageUrl?: string; songUrl?: string };
type Song = Track & { isPlaying: boolean };

function useSpotify() {
  const [song, setSong] = useState<Song | null>(null);
  const [top, setTop] = useState<Track[]>([]);
  useEffect(() => {
    let alive = true;
    const get = (url: string) => fetch(url).then(r => (r.ok ? r.json() : null)).catch(() => null);
    const load = () => get('/api/spotify').then(d => { if (alive && d) setSong(d); });
    load();
    get('/api/spotify/top-tracks').then(d => { if (alive && d?.success && d.topTracks) setTop(d.topTracks); });
    const timer = window.setInterval(load, 5000);
    return () => { alive = false; window.clearInterval(timer); };
  }, []);
  return { song, top };
}

/** A small thing sitting in the sentence. Click the ball and it bounces. */
function Ball() {
  const ref = useRef<HTMLButtonElement>(null);
  function bounce() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    ref.current?.animate(
      [
        { transform: 'translateY(0) rotate(0)', easing: 'cubic-bezier(.2, .7, .4, 1)' },
        { transform: 'translateY(-130%) rotate(170deg)', offset: 0.3, easing: 'cubic-bezier(.6, 0, .8, .3)' },
        { transform: 'translateY(0) rotate(270deg)', offset: 0.56, easing: 'cubic-bezier(.2, .7, .4, 1)' },
        { transform: 'translateY(-42%) rotate(320deg)', offset: 0.74, easing: 'cubic-bezier(.6, 0, .8, .3)' },
        { transform: 'translateY(0) rotate(360deg)' },
      ],
      { duration: 900 },
    );
  }
  return (
    <button ref={ref} type="button" className="ty-ball" onClick={bounce} onPointerEnter={e => { if (e.pointerType === 'mouse') bounce(); }} aria-label="Bounce the pickleball">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="20" fill="#D9EA4C" />
        <g fill="#8FA018"><circle cx="20" cy="20" r="3.1" /><circle cx="20" cy="8" r="2.7" /><circle cx="30.4" cy="14" r="2.7" /><circle cx="30.4" cy="26" r="2.7" /><circle cx="20" cy="32" r="2.7" /><circle cx="9.6" cy="26" r="2.7" /><circle cx="9.6" cy="14" r="2.7" /></g>
      </svg>
    </button>
  );
}

export default function AboutMe() {
  const { song, top } = useSpotify();
  const text = useRef<HTMLParagraphElement>(null);

  // Each word reaches full strength as the paragraph rises through the screen
  useEffect(() => {
    const p = text.current;
    if (!p || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const words = Array.from(p.querySelectorAll<HTMLElement>('[data-w]'));
    let raf = 0;
    const update = () => {
      raf = 0;
      const box = p.getBoundingClientRect();
      const lit = (window.innerHeight * 0.92 - box.top) / (box.height + window.innerHeight * 0.1);
      words.forEach((w, i) => { w.style.opacity = String(Math.max(0.4, Math.min(1, lit * (words.length + 4) - i))); });
    };
    const onScroll = () => { raf ||= requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);

  const say = (s: string) => s.split(' ').map((w, i) => <React.Fragment key={i}><span data-w>{w}</span>{' '}</React.Fragment>);

  return (
    <section id="about" className="ty-section">
      <h2 className="ty-title">Hi, I’m Hashir</h2>
      <p ref={text} className="ty-statement">
        {say('When I’m not building, I’m playing')}<span className="ty-together"><span data-w>pickleball</span> <Ball /></span> {say('or at the gym. I also love walking around new parks and trails, listening to')}
        <span className="ty-together">
          <span data-w>music.</span>{' '}
          <span className={`ty-disc${song?.isPlaying ? ' ty-disc--on' : ''}`} aria-hidden="true"><i style={song?.albumImageUrl ? { backgroundImage: `url(${song.albumImageUrl})` } : undefined} /></span>
        </span>
      </p>

      {(song?.title || top.length > 0) && (
        <div className="ty-music">
          {song?.title && (
            <p>
              {song.isPlaying ? 'Playing right now' : 'Last played'}
              <a href={song.songUrl} target="_blank" rel="noopener noreferrer">{song.title}</a>
              <span>{song.artist}</span>
            </p>
          )}
          {top.length > 0 && (
            <div>
              <h3>On repeat this month</h3>
              <ol>
                {top.map(t => (
                  <li key={`${t.title}-${t.artist}`}><a href={t.songUrl} target="_blank" rel="noopener noreferrer">{t.title}</a><span>{t.artist}</span></li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
