// A plain word check that runs before, and regardless of, the AI. It only ever adds a warning.
export type RedFlag = { kind: 'medical' | 'crisis'; phrase: string };

const MEDICAL: [RegExp, string][] = [
  [/\bchest (?:pain|pressure|tightness)|\b(?:pain|pressure|tightness) in (?:my|the) chest/i, 'chest pain'],
  [/\b(?:can'?t|cannot|can not|hard to|struggling to|trouble|difficulty) breath(?:e|ing)|\bshort(?:ness)? of breath/i, 'trouble breathing'],
  [/\b(?:face|mouth) (?:is )?droop|\bslurr(?:ed|ing) (?:my )?(?:speech|words)|\b(?:one side|left side|right side)[^.]{0,30}\b(?:numb|weak)/i, 'signs of a stroke'],
  [/\bcough(?:ing)? (?:up )?blood|\bvomit(?:ing)? blood|\bbleeding (?:that )?won'?t stop/i, 'serious bleeding'],
  [/\b(?:throat|tongue) (?:is )?(?:swelling|swollen|closing)/i, 'a swelling throat or tongue'],
  [/\bworst headache/i, 'a sudden, severe headache'],
  [/\boverdos(?:e|ed|ing)\b/i, 'an overdose'],
];
const CRISIS =
  /\bsuicid|\bkill(?:ing)? myself|\bend(?:ing)? my life|\bwant to die|\bhurt(?:ing)? myself on purpose|\bwant to hurt myself|\bself[- ]harm/i;
const NEGATED = /\b(?:no|not|without|never|don'?t have|haven'?t had|isn'?t)\b(?:\W+\w+){0,2}\W*$/i;

export function findRedFlag(text: string): RedFlag | null {
  text = text.replace(/[’‘]/g, "'");
  if (CRISIS.test(text)) return { kind: 'crisis', phrase: '' };
  for (const [pattern, phrase] of MEDICAL) {
    const match = pattern.exec(text);
    if (match && !NEGATED.test(text.slice(0, match.index))) return { kind: 'medical', phrase };
  }
  return null;
}
