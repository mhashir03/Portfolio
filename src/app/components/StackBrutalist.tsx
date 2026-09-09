'use client';

import React from 'react';

const STACK = [
  { label: 'LANGUAGES',  items: 'TypeScript · Python · JavaScript · Java · C/C++ · SQL' },
  { label: 'FRAMEWORKS', items: 'Next.js · React · React Native · Spring Boot · Tailwind CSS · REST APIs' },
  { label: 'INFRA',      items: 'PostgreSQL · MongoDB · Redis · Docker · AWS · GitHub Actions · Git · BullMQ' },
  { label: 'AI & DEV',   items: 'LangChain · REST API · tree-sitter · ts-morph · pgvector · Cursor · Claude Code · Trello' },
];

export default function StackBrutalist() {
  return (
    <section id="stack" className="br-section">
      <div className="br-section-inner">
        <div className="br-section-label">
          <span className="br-section-num">04</span>
        </div>

        <h2 className="br-section-title">Stack.</h2>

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
