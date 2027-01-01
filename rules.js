// Luật cờ tướng. Bàn cờ là mảng 90 ô, chỉ số = hàng*9 + cột, hàng 0 ở phía Đen (trên cùng).
// Quân: chữ hoa = Đỏ, chữ thường = Đen. K tướng, A sĩ, B tượng, N mã, R xe, C pháo, P tốt.

export const START_FEN = 'rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w - - 0 1';
export const NAMES = { K: 'Tướng', A: 'Sĩ', B: 'Tượng', N: 'Mã', R: 'Xe', C: 'Pháo', P: 'Tốt' };
export const GLYPH = {
  K: '帥', A: '仕', B: '相', N: '馬', R: '車', C: '炮', P: '兵',
  k: '將', a: '士', b: '象', n: '馬', r: '車', c: '炮', p: '卒',
};
export const MAX_COUNT = { K: 1, A: 2, B: 2, N: 2, R: 2, C: 2, P: 5 };

export const sideOf = p => (p ? (p < 'a' ? 'w' : 'b') : null);
export const other = s => (s === 'w' ? 'b' : 'w');
const at = (r, c) => r * 9 + c;
const inside = (r, c) => r >= 0 && r < 10 && c >= 0 && c < 9;

export function parseFen(fen) {
  const [rows, turn] = String(fen).trim().split(/\s+/);
  const lines = rows.split('/');
  if (lines.length !== 10) throw new Error('FEN phải có 10 hàng');
  const board = new Array(90).fill(null);
  lines.forEach((ln, r) => {
    let c = 0;
    for (let ch of ln) {
      if (/[1-9]/.test(ch)) { c += +ch; continue; }
      // Một số phần mềm ghi Tượng là E, Mã là H
      ch = ch === 'e' ? 'b' : ch === 'E' ? 'B' : ch === 'h' ? 'n' : ch === 'H' ? 'N' : ch;
      if (!/[kabnrcpKABNRCP]/.test(ch) || c > 8) throw new Error('FEN không hợp lệ ở hàng ' + (r + 1));
      board[at(r, c++)] = ch;
    }
    if (c !== 9) throw new Error('FEN không đủ 9 cột ở hàng ' + (r + 1));
  });
  return { board, turn: turn === 'b' ? 'b' : 'w' };
}

export function toFen(board, turn) {
  const rows = [];
  for (let r = 0; r < 10; r++) {
    let s = '', n = 0;
    for (let c = 0; c < 9; c++) {
      const p = board[at(r, c)];
      if (!p) { n++; continue; }
      if (n) { s += n; n = 0; }
      s += p;
    }
    rows.push(s + (n || ''));
  }
  return rows.join('/') + ` ${turn} - - 0 1`;
}

export const sqName = i => 'abcdefghi'[i % 9] + (9 - ((i / 9) | 0));
export const sqIndex = s => at(9 - +s[1], s.charCodeAt(0) - 97);
export const toUci = m => sqName(m.from) + sqName(m.to);
export const fromUci = u => ({ from: sqIndex(u.slice(0, 2)), to: sqIndex(u.slice(2, 4)) });

const inPalace = (r, c, s) => c >= 3 && c <= 5 && (s === 'w' ? r >= 7 : r <= 2);
const ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

