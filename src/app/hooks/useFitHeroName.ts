'use client';

import { useLayoutEffect, type RefObject } from 'react';

/**
 * Fits HASHIR. to the page: the ink of the H and of the full stop land on the same lines as
 * everything else on the page. Also tells the figures on top of the letters where to stand.
 */
export function useFitHeroName(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const pen = document.createElement('canvas').getContext('2d');

    const fit = () => {
      const letters = el.firstChild;
      const dot = el.querySelector('span');
      if (!pen || !dot || letters?.nodeType !== Node.TEXT_NODE) return;
      const root = document.documentElement;
      const css = getComputedStyle(root);
      const pad = parseFloat(css.getPropertyValue('--pad')) || 28;

      el.style.transform = 'none';
      el.style.fontSize = '100px';
      const range = document.createRange();
      const letter = (i: number) => {
        range.setStart(letters, i);
        range.setEnd(letters, i + 1);
        return range.getBoundingClientRect();
      };
      pen.font = `900 100px ${getComputedStyle(el).fontFamily}`;
      const h = pen.measureText('H');
      const inkLeft = letter(0).left - h.actualBoundingBoxLeft;
      const inkRight = dot.getBoundingClientRect().left + pen.measureText('.').actualBoundingBoxRight;
      const width = root.clientWidth;
      if (inkRight <= inkLeft) return;

      const scale = (width - pad * 2) / (inkRight - inkLeft);
      const size = 100 * scale;
      // Where the baseline sits inside the short line box
      const below = (0.41 - (h.fontBoundingBoxAscent - h.fontBoundingBoxDescent) / 200) * size;
      const middle = (i: number) => {
        const m = pen.measureText('HASHIR'[i]);
        return pad + (letter(i).left - inkLeft + (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2) * scale;
      };
      const set = (name: string, px: number) => root.style.setProperty(name, `${px.toFixed(2)}px`);
      set('--cast-h', middle(3));
      set('--cast-i', middle(4));
      set('--cast-to', width - pad - (letter(2).right - inkLeft) * scale);
      set('--caps', h.actualBoundingBoxAscent * scale);
      set('--h-ink', (h.actualBoundingBoxRight + h.actualBoundingBoxLeft) * scale);
      set('--br-hero-name-shift', pad - (inkLeft - el.getBoundingClientRect().left) * scale);
      set('--br-hero-name-size', size);
      set('--br-hero-name-drop', pad - below);
      el.style.fontSize = '';
      el.style.transform = '';
    };

    const watch = new ResizeObserver(fit);
    watch.observe(el.parentElement ?? el);
    void document.fonts?.ready.then(fit);
    fit();
    return () => watch.disconnect();
  }, [ref]);
}
