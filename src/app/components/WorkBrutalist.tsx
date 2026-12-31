'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import ProjectVisual, { type VisualId } from './ProjectVisuals';

type Project = {
  visual: VisualId;
  title: string;
  credit: string;
  hook: string;
  /** The one choice that made the app what it is */
  idea: string;
  why: string[];
  part: string;
  old?: boolean;
  links: { href: string; label: string }[];
};

const PROJECTS: Project[] = [
  {
    visual: 'tattle', title: 'Tattle', credit: 'Coming to iPhone.',
    hook: 'The alarm that tells on you.',
    idea: 'One tap is too easy to fake.',
    why: [
      'Anyone can hit a button half asleep. So Tattle makes you hold the screen while three lines light up: my eyes are open, I’m sitting up, I’m awake. Let go early and the clock dozes off again.',
      'If time runs out, a friend you picked gets a text.',
    ],
    part: 'I designed and built all of it, from the iPhone app in Swift to the subscriptions and the waitlist site.',
    links: [{ href: 'https://tattle.fyi', label: 'Join the waitlist' }],
  },
  {
    visual: 'kira', title: 'Kira', credit: 'Top 10 of 40+ teams at DevFest WashU 2025. Redesigned in 2026.',
    hook: 'Show where it hurts, find out which doctor to see.',
    idea: 'Pointing is easier than describing.',
    why: [
      'The first version opened with a microphone and asked you to describe your symptoms. Now it opens with a body. Tap where it hurts, or talk, and the spot lights up so you can see you were understood.',
      'Chest pain never waits for the AI. Kira checks for emergencies itself and tells you to call 911 right away.',
    ],
    part: 'Our team built the first version in under 24 hours, with Next.js and the Gemini API.',
    old: true,
    links: [{ href: 'https://github.com/mhashir03/Kira', label: 'GitHub' }],
  },
  {
    visual: 'ozzy', title: 'Ozzy', credit: 'Most Innovative at HackSLU 2025. Redesigned in 2026.',
    hook: 'Helps people with speech difficulties be understood.',
    idea: 'A conversation has two sides.',
    why: [
      'Ozzy writes down what you meant and says it out loud. Half the screen is upside down, so you can set the phone between you and the person across can read along.',
      'The line is your voice: rough while you talk, smooth once Ozzy has your words.',
    ],
    part: 'I designed the React Native app, its look and its logo, on a team of three with 24 hours to build it.',
    old: true,
    links: [{ href: 'https://github.com/mhashir03/Ozzy', label: 'GitHub' }, { href: 'https://devpost.com/software/ozzy', label: 'Devpost' }],
  },
];

type Mode = 'pin' | 'stack';

function getMode(): Mode {
  if (typeof window === 'undefined') return 'pin';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'stack';
  return 'pin';
}

function supportsScrollTimeline() {
  return typeof CSS !== 'undefined' && CSS.supports('animation-timeline', 'view()');
}

function pinMetrics(el: HTMLElement) {
  const total = el.offsetHeight - window.innerHeight;
  const top = el.getBoundingClientRect().top;
  const progress = total <= 0 ? 0 : Math.max(0, Math.min(1, -top / total));
  const pinY = window.scrollY + top;
  return { total, top, progress, pinY };
}

