import { Chess, type Color, type Move, type PieceSymbol } from 'chess.js';

// Piece values for evaluation
const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Position bonuses for pieces (simplified)
const PAWN_TABLE = [
  0,  0,  0,  0,  0,  0,  0,  0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
  5,  5, 10, 25, 25, 10,  5,  5,
  0,  0,  0, 20, 20,  0,  0,  0,
  5, -5,-10,  0,  0,-10, -5,  5,
  5, 10, 10,-20,-20, 10, 10,  5,
  0,  0,  0,  0,  0,  0,  0,  0
];

const KNIGHT_TABLE = [
  -50,-40,-30,-30,-30,-30,-40,-50,
  -40,-20,  0,  0,  0,  0,-20,-40,
  -30,  0, 10, 15, 15, 10,  0,-30,
  -30,  5, 15, 20, 20, 15,  5,-30,
  -30,  0, 15, 20, 20, 15,  0,-30,
  -30,  5, 10, 15, 15, 10,  5,-30,
  -40,-20,  0,  5,  5,  0,-20,-40,
  -50,-40,-30,-30,-30,-30,-40,-50
];

const BISHOP_TABLE = [
  -20,-10,-10,-10,-10,-10,-10,-20,
  -10,  0,  0,  0,  0,  0,  0,-10,
  -10,  0,  5, 10, 10,  5,  0,-10,
  -10,  5,  5, 10, 10,  5,  5,-10,
  -10,  0, 10, 10, 10, 10,  0,-10,
  -10, 10, 10, 10, 10, 10, 10,-10,
  -10,  5,  0,  0,  0,  0,  5,-10,
  -20,-10,-10,-10,-10,-10,-10,-20
];

const ROOK_TABLE = [
  0,  0,  0,  0,  0,  0,  0,  0,
  5, 10, 10, 10, 10, 10, 10,  5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  0,  0,  0,  5,  5,  0,  0,  0
];

const QUEEN_TABLE = [
  -20,-10,-10, -5, -5,-10,-10,-20,
  -10,  0,  0,  0,  0,  0,  0,-10,
  -10,  0,  5,  5,  5,  5,  0,-10,
  -5,  0,  5,  5,  5,  5,  0, -5,
  0,  0,  5,  5,  5,  5,  0, -5,
  -10,  5,  5,  5,  5,  5,  0,-10,
  -10,  0,  5,  0,  0,  0,  0,-10,
  -20,-10,-10, -5, -5,-10,-10,-20
];

const KING_TABLE = [
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -20,-30,-30,-40,-40,-30,-30,-20,
  -10,-20,-20,-20,-20,-20,-20,-10,
  20, 20,  0,  0,  0,  0, 20, 20,
  20, 30, 10,  0,  0, 10, 30, 20
];

const PIECE_TABLES: Record<PieceSymbol, number[]> = {
  p: PAWN_TABLE,
  n: KNIGHT_TABLE,
  b: BISHOP_TABLE,
  r: ROOK_TABLE,
  q: QUEEN_TABLE,
  k: KING_TABLE,
};

/** Material plus where each piece stands. Positive is good for white. */
function score(game: Chess) {
  if (game.isCheckmate()) return game.turn() === 'w' ? -1e6 : 1e6;
  if (game.isDraw()) return 0;
  let total = 0;
  game.board().forEach((row, r) => row.forEach((piece, c) => {
    if (!piece) return;
    const place = piece.color === 'w' ? r * 8 + c : (7 - r) * 8 + c;
    total += (PIECE_VALUES[piece.type] + PIECE_TABLES[piece.type][place]) * (piece.color === 'w' ? 1 : -1);
  }));
  return total;
}

const order = (moves: Move[]) => moves.sort((a, b) => (b.captured ? PIECE_VALUES[b.captured] : 0) - (a.captured ? PIECE_VALUES[a.captured] : 0));

function search(game: Chess, depth: number, alpha: number, beta: number): number {
  const moves = depth ? order(game.moves({ verbose: true })) : [];
  if (!moves.length) return score(game);
  const white = game.turn() === 'w';
  let best = white ? -Infinity : Infinity;
  for (const move of moves) {
    game.move(move);
    const value = search(game, depth - 1, alpha, beta);
    game.undo();
    if (white) alpha = Math.max(alpha, best = Math.max(best, value));
    else beta = Math.min(beta, best = Math.min(best, value));
    if (alpha >= beta) break;
  }
  return best;
}

/** Weighs every move against every reply, with a little chance so games differ. */
export function think(fen: string): Move | null {
  const game = new Chess(fen);
  const side: Color = game.turn();
  let best: Move | null = null;
  let top = -Infinity;
  for (const move of order(game.moves({ verbose: true }))) {
    game.move(move);
    const value = search(game, 1, -Infinity, Infinity) * (side === 'w' ? 1 : -1) + Math.random() * 12;
    game.undo();
    if (value > top) { top = value; best = move; }
  }
  return best;
}
