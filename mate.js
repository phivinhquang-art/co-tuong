// Dò chiếu hết: Đỏ chiếu liên tục và thắng trong tối đa n nước. Dùng để chấm bài tập, chọn nước đỡ
// dai nhất cho Đen và giải thích vì sao Tướng hết đường.
import { NAMES, sideOf, other, pseudoMoves, applyMove } from './rules.js';

// ------------------------------------------------------------------ bàn cờ dạng số cho nhanh (+ Đỏ, − Đen)
const K = 1, A = 2, B = 3, N = 4, R = 5, C = 6, P = 7;
export const num = board => Int8Array.from(board, p => (p ? ' KABNRCP'.indexOf(p.toUpperCase()) * (p < 'a' ? 1 : -1) : 0));
const ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]], DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const T = Array.from({ length: 90 }, (_, s) => {
  const r = (s / 9) | 0, c = s % 9, inb = (a, b) => a >= 0 && a < 10 && b >= 0 && b < 9, pal = (a, b) => b >= 3 && b <= 5 && (a >= 0 && a <= 2 || a >= 7 && a <= 9);
  const rays = ORTH.map(([a, b]) => { const l = []; for (let i = r + a, j = c + b; inb(i, j); i += a, j += b) l.push(i * 9 + j); return l; });
  const n = [], from = [];
  for (const [a, b] of ORTH) for (const z of [1, -1]) {
    const i = r + 2 * a + (a ? 0 : z), j = c + 2 * b + (b ? 0 : z);
    if (!inb(i, j)) continue;
    n.push([(r + a) * 9 + c + b, i * 9 + j]);
    from.push([(r + (a || z)) * 9 + c + (b || z), i * 9 + j]); // Mã ở ô đó chiếu về s, chân Mã nằm chéo cạnh s
  }
  const near = (d, k) => d.map(([a, b]) => [r + a * k, c + b * k]).filter(([i, j]) => inb(i, j) && (i < 5) === (r < 5));
  return {
    rays, n, from,
    k: pal(r, c) ? near(ORTH, 1).filter(x => pal(...x)).map(([i, j]) => i * 9 + j) : [],
    a: pal(r, c) ? near(DIAG, 1).filter(x => pal(...x)).map(([i, j]) => i * 9 + j) : [],
    b: near(DIAG, 2).map(([i, j]) => [((r + i) / 2) * 9 + (c + j) / 2, i * 9 + j]),
  };
});

export function gen(b, sd) {
  const m = [];
  for (let s = 0; s < 90; s++) {
    const p = b[s] * sd, t = T[s];
    if (p <= 0) continue;
    if (p === K || p === A) { for (const q of p === K ? t.k : t.a) if (b[q] * sd <= 0) m.push(s * 90 + q); }
    else if (p === B || p === N) { for (const [eye, q] of p === B ? t.b : t.n) if (!b[eye] && b[q] * sd <= 0) m.push(s * 90 + q); }
    else if (p === R) { for (const l of t.rays) for (const q of l) { if (b[q] * sd <= 0) m.push(s * 90 + q); if (b[q]) break; } }
    else if (p === C) {
      for (const l of t.rays) {
        let i = 0;
        for (; i < l.length && !b[l[i]]; i++) m.push(s * 90 + l[i]);
        for (i++; i < l.length; i++) if (b[l[i]]) { if (b[l[i]] * sd < 0) m.push(s * 90 + l[i]); break; }
      }
    } else {
      const q = s - 9 * sd, r = (s / 9) | 0;
      if (q >= 0 && q < 90 && b[q] * sd <= 0) m.push(s * 90 + q);
      if (sd > 0 ? r <= 4 : r >= 5) for (const d of [1, -1]) if (s % 9 + d >= 0 && s % 9 + d < 9 && b[s + d] * sd <= 0) m.push(s * 90 + s + d);
    }
  }
  return m;
}
export function checked(b, sd) {
  const k = b.indexOf(K * sd), t = T[k];
  if (k < 0) return true;
  for (let d = 0; d < 4; d++) {
    const l = t.rays[d];
    let i = 0;
    while (i < l.length && !b[l[i]]) i++;
    if (i === l.length) continue;
    const p = -b[l[i]] * sd;
    if (p === R || (p === K && d < 2) || (p === P && i === 0 && (d >= 2 || (sd < 0 ? d === 0 : d === 1)))) return true;
    for (i++; i < l.length && !b[l[i]];) i++;
    if (i < l.length && -b[l[i]] * sd === C) return true;
  }
  for (const [leg, q] of t.from) if (-b[q] * sd === N && !b[leg]) return true;
  return false;
}
const go = (b, m) => { const f = (m / 90) | 0, t = m % 90, q = b[t]; b[t] = b[f]; b[f] = 0; return q; };
const back = (b, m, q) => { const f = (m / 90) | 0, t = m % 90; b[f] = b[t]; b[t] = q; };
function legal(b, sd, first) {
  const out = [];
  for (const m of gen(b, sd)) { const q = go(b, m), bad = checked(b, sd); back(b, m, q); if (!bad) { if (first) return true; out.push(m); } }
  return first ? false : out;
}
// Đỏ đi nước m rồi Đen có thua chắc trong n nước (tính cả nước m) không
function wins(b, m, n) {
  const q = go(b, m);
  let ok = false;
  if (!checked(b, 1)) {
    if (!legal(b, -1, true)) ok = true;
    else if (n > 1 && checked(b, -1)) ok = legal(b, -1).every(r => { const e = go(b, r), y = can(b, n - 1); back(b, r, e); return y; });
  }
  back(b, m, q);
  return ok;
}
const can = (b, n) => gen(b, 1).some(m => wins(b, m, n));
const least = (b, max) => { for (let n = 1; n <= max; n++) if (can(b, n)) return n; return 0; };
const mv = m => ({ from: (m / 90) | 0, to: m % 90 });