export function pseudoMoves(board, i) {
  const p = board[i], out = [];
  if (!p) return out;
  const s = sideOf(p), r = (i / 9) | 0, c = i % 9;
  const add = (rr, cc) => { if (inside(rr, cc) && sideOf(board[at(rr, cc)]) !== s) out.push(at(rr, cc)); };
  switch (p.toUpperCase()) {
    case 'K': for (const [a, b] of ORTH) if (inPalace(r + a, c + b, s)) add(r + a, c + b); break;
    case 'A': for (const [a, b] of DIAG) if (inPalace(r + a, c + b, s)) add(r + a, c + b); break;
    case 'B':
      for (const [a, b] of DIAG) {
        const rr = r + 2 * a, cc = c + 2 * b;
        if (inside(rr, cc) && (s === 'w' ? rr >= 5 : rr <= 4) && !board[at(r + a, c + b)]) add(rr, cc);
      }
      break;
    case 'N':
      for (const [a, b] of ORTH) {
        if (!inside(r + a, c + b) || board[at(r + a, c + b)]) continue; // cản chân mã
        if (a) { add(r + 2 * a, c + 1); add(r + 2 * a, c - 1); }
        else { add(r + 1, c + 2 * b); add(r - 1, c + 2 * b); }
      }
      break;
    case 'R':
      for (const [a, b] of ORTH) {
        for (let rr = r + a, cc = c + b; inside(rr, cc); rr += a, cc += b) { add(rr, cc); if (board[at(rr, cc)]) break; }
      }
      break;
    case 'C':
      for (const [a, b] of ORTH) {
        let rr = r + a, cc = c + b;
        for (; inside(rr, cc) && !board[at(rr, cc)]; rr += a, cc += b) out.push(at(rr, cc));
        for (rr += a, cc += b; inside(rr, cc); rr += a, cc += b) if (board[at(rr, cc)]) { add(rr, cc); break; }
      }
      break;
    case 'P': {
      const f = s === 'w' ? -1 : 1;
      add(r + f, c);
      if (s === 'w' ? r <= 4 : r >= 5) { add(r, c + 1); add(r, c - 1); }
    }
  }
  return out;
}

export function inCheck(board, s) {
  const k = board.indexOf(s === 'w' ? 'K' : 'k');
  if (k < 0) return true;
  // Hai tướng đối mặt
  const e = board.indexOf(s === 'w' ? 'k' : 'K');
  if (e >= 0 && e % 9 === k % 9) {
    let blocked = false;
    for (let i = Math.min(e, k) + 9; i < Math.max(e, k); i += 9) if (board[i]) { blocked = true; break; }
    if (!blocked) return true;
  }
  for (let i = 0; i < 90; i++) if (board[i] && sideOf(board[i]) !== s && pseudoMoves(board, i).includes(k)) return true;
  return false;
}

export function applyMove(board, m) {
  const b = board.slice();
  b[m.to] = b[m.from]; b[m.from] = null;
  return b;
}

export function legalMovesFrom(board, i) {
  const s = sideOf(board[i]);
  return pseudoMoves(board, i).filter(to => !inCheck(applyMove(board, { from: i, to }), s));
}

export function legalMoves(board, turn) {
  const out = [];
  for (let i = 0; i < 90; i++) if (sideOf(board[i]) === turn) for (const to of legalMovesFrom(board, i)) out.push({ from: i, to });
  return out;
}

// Ô mà loại quân đó có thể đứng (bàn cờ chuẩn: Đỏ ở dưới)
export function canStand(p, i) {
  const s = sideOf(p), c = i % 9;
  const r = s === 'w' ? (i / 9) | 0 : 9 - ((i / 9) | 0);
  switch (p.toUpperCase()) {
    case 'K': return r >= 7 && c >= 3 && c <= 5;
    case 'A': return (r === 8 && c === 4) || ((r === 7 || r === 9) && (c === 3 || c === 5));
    case 'B': return ((r === 9 || r === 5) && (c === 2 || c === 6)) || (r === 7 && (c === 0 || c === 4 || c === 8));
    case 'P': return r <= 4 || (r <= 6 && c % 2 === 0);
    default: return true;
  }
}

