'use client';

import React, { useEffect, useState } from 'react';

const SUBJECT = 'Hey Hashir';

/* The address is put together in the browser, so it never sits in the page source. */
function buildEmail() {
  const local = String.fromCharCode(109, 104, 97, 115, 104, 105, 114, 48, 51, 49, 56);
  const domain = String.fromCharCode(103, 109, 97, 105, 108, 46, 99, 111, 109);
  return `${local}${String.fromCharCode(64)}${domain}`;
}

export default function SayHello() {
  const [email, setEmail] = useState('');
  const [time, setTime] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setEmail(buildEmail());
    const tick = () => setTime(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit' }).format(new Date()).toLowerCase());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  return (
    <section id="contact" className="ty-section ty-contact">
      <p className="ty-now">{time ? `It’s ${time} here in St. Louis. Write any time.` : 'Write any time.'}</p>
      <button type="button" className="ty-hello" onClick={() => { window.location.href = `mailto:${email}?subject=${encodeURIComponent(SUBJECT)}`; }}>Say hello</button>
      <div className="ty-reach">
        <button type="button" onClick={() => navigator.clipboard?.writeText(email).then(() => setCopied(true), () => { /* the address is still on screen */ })}>
          <span aria-live="polite">{copied ? 'Copied' : email || ' '}</span>
        </button>
        <a href="https://www.linkedin.com/in/mhashir03/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
        <a href="https://github.com/mhashir03" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        <a href="/Muhammad_Hashir_Resume.pdf" download>Resume</a>
      </div>
    </section>
  );
}
