'use client';

import React, { useEffect, useState } from 'react';

function buildEmail(): string {
  const local = String.fromCharCode(109, 104, 97, 115, 104, 105, 114, 48, 51, 49, 56);
  const domain = String.fromCharCode(103, 109, 97, 105, 108, 46, 99, 111, 109);
  return `${local}${String.fromCharCode(64)}${domain}`;
}

const MAIL_SUBJECT = 'Hey, I want to connect and do something with you';
const MAIL_BODY = `Hi Hashir,

I came across your work and would love to connect. I have something in mind and think you'd be a great person to collaborate with.

Looking forward to hearing from you.`;

function buildMailto(email: string): string {
  return `mailto:${email}?subject=${encodeURIComponent(MAIL_SUBJECT)}&body=${encodeURIComponent(MAIL_BODY)}`;
}

export default function ContactBrutalist() {
  const [email, setEmail] = useState<{ local: string; host: string; tld: string } | null>(null);

  useEffect(() => {
    const full = buildEmail();
    const [local, domain] = full.split(String.fromCharCode(64));
    const [host, tld] = domain.split('.');
    setEmail({ local, host, tld });
  }, []);

  function openMail() {
    window.location.href = buildMailto(buildEmail());
  }

  return (
    <section id="contact" className="br-section" style={{ paddingBottom: 120 }}>
      <div className="br-section-inner">
        <div className="br-section-label">
          <span className="br-section-num">05</span>
        </div>

        <h2 className="br-section-title">Contact.</h2>

        {email ? (
          <button
            type="button"
            className="br-text-cta"
            onClick={openMail}
            aria-label="Open a draft email to Hashir"
            style={{ fontSize: 'clamp(15px, 2vw, 22px)', marginBottom: 28, display: 'block', overflowWrap: 'anywhere', maxWidth: '100%', textAlign: 'left' }}
          >
            <span>{email.local}</span>
            <span aria-hidden="true">[@]</span>
            <span>{email.host}</span>
            <span aria-hidden="true"> dot </span>
            <span>{email.tld}</span>
          </button>
        ) : (
          <span
            className="br-text-cta"
            aria-hidden="true"
            style={{ fontSize: 'clamp(15px, 2vw, 22px)', marginBottom: 28, display: 'block', color: 'var(--br-ink3)' }}
          >
            ················
          </span>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 22px' }}>
          <a className="br-text-cta" href="https://www.linkedin.com/in/mhashir03/" target="_blank" rel="noopener noreferrer">
            LinkedIn ↗
          </a>
          <a className="br-text-cta" href="https://github.com/mhashir03" target="_blank" rel="noopener noreferrer">
            GitHub ↗
          </a>
          <a className="br-text-cta" href="/Muhammad_Hashir_Resume.pdf" download="Muhammad_Hashir_Resume.pdf">
            Resume ↓
          </a>
        </div>
      </div>
    </section>
  );
}
