import React from 'react';

const TOOLS = [
  { verb: 'I write', items: ['TypeScript', 'Python', 'JavaScript', 'Swift', 'Java', 'C/C++', 'SQL'], proof: 'Kira and Ozzy are both TypeScript. Tattle is Swift.' },
  { verb: 'I build with', items: ['Next.js', 'React', 'React Native', 'Spring Boot', 'Tailwind CSS', 'REST APIs'], proof: 'Kira runs on Next.js, and Ozzy on React Native.' },
  { verb: 'I ship on', items: ['PostgreSQL', 'MongoDB', 'Redis', 'Docker', 'AWS', 'GitHub Actions', 'Git', 'BullMQ'], proof: 'At Where’s Religion? I migrated MongoDB with no downtime.' },
  { verb: 'I explore AI with', items: ['LangChain', 'pgvector', 'tree-sitter', 'ts-morph', 'Claude Code', 'Cursor'], proof: 'At Headstarter I built pipelines that read documents.' },
];

export default function Toolkit() {
  return (
    <section id="stack" className="ty-section">
      <h2 className="ty-title">What I use</h2>
      {TOOLS.map(t => (
        <div key={t.verb} className="ty-tools">
          <h3>{t.verb}</h3>
          <div>
            <ul>{t.items.map(i => <li key={i}>{i}</li>)}</ul>
            <p>{t.proof}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
