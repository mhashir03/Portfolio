'use client';

import React, { useState } from 'react';
import KiraFigure from './KiraFigure';
import { areaById, areasIn } from './kiraAreas';
import { findRedFlag } from './kiraRedFlags';

type Answer = { say: string; why: string; urgent?: boolean };

const JOINT: Answer = { say: 'See an orthopedist this week.', why: 'They treat joints, and can tell a strain from a tear.' };
const MUSCLE: Answer = { say: 'See a sports medicine doctor this week.', why: 'They treat muscle and tendon pain without surgery.' };
const BACK: Answer = { say: 'See a primary care doctor this week.', why: 'Most neck and back pain can be handled in one visit.' };
const URGENT = 'Kira checks for emergencies itself, before the AI answers.';

/* Sample answers. In the app they come from Gemini. */
const ANSWERS: Record<string, Answer> = {
  head: { say: 'See a primary care doctor this week.', why: 'They check the common causes of headaches first.' },
  face: { say: 'See a primary care doctor this week.', why: 'They can send you on to an eye, ear or dental specialist.' },
  throat: { say: 'See a primary care doctor this week.', why: 'A sore throat can usually be tested in one visit.' },
  chest: { say: 'If it’s pain or pressure, call 911 now.', why: URGENT, urgent: true },
  stomach: { say: 'See a primary care doctor this week.', why: 'They can rule out the common causes in one visit.' },
  pelvis: { say: 'See a primary care doctor this week.', why: 'They can test for an infection right away.' },
  neck: BACK, 'upper-back': BACK, 'lower-back': BACK,
  shoulder: JOINT, elbow: JOINT, hip: JOINT, knee: JOINT,
  hand: { say: 'See a hand specialist this week.', why: 'They treat fingers, wrists and the nerves that run through them.' },
  thigh: MUSCLE, shin: MUSCLE,
  foot: { say: 'See a podiatrist this week.', why: 'They treat feet and ankles, from sprains to heel pain.' },
};

/** Kira's figure, working: tap it or describe it, and it answers with a sample. */
export default function KiraDemo() {
  const [text, setText] = useState('');
  const [tapped, setTapped] = useState<string | null>(null);
  const [back, setBack] = useState(false);

  const lit = tapped ? [tapped] : areasIn(text);
  const flag = tapped ? null : findRedFlag(text);
  const answer: Answer | null =
    flag?.kind === 'crisis' ? { say: 'Call or text 988 now. You don’t have to do this alone.', why: 'It’s free, private and open all day and night in the US.', urgent: true }
      : flag ? { say: 'Call 911 or go to an emergency room now.', why: URGENT, urgent: true }
        : lit.length ? ANSWERS[lit[0].replace(/^(left|right)-/, '')] : null;

  return (
    <div className="demo ki" role="group" aria-label="Kira, a working sample">
      <p className="ki-title">Where does it hurt?</p>
      <div className="ki-body">
        <KiraFigure lit={lit} back={back} onToggle={id => { setText(''); setTapped(t => (t === id ? null : id)); }} />
        <button type="button" className="ki-turn" onClick={() => setBack(b => !b)}>Turn around</button>
      </div>
      <div className="ki-card">
        <input
          value={tapped ? `My ${areaById(tapped)!.label.toLowerCase()} hurts` : text}
          onChange={e => { setTapped(null); setText(e.target.value); }}
          maxLength={90}
          placeholder="Tap the figure, or type here"
          aria-label="Describe what hurts"
        />
        <div className="ki-answer" data-urgent={answer?.urgent || undefined} aria-live="polite">
          {answer ? <><p>{answer.say}</p><p>{answer.why}</p></> : <p className="ki-quiet">Kira tells you which doctor to see, and how soon.</p>}
        </div>
      </div>
      <p className="ki-quiet ki-note">Sample answers, not medical advice.</p>
    </div>
  );
}
