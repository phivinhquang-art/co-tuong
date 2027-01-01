// Engine nhẹ, tự viết: dùng khi trình duyệt không chạy được Pikafish (ví dụ mở link ngay trong Zalo).
// Nhận và trả lời theo kiểu UCI như Pikafish. Yếu hơn Pikafish nhiều, nhưng chỗ nào cũng chạy. Muốn dừng thì host.js tắt worker.
import { num, gen, checked } from './mate.js';
import { parseFen, fromUci, toUci } from './rules.js';

const MATE = 30000, INF = 32000, DEEP = 60;
const BASE = [0, 0, 200, 200, 420, 900, 450, 0];
// Giá trị quân theo ô, nhìn từ phía Đỏ (hàng 0 là đáy bên Đen)
const VAL = Array.from({ length: 8 }, (_, p) => Int16Array.from({ length: 90 }, (_, s) => {
  const r = (s / 9) | 0, c = s % 9, mid = 4 - Math.abs(c - 4);
  if (p === 1) return r === 9 ? (c === 4 ? 12 : 4) : r === 8 ? -10 : -25;
  if (p === 2) return 200 + (c === 4 ? 8 : 0);
  if (p === 3) return 200 + (r === 7 && c === 4 ? 14 : r === 7 ? -10 : 0);
  if (p === 4) return 420 + mid * 6 + (r >= 2 && r <= 6 ? 14 : 0) + (r === 9 ? -22 : 0) + (r < 5 ? 10 : 0) + (r === 0 ? -14 : 0);
  if (p === 5) return 900 + mid * 3 + (r < 5 ? 10 : 0) + (r === 9 && (c === 0 || c === 8) ? -18 : 0);
  if (p === 6) return 450 + (c === 4 ? 16 : 0) + (r === 9 ? 2 : 0);
  if (p === 7) return r > 4 ? 90 + (c === 4 ? 14 : 0) + (r === 5 ? 10 : 0) : r === 0 ? 90 : 170 + mid * 14 + (r <= 2 ? 24 : 0);
  return 0;
}));
const at = (p, s) => (p > 0 ? VAL[p][s] : -VAL[-p][89 - s]);

let seed = 20270101;
const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed | 0; };
const Z1 = Int32Array.from({ length: 15 * 90 }, rnd), Z2 = Int32Array.from({ length: 15 * 90 }, rnd), S1 = rnd(), S2 = rnd();
const SIZE = 1 << 18, tk = new Int32Array(SIZE), tm = new Int16Array(SIZE), ts = new Int16Array(SIZE), tf = new Int8Array(SIZE), td = new Int8Array(SIZE);
const hist = new Int32Array(8100), killer = new Int16Array(200), pv = Array.from({ length: 100 }, () => []);

let b, sd, h1, h2, ev, path, nodes, stopAt;
const STOP = {};

function make(m) {
  const f = (m / 90) | 0, t = m % 90, p = b[f], q = b[t], i = (p + 7) * 90;
  h1 ^= Z1[i + f] ^ Z1[i + t] ^ S1; h2 ^= Z2[i + f] ^ Z2[i + t] ^ S2;
  ev += at(p, t) - at(p, f);
  if (q) { const j = (q + 7) * 90 + t; h1 ^= Z1[j]; h2 ^= Z2[j]; ev -= at(q, t); }
  b[t] = p; b[f] = 0; sd = -sd;
  return q;
}
function undo(m, q, a, c, e) { const f = (m / 90) | 0, t = m % 90; b[f] = b[t]; b[t] = q; sd = -sd; h1 = a; h2 = c; ev = e; }

const worth = m => BASE[Math.abs(b[m % 90])] || (b[m % 90] ? 130 : 0);
function order(ms, first, ply) {
  const s = ms.map(m => (m === first ? 1e9 : b[m % 90] ? 1e7 + worth(m) * 16 - (BASE[Math.abs(b[(m / 90) | 0])] || 100) : m === killer[ply] ? 9e6 : hist[m]));
  return ms.map((_, i) => i).sort((x, y) => s[y] - s[x]).map(i => ms[i]);
}

