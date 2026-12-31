'use client';
import { useEffect, useRef, useState } from 'react';
import { AREAS, areaById } from './kiraAreas';

const MIST = [94, 82, 122];
const HEAT = [236, 78, 62];
const REACH = 0.075; // how far the warmth spreads, in metres on the figure
const TURN = 0.32; // resting angle, so the figure looks solid rather than flat

type Props = {
  lit: string[];
  onToggle?: (id: string) => void;
  /** Moves in close on the lit area. */
  close?: boolean;
  back: boolean;
  /** Follows the pointer a little, for the small figure at the top of the page. */
  turn?: number;
};

/** A figure made of dots. Tap where it hurts, drag to turn it. */
export default function KiraFigure({ lit, onToggle, close = false, back, turn = 0 }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const spots = useRef(new Map<string, HTMLElement>());
  const wake = useRef(() => {});
  const goal = useRef({ lit, close, turn: TURN });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const now = goal.current;
    now.lit = lit;
    now.close = close;
    wake.current();
  }, [lit, close]);

  // The labels are new elements after every change, so put them back in place.
  useEffect(() => wake.current());

  useEffect(() => {
    goal.current.turn = (back ? Math.PI : 0) + TURN + turn;
    wake.current();
  }, [back, turn]);

  useEffect(() => {
    const surface = canvas.current!;
    const pen = surface.getContext('2d')!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const view = { turn: goal.current.turn, zoom: 1, x: 0, y: 0.9 };
    const heat = new Map<string, number>();
    let points: Int16Array | null = null;
    let width = 0;
    let height = 0;
    let frame = 0;
    let gone = false;

    function draw() {
      frame = 0;
      const { lit, close, turn } = goal.current;
      const target = close && lit.length ? areaById(lit[0]) : undefined;
      const base = Math.min(height / 1.92, width / 0.95);
      const wide = target ? 2.1 : 1;
      let moving = false;
      const ease = (from: number, to: number, speed = 0.11) => {
        if (still || Math.abs(to - from) < 0.0008) return to;
        moving = true;
        return from + (to - from) * speed;
      };
      view.turn = ease(view.turn, turn);
      view.zoom = ease(view.zoom, wide, 0.08);
      const cos = Math.cos(view.turn);
      const sin = Math.sin(view.turn);
      view.x = ease(view.x, target ? target.at[0] * Math.cos(turn) + target.at[2] * Math.sin(turn) : 0, 0.08);
      view.y = ease(view.y, target ? target.at[1] : 0.895, 0.08);
      for (const { id } of AREAS) {
        const warmth = ease(heat.get(id) ?? 0, lit.includes(id) ? 1 : 0, 0.1);
        if (warmth > 0.002) heat.set(id, warmth);
        else heat.delete(id);
      }

      const scale = base * view.zoom;
      const place = (x: number, y: number, z: number) => [width / 2 + (x * cos + z * sin - view.x) * scale, height / 2 - (y - view.y) * scale];
      const ratio = surface.width / width;
      pen.setTransform(ratio, 0, 0, ratio, 0, 0);
      pen.clearRect(0, 0, width, height);
      if (points) {
        const hot = [...heat].map(([id, warmth]) => ({ at: areaById(id)!.at, warmth }));
        // Group dots by look so the pen changes colour a few dozen times instead of thousands.
        const groups = new Map<number, number[]>();
        for (let i = 0; i < points.length; i += 6) {
          const nz = (-points[i + 3] * sin + points[i + 5] * cos) / 16000;
          if (nz < -0.05) continue;
          const x = points[i] / 16000;
          const y = points[i + 1] / 16000;
          const z = points[i + 2] / 16000;
          let warm = 0;
          for (const { at, warmth } of hot) {
            const d = ((x - at[0]) ** 2 + (y - at[1]) ** 2 + (z - at[2]) ** 2) / (REACH * REACH);
            if (d < 6) warm = Math.max(warm, Math.exp(-d) * warmth);
          }
          const edge = (1 - Math.max(nz, 0)) ** 1.7;
          const key = Math.round(warm * 9) * 10 + Math.round(edge * 9);
          const [px, py] = place(x, y, z);
          if (px < -4 || py < -4 || px > width + 4 || py > height + 4) continue;
          const group = groups.get(key);
          if (group) group.push(px, py);
          else groups.set(key, [px, py]);
        }
        const grain = Math.max(0.95, Math.min(2.6, scale / 175));
        for (const [key, dots] of [...groups].sort((a, b) => a[0] - b[0])) {
          const warm = Math.floor(key / 10) / 9;
          const edge = (key % 10) / 9;
          const mix = Math.min(1, warm * 1.9);
          const colour = MIST.map((c, i) => Math.round(c + (HEAT[i] - c) * mix));
          pen.fillStyle = `rgba(${colour}, ${Math.min(1, 0.32 + edge * 0.6 + warm * 0.75)})`;
          const r = grain * (0.62 + warm * 0.85);
          pen.beginPath();
          for (let i = 0; i < dots.length; i += 2) {
            pen.moveTo(dots[i] + r, dots[i + 1]);
            pen.arc(dots[i], dots[i + 1], r, 0, 6.283);
          }
          pen.fill();
        }
      }
      for (const { id, at } of AREAS) {
        const spot = spots.current.get(id);
        if (!spot) continue;
        const [px, py] = place(...at);
        // Arms and legs can be reached from either side. The rest hides when it's facing away.
        const front = at[0] !== 0 || at[2] * cos > -0.03;
        spot.style.transform = `translate(${px}px, ${py}px)`;
        spot.style.visibility = front ? 'visible' : 'hidden';
      }
      if (moving) wake.current();
    }

    wake.current = () => {
      if (!frame && !gone) frame = requestAnimationFrame(draw);
    };
    const watch = new ResizeObserver(() => {
      width = wrap.current!.clientWidth;
      height = wrap.current!.clientHeight;
      const ratio = Math.min(devicePixelRatio, 2);
      surface.width = width * ratio;
      surface.height = height * ratio;
      wake.current();
    });
    watch.observe(wrap.current!);
    import('./kiraBody')
      .then(({ default: text }) => {
        points = new Int16Array(Uint8Array.from(atob(text), c => c.charCodeAt(0)).buffer);
        wake.current();
      })
      .catch(() => setFailed(true));
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      watch.disconnect();
    };
  }, []);

  function drag(event: React.PointerEvent) {
    if (event.button !== 0 || close || !onToggle) return;
    const from = event.clientX;
    const start = goal.current.turn;
    const move = (e: PointerEvent) => {
      goal.current.turn = start + (e.clientX - from) / 130;
      wake.current();
    };
    const end = () => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', end);
      removeEventListener('pointercancel', end);
    };
    addEventListener('pointermove', move);
    addEventListener('pointerup', end);
    addEventListener('pointercancel', end);
  }

  return (
    <div className="ki-figure" ref={wrap} onPointerDown={drag} data-failed={failed || undefined}>
      <canvas ref={canvas} aria-hidden="true" />
      <div role={onToggle ? 'group' : undefined} aria-label={onToggle ? 'Where it hurts' : undefined}>
        {AREAS.map(({ id, label, at }) => {
          const on = lit.includes(id);
          const flip = at[0] < 0 !== back;
          const ref = (el: HTMLElement | null) => {
            if (el) spots.current.set(id, el);
            else spots.current.delete(id);
          };
          if (!onToggle) return on ? <span key={id} ref={ref} className="ki-spot" data-on data-flip={flip || undefined}><i>{label}</i></span> : null;
          return (
            <button key={id} ref={ref} type="button" className="ki-spot" data-on={on || undefined} data-flip={flip || undefined} aria-pressed={on} aria-label={label} onClick={() => onToggle(id)}>
              <i aria-hidden="true">{label}</i>
            </button>
          );
        })}
      </div>
    </div>
  );
}
