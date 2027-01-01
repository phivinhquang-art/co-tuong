// Tách một lời giải thành hình cơ bản và các biến: từ hình đó đối phương có mấy cách đi, mỗi cách đáp thế nào.
import * as R from './rules.js';
import * as M from './mate.js';

// Một chỗ dừng trên đường đi: thế cờ, bên đến lượt, nước vừa đi và tên nước đó
export const point = (b, turn, m = null, from = null) => ({ board: b, turn, move: m, note: m ? R.describe(from.board, m).full : '' });
export const child = (n, m) => point(R.applyMove(n.board, m), R.other(n.turn), m, n);
export function chain(fen, turn, line) {
  const p = R.parseFen(fen), a = [point(p.board, turn || p.turn)];
  for (const u of line) a.push(child(a.at(-1), R.fromUci(u)));
  return a;
}
export const over = n => !R.legalMoves(n.board, n.turn).length;

// Biến rẽ ra ở nước thứ at (tính từ 0): name = cách đi của đối phương, reply = nước đáp, turns = số nước của mình tới khi hết cờ
export function way(nodes, at, more) {
  const line = nodes.slice(1).map(n => R.toUci(n.move));
  return { nodes, at, line, name: nodes[at + 1]?.note, reply: nodes[at + 2]?.note, no: (at >> 1) + 1, turns: Math.ceil((line.length - at - 1) / 2), win: true, ...more };
}

// Đánh nốt tới hết cờ từ một thế Đỏ chiếu hết được: Đỏ đi đường ngắn nhất, Đen đỡ dai nhất
export function finish(nodes) {
  nodes = [...nodes];
  while (!over(nodes.at(-1))) {
    const n = nodes.at(-1);
    nodes.push(child(n, n.turn === 'w' ? M.winners(n.board, M.mateIn(n.board))[0] : M.defend(n.board)));
  }
  return nodes;
}

// Hình cơ bản = chỗ cuối cùng mà Đen còn được chọn (hoặc chỗ at cho sẵn). Trả về {at, ways: các biến từ hình đó, som: Đen đi khác trước khi tới hình}
export function split(nodes, at) {
  const foe = nodes.map((_, i) => i).filter(i => i % 2 && i < nodes.length - 1);
  if (!foe.length) return { at: -1, ways: [way(nodes, -1)], som: [] };
  const replies = i => R.legalMoves(nodes[i].board, 'b');
  at ??= foe.filter(i => replies(i).length > 1).at(-1) ?? foe.at(-1);
  const others = i => replies(i).map(m => child(nodes[i], m)).filter(n => R.toUci(n.move) !== R.toUci(nodes[i + 1].move))
    .map(n => way(finish([...nodes.slice(0, i + 1), n]), i)).sort((a, b) => a.turns - b.turns);
  return { at, ways: [way(nodes, at), ...others(at)], som: foe.filter(i => i < at).flatMap(others) };
}

// Hình cơ bản của một bài: một nước của Đỏ là tới hình; biến Tướng chạy xếp trước, biến Sĩ Tượng đỡ xếp sau
export function shape([fen, uci]) {
  const s = split(finish(chain(fen, 'w', [uci])), 1), run = w => (w.nodes[1].board[w.nodes[2].move.from] === 'k' ? 0 : 1);
  s.ways.sort((a, b) => run(a) - run(b) || a.turns - b.turns);
  return s;
}
