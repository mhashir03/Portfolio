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
        {say('I’m a software engineer and a part-time artist. I draw portraits in charcoal, play tennis and go to the gym. I also love walking around new parks and trails, listening to music.')}
      </p>

      {(song?.title || top.length > 0) && (
        <div className="ty-music">
          {song?.title && (
            <div className="ty-song">
              {song.albumImageUrl && <img src={song.albumImageUrl} alt="" width={96} height={96} />}
              <p>
                {song.isPlaying ? 'Playing right now' : 'Last played'}
                <a href={song.songUrl} target="_blank" rel="noopener noreferrer">{song.title}</a>
                <span>{song.artist}</span>
              </p>
            </div>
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