export default function WorkBrutalist() {
  const pinRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>('pin');
  const [cssPan, setCssPan] = useState(false);
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState<VisualId | null>(null);
  const [showOld, setShowOld] = useState<VisualId | null>(null);
  const last = PROJECTS.length - 1;

  useEffect(() => {
    const apply = () => setMode(getMode());
    apply();
    setCssPan(supportsScrollTimeline());
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    reduce.addEventListener('change', apply);
    return () => reduce.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    if (mode !== 'pin') {
      delete document.documentElement.dataset.worksSnap;
      return;
    }
    let raf = 0;
    const update = () => {
      const el = pinRef.current;
      const track = trackRef.current;
      if (!el) return;
      const { top, progress } = pinMetrics(el);
      // Lets each device turn to face you as its project arrives
      el.style.setProperty('--works-pos', (progress * last).toFixed(4));
      const i = Math.round(progress * last);
      setActive(prev => (prev === i ? prev : i));
      if (track) {
        track.style.transform = cssPan
          ? ''
          : `translate3d(-${(progress * last * 100) / PROJECTS.length}%, 0, 0)`;
      }
      const inWorks = top <= 1 && el.getBoundingClientRect().bottom >= window.innerHeight - 1;
      document.documentElement.dataset.worksSnap = inWorks ? 'on' : 'off';
    };
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        update();
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
      delete document.documentElement.dataset.worksSnap;
    };
  }, [mode, last, cssPan]);

  const goToIndex = useCallback((index: number) => {
    const i = Math.max(0, Math.min(last, index));
    if (mode === 'pin') {
      const el = pinRef.current;
      if (!el) return;
      const { total, pinY } = pinMetrics(el);
      window.scrollTo({ top: pinY + (i / last) * total, behavior: 'smooth' });
      return;
    }
    setActive(i);
  }, [last, mode]);

  useEffect(() => {
    if (mode === 'stack') return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      if ((event.target as HTMLElement).closest?.('input')) return;
      const el = pinRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const inView = rect.top < window.innerHeight && rect.bottom > 0;
      if (!inView) return;
      event.preventDefault();
      goToIndex(active + (event.key === 'ArrowRight' ? 1 : -1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, goToIndex, mode]);

  function toggle(id: VisualId) {
    setExpanded(prev => (prev === id ? null : id));
    setShowOld(null);
  }

  return (
    <section
      id="projects"
      ref={pinRef}
      className={`br-works-pin${mode === 'stack' ? ' br-works-pin--stack' : ''}`}
      style={{ ['--works-count' as string]: String(PROJECTS.length) }}
    >
      {mode !== 'stack' && (
        <div className="br-works-snaps" aria-hidden="true">
          {PROJECTS.map(p => (
            <div key={p.visual} className="br-works-snap" />
          ))}
        </div>
      )}
      <div className="br-works-sticky">
        <div
          ref={trackRef}
          className={`br-works-track${cssPan && mode === 'pin' ? ' br-works-track--css' : ''}`}
        >
          {PROJECTS.map((p, i) => {
            const isOpen = expanded === p.visual;
            const isOld = showOld === p.visual;
            return (
              <article
                key={p.visual}
                className={`br-works-panel${isOpen ? ' br-works-panel--open' : ''}${isOld ? ' br-works-panel--old' : ''}`}
                style={{ ['--i' as string]: i }}
                inert={mode === 'pin' && active !== i}
              >
                <ProjectVisual id={p.visual} old={isOld} />

                <div className="br-works-body">
                  <h2 className="br-works-title">{p.title}</h2>
                  <p className="br-works-hook">{p.hook}</p>
                  <p className="br-works-credit">{p.credit}</p>

                  <div className="br-works-detail-clip" inert={!isOpen}>
                    <div className="br-works-detail">
                      <h3>{p.idea}</h3>
                      {p.why.map(w => <p key={w}>{w}</p>)}
                      <p>{p.part}</p>
                      {p.old && (
                        <button type="button" className="br-text-cta" onClick={() => setShowOld(isOld ? null : p.visual)}>
                          {isOld ? 'Back to the 2026 version' : 'See the 2025 version'}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="br-works-actions">
                    <button type="button" className="br-text-cta" aria-expanded={isOpen} onClick={() => toggle(p.visual)}>
                      {isOpen ? 'Close' : 'The idea behind it'}
                    </button>
                    {p.links.map(l => (
                      <a key={l.label} className="br-text-cta" href={l.href} target="_blank" rel="noopener noreferrer">{l.label} ↗</a>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {mode !== 'stack' && (
          <nav className="br-works-nav" aria-label="Projects">
            {PROJECTS.map((p, i) => (
              <button key={p.visual} type="button" aria-current={active === i ? 'true' : undefined} onClick={() => goToIndex(i)}>
                {p.title}
              </button>
            ))}
          </nav>
        )}
      </div>
    </section>
  );
}
