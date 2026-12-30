'use client';

import React from 'react';

const STACK = [
  { label: 'Languages',  items: 'TypeScript, Python, JavaScript, Java, C/C++, SQL' },
  { label: 'Frameworks', items: 'Next.js, React, React Native, Spring Boot, Tailwind CSS, REST APIs' },
  { label: 'Infrastructure',      items: 'PostgreSQL, MongoDB, Redis, Docker, AWS, GitHub Actions, Git, BullMQ' },
  { label: 'AI and tools',   items: 'LangChain, REST API, tree-sitter, ts-morph, pgvector, Cursor, Claude Code, Trello' },
];

export default function StackBrutalist() {
  return (
    <section id="stack" className="br-section">
      <div className="br-section-inner">
        <h2 className="br-section-title">Stack</h2>

        {STACK.map(({ label, items }) => (
          <div key={label} className="br-stack-row">
            <span className="br-stack-label">{label}</span>
            <span className="br-stack-items">{items}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
