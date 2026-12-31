/* Zooms through the hole in a word's first letter ("d" or "D") until only blank paper is left, or back out again. */
const SIZE = 200;

/** Centre and size of the first letter's hole, at SIZE px, measured from the letter's left edge and baseline. */
function findHole(font: string, letter: string) {
  const c = document.createElement('canvas');
  c.width = c.height = SIZE * 1.5;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.font = font;
  g.fillText(letter, 20, SIZE);
  const px = g.getImageData(0, 0, c.width, c.height).data;
  const ink = (x: number, y: number) => px[(y * c.width + x) * 4 + 3] > 128;
  let y = Math.round(SIZE - SIZE * 0.26);
  let a = 0;
  while (a < c.width - 1 && !ink(a, y)) a++;
  while (a < c.width - 1 && ink(a, y)) a++;
  let b = a;
  while (b < c.width - 1 && !ink(b, y)) b++;
  const x = Math.round((a + b) / 2);
  let top = y, bottom = y;
  while (top > 0 && !ink(x, top)) top--;
  while (bottom < c.height - 1 && !ink(x, bottom)) bottom++;
  y = (top + bottom) / 2;
  return { x: x - 20, y: SIZE - y, size: Math.max(8, Math.min(b - a, bottom - top)) };
}

export function zoomThroughWord(word: HTMLElement, layer: HTMLElement, direction: 'in' | 'out') {
  return new Promise<void>(resolve => {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const g = canvas.getContext('2d')!;
    const W = window.innerWidth, H = window.innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;

    const style = getComputedStyle(word);
    const text = word.textContent!.trim();
    const font = `${style.fontWeight} ${SIZE}px ${style.fontFamily}`;
    const px = parseFloat(style.fontSize);
    const box = word.getBoundingClientRect();
    const hole = findHole(font, text[0]);
    const paper = getComputedStyle(document.documentElement).backgroundColor;
    const first = px / SIZE;
    const last = (Math.hypot(W, H) * 1.25) / hole.size;

    g.font = font;
    if ('letterSpacing' in g) g.letterSpacing = `${((parseFloat(style.letterSpacing) || 0) / px) * SIZE}px`;
    const m = g.measureText(text);
    const middle = (box.top + box.bottom) / 2;
    const baseline = middle + ((m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2) * first;
    const from = { x: box.left + hole.x * first, y: baseline - hole.y * first };

    layer.append(canvas);
    const TIME = direction === 'in' ? 1250 : 950;
    const start = performance.now();

    const frame = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / TIME));
      const p = direction === 'in' ? t : 1 - t;
      const e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
      const s = first * (last / first) ** e;
      const x = from.x + (W / 2 - from.x) * e;
      const y = from.y + (H / 2 - from.y) * e;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      g.globalAlpha = Math.min(1, p / 0.4);
      g.fillStyle = paper;
      g.fillRect(0, 0, W, H);
      g.globalAlpha = 1;
      g.fillStyle = style.color;
      g.translate(x, y);
      g.scale(s, s);
      g.fillText(text, -hole.x, hole.y);
      if (t < 1) return void requestAnimationFrame(frame);
      if (direction === 'out') word.style.visibility = '';
      resolve();
      requestAnimationFrame(() => canvas.remove()); // once what is behind it has been painted
    };
    frame(start); // paint before the word is hidden, so nothing blinks
    word.style.visibility = 'hidden';
  });
}
