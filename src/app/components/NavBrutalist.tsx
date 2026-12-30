'use client';

import React, { useEffect, useRef, useState } from 'react';
import { openDrawings } from './Drawings';

const LINKS = [
  { href: '#projects', label: 'Projects' },
  { href: '#experience', label: 'Experience' },
  { href: '#about', label: 'About' },
  { href: '#drawings', label: 'Drawings' },
  { href: '#contact', label: 'Contact' },
];

export default function NavBrutalist() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.removeItem('br-theme');
    localStorage.removeItem('br-palette');
  }, []);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <header className="br-nav">
      <button
        className="br-nav-logo"
        onClick={() => {
          setOpen(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        aria-label="Back to top"
      >
        <span className="br-nav-logo-dot" />
      </button>

      <div ref={menuRef} className={`br-nav-menu${open ? ' br-nav-menu--open' : ''}`}>
        <button
          type="button"
          className="br-nav-burger"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="br-nav-links"
          onClick={() => setOpen(value => !value)}
        >
          <span />
          <span />
          <span />
        </button>

        <div className="br-nav-links-clip">
          <nav id="br-nav-links" className="br-nav-links" aria-label="Primary">
            {LINKS.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                className="br-nav-link"
                onClick={(event) => {
                  event.preventDefault();
                  setOpen(false);
                  if (href === '#drawings') return openDrawings(event.currentTarget);
                  document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
