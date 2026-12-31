'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { Atkinson_Hyperlegible_Next, Gabarito, Newsreader } from 'next/font/google';
import KiraDemo from './demos/KiraDemo';
import OzzyDemo from './demos/OzzyDemo';
import TattleDemo from './demos/TattleDemo';

/* Each app keeps its own typeface. They load when the projects come near, not with the page. */
const gabarito = Gabarito({ subsets: ['latin'], variable: '--font-tattle', preload: false });
const newsreader = Newsreader({ subsets: ['latin'], weight: ['300', '400'], variable: '--font-kira', preload: false });
const atkinson = Atkinson_Hyperlegible_Next({ subsets: ['latin'], variable: '--font-ozzy', preload: false });

const DEMOS = { tattle: TattleDemo, kira: KiraDemo, ozzy: OzzyDemo };

export type VisualId = keyof typeof DEMOS;

const NAMES = { tattle: 'Tattle', kira: 'Kira', ozzy: 'Ozzy' };

/** The working app, or the version it replaced. On a phone it opens full screen, so the phone becomes the app. */
export default function ProjectVisual({ id, old }: { id: VisualId; old: boolean }) {
  const Demo = DEMOS[id];
  const full = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <div className={`br-works-stage br-works-stage--${id} ${gabarito.variable} ${newsreader.variable} ${atkinson.variable}`}>
      {old ? (
        <div className="br-phone br-phone--browser">
          <Image src={`/projects/${id}-2025.webp`} width={780} height={1600} alt={`${NAMES[id]} as it looked in 2025`} />
        </div>
      ) : (
        <>
          <Demo />
          <button type="button" className="demo-open" aria-label={`Try ${NAMES[id]}`} onClick={() => { setOpen(true); full.current?.showModal(); }}>
            <span>Tap to try it</span>
          </button>
          <dialog ref={full} className={`demo-full demo-full--${id}`} aria-label={NAMES[id]} onClose={() => setOpen(false)}>
            {open && (
              <>
                <Demo />
                <button type="button" className="demo-close" onClick={() => full.current?.close()}>Close</button>
              </>
            )}
          </dialog>
        </>
      )}
    </div>
  );
}
