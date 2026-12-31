'use client';

import React, { useEffect, useRef, useState } from 'react';
import OzzyLogo from './OzzyLogo';
import VoiceLine, { type Voice } from './VoiceLine';
import { useOnScreen } from './useOnScreen';

const PHRASES = ['Please give me a moment to finish.', 'Could you say that again?', 'Can we go somewhere quieter?'];
const TITLE = { idle: 'Say it your way.', listening: 'Take your time.', working: 'Smoothing it out.' };

/** Ozzy's shared screen, working: pick or type a sentence, and the browser reads it out loud. */
export default function OzzyDemo() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useOnScreen(root);
  const [phase, setPhase] = useState<'idle' | 'listening' | 'working' | 'message'>('idle');
  const [text, setText] = useState('');
  const [draft, setDraft] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const timers = useRef<number[]>([]);

  function hush() {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }
  useEffect(() => { if (!seen) { hush(); setPhase('idle'); } return hush; }, [seen]);

  const focusMain = () => requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('[data-main]')?.focus({ preventScroll: true }));

  function speak(words: string) {
    const synth = window.speechSynthesis;
    setSpeaking(true);
    // Some devices have no voice. The line still moves for about as long as the words take.
    const quiet = window.setTimeout(() => setSpeaking(false), 1200 + words.length * 75);
    timers.current.push(quiet);
    if (!synth) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(words);
    u.lang = 'en-US';
    u.rate = 0.9;
    u.onend = () => { window.clearTimeout(quiet); setSpeaking(false); };
    synth.speak(u);
  }

  function pick(words: string) {
    hush();
    // Phones only allow speech that starts from a tap, so open the door now and speak when the line is smooth
    window.speechSynthesis?.speak(new SpeechSynthesisUtterance(''));
    setText(words);
    setPhase('listening');
    timers.current.push(
      window.setTimeout(() => setPhase('working'), 1300),
      window.setTimeout(() => { setPhase('message'); speak(words); focusMain(); }, 2500),
    );
  }

  const voice: Voice = phase === 'listening' ? 'listening' : phase === 'working' ? 'working' : speaking ? 'speaking' : 'resting';
  const size = `${Math.max(7.6, Math.min(12.5, 62 / Math.sqrt(text.length || 1)))}cqw`;

  return (
    <div ref={root} className="br-phone br-phone--browser">
      <div className="demo oz" data-phase={phase} role="group" aria-label="Ozzy, a working sample">
        {phase === 'message' ? (
          <>
            <div className="oz-across" aria-hidden="true"><p style={{ fontSize: size }}>{text}</p></div>
            <div className="oz-seam"><VoiceLine voice={voice} on={seen} /></div>
            <div className="oz-mine">
              <p role="status" style={{ fontSize: size }}>{text}</p>
              <div className="oz-controls">
                <button type="button" data-main onClick={() => (speaking ? hush() : speak(text))}>
                  <i className="oz-main"><svg viewBox="0 0 24 24"><path d={speaking ? 'M7 7h10v10H7z' : 'M11 5 6 9H2v6h4l5 4zM15.500 8.500a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14'} /></svg></i>
                  {speaking ? 'Stop' : 'Say it'}
                </button>
                <button type="button" onClick={() => { hush(); setPhase('idle'); setDraft(''); focusMain(); }}>
                  <i><svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12" /></svg></i>
                  Done
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            <OzzyLogo />
            <p className="oz-title">{TITLE[phase]}</p>
            <VoiceLine voice={voice} on={seen} />
            <div className="oz-pick" inert={phase !== 'idle'}>
              {PHRASES.map((p, i) => <button key={p} type="button" data-main={i ? undefined : true} onClick={() => pick(p)}>{p}</button>)}
              <form onSubmit={e => { e.preventDefault(); if (draft.trim()) pick(draft.trim()); }}>
                <input value={draft} onChange={e => setDraft(e.target.value)} maxLength={70} placeholder="Or type your own" aria-label="Type something for Ozzy to say" enterKeyHint="go" />
                <button type="submit" aria-label="Say it" disabled={!draft.trim()}><svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7" /></svg></button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
