'use client';

import React from 'react';

export default function FooterBrutalist() {
  return (
    <footer className="br-footer">
      <span>&copy; 2026 MUHAMMAD HASHIR</span>
      <a
        className="br-text-link"
        href="https://github.com/mhashir03/Portfolio"
        target="_blank"
        rel="noopener noreferrer"
        style={{ color: 'var(--br-ink3)', textDecoration: 'none' }}
      >
        VIEW SOURCE ↗
      </a>
    </footer>
  );
}
