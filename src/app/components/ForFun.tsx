'use client';

import React, { useRef } from 'react';
import dynamic from 'next/dynamic';
import { useOnScreen } from './demos/useOnScreen';
import TennisGame from './games/TennisGame';

const ChessGame = dynamic(() => import('./games/ChessGame'), { ssr: false });

export default function ForFun() {
  const root = useRef<HTMLElement>(null);
  const near = useOnScreen(root, 0, true);
  return (
    <section ref={root} id="play" className="ty-section">
      <h2 className="ty-title">Two games I made for fun</h2>
      <div className="fun">
        <div className="fun-game"><h3>Tennis</h3><TennisGame /></div>
        <div className="fun-game"><h3>Chess</h3>{near ? <ChessGame /> : <div className="fun-board" />}</div>
      </div>
    </section>
  );
}
