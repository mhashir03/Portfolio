export type Mood = 'sly' | 'happy' | 'sad' | 'asleep';

const MOUTH: Record<Mood, string> = {
  sly: 'M120 221q34 17 62-10',
  happy: 'M108 212q42 40 84 0',
  sad: 'M122 228q28-24 56 0',
  asleep: 'M128 214q22 12 44 0',
};

/** Tattle's clock. `look` moves the pupils, from -1 to 1 each way. */
export default function TattleClock({ mood = 'sly', look = [0.6, 0.1], ringing = false }: { mood?: Mood; look?: [number, number]; ringing?: boolean }) {
  const [x, y] = [look[0] * 13, look[1] * 18];
  return (
    <svg className={`tt-clock${ringing ? ' tt-clock--ringing' : ''}`} viewBox="28 0 244 306" aria-hidden="true">
      <path d="M86 262 64 294M214 262l22 32M150 56V24" stroke="#1d1512" strokeWidth="19" strokeLinecap="round" />
      <path d="M42 100a52 52 0 0 1 87-59zM258 100a52 52 0 0 0-87-59z" fill="#1d1512" />
      <path d="M58 76q8-22 30-28" fill="none" stroke="#8b8078" strokeWidth="6" strokeLinecap="round" />
      <circle cx="150" cy="20" r="17" fill="#1d1512" />
      <circle cx="150" cy="168" r="114" fill="#1d1512" />
      <circle cx="150" cy="168" r="94" fill="#fff" />
      <path d="M160 74.500a94 94 0 0 1 0 187q92-94 0-187z" fill="#ffd8ce" />
      <path d="M150 86v13M150 237v13M68 168h13M219 168h13" stroke="#1d1512" strokeWidth="9" strokeLinecap="round" />
      {mood === 'asleep' ? (
        <path d="M84 158h48M168 158h48" stroke="#1d1512" strokeWidth="10" strokeLinecap="round" />
      ) : (
        <>
          <g fill="#fff" stroke="#1d1512" strokeWidth="9">
            <ellipse cx="111" cy="152" rx="33" ry="38" />
            <ellipse cx="189" cy="152" rx="33" ry="38" />
          </g>
          <g className="tt-pupils" style={{ transform: `translate(${x}px, ${y}px)` }}>
            <g fill="#1d1512"><circle cx="111" cy="152" r="16" /><circle cx="189" cy="152" r="16" /></g>
            <g fill="#fff"><circle cx="116" cy="146" r="5.500" /><circle cx="194" cy="146" r="5.500" /></g>
          </g>
        </>
      )}
      <path d={MOUTH[mood]} fill="none" stroke="#1d1512" strokeWidth="10" strokeLinecap="round" />
    </svg>
  );
}