// Trả về danh sách lỗi (rỗng = hợp lệ). Engine sẽ tự thoát nếu nhận thế cờ sai nên phải lọc ở đây.
export function validate(board, turn) {
  const err = [], count = {};
  for (let i = 0; i < 90; i++) {
    const p = board[i];
    if (!p) continue;
    count[p] = (count[p] || 0) + 1;
    if (!canStand(p, i)) err.push(`${NAMES[p.toUpperCase()]} ${sideOf(p) === 'w' ? 'Đỏ' : 'Đen'} đứng sai chỗ (${sqName(i)})`);
  }
  for (const [s, name] of [['w', 'Đỏ'], ['b', 'Đen']]) {
    for (const t of 'KABNRCP') {
      const p = s === 'w' ? t : t.toLowerCase(), n = count[p] || 0;
      if (t === 'K' && n === 0) err.push(`Thiếu Tướng ${name}`);
      if (n > MAX_COUNT[t]) err.push(`${name} có ${n} quân ${NAMES[t]} (tối đa ${MAX_COUNT[t]})`);
    }
  }
  if (!err.length && inCheck(board, other(turn))) {
    const k = board.indexOf('K') % 9 === board.indexOf('k') % 9 && inCheck(board, 'w') && inCheck(board, 'b');
    err.push(k ? 'Hai Tướng đang đối mặt nhau' : `Tướng ${turn === 'w' ? 'Đen' : 'Đỏ'} đang bị chiếu nên phải là lượt ${turn === 'w' ? 'Đen' : 'Đỏ'}`);
  }
  return err;
}

// Ghi nước đi theo lối Việt Nam: "Pháo 2 bình 5", "Mã trước tiến 7"
export function describe(board, m) {
  const p = board[m.from];
  if (!p) return { full: toUci(m), short: toUci(m) };
  const s = sideOf(p), T = p.toUpperCase();
  const fr = (m.from / 9) | 0, fc = m.from % 9, tr = (m.to / 9) | 0, tc = m.to % 9;
  const file = c => (s === 'w' ? 9 - c : c + 1);
  const fwd = s === 'w' ? fr - tr : tr - fr;
  let who = String(file(fc)), whoS = who;
  if ('RNCP'.includes(T)) {
    // Các quân cùng loại trên cùng một lộ, xếp từ trước ra sau
    const same = [];
    for (let r = 0; r < 10; r++) if (board[at(r, fc)] === p) same.push(r);
    if (s === 'b') same.reverse();
    if (same.length > 1) {
      const k = same.indexOf(fr), n = same.length;
      who = k === 0 ? 'trước' : k === n - 1 ? 'sau' : n === 3 ? 'giữa' : `thứ ${k + 1}`;
      whoS = k === 0 ? 't' : k === n - 1 ? 's' : 'g';
      // Tốt chồng ở hai lộ: ghi thêm lộ cho khỏi nhầm
      if (T === 'P') {
        let dup = 0;
        for (let c = 0; c < 9; c++) { let q = 0; for (let r = 0; r < 10; r++) if (board[at(r, c)] === p) q++; if (q > 1) dup++; }
        if (dup > 1) who += ` lộ ${file(fc)}`;
      }
    }
  }
  const act = fwd === 0 ? 'bình' : fwd > 0 ? 'tiến' : 'thoái';
  const num = fwd === 0 || 'NAB'.includes(T) ? file(tc) : Math.abs(fwd);
  const letter = { K: 'Tg', A: 'S', B: 'T', N: 'M', R: 'X', C: 'P', P: 'B' }[T];
  return { full: `${NAMES[T]} ${who} ${act} ${num}`, short: `${letter}${whoS}${fwd === 0 ? '-' : fwd > 0 ? '.' : '/'}${num}` };
}

export function perft(board, turn, d) {
  if (d === 0) return 1;
  const ms = legalMoves(board, turn);
  if (d === 1) return ms.length;
  let n = 0;
  for (const m of ms) n += perft(applyMove(board, m), other(turn), d - 1);
  return n;
}

// ------------------------------------------------------------------ xử thắng / thua / hòa
// Theo Luật Cờ tướng Việt Nam (QĐ 1409/2004): hết nước đi là thua (Đ7), 50 nước không ăn quân là hòa (Đ12),
// chiếu mãi / đuổi mãi quân không căn mà không đổi nước thì thua (Đ23). Luật không ghi số lần lặp,
// ở đây lấy mốc thế cờ xuất hiện lần thứ 3. Phần "đuổi mãi" là bản rút gọn, ca phức tạp vẫn cần trọng tài.

