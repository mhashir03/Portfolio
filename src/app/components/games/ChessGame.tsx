'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type PieceSymbol, type Square } from 'chess.js';
import { think } from './chessMind';
import { PIECES } from './pieces';

const NAMES: Record<PieceSymbol, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const SQUARES = Array.from({ length: 64 }, (_, i) => `${'abcdefgh'[i % 8]}${8 - Math.floor(i / 8)}` as Square);

export default function ChessGame() {
  const game = useRef(new Chess());
  const board = useRef<HTMLDivElement>(null);
  const [fen, setFen] = useState(() => game.current.fen());
  const [from, setFrom] = useState<Square | null>(null);
  const [last, setLast] = useState<{ from: Square; to: Square } | null>(null);
  const [cursor, setCursor] = useState(52); // the king's pawn

  const targets = useMemo(() => new Set(from ? new Chess(fen).moves({ square: from, verbose: true }).map(m => m.to) : []), [from, fen]);
  const g = game.current;
  const over = g.isGameOver();
  const mine = g.turn() === 'w' && !over;

  function play(move: { from: Square; to: Square }) {
    const done = game.current.move({ ...move, promotion: 'q' });
    setLast({ from: done.from, to: done.to });
    setFrom(null);
    setFen(game.current.fen());
  }

  useEffect(() => {
    if (game.current.turn() !== 'b' || game.current.isGameOver()) return;
    const timer = window.setTimeout(() => { const move = think(fen); if (move) play(move); }, 550);
    return () => window.clearTimeout(timer);
  }, [fen]);

  function press(square: Square, i: number) {
    setCursor(i);
    if (!mine) return;
    if (from && targets.has(square)) return play({ from, to: square });
    setFrom(g.get(square)?.color === 'w' && square !== from ? square : null);
  }

  function keys(e: React.KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = cursor + step;
    if (next < 0 || next > 63 || (Math.abs(step) === 1 && Math.floor(next / 8) !== Math.floor(cursor / 8))) return;
    setCursor(next);
    board.current?.querySelectorAll('button')[next].focus();
  }

  function restart() {
    game.current = new Chess();
    setFen(game.current.fen());
    setFrom(null);
    setLast(null);
  }

  const status = g.isCheckmate() ? (g.turn() === 'b' ? 'Checkmate. You win.' : 'Checkmate. Good game.')
    : over ? 'A draw.'
      : !mine ? 'Thinking'
        : g.isCheck() ? 'Check. Your move.'
          : last ? 'Your move.' : 'You’re white. Your move.';
  const at = (s: Square) => SQUARES.indexOf(s);

  return (
    <>
      <div ref={board} className="fun-board" role="group" aria-label="Chess board" onKeyDown={keys}>
        {SQUARES.map((square, i) => {
          const piece = g.get(square);
          const moved = last?.to === square;
          return (
            <button
              key={square}
              type="button"
              tabIndex={i === cursor ? 0 : -1}
              aria-label={`${square}${piece ? `, ${piece.color === 'w' ? 'white' : 'black'} ${NAMES[piece.type]}` : ''}${targets.has(square) ? ', can move here' : ''}`}
              data-dark={(i + Math.floor(i / 8)) % 2 || undefined}
              data-on={from === square || undefined}
              data-to={targets.has(square) ? (piece ? 'take' : 'go') : undefined}
              data-mine={(mine && piece?.color === 'w') || undefined}
              onClick={() => press(square, i)}
            >
              {piece && (
                <svg
                  key={moved ? fen : square}
                  viewBox="0 0 45 45"
                  data-side={piece.color}
                  data-moved={moved || undefined}
                  style={moved ? { '--dx': (at(last.from) % 8) - (i % 8), '--dy': Math.floor(at(last.from) / 8) - Math.floor(i / 8) } as React.CSSProperties : undefined}
                  aria-hidden="true"
                >
                  {PIECES[piece.type]}
                </svg>
              )}
            </button>
          );
        })}
      </div>
      <p className="fun-note"><span role="status">{status}</span>{last && <button type="button" onClick={restart}>Start over</button>}</p>
    </>
  );
}
