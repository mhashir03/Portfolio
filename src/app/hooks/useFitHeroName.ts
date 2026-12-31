'use client';

import { useLayoutEffect, type RefObject } from 'react';

function letterBox(el: HTMLElement, from: number, to: number) {
  const node = el.firstChild;
  if (!node || node.nodeType !== Node.TEXT_NODE) return null;
  const range = document.createRange();
  range.setStart(node, from);
  range.setEnd(node, to);
  return range.getBoundingClientRect();
}

/** Scale a big line (HASHIR. or Say hello.) so its first letter and its period sit equally far from each edge.
    The hero shares its size with the page, because the text above it is placed from it. */
export function useFitHeroName(ref: RefObject<HTMLElement | null>, share = true) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const fit = () => {
      const period = el.querySelector('span');
      if (!period || !el.firstChild) return;

      const pad =
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue('--br-hero-name-pad'),
        ) || 8;

      el.style.paddingLeft = '0px';
      el.style.paddingRight = '0px';
      el.style.transform = 'none';
      el.style.fontSize = '100px';

      const box = el.getBoundingClientRect();
      const H = letterBox(el, 0, 1);
      const P = period.getBoundingClientRect();
      if (!H || P.width === 0) return;

      const inkW = P.right - H.left;
      if (inkW <= 0) return;

      const size = ((box.width - pad * 2) / inkW) * 100;
      el.style.fontSize = `${size}px`;

      const box2 = el.getBoundingClientRect();
      const H2 = letterBox(el, 0, 1);
      if (!H2) return;

      const shift = box2.left + pad - H2.left;
      el.style.transform = `translateX(${shift}px)`;

      if (!share) return;
      document.documentElement.style.setProperty('--br-hero-name-size', `${size}px`);
      document.documentElement.style.setProperty('--br-hero-name-shift', `${shift}px`);
    };

    const ro = new ResizeObserver(fit);
    const target = el.parentElement ?? el;
    ro.observe(target);
    void document.fonts?.ready.then(fit);
    fit();
    return () => ro.disconnect();
  }, [ref, share]);
}