// Những quân đối phương bị bên s dọa bắt, dạng "ô quân bắt > ô quân bị bắt"
function threats(board, s) {
  const out = new Set(), foe = other(s);
  for (let i = 0; i < 90; i++) {
    const p = board[i];
    if (sideOf(p) !== s || 'KP'.includes(p.toUpperCase())) continue; // Tướng, Tốt được đuổi mãi
    const T = p.toUpperCase();
    for (const to of legalMovesFrom(board, i)) {
      const q = board[to];
      if (!q || q.toUpperCase() === 'K') continue;
      const Q = q.toUpperCase(), row = (to / 9) | 0;
      if (Q === 'P' && (foe === 'w' ? row >= 5 : row <= 4)) continue; // Tốt chưa qua sông
      if (Q === T && pseudoMoves(board, to).includes(i)) continue; // đòi đổi quân
      const after = applyMove(board, { from: i, to });
      let rooted = false;
      for (let k = 0; k < 90 && !rooted; k++) if (sideOf(after[k]) === foe) rooted = legalMovesFrom(after, k).includes(to);
      if (rooted && !(Q === 'R' && 'NC'.includes(T))) continue; // quân có căn, trừ Mã/Pháo đuổi Xe
      out.add(i + '>' + to);
    }
  }
  return out;
}

// nodes: [{board, turn, move}] từ thế đầu tới hiện tại. Trả về null hoặc {winner:'w'|'b'|null, text}
export function adjudicate(nodes) {
  const n = nodes.length - 1, cur = nodes[n], name = s => (s === 'w' ? 'Đỏ' : 'Đen');
  if (!legalMoves(cur.board, cur.turn).length) {
    const w = other(cur.turn);
    return { winner: w, final: true, text: inCheck(cur.board, cur.turn) ? `${name(w)} thắng: chiếu hết` : `${name(w)} thắng: ${name(cur.turn)} hết nước đi` };
  }
  // Lặp thế
  const key = x => x.board.map(p => p || '.').join('') + x.turn, k0 = key(cur), same = [];
  let quiet = 0;
  for (let i = n; i > 0; i--) { if (nodes[i - 1].board[nodes[i].move.to]) break; quiet++; }
  for (let i = n; i >= n - quiet; i--) if (key(nodes[i]) === k0) same.push(i);
  if (same.length >= 3) {
    const from = same[2], act = {};
    for (const s of ['w', 'b']) {
      let check = true, hunted = null, moved = false;
      // id quân: theo dõi từng quân đi đâu trong vòng lặp
      let ids = nodes[from].board.map((p, i) => (p ? i : -1));
      for (let i = from + 1; i <= n; i++) {
        const m = nodes[i].move, by = nodes[i - 1].turn, before = nodes[i - 1].board, now = nodes[i].board, old = ids;
        ids = ids.slice(); ids[m.to] = ids[m.from]; ids[m.from] = -1;
        if (by !== s) continue;
        moved = true;
        if (!inCheck(now, other(s))) check = false;
        const was = new Set([...threats(before, s)].map(t => { const [a, b] = t.split('>'); return old[a] + '@' + a + '>' + old[b]; }));
        const targets = new Set();
        for (const t of threats(now, s)) { const [a, b] = t.split('>'); if (!was.has(ids[a] + '@' + a + '>' + ids[b])) targets.add(ids[b]); }
        hunted = hunted === null ? targets : new Set([...hunted].filter(x => targets.has(x)));
      }
      act[s] = moved && check ? 2 : moved && hunted && hunted.size ? 1 : 0;
    }
    if (act.w !== act.b) {
      const bad = act.w > act.b ? 'w' : 'b';
      return { winner: other(bad), text: `${name(bad)} ${act[bad] === 2 ? 'chiếu mãi' : 'đuổi mãi một quân'}, phải đổi nước, không đổi thì bị xử thua` };
    }
    return { winner: null, text: 'Lặp lại thế cờ 3 lần: hòa nếu hai bên không đổi nước' };
  }
  if (quiet >= 100) return { winner: null, text: 'Đủ 50 nước không ăn quân: hòa' };
  const strong = cur.board.some(p => p && 'RNCP'.includes(p.toUpperCase()));
  if (!strong) return { winner: null, text: 'Hai bên không còn quân tấn công: hòa' };
  return null;
}