'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ABOUT, FIRST, ROLES, STACK } from './content';
import { Links, NowPlaying, useEmail, useSpotify, useStLouisTime } from './shared';

const monthsSinceFirst = (d: Date) => (d.getFullYear() - FIRST.year) * 12 + d.getMonth() - FIRST.month;
const monthName = (m: number) => new Date(FIRST.year, FIRST.month + m, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

function Experience() {
  const [last, setLast] = useState(18);
  const [at, setAt] = useState(18);
  const ruler = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const now = Math.max(18, monthsSinceFirst(new Date()));
    setLast(now);
    setAt(now);
  }, []);

  const month = Math.round(at);
  const live = ROLES.filter(r => month >= r.from && month <= (r.to ?? last));
  // In a gap, keep showing the role that came before it
  const shown = live.length ? live : [...ROLES].filter(r => r.to !== null && r.to < month).sort((a, b) => b.to! - a.to!).slice(0, 1);

  function follow(event: React.PointerEvent) {
    const box = ruler.current!.getBoundingClientRect();
    setAt(Math.max(0, Math.min(last, ((event.clientX - box.left) / box.width) * (last + 1) - 0.5)));
  }

  return (
    <section id="experience" className="dx-section tl-experience">
      <div className="tl-head">
        <h2 className="dx-title">{monthName(month)}</h2>
        <div className="tl-now" aria-live="polite">
          {shown.map(r => (
            <div key={r.org} className={live.length ? '' : 'tl-past'}>
              <h3>{r.org}</h3>
              <p className="dx-quiet">{r.role}, {r.when}</p>
              {r.impact && <p>{r.impact}</p>}
            </div>
          ))}
        </div>
      </div>

      <div className="tl-ruler" ref={ruler} onPointerMove={follow} onPointerDown={follow} style={{ ['--n' as string]: last + 1, ['--at' as string]: at }}>
        <div className="tl-lanes" aria-hidden="true">
          {ROLES.map((r, i) => (
            <span key={r.org} className={`tl-bar${live.includes(r) ? ' tl-bar--on' : ''}`} style={{ ['--from' as string]: r.from, ['--to' as string]: (r.to ?? last) + 1, gridRow: i + 1 }}>
              <span>{r.org}</span>
            </span>
          ))}
        </div>
        <div className="tl-ticks" aria-hidden="true">
          {Array.from({ length: last + 1 }, (_, m) => (
            <i key={m} style={{ ['--near' as string]: Math.max(0, 1 - Math.abs(m - at) / 3.2) }}>
              {(m === 0 || (m + FIRST.month) % 12 === 0) && <b>{m === 0 ? monthName(0) : FIRST.year + Math.floor((m + FIRST.month) / 12)}</b>}
            </i>
          ))}
        </div>
        <span className="tl-head-line" aria-hidden="true" />
        <input type="range" min={0} max={last} step={1} value={month} onChange={e => setAt(Number(e.target.value))} aria-label="Month" aria-valuetext={`${monthName(month)}: ${shown.map(r => r.org).join(', ')}`} />
      </div>
    </section>
  );
}

export default function Timeline() {
  const song = useSpotify();
  const time = useStLouisTime();
  const { copied, copy, write } = useEmail();

  return (
    <>
      <Experience />

      <section id="about" className="dx-section tl-about">
        <h2 className="dx-title tl-clock">{time || ' '}<small>in St. Louis</small></h2>
        <div>
          <p className="dx-lead">{ABOUT}</p>
          <NowPlaying song={song} />
        </div>
      </section>

      <section id="stack" className="dx-section tl-stack">
        <h2 className="dx-title">Stack</h2>
        <div className="tl-columns">
          {STACK.map(s => (
            <div key={s.label}>
              <h3 className="dx-quiet">{s.label}</h3>
              <ul>{s.items.map(i => <li key={i}>{i}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section id="contact" className="dx-section tl-contact">
        <p className="dx-lead">{time ? `It’s ${time} where I am. Write any time.` : 'Write any time.'}</p>
        <button type="button" className="tl-mail" onClick={write}>Send an email</button>
        <div className="dx-row">
          <button type="button" className="br-text-cta" onClick={copy}>{copied ? 'Address copied' : 'Copy my address'}</button>
          <Links />
        </div>
      </section>
    </>
  );
}
