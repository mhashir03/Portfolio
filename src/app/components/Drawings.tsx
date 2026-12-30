'use client';

import React, { useRef, useState } from 'react';

/** `files` are the pictures in public/art, in name order. */
export default function Drawings({ files }: { files: string[] }) {
  const viewer = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState(0);
  if (!files.length) return null;

  const go = (step: number) => setAt(i => (i + step + files.length) % files.length);

  return (
    <section id="art" className="ty-section ty-art">
      <h2 className="ty-title">Portraits in charcoal</h2>
      <ul className="ty-wall">
        {files.map((f, i) => (
          <li key={f}>
            <button type="button" onClick={() => { setAt(i); viewer.current?.showModal(); }} aria-label={`Look closer at portrait ${i + 1}`}>
              <img src={`/art/${f}`} alt={`Charcoal portrait ${i + 1}, drawn by Hashir`} loading="lazy" draggable={false} />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={viewer}
        className="ty-viewer"
        aria-label="Charcoal portraits"
        onClick={e => { if (!(e.target as HTMLElement).closest('button, img')) viewer.current?.close(); }}
        onKeyDown={e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}
      >
        <img src={`/art/${files[at]}`} alt={`Charcoal portrait ${at + 1}, drawn by Hashir`} />
        <div>
          <span aria-live="polite">{at + 1} of {files.length}</span>
          {files.length > 1 && <><button type="button" onClick={() => go(-1)}>Previous</button><button type="button" onClick={() => go(1)}>Next</button></>}
          <button type="button" onClick={() => viewer.current?.close()}>Close</button>
        </div>
      </dialog>
    </section>
  );
}
