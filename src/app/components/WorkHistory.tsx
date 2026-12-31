const ROLES = [
  { org: 'Leidos', role: 'Software Engineer', when: 'Aug 2026 to now', story: 'My job right now. Ask me about it.' },
  { org: 'The Health App', role: 'Software Developer', when: 'Jan to May 2026', story: 'Three of us built tools that help patients understand their health. I shipped tested features that work in several languages.' },
  { org: 'Saint Louis University', role: 'Teaching Assistant, Operating Systems', when: 'Aug to Dec 2025', story: 'I held weekly office hours for 28 students and graded over 500 labs and assignments in C.' },
  { org: 'Where’s Religion?', role: 'Software Developer', when: 'Aug to Dec 2025', story: 'I built cross-platform features for more than 1,000 people, set up CI/CD, and migrated MongoDB with no downtime.' },
  { org: 'Headstarter', role: 'Software Engineer Fellow', when: 'Jun to Aug 2025', story: 'I built AI software for healthcare and real estate startups: pipelines that read documents, and recommendation systems serving over a million people.' },
];

export default function WorkHistory() {
  return (
    <section id="experience" className="ty-section">
      <h2 className="ty-title">Where I’ve worked</h2>
      <div className="ty-roles">
        {ROLES.map(r => (
          <article key={r.org} className="ty-role">
            <h3>{r.org}</h3>
            <div>
              <p>{r.role}<span>{r.when}</span></p>
              <p>{r.story}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
