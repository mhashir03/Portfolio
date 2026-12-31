'use client';

import React, { useEffect, useState } from 'react';

type Track = { title?: string; artist?: string; albumImageUrl?: string; songUrl?: string };
type Song = Track & { isPlaying: boolean; progressMs?: number; durationMs?: number };

const PROFILE = 'https://open.spotify.com/user/mooshie77627';

/** Picks up where the about text ends: what is playing, said as a sentence, then the month's top songs. */
export default function Music() {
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

  /* Keep the line under the song moving between checks */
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
    <>
      <p className="ty-statement ty-tune">
        {song?.title ? (
          <>
            {song.isPlaying ? 'Right now it’s ' : 'On pause: '}
            <a href={song.songUrl} target="_blank" rel="noopener noreferrer" style={{ '--played': `${progress * 100}%` } as React.CSSProperties}>
              {song.albumImageUrl && <img src={song.albumImageUrl} alt="" />}
              <span>{song.title}</span>
            </a>
            {song.artist && ` by ${song.artist}`}.
          </>
        ) : ready ? 'Nothing’s playing right now.' : '\u00a0'}
      </p>

      <div className="ty-repeat">
        <p>
          {top.length > 0 && <span>On repeat this month</span>}
          <a href={PROFILE} target="_blank" rel="noopener noreferrer">My Spotify</a>
        </p>
        {top.length > 0 && (
          <ol>
            {top.map(t => (
              <li key={`${t.title}-${t.artist}`}>
                <a href={t.songUrl} target="_blank" rel="noopener noreferrer">
                  {t.albumImageUrl ? <img src={t.albumImageUrl} alt="" loading="lazy" /> : <i />}
                  <strong>{t.title}</strong>
                  <span>{t.artist}</span>
                </a>
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  );
}
