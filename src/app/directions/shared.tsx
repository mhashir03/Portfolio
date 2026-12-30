'use client';

import React, { useEffect, useState } from 'react';
import { buildEmail, buildMailto } from '../components/ContactBrutalist';

/** The address is put together in the browser, so it never sits in the page source. */
export function useEmail() {
  const [email, setEmail] = useState('');
  const [copied, setCopied] = useState(false);
  useEffect(() => setEmail(buildEmail()), []);
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(t);
  }, [copied]);
  return {
    email,
    copied,
    copy: () => navigator.clipboard?.writeText(email).then(() => setCopied(true), () => { window.location.href = buildMailto(email); }),
    write: () => { window.location.href = buildMailto(email); },
  };
}

export function useStLouisTime() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  return now ? new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit' }).format(now).toLowerCase() : '';
}

export type Song = { isPlaying: boolean; title?: string; artist?: string; albumImageUrl?: string; songUrl?: string };

export function useSpotify() {
  const [song, setSong] = useState<Song | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () => fetch('/api/spotify').then(r => (r.ok ? r.json() : null)).then(d => { if (alive && d) setSong(d); }).catch(() => { /* stays quiet */ });
    load();
    const t = window.setInterval(load, 5000);
    return () => { alive = false; window.clearInterval(t); };
  }, []);
  return song;
}

export function Links() {
  return (
    <div className="dx-links">
      <a className="br-text-cta" href="https://www.linkedin.com/in/mhashir03/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
      <a className="br-text-cta" href="https://github.com/mhashir03" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
      <a className="br-text-cta" href="/Muhammad_Hashir_Resume.pdf" download>Resume</a>
    </div>
  );
}

export function NowPlaying({ song }: { song: Song | null }) {
  if (!song?.title) return <p className="dx-quiet">Nothing playing on Spotify right now.</p>;
  return (
    <p className="dx-quiet">
      {song.isPlaying ? 'Listening to ' : 'Last played '}
      <a href={song.songUrl} target="_blank" rel="noopener noreferrer">{song.title}</a> by {song.artist}
    </p>
  );
}
