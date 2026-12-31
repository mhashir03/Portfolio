'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useOnScreen } from '../demos/useOnScreen';

const POINTS = ['Love', '15', '30', '40'];
const REACH = 9; // half a racket
const NEAR = 90; // your baseline
const FAR = 10;

type Side = 'you' | 'me';

/** Tennis from above. Where the ball meets your racket decides where it goes. */
export default function TennisGame() {
  const court = useRef<SVGSVGElement>(null);
  const seen = useOnScreen(court, 0.4);
  const [live, setLive] = useState(false);
  const [score, setScore] = useState({ you: 0, me: 0 });
  const [won, setWon] = useState<Side | null>(null);
  const [touch, setTouch] = useState(false);
  const world = useRef({ you: 50, me: 50, goal: 50, keys: 0, x: 50, y: NEAR - 3, fromX: 50, toX: 50, t: 0, pace: 1.05, up: true, swing: 0, server: 'you' as Side });

  useEffect(() => setTouch(window.matchMedia('(pointer: coarse)').matches), []);

  function draw() {
    const el = court.current;
    if (!el) return;
    const w = world.current;
    const set = (name: string, value: string) => el.querySelector(`[data-part=${name}]`)?.setAttribute('transform', value);
    const high = live ? Math.sin(Math.min(1, w.t) * Math.PI) : 0; // the ball rises over the net
    set('you', `translate(${w.you} ${NEAR})`);
    set('me', `translate(${w.me} ${FAR})`);
    set('ball', `translate(${w.x} ${w.y - high * 3}) scale(${1 + high * 0.55})`);
    set('shadow', `translate(${w.x + high * 2.5} ${w.y + high * 2.5})`);
  }
  useEffect(draw);

  function hit(up: boolean, fromX: number, toX: number) {
    Object.assign(world.current, { up, fromX, toX, t: 0, pace: Math.max(0.52, world.current.pace * 0.965) });
  }

  function point(to: Side) {
    const next = { ...score, [to]: score[to] + 1 };
    const other = to === 'you' ? 'me' : 'you';
    if (next[to] >= 4 && next[to] - next[other] >= 2) setWon(to);
    // Back to deuce, rather than counting forever
    if (next.you > 3 && next.you === next.me) next.you = next.me = 3;
    setScore(next);
    setLive(false);
    const w = world.current;
    w.server = to;
    w.pace = 1.05;
  }

  function serve() {
    if (live) return;
    if (won) { setWon(null); setScore({ you: 0, me: 0 }); }
    const w = world.current;
    const up = w.server === 'you';
    const x = up ? w.you : w.me;
    hit(up, x, 50 + (Math.random() - 0.5) * 44);
    setLive(true);
  }

  useEffect(() => {
    if (!seen) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const w = world.current;
      if (w.keys) w.goal = Math.max(10, Math.min(90, w.goal + w.keys * dt * 95));
      w.you += (w.goal - w.you) * Math.min(1, dt * 22);
      if (live) {
        w.t += dt / w.pace;
        w.x = w.fromX + (w.toX - w.fromX) * w.t;
        w.y = w.up ? NEAR - 3 + (FAR - NEAR + 6) * w.t : FAR + 3 + (NEAR - FAR - 6) * w.t;
        // I read the ball a moment late, and I'm only so quick
        const want = w.up ? (w.t > 0.22 ? w.toX : w.me) : 50;
        w.me += Math.max(-dt * 46, Math.min(dt * 46, want - w.me));
        if (w.t >= 1 && w.t - dt / w.pace < 1) {
          const at = w.up ? w.me : w.you;
          const off = (w.x - at) / REACH;
          if (Math.abs(off) <= 1.12) hit(!w.up, w.x, w.up ? 50 + (Math.random() - 0.5) * 66 : 50 + off * 36);
        }
        if (w.t > 1.16) { point(w.up ? 'you' : 'me'); return; }
      } else if (w.server === 'you') {
        w.x = w.you; w.y = NEAR - 3;
      } else {
        w.x = w.me; w.y = FAR + 3;
      }
      draw();
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  });

  function follow(e: React.PointerEvent) {
    const box = court.current!.getBoundingClientRect();
    world.current.goal = Math.max(10, Math.min(90, 8 + ((e.clientX - box.left) / box.width) * 84));
  }
  function key(e: React.KeyboardEvent, down: boolean) {
    const way = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (way) { e.preventDefault(); world.current.keys = down ? way : 0; }
    else if (down && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); serve(); }
  }

  const { you, me } = score;
  const said = won ? (won === 'you' ? 'Game. You win.' : 'Game. I win.')
    : you > 3 ? 'Your advantage.' : me > 3 ? 'My advantage.'
      : you === 3 && me === 3 ? 'Deuce.'
        : you + me ? `You ${POINTS[you].toLowerCase()}, me ${POINTS[me].toLowerCase()}.`
          : live ? 'Aim with the edge of your racket.' : `${touch ? 'Drag to move, tap' : 'Move to aim, click'} to serve.`;

  return (
    <>
      <svg
        ref={court}
        className="fun-court"
        viewBox="8 8 84 84"
        role="application"
        tabIndex={0}
        aria-label="Tennis. Left and right arrows move your racket. Space serves."
        data-live={live || undefined}
        onPointerMove={follow}
        onPointerDown={follow}
        onClick={serve}
        onKeyDown={e => key(e, true)}
        onKeyUp={e => key(e, false)}
        onBlur={() => { world.current.keys = 0; }}
      >
        <path className="fun-lines" d="M8 10H92V90H8zM18 10V90M82 10V90M18 30H82M18 70H82M50 30V70M50 10v2M50 88v2" />
        <path className="fun-net" d="M8 50H92" />
        <path data-part="me" className="fun-racket" d="M-9 0H9" />
        <path data-part="you" className="fun-racket" d="M-9 0H9" />
        <circle data-part="shadow" className="fun-shadow" r="1.5" />
        <circle data-part="ball" className="fun-ball" r="1.6" />
      </svg>
      <p className="fun-note"><span role="status">{said}</span>{!live && you + me > 0 && <button type="button" onClick={serve}>{won ? 'Play again' : 'Next point'}</button>}</p>
    </>
  );
}
