'use client';

import React, { useEffect, useRef, useState } from 'react';

const NAV_LINKS = [
  { label: 'PROJECTS',   id: 'projects' },
  { label: 'EXPERIENCE', id: 'track'    },
  { label: 'ABOUT ME',   id: 'about'    },
  { label: 'CONTACT',    id: 'contact'  },
];

const THEMES = [
  { id: 'dark',       label: 'DARK',       colors: ['#0B0B0C', '#ECEAE3', '#FA3B14'] },
  { id: 'light',      label: 'LIGHT',      colors: ['#EFEBE1', '#13120F', '#E1330A'] },
  { id: 'cotton-candy', label: 'COTTON CANDY', colors: ['#FFF4FB', '#6ECFF6', '#FF7AC8'] },
  { id: 'monkeytype', label: 'MONKEYTYPE', colors: ['#323437', '#D1D0C5', '#E2B714'] },
  { id: 'matrix',     label: 'MATRIX',     colors: ['#000000', '#D1FFCD', '#15FF00'] },
  { id: 'discord',    label: 'DISCORD',    colors: ['#313338', '#DCDEE3', '#5A65EA'] },
  { id: 'vaporwave',  label: 'VAPORWAVE',  colors: ['#A4A7EA', '#F1EBF1', '#E368DA'] },
  { id: 'cyberpunk',  label: 'CYBERPUNK',  colors: ['#080B12', '#FCEE0A', '#00F0FF'] },
] as const;

type ThemeId = typeof THEMES[number]['id'];

const THEME_IDS = THEMES.map(({ id }) => id) as ThemeId[];

function isThemeId(value: string | null): value is ThemeId {
  return Boolean(value && THEME_IDS.includes(value as ThemeId));
}

function migrateSavedTheme(savedTheme: string | null, savedPalette: string | null): ThemeId {
  if (savedPalette === 'vscode' || savedTheme === 'vscode' || savedTheme === 'windows-xp') return 'cotton-candy';
  if (savedPalette === 'monkeytype') return 'monkeytype';
  if (savedPalette === 'brutalist' && (savedTheme === 'light' || savedTheme === 'dark')) return savedTheme;
  if (isThemeId(savedTheme)) return savedTheme;
  return 'dark';
}

