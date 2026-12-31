// Places on the body someone can point to. Positions match the figure made by scripts/build-body.mjs:
// x is across (their left is positive), y is up from the floor, z is towards the front.
export type Area = { id: string; label: string; at: [number, number, number]; words: RegExp };

const single = (id: string, label: string, at: Area['at'], words: RegExp): Area => ({ id, label, at, words });
const pair = (id: string, label: string, [x, y, z]: Area['at'], words: RegExp): Area[] => [
  { id: `right-${id}`, label: `Right ${label}`, at: [-x, y, z], words },
  { id: `left-${id}`, label: `Left ${label}`, at: [x, y, z], words },
];

export const AREAS: Area[] = [
  single('head', 'Head', [0, 1.735, 0.02], /\b(?:head(?:ache)?|forehead|migraine|temples?|dizzy|dizziness)\b/),
  single('face', 'Face', [0, 1.645, 0.085], /\b(?:face|eyes?|nose|cheeks?|jaw|mouth|tooth|teeth|ears?|earache|sinus(?:es)?)\b/),
  single('throat', 'Throat', [0, 1.5, 0.045], /\b(?:throat|swallow(?:ing)?|voice)\b/),
  single('chest', 'Chest', [0, 1.33, 0.095], /\b(?:chest|heart|breasts?|ribs?|lungs?|breath(?:e|ing)?|cough(?:ing)?)\b/),
  single('stomach', 'Stomach', [0, 1.13, 0.085], /\b(?:stomach|tummy|belly|abdomen|abdominal|nausea|nauseous|gut)\b/),
  single('pelvis', 'Pelvis', [0, 0.965, 0.09], /\b(?:pelvis|pelvic|groin|bladder|pee(?:ing)?)\b/),
  single('neck', 'Back of neck', [0, 1.48, -0.07], /\bneck\b/),
  single('upper-back', 'Upper back', [0, 1.33, -0.095], /\b(?:upper back|shoulder blades?)\b/),
  single('lower-back', 'Lower back', [0, 1.07, -0.08], /\b(?:lower back|my back|back ?ache|back pain|spine|tailbone)\b/),
  ...pair('shoulder', 'shoulder', [0.175, 1.42, 0.0], /\bshoulders?\b(?! blade)/),
  ...pair('elbow', 'elbow', [0.268, 1.11, 0.02], /\b(?:elbows?|upper arms?|forearms?|arms?)\b/),
  ...pair('hand', 'hand', [0.375, 0.8, 0.055], /\b(?:(?:my|a|each|both|left|right|the back of my) hands?|wrists?|fingers?|thumbs?|knuckles?)\b/),
  ...pair('hip', 'hip', [0.14, 0.95, 0.03], /\bhips?\b/),
  ...pair('thigh', 'thigh', [0.1, 0.72, 0.075], /\b(?:thighs?|hamstrings?|quads?|legs?)\b/),
  ...pair('knee', 'knee', [0.106, 0.515, 0.05], /\bknees?\b/),
  ...pair('shin', 'shin', [0.112, 0.32, 0.03], /\b(?:shins?|cal(?:f|ves))\b/),
  ...pair('foot', 'foot', [0.128, 0.05, 0.08], /\b(?:foot|feet|ankles?|heels?|toes?)\b/),
];

export const areaById = (id: string) => AREAS.find((area) => area.id === id);

/** Finds the places someone mentions, so the figure can light up while they talk or type. */
export function areasIn(text: string): string[] {
  const said = text.toLowerCase();
  return AREAS.filter(({ id, words }) => {
    const match = words.exec(said);
    if (!match) return false;
    const side = /^(left|right)-/.exec(id)?.[1];
    if (!side) return true;
    // Look at the few words just before the body part to tell which side they mean.
    const near = said.slice(Math.max(0, match.index - 24), match.index + match[0].length);
    if (/\bboth\b/.test(near)) return true;
    const named = [...near.matchAll(/\b(left|right)\b/g)].pop()?.[1];
    return side === (named ?? 'right');
  }).map((area) => area.id);
}