function quiet(alpha, beta, ply) {
  if (!(++nodes & 1023) && performance.now() > stopAt) throw STOP;
  const chk = ply < 40 && checked(b, sd);
  let best = -MATE + ply;
  if (!chk) { best = ev * sd; if (best >= beta || ply > 80) return best; if (best > alpha) alpha = best; }
  for (const m of order(chk ? gen(b, sd) : gen(b, sd).filter(m => b[m % 90]), 0, ply)) {
    const a = h1, c = h2, e = ev, q = make(m);
    const s = checked(b, -sd) ? null : -quiet(-beta, -alpha, ply + 1);
    undo(m, q, a, c, e);
    if (s === null) continue;
    if (s > best) { best = s; if (s > alpha) alpha = s; if (s >= beta) break; }
  }
  return best;
}

function search(d, alpha, beta, ply, nul) {
  pv[ply].length = 0;
  if (!(++nodes & 1023) && performance.now() > stopAt) throw STOP;
  const chk = checked(b, sd);
  // Lặp lại thế cờ: hòa, trừ khi một bên chiếu mãi thì bên chiếu thua
  for (let i = path.length - 4; i >= 0; i -= 2) if (path[i] === h1 && path[i + 1] === h2) return chk ? 600 : 0;
  if (chk && ply < 50) d++;
  if (d <= 0 || ply > DEEP) return quiet(alpha, beta, ply);
  const i = h1 & (SIZE - 1);
  let first = 0;
  if (tk[i] === h2 && td[i]) {
    first = tm[i];
    if (td[i] >= d && beta - alpha === 1) {
      let s = ts[i]; if (s > MATE - 200) s -= ply; else if (s < 200 - MATE) s += ply;
      if (tf[i] === 0 || (tf[i] === 1 && s >= beta) || (tf[i] === 2 && s <= alpha)) return s;
    }
  }
  const a = h1, c = h2, e = ev;
  // Bỏ một lượt: chỉ dùng khi còn nhiều quân, vì cờ tàn hay có thế hết nước đi
  if (nul && !chk && d >= 3 && beta - alpha === 1 && ev * sd >= beta && Math.abs(beta) < 9000) {
    let big = 0; for (let s = 0; s < 90; s++) { const p = b[s] * sd; if (p >= 4 && p <= 6) big++; }
    if (big >= 3) {
      h1 ^= S1; h2 ^= S2; sd = -sd; path.push(h1, h2);
      let s; try { s = -search(d - 3, -beta, 1 - beta, ply + 1, false); } finally { path.length -= 2; h1 = a; h2 = c; sd = -sd; }
      if (s >= beta) return s;
    }
  }
  let best = -INF, top = 0, n = 0;
  const from = alpha;
  for (const m of order(gen(b, sd), first, ply)) {
    const q = make(m);
    if (checked(b, -sd)) { undo(m, q, a, c, e); continue; }
    path.push(h1, h2); n++;
    let s;
    if (n === 1) s = -search(d - 1, -beta, -alpha, ply + 1, true);
    else {
      const less = d >= 3 && n > 5 && !q && !chk ? (n > 14 ? 2 : 1) : 0;
      s = -search(d - 1 - less, -alpha - 1, -alpha, ply + 1, true);
      if (s > alpha && (less || s < beta)) s = -search(d - 1, -beta, -alpha, ply + 1, true);
    }
    path.length -= 2; undo(m, q, a, c, e);
    if (s > best) {
      best = s; top = m;
      if (s > alpha) { alpha = s; pv[ply] = [m, ...pv[ply + 1]]; }
      if (s >= beta) { if (!q) { killer[ply] = m; hist[m] = Math.min(8e6, hist[m] + d * d); } break; }
    }
  }
  if (!n) return -MATE + ply; // hết nước đi là thua
  tk[i] = h2; tm[i] = top; td[i] = Math.min(d, 100); tf[i] = best >= beta ? 1 : best > from ? 0 : 2;
  ts[i] = best > MATE - 200 ? best + ply : best < 200 - MATE ? best - ply : best;
  return best;
}

