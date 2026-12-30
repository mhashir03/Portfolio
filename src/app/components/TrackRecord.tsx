'use client';

import React from 'react';

const EXPERIENCES = [
  {
    timeframe: 'Aug 2026 to now',
    org: 'Leidos',
    role: 'Software Engineer',
    impact: '',
  },
  {
    timeframe: 'Jan to May 2026',
    org: 'The Health App',
    role: 'Software Developer',
    impact: 'Shipped tested, multilingual health platform features as part of a 3-person Agile team building tools to help patients understand their health.',
  },
  {
    timeframe: 'Aug to Dec 2025',
    org: 'Saint Louis University',
    role: 'Teaching Assistant, Operating Systems',
    impact: 'Supported 28 students through weekly office hours while grading 500+ Operating Systems labs and assignments in C.',
  },
  {
    timeframe: 'Aug to Dec 2025',
    org: "Where's Religion?",
    role: 'Software Developer',
    impact: 'Delivered cross-platform features for 1,000+ users and production infrastructure including CI/CD and a zero-downtime MongoDB migration.',
  },
  {
    timeframe: 'Jun to Aug 2025',
    org: 'Headstarter',
    role: 'Software Engineer Fellow',
    impact: 'Built production AI software for healthcare and real estate startups, including OCR/NLP pipelines and recommendation systems serving 1M+ users.',
  },
];

export default function TrackRecord() {
  return (
    <section id="experience" className="br-section">
      <div className="br-section-inner">
        <h2 className="br-section-title">Experience</h2>

        {EXPERIENCES.map((ex) => (
          <div key={ex.org + ex.timeframe} className="br-exp-row">
            <div>
              <p className="br-exp-org">{ex.org}</p>
              <p className="br-exp-role">{ex.role}</p>
              <p className="br-exp-time">{ex.timeframe}</p>
            </div>
            {ex.impact && <p className="br-exp-impact">{ex.impact}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
