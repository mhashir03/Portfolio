'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import ProjectVisual, { type VisualId } from './ProjectVisuals';

type Project = {
  n: string;
  visual: VisualId;
  title: string;
  org: string;
  badge: string | null;
  year: string;
  hook: string;
  overview: string;
  features: string[];
  tech: string[];
  stack: { l: string; t: string }[];
  github: string | null;
  live: { href: string; label: string } | null;
};

const PROJECTS: Project[] = [
  {
    n: '01', visual: 'tattle', title: 'TATTLE', org: 'PERSONAL', badge: 'COMING TO IPHONE', year: '2026',
    hook: 'The alarm that tells on you.',
    overview: 'A native iOS alarm app that makes it harder to sleep in: if you don\'t prove you\'re awake, it texts a friend you picked. Taken from idea to working app, including onboarding, subscriptions, and a waitlist site.',
    features: [
      'Built a native iPhone app in Swift, from the alarm itself to the streak calendar',
      'Designed a hold-to-prove-it wake-up flow, since one sleepy tap is too easy to fake',
      'Sends the friend you picked a text when the clock runs out',
      'Designed the onboarding, subscription flow, and waitlist site',
    ],
    tech: ['Swift', 'iOS'],
    stack: [
      { l: 'Platform', t: 'Native iOS' },
      { l: 'Language', t: 'Swift' },
      { l: 'Model',    t: 'Subscription' },
      { l: 'Site',     t: 'tattle.fyi' },
    ],
    github: null,
    live:   { href: 'https://tattle.fyi', label: 'Join the waitlist' },
  },
  {
    n: '02', visual: 'kira', title: 'KIRA', org: 'DEVFEST WASHU 2025', badge: 'TOP 10', year: '2025, REDESIGNED 2026',
    hook: 'Show where it hurts, find out which doctor to see.',
    overview: 'Tap where it hurts, or say, type or photograph what’s wrong, and Kira tells you which kind of doctor to see and how soon. Built in under 24 hours at DevFest WashU, where it placed Top 10 among 40+ teams. Redesigned in 2026 around a figure that lights up as you talk.',
    features: [
      'Built AI-powered medical triage application using Next.js, React, and Gemini API',
      'Takes voice, typing or a photo, and calls Gemini from the server so the key stays private',
      'Pivoted mid-hackathon, earning Top 10 among 40+ teams in under 24 hours',
      'Flags emergencies such as chest pain right away, without waiting for the AI',
    ],
    tech: ['Next.js', 'React', 'TypeScript', 'Gemini API'],
    stack: [
      { l: 'Framework', t: 'Next.js + React' },
      { l: 'Language',  t: 'TypeScript' },
      { l: 'AI',        t: 'Google Gemini API' },
      { l: 'Voice',     t: 'Web Speech API' },
    ],
    github: 'https://github.com/mhashir03/Kira',
    live:   null,
  },
  {
    n: '03', visual: 'ozzy', title: 'OZZY', org: 'HACKSLU 2025', badge: 'MOST INNOVATIVE', year: '2025, REDESIGNED 2026',
    hook: 'Helps people with speech difficulties be understood.',
    overview: 'Talk however you talk. Ozzy writes down what you meant and says it out loud. Half the screen is upside down, so the person across from you can read it too. Built in 24 hours at HackSLU, then redesigned in 2026.',
    features: [
      'Designed the complete React Native frontend and created Ozzy\'s brand identity and logo',
      'Learns the names and places you use, and keeps ready-made phrases that work offline',
      'Won Most Innovative Project at HackSLU 2025 among 3-person teams in under 24 hours',
      'Cross-platform iOS + Android via React Native & Expo',
    ],
    tech: ['React Native', 'TypeScript', 'Expo', 'OpenAI API'],
    stack: [
      { l: 'Framework', t: 'React Native & Expo' },
      { l: 'Language',  t: 'TypeScript' },
      { l: 'Speech AI', t: 'OpenAI transcription' },
      { l: 'Audio',     t: 'Expo Audio & Expo Speech' },
    ],
    github: 'https://github.com/mhashir03/Ozzy',
    live:   { href: 'https://devpost.com/software/ozzy', label: 'Devpost' },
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
  const [expanded, setExpanded] = useState<string | null>(null);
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

  function toggle(n: string) {
    setExpanded(prev => (prev === n ? null : n));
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
            <div key={p.n} className="br-works-snap" />
          ))}
        </div>
      )}
      <div className="br-works-sticky">
        <div
          ref={trackRef}
          className={`br-works-track${cssPan && mode === 'pin' ? ' br-works-track--css' : ''}`}
        >
          {PROJECTS.map((p, i) => {
            const isOpen = expanded === p.n;
            return (
              <article
                key={p.n}
                className={`br-works-panel${isOpen ? ' br-works-panel--open' : ''}`}
                aria-current={active === i ? 'true' : undefined}
              >
                <div className="br-works-meta">
                  <div className="br-works-meta-left">
                    <span className="br-works-index">{p.n}</span>
                    <span>{p.org}</span>
                  </div>
                  <div className="br-works-meta-left">
                    {p.badge && <span className="br-works-badge">{p.badge}</span>}
                    <span>{p.year}</span>
                  </div>
                </div>

                <ProjectVisual id={p.visual} />

                <div className="br-works-body">
                  <h2 className="br-works-title">
                    <button type="button" onClick={() => toggle(p.n)} aria-expanded={isOpen}>
                      {p.title}
                    </button>
                  </h2>

                  <p className="br-works-hook">{isOpen ? p.overview : p.hook}</p>
                  <div className="br-works-tech">
                    {p.tech.map(t => <span key={t}>{t}</span>)}
                  </div>

                  <div className="br-works-detail-clip" inert={!isOpen}>
                    <div className="br-works-detail-clip-inner">
                      <div className="br-works-detail">
                        {p.features.map((f, fi) => (
                          <div key={fi} style={{ display: 'flex', gap: 10, marginBottom: 8, alignItems: 'start' }}>
                            <span style={{ color: 'var(--br-accent)', flexShrink: 0 }}>—</span>
                            <span style={{ fontSize: 14, lineHeight: 1.55, color: 'var(--br-ink)' }}>{f}</span>
                          </div>
                        ))}
                        <div style={{ marginTop: 16, display: 'grid', gap: 6 }}>
                          {p.stack.map((r) => (
                            <div key={r.l} className="br-works-stack-row">
                              <span style={{ fontFamily: 'var(--font-mono-sp)', fontSize: 11, color: 'var(--br-ink3)' }}>{r.l}</span>
                              <span style={{ fontSize: 13 }}>{r.t}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="br-works-actions">
                    <button type="button" className="br-text-cta" onClick={() => toggle(p.n)}>
                      {isOpen ? 'Close ↑' : 'Read more →'}
                    </button>
                    {p.github && (
                      <a className="br-text-cta" href={p.github} target="_blank" rel="noopener noreferrer">
                        GitHub ↗
                      </a>
                    )}
                    {p.live && (
                      <a className="br-text-cta" href={p.live.href} target="_blank" rel="noopener noreferrer">
                        {p.live.label} ↗
                      </a>
                    )}
                  </div>

                  <div className="br-works-dots" role="tablist" aria-label="Projects">
                    {PROJECTS.map((dot, di) => (
                      <button
                        key={dot.n}
                        type="button"
                        className={`br-works-dot${active === di ? ' br-works-dot--active' : ''}`}
                        aria-label={`Go to ${dot.title}`}
                        onClick={() => goToIndex(di)}
                      />
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