export default function NavBrutalist() {
  const [active,   setActive]       = useState('hero');
  const [theme,    setTheme]        = useState<ThemeId>('dark');
  const [themeOpen, setThemeOpen]   = useState(false);
  const [narrow,   setNarrow]       = useState(false);
  const themeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem('br-theme');
    const savedPalette = localStorage.getItem('br-palette');
    applyTheme(migrateSavedTheme(savedTheme, savedPalette));

    const onScroll = () => {
      const ids = ['hero', 'projects', 'track', 'about', 'stack', 'contact'];
      let cur = 'hero';
      ids.forEach(id => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 100) cur = id;
      });
      setActive(cur);
    };

    const onResize = () => setNarrow(window.innerWidth < 600);
    const onPointerDown = (event: PointerEvent) => {
      if (!themeRef.current?.contains(event.target as Node)) setThemeOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setThemeOpen(false);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    onScroll(); onResize();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  function applyTheme(nextTheme: ThemeId) {
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-br-theme', nextTheme);
    document.documentElement.removeAttribute('data-br-palette');
    localStorage.removeItem('br-palette');
    localStorage.setItem('br-theme', nextTheme);
  }

  function goTo(id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <>
      <header style={{
        position: 'sticky', top: 0, zIndex: 200,
        background: 'var(--br-bg)', borderBottom: '1px solid var(--br-line)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 28px', height: 58, gap: 20,
        fontFamily: 'var(--font-archivo)',
      }}>
        {/* Logo */}
        <button
          className="br-nav-logo"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}
        >
          <span className="br-nav-logo-dot" style={{ width: 13, height: 13, background: 'var(--br-accent)', flexShrink: 0, display: 'block' }} />
          <span style={{ fontWeight: 900, fontSize: 17, letterSpacing: '-.03em', color: 'var(--br-ink)' }}>
            HASHIR
          </span>
        </button>

        {/* Nav links */}
        {!narrow && (
          <nav style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
            {NAV_LINKS.map(({ label, id }) => (
              <button
                key={id}
                className={`br-nav-link${active === id ? ' br-nav-link--active' : ''}`}
                onClick={() => goTo(id)}
                style={{
                  background: 'none', border: 0, padding: '4px 0', cursor: 'pointer',
                  fontFamily: 'var(--font-mono-sp)', fontSize: 11, letterSpacing: '.08em',
                  color: active === id ? 'var(--br-ink)' : 'var(--br-ink3)',
                  borderBottom: `1px solid ${active === id ? 'var(--br-ink)' : 'transparent'}`,
                }}
              >
                {label}
              </button>
            ))}
          </nav>
        )}

        {/* Theme picker */}
        <div ref={themeRef} style={{ position: 'relative', flexShrink: 0 }}>
          <button
            className={`br-theme-trigger${themeOpen ? ' br-theme-trigger--open' : ''}`}
            onClick={() => setThemeOpen(open => !open)}
            aria-expanded={themeOpen}
            aria-haspopup="menu"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 10,
              border: '1px solid var(--br-line)', background: 'var(--br-bg)',
              color: 'var(--br-ink)', cursor: 'pointer',
              fontFamily: 'var(--font-mono-sp)', fontSize: 11, letterSpacing: '.06em',
              padding: '8px 12px',
            }}
          >
            <span className="br-theme-trigger-dot" style={{ width: 9, height: 9, background: 'var(--br-accent)', display: 'inline-block' }} />
            THEME
            <span className="br-theme-trigger-arrow" style={{ color: 'var(--br-ink3)' }}>↓</span>
          </button>

          <div
            className={`br-theme-menu${themeOpen ? ' br-theme-menu--open' : ''}`}
            role="menu"
            aria-hidden={!themeOpen}
            style={{
              position: 'absolute', top: 'calc(100% + 8px)', right: 0,
              width: 'min(88vw, 360px)', zIndex: 260,
              border: '1px solid var(--br-line)', background: 'var(--br-bg)',
              boxShadow: '8px 8px 0 var(--br-line2)',
              maxHeight: 'calc(100vh - 82px)', overflowY: 'auto',
              padding: 14,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 12 }}>
              <span style={{ fontFamily: 'var(--font-mono-sp)', fontSize: 11, color: 'var(--br-ink3)', letterSpacing: '.1em' }}>
                PALETTE
              </span>
              <span style={{ fontFamily: 'var(--font-mono-sp)', fontSize: 11, color: 'var(--br-accent)', letterSpacing: '.1em' }}>
                {THEMES.find(t => t.id === theme)?.label ?? theme.toUpperCase()}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: narrow ? '1fr' : '1fr 1fr', gap: 8 }}>
              {THEMES.map(({ id, label, colors }, index) => {
                const selected = theme === id;

                return (
                  <button
                    key={id}
                    className={`br-theme-card${selected ? ' br-theme-card--active' : ''}`}
                    onClick={() => applyTheme(id)}
                    role="menuitemradio"
                    aria-checked={selected}
                    tabIndex={themeOpen ? 0 : -1}
                    style={{
                      border: `1px solid ${selected ? 'var(--br-ink)' : 'var(--br-line)'}`,
                      background: selected ? 'var(--br-panel)' : 'transparent',
                      color: 'var(--br-ink)', cursor: 'pointer',
                      padding: 12, textAlign: 'left',
                      fontFamily: 'var(--font-archivo)',
                      transitionDelay: themeOpen ? `${index * 16}ms` : '0ms',
                    }}
                  >
                    <span style={{ display: 'flex', gap: 4, marginBottom: 14 }} aria-hidden="true">
                      {colors.map((color, i) => (
                        <span
                          key={i}
                          style={{
                            width: 14,
                            height: 14,
                            background: color,
                            border: '1px solid rgba(0,0,0,.15)',
                          }}
                        />
                      ))}
                    </span>
                    <span style={{ display: 'block', fontWeight: 900, fontSize: 12, letterSpacing: '.04em' }}>
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
