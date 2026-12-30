import React from 'react';

const TOOLS = [
  { verb: 'I write', items: ['TypeScript', 'Python', 'JavaScript', 'Swift', 'Java', 'C/C++', 'SQL'] },
  { verb: 'I build with', items: ['Next.js', 'React', 'React Native', 'Spring Boot', 'Tailwind CSS', 'REST APIs'] },
  { verb: 'I ship on', items: ['PostgreSQL', 'MongoDB', 'Redis', 'Docker', 'AWS', 'GitHub Actions', 'Git', 'BullMQ'] },
  { verb: 'I explore AI with', items: ['LangChain', 'pgvector', 'tree-sitter', 'ts-morph', 'Claude Code', 'Cursor'] },
];

export default function Toolkit() {
  return (
    <section id="stack" className="ty-section">
      <h2 className="ty-title">What I use</h2>
      {TOOLS.map(t => (
        <div key={t.verb} className="ty-tools">
          <h3>{t.verb}</h3>
          <ul>{t.items.map(i => <li key={i}>{i}</li>)}</ul>
        </div>
      ))}
    </section>
  );
}
