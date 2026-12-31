import React from 'react';

const TOOLS = [
  { verb: 'I write', items: ['Python', 'TypeScript', 'JavaScript', 'Java', 'Swift', 'C/C++', 'SQL'] },
  { verb: 'I build with', items: ['Next.js', 'Node.js', 'Vue', 'React', 'React Native', 'SwiftUI', 'FastAPI'] },
  { verb: 'I ship on', items: ['PostgreSQL', 'MongoDB', 'Redis', 'Docker', 'AWS', 'Cloudflare Workers', 'GitHub Actions', 'Git'] },
  { verb: 'I work in', items: ['Cursor', 'Claude Code', 'Claude Skills', 'GitLab', 'Jira', 'Confluence'] },
  { verb: 'I explore AI with', items: ['MCP', 'RAG', 'Agentic workflows', 'Context engineering', 'Agent skills', 'OpenCV', 'OCR'] },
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
