// Months are counted from June 2025, the first one on the timeline.
export const FIRST = { year: 2025, month: 5 };

export type Role = { org: string; role: string; when: string; impact: string; from: number; to: number | null };

export const ROLES: Role[] = [
  { org: 'Leidos', role: 'Software Engineer', when: 'Aug 2026 to now', impact: '', from: 14, to: null },
  { org: 'The Health App', role: 'Software Developer', when: 'Jan to May 2026', impact: 'Shipped tested, multilingual health platform features as part of a 3-person Agile team building tools to help patients understand their health.', from: 7, to: 11 },
  { org: 'Saint Louis University', role: 'Teaching Assistant, Operating Systems', when: 'Aug to Dec 2025', impact: 'Supported 28 students through weekly office hours while grading 500+ Operating Systems labs and assignments in C.', from: 2, to: 6 },
  { org: 'Where’s Religion?', role: 'Software Developer', when: 'Aug to Dec 2025', impact: 'Delivered cross-platform features for 1,000+ users and production infrastructure including CI/CD and a zero-downtime MongoDB migration.', from: 2, to: 6 },
  { org: 'Headstarter', role: 'Software Engineer Fellow', when: 'Jun to Aug 2025', impact: 'Built production AI software for healthcare and real estate startups, including OCR/NLP pipelines and recommendation systems serving 1M+ users.', from: 0, to: 2 },
];

export const ABOUT = 'I’m either playing pickleball or at the gym. I also love to go on walks around new parks and trails whilst listening to music.';

export const STACK: { label: string; items: string[] }[] = [
  { label: 'Languages', items: ['TypeScript', 'Python', 'JavaScript', 'Java', 'C/C++', 'SQL'] },
  { label: 'Frameworks', items: ['Next.js', 'React', 'React Native', 'Spring Boot', 'Tailwind CSS', 'REST APIs'] },
  { label: 'Infrastructure', items: ['PostgreSQL', 'MongoDB', 'Redis', 'Docker', 'AWS', 'GitHub Actions', 'Git', 'BullMQ'] },
  { label: 'AI and tools', items: ['LangChain', 'tree-sitter', 'ts-morph', 'pgvector', 'Cursor', 'Claude Code', 'Trello'] },
];
