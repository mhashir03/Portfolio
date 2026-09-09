'use client';

import React, { useEffect, useState } from 'react';
import SpotifyBrutalist from './SpotifyBrutalist';

const QUOTES = [
  {
    text: 'Talk is cheap. Show me the code.',
    author: 'Linus Torvalds',
    role: 'Creator of Linux',
  },
  {
    text: 'The most damaging phrase in the language is: "It\'s always been done that way."',
    author: 'Grace Hopper',
    role: 'COBOL pioneer',
  },
  {
    text: 'The best way to predict the future is to invent it.',
    author: 'Alan Kay',
    role: 'OOP pioneer, Xerox PARC',
  },
  {
    text: 'Simplicity is a great virtue but it requires hard work to achieve it.',
    author: 'Edsger W. Dijkstra',
    role: 'Turing Award winner',
  },
  {
    text: 'Everybody should learn to program a computer, because it teaches you how to think.',
    author: 'Steve Jobs',
    role: 'Co-founder of Apple',
  },
  {
    text: 'The computer was born to solve problems that did not exist before.',
    author: 'Bill Gates',
    role: 'Co-founder of Microsoft',
  },
  {
    text: 'Move fast and break things.',
    author: 'Mark Zuckerberg',
    role: 'Co-founder of Meta',
  },
  {
    text: 'Programs must be written for people to read, and only incidentally for machines to execute.',
    author: 'Harold Abelson',
    role: 'Author of SICP',
  },
  {
    text: 'The only way to go fast is to go well.',
    author: 'Robert C. Martin',
    role: 'Author of Clean Code',
  },
  {
    text: 'Controlling complexity is the essence of computer programming.',
    author: 'Brian Kernighan',
    role: 'Unix, Bell Labs',
  },
  {
    text: 'Premature optimization is the root of all evil.',
    author: 'Donald Knuth',
    role: 'Creator of TeX',
  },
  {
    text: 'When something is important enough, you do it even if the odds are not in your favor.',
    author: 'Elon Musk',
    role: 'Founder of SpaceX',
  },
  {
    text: 'I am not a great programmer; I am just a good programmer with great habits.',
    author: 'Kent Beck',
    role: 'Creator of TDD',
  },
  {
    text: 'Any fool can write code a computer understands. Good programmers write code humans understand.',
    author: 'Martin Fowler',
    role: 'Refactoring author, ThoughtWorks',
  },
  {
    text: 'The best code is no code at all.',
    author: 'Jeff Atwood',
    role: 'Co-founder of Stack Overflow',
  },
];

export default function OffHours() {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setQuoteIdx(i => (i + 1) % QUOTES.length);
        setVisible(true);
      }, 220);
    }, 8000);

    return () => clearInterval(timer);
  }, []);

  const q = QUOTES[quoteIdx];

  return (
    <section id="about" className="br-section">
      <div className="br-section-inner">
        <div className="br-section-label">
          <span className="br-section-num">03</span>
        </div>

        <h2 className="br-section-title">About.</h2>

        <p style={{ fontSize: 18, lineHeight: 1.7, color: 'var(--br-ink2)', margin: '0 0 40px', maxWidth: 520 }}>
          I&rsquo;m either playing pickleball or at the gym. I also love to go on walks around new parks and trails whilst listening to music.
        </p>

        <div style={{ opacity: visible ? 1 : 0, transition: 'opacity .22s' }}>
          <p className="br-quote">&ldquo;{q.text}&rdquo;</p>
          <p className="br-quote-attr">{q.author} — {q.role}</p>
        </div>

        <SpotifyBrutalist />
      </div>
    </section>
  );
}