// ------------------------------------------------------------------ dùng ở ngoài
export const mateIn = (board, max = 4) => least(num(board), max);
export function winners(board, n) { const b = num(board); return gen(b, 1).filter(m => wins(b, m, n)).map(mv); }
// Nước đỡ dai nhất của Đen; null nếu đã hết nước
export function defend(board, max = 4) {
  const b = num(board);
  let best = null, top = -1;
  for (const m of legal(b, -1)) {
    const q = go(b, m), s = (least(b, max) || 9) * 100 + [0, 0, 2, 2, 4, 9, 5, 1][q] * 5 + (b[m % 90] === -K ? 1 : 0);
    back(b, m, q);
    if (s > top) { top = s; best = m; }
  }
  return best === null ? null : mv(best);
}

const name = p => NAMES[p.toUpperCase()];
// Giải thích thế hết cờ: quân nào chiếu, từng ô thoát bị khóa bởi ai. side = bên bị chiếu hết
export function whyMate(board, side = 'b') {
  const foe = other(side), k = board.indexOf(side === 'b' ? 'k' : 'K'), out = [], shut = {}, own = [], cover = [];
  const hit = (b, sq) => b.flatMap((p, i) => (p && sideOf(p) === foe && pseudoMoves(b, i).includes(sq) ? [i] : []));
  const face = (b, sq) => {
    const e = b.indexOf(foe === 'w' ? 'K' : 'k');
    if (e < 0 || e % 9 !== sq % 9) return false;
    for (let i = Math.min(e, sq) + 9; i < Math.max(e, sq); i += 9) if (b[i]) return false;
    return true;
  };
  const by = hit(board, k);
  if (!by.length && !face(board, k)) out.push('Tướng không bị chiếu nhưng bên đó không còn nước nào đi được, theo luật cờ tướng là thua.');
  else out.push(by.length ? `${by.map(i => name(board[i])).join(' và ')} chiếu${by.length > 1 ? ' cùng lúc, không thể đỡ cả hai' : ''}.` : 'Tướng chiếu mặt.');
  for (const [d, word] of [[-9, 'lên trên'], [9, 'xuống dưới'], [-1, 'sang trái'], [1, 'sang phải']]) {
    const t = k + d;
    if (!T[k].k.includes(t)) continue;
    if (sideOf(board[t]) === side) { own.push(word); continue; }
    const b = applyMove(board, { from: k, to: t }), h = hit(b, t);
    cover.push(t);
    const who = h.length ? [...new Set(h.map(i => name(b[i])))].join(' và ') : face(b, t) ? '=' : '?';
    (shut[who] ||= []).push(word);
  }
  for (const w in shut) out.push(w === '=' ? `Không đi ${shut[w].join(', ')} được vì sẽ đối mặt Tướng.` : `${w} khóa đường ${shut[w].join(', ')}.`);
  if (own.length) out.push(`Đường ${own.join(', ')} bị quân nhà chặn.`);
  return { text: out.join(' '), by, cover };
}