const uci = m => toUci({ from: (m / 90) | 0, to: m % 90 });
let pos = null, many = 1;
function think(ms) {
  const say = l => self.postMessage({ line: l }), t0 = performance.now();
  b = num(pos.board); sd = pos.turn === 'w' ? 1 : -1; h1 = sd > 0 ? 0 : S1; h2 = sd > 0 ? 0 : S2; ev = 0; path = []; nodes = 0; hist.fill(0); killer.fill(0); td.fill(0);
  for (let s = 0; s < 90; s++) if (b[s]) { ev += at(b[s], s); const j = (b[s] + 7) * 90 + s; h1 ^= Z1[j]; h2 ^= Z2[j]; }
  path.push(h1, h2);
  for (const u of pos.moves) { const m = fromUci(u); make(m.from * 90 + m.to); path.push(h1, h2); }
  const a = h1, c = h2, e = ev, keep = path.length, side = sd, board = b.slice();
  let roots = gen(b, sd).filter(m => { const q = make(m), ok = !checked(b, -sd); undo(m, q, a, c, e); return ok; }), best = roots[0];
  if (!roots.length) { say('bestmove (none)'); return; }
  stopAt = Infinity;
  try {
    for (let d = 1; d < 50; d++) {
      const done = [];
      for (let k = 0; k < Math.min(many, roots.length); k++) {
        let alpha = -INF, line = null;
        for (const m of roots) {
          if (done.some(x => x.line[0] === m)) continue;
          const q = make(m); path.push(h1, h2);
          let s;
          if (!line) s = -search(d - 1, -INF, INF, 1, true);
          else { s = -search(d - 1, -alpha - 1, -alpha, 1, true); if (s > alpha) s = -search(d - 1, -INF, -alpha, 1, true); }
          path.length -= 2; undo(m, q, a, c, e);
          if (!line || s > alpha) { alpha = s; line = [m, ...pv[1]]; }
        }
        done.push({ s: alpha, line });
        const t = Math.max(1, Math.round(performance.now() - t0)), mate = Math.abs(alpha) > MATE - 200;
        if (!k) best = line[0];
        say(`info depth ${d} seldepth ${d} multipv ${k + 1} score ${mate ? `mate ${Math.sign(alpha) * Math.max(1, (MATE - Math.abs(alpha) + 1) >> 1)}` : `cp ${alpha}`} nodes ${nodes} nps ${Math.round(nodes / t * 1000)} time ${t} pv ${line.map(uci).join(' ')}`);
        if (d === 2) stopAt = t0 + ms; // hai vòng đầu luôn làm xong để có nước mà gợi ý
        if (performance.now() > stopAt) throw STOP;
      }
      const head = done.map(x => x.line[0]);
      roots = [...head, ...roots.filter(m => !head.includes(m))];
      if (roots.length === 1 && d >= 8 || done.every(x => Math.abs(x.s) > MATE - d)) break;
    }
  } catch (x) { if (x !== STOP) throw x; b = board; sd = side; path.length = keep; }
  say('bestmove ' + uci(best));
}

self.onmessage = ({ data }) => {
  for (const l of data.split('\n').map(x => x.trim())) {
    if (l === 'isready') self.postMessage({ line: 'readyok' });
    else if (l.startsWith('setoption name MultiPV')) many = +l.split(' ').at(-1) || 1;
    else if (l.startsWith('position fen ')) { const [f, ms] = l.slice(13).split(' moves '); pos = { ...parseFen(f), moves: ms ? ms.trim().split(/\s+/) : [] }; }
    else if (l.startsWith('go')) think(+l.match(/movetime (\d+)/)?.[1] || 60000);
  }
};
self.postMessage({ ready: true });
