import { useEffect, useState, type RefObject } from 'react';

/** True while at least half of the element is on screen. With `once`, it stays true after the first time. */
export function useOnScreen(ref: RefObject<Element | null>, threshold = 0.5, once = false) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const watch = new IntersectionObserver(([entry]) => {
      setOn(entry.isIntersecting);
      if (once && entry.isIntersecting) watch.disconnect();
    }, { threshold });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [ref, threshold, once]);
  return on;
}
