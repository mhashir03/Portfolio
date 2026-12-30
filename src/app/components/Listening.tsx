'use client';

import React, { useEffect, useState } from 'react';

type Track = { title?: string; artist?: string; albumImageUrl?: string; songUrl?: string };
type Song = Track & { isPlaying: boolean; progressMs?: number; durationMs?: number };

const PROFILE = 'https://open.spotify.com/user/mooshie77627';

export default function Listening() {
  const [song, setSong] = useState<Song | null>(null);
  const [top, setTop] = useState<Track[]>([]);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    const get = (url: string) => fetch(url).then(r => (r.ok ? r.json() : null)).catch(() => null);
    const load = () => get('/api/spotify').then(d => { if (alive && d) setSong(d); });
    Promise.all([
      load(),
      get('/api/spotify/top-tracks').then(d => { if (alive && d?.success && d.topTracks) setTop(d.topTracks); }),
    ]).finally(() => { if (alive) setReady(true); });
    const timer = window.setInterval(load, 5000);
    return () => { alive = false; window.clearInterval(timer); };
  }, []);

  /* Keep the bar moving between checks */
  useEffect(() => {
    if (!song?.durationMs) return;
    const { durationMs, progressMs = 0, isPlaying } = song;
    const start = Date.now();
    const tick = () => setProgress(Math.min(1, (progressMs + (isPlaying ? Date.now() - start : 0)) / durationMs));
    tick();
    if (!isPlaying) return;
    const timer = window.setInterval(tick, 500);
    return () => window.clearInterval(timer);
  }, [song]);

  return (
    <section id="listening" className="ty-section">
      <div className="ty-listen-head">
        <h2 className="ty-title">What I’m listening to</h2>
        <a href={PROFILE} target="_blank" rel="noopener noreferrer">My Spotify</a>
      </div>
      <div className="ty-music">
        {song?.title ? (
          <a className="ty-song" href={song.songUrl} target="_blank" rel="noopener noreferrer">
            {song.albumImageUrl && <img src={song.albumImageUrl} alt="" width={340} height={340} />}
            <span>{song.isPlaying ? 'Playing right now' : 'Paused'}</span>
            <strong>{song.title}</strong>
            <span>{song.artist}</span>
            {!!song.durationMs && <div className="ty-bar"><span style={{ transform: `scaleX(${progress})` }} /></div>}
          </a>
        ) : <p>{ready ? 'Nothing playing right now.' : ''}</p>}
        {top.length > 0 && (
          <div>
            <h3>On repeat this month</h3>
            <ol>
              {top.map(t => (
                <li key={`${t.title}-${t.artist}`}>
                  <a href={t.songUrl} target="_blank" rel="noopener noreferrer">
                    {t.albumImageUrl ? <img src={t.albumImageUrl} alt="" width={52} height={52} loading="lazy" /> : <i />}
                    <strong>{t.title}</strong>
                    <span>{t.artist}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
