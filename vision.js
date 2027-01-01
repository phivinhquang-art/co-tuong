// Đọc thế cờ từ ảnh: tìm quân (hình tròn) -> khớp lưới 9x10 -> phân màu -> nhận chữ trên quân.
import { canStand, MAX_COUNT } from './rules.js';
import { loadLearned, saveLearned } from './host.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const hyp = (a, b, c = 0) => Math.sqrt(a * a + b * b + c * c); // Math.hypot chậm hơn nhiều lần
const median = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };

// ------------------------------------------------------------------ ảnh
function toCanvas(src, w, h) {
  const c = new OffscreenCanvas(w, h);
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  // Thu nhỏ từng nửa để không bị răng cưa
  let cur = src, cw = src.width, ch = src.height;
  while (cw > w * 2) {
    const t = new OffscreenCanvas(cw >> 1, ch >> 1);
    const tg = t.getContext('2d'); tg.imageSmoothingQuality = 'high';
    tg.drawImage(cur, 0, 0, t.width, t.height);
    cur = t; cw = t.width; ch = t.height;
  }
  g.drawImage(cur, 0, 0, w, h);
  return c;
}

function grayBlur(data, w, h) {
  const n = w * h, g = new Float32Array(n), t = new Float32Array(n);
  for (let i = 0, k = 0; i < n; i++, k += 4) g[i] = 0.3 * data[k] + 0.59 * data[k + 1] + 0.11 * data[k + 2];
  for (let y = 0; y < h; y++) {
    const a = y * w, z = a + w - 1;
    for (let i = a + 1; i < z; i++) t[i] = (g[i - 1] + 2 * g[i] + g[i + 1]) / 4;
    t[a] = (3 * g[a] + g[Math.min(z, a + 1)]) / 4; t[z] = (g[Math.max(a, z - 1)] + 3 * g[z]) / 4;
  }
  for (let y = 0; y < h; y++) {
    const up = y ? -w : 0, dn = y < h - 1 ? w : 0;
    for (let i = y * w, z = i + w; i < z; i++) g[i] = (t[i + up] + 2 * t[i] + t[i + dn]) / 4;
  }
  return g;
}

function gradients(g, w, h) {
  const gx = new Float32Array(w * h), gy = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    gx[i] = (g[i - w + 1] + 2 * g[i + 1] + g[i + w + 1] - g[i - w - 1] - 2 * g[i - 1] - g[i + w - 1]) / 8;
    gy[i] = (g[i + w - 1] + 2 * g[i + w] + g[i + w + 1] - g[i - w - 1] - 2 * g[i - w] - g[i - w + 1]) / 8;
  }
  return { gx, gy };
}

// ------------------------------------------------------------------ tìm hình tròn
function findCircles(gray, w, h, rMin, rMax) {
  const { gx, gy } = gradients(gray, w, h);
  const ex = [], ey = [], nx = [], ny = [];
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
    const i = y * w + x, m = hyp(gx[i], gy[i]);
    if (m < 4) continue;
    const ux = gx[i] / m, uy = gy[i] / m;
    const j = Math.round(y + uy) * w + Math.round(x + ux), k = Math.round(y - uy) * w + Math.round(x - ux);
    if (hyp(gx[j], gy[j]) > m || hyp(gx[k], gy[k]) > m) continue;
    ex.push(x); ey.push(y); nx.push(ux); ny.push(uy);
  }
  const n = ex.length, acc = new Uint16Array(w * h), found = [], X = Float32Array.from(ex), Y = Float32Array.from(ey), U = Float64Array.from(nx), V = Float64Array.from(ny);
  for (let r = rMin; r <= rMax; r += r < 30 ? 1 : 2) {
    acc.fill(0);
    const hot = [];
    for (let e = 0; e < n; e++) for (let s = -r; s <= r; s += 2 * r) {
      const cx = (X[e] + s * U[e] + 0.5) | 0, cy = (Y[e] + s * V[e] + 0.5) | 0;
      if (cx > 0 && cy > 0 && cx < w - 1 && cy < h - 1 && ++acc[cy * w + cx] === 3) hot.push(cy * w + cx);
    }
    const need = 0.42 * 2 * Math.PI * r;
    for (const i of hot.sort((a, b) => a - b)) {
      const x = i % w, y = (i - x) / w, v = acc[i] + acc[i - 1] + acc[i + 1] + acc[i - w] + acc[i + w] + acc[i - w - 1] + acc[i - w + 1] + acc[i + w - 1] + acc[i + w + 1];
      if (v >= need) found.push({ x, y, r, s: v / (2 * Math.PI * r) });
    }
  }
  found.sort((a, b) => b.s - a.s);
  const keep = [];
  for (const f of found) {
    if (keep.length > 400) break;
    if (!keep.some(k => hyp(k.x - f.x, k.y - f.y) < 0.6 * Math.max(k.r, f.r))) keep.push(f);
  }
  return keep;
}

// ------------------------------------------------------------------ khớp lưới
function axisFits(vals, lo, hi) {
  const res = [];
  for (let s = lo; s <= hi; s += 0.25) {
    let best = 0, bp = 0;
    for (const p of vals) {
      const ph = p % s;
      let n = 0;
      for (const v of vals) { let d = Math.abs((v - ph) / s); d -= Math.round(d); n += Math.max(0, 1 - Math.abs(d) / 0.16); }
      if (n > best) { best = n; bp = ph; }
    }
    res.push({ s, ph: bp, n: best });
  }
  res.sort((a, b) => b.n - a.n);
  const out = [];
  for (const r of res) if (out.length < 6 && !out.some(o => Math.abs(o.s - r.s) < 1)) out.push(r);
  return out;
}

function refineAxis(vals, s, ph) {
  for (let k = 0; k < 3; k++) {
    let n = 0, si = 0, sv = 0, sii = 0, siv = 0;
    for (const v of vals) {
      const i = Math.round((v - ph) / s);
      if (Math.abs((v - ph) / s - i) > 0.22) continue;
      n++; si += i; sv += v; sii += i * i; siv += i * v;
    }
    const den = n * sii - si * si;
    if (n < 3 || Math.abs(den) < 1e-6) break;
    s = (n * siv - si * sv) / den; ph = (sv - s * si) / n;
  }
  return { s, ph };
}

// Mức rõ của một đoạn kẻ (vạch tối hoặc sáng so với hai bên), lấy trung bình dọc đoạn
const PROF = new Float32Array(256), SORT = new Float32Array(256);
function segEvidence(gray, w, h, x1, y1, x2, y2, half, tight) {
  const dx = x2 - x1, dy = y2 - y1, len = hyp(dx, dy), nx = -dy / len, ny = dx / len, N = 2 * half + 1;
  for (let k = 0; k < N; k++) PROF[k] = 0;
  for (let q = 0; q < 10; q++) {
    const t = 0.32 + 0.04 * q, cx = x1 + dx * t, cy = y1 + dy * t;
    for (let k = -half; k <= half; k++) {
      const x = Math.round(cx + nx * k), y = Math.round(cy + ny * k);
      if (x < 0 || y < 0 || x >= w || y >= h) return 0;
      PROF[k + half] += gray[y * w + x];
    }
  }
  for (let k = 0; k < N; k++) {
    const v = PROF[k] /= 10;
    let j = k;
    while (j > 0 && SORT[j - 1] > v) { SORT[j] = SORT[j - 1]; j--; }
    SORT[j] = v;
  }
  const m = SORT[N >> 1], lim = tight ? Math.min(+tight, half - 1) : half - 1; // tight: dò lệch tối đa mấy điểm ảnh
  let best = 0;
  for (let k = half - lim; k <= half + lim; k++) best = Math.max(best, Math.abs(PROF[k] - m));
  return best;
}

// Điểm khớp lưới: vạch kẻ phải có ở trong bàn, và không có ở ngoài biên hay giữa sông.
// seg(r, c, doc): mức rõ của đoạn kẻ đi từ giao điểm (r, c) sang phải, hoặc xuống dưới nếu doc = 1
function lineScore(occ, seg, photo) { // photo: bàn thật, lề hay in chữ nên chỉ xét trong bàn và ở sông
  const has = (r, c) => occ.has(r * 16 + c);
  let inS = 0, inN = 0, outS = 0, outN = 0;
  for (let r = 0; r < 10; r++) for (let c = -1; c < 9; c++) {
    if (photo && (c < 0 || c > 7)) continue;
    if (has(r, c) || has(r, c + 1)) continue;
    if (c >= 0 && c < 8) { inS += seg(r, c, 0); inN++; } else { outS += seg(r, c, 0); outN++; }
  }
  for (let c = 0; c < 9; c++) for (let r = -1; r < 10; r++) {
    if (photo && (r < 0 || r > 8)) continue;
    if (has(r, c) || has(r + 1, c)) continue;
    if (r >= 0 && r < 9 && !(r === 4 && c > 0 && c < 8)) { inS += seg(r, c, 1); inN++; } else { outS += seg(r, c, 1); outN++; }
  }
  return (inN ? inS / inN : 0) - (photo ? 0.5 : 0.8) * (outN ? outS / outN : 0);
}
const clear = v => clamp((v - 1.5) / 5, 0, 1);
const halfOf = cell => Math.max(3, Math.round(cell * 0.13));

function gridScore(gray, w, h, corners, occ, tight, photo) {
  const H = homography(corners), P = [];
  for (let r = -1; r <= 10; r++) for (let c = -1; c <= 9; c++) P.push(H(c, r));
  const half = halfOf(Math.min(hyp(corners[1][0] - corners[0][0], corners[1][1] - corners[0][1]) / 8, hyp(corners[3][0] - corners[0][0], corners[3][1] - corners[0][1]) / 9));
  return lineScore(occ, (r, c, doc) => {
    const i = (r + 1) * 11 + c + 1, p = P[i], q = P[doc ? i + 11 : i + 1];
    return clear(segEvidence(gray, w, h, p[0], p[1], q[0], q[1], half, tight));
  }, photo);
}

const rectCorners = b => [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]];

// Leo dốc từng góc / từng cạnh / cả khung cho khớp vạch kẻ
function climb(gray, w, h, corners, occ, steps, groups, photo) {
  let cur = gridScore(gray, w, h, corners, occ, true, photo), q = corners.map(p => [...p]);
  for (const st of steps) for (let it = 0; it < 6; it++) {
    let moved = false;
    for (const [idx, ax] of groups) for (const d of [-st, st]) {
      const t = q.map((p, i) => (idx.includes(i) ? (ax ? [p[0], p[1] + d] : [p[0] + d, p[1]]) : p));
      const s = gridScore(gray, w, h, t, occ, true, photo);
      if (s > cur + 1e-4) { cur = s; q = t; moved = true; }
    }
    if (!moved) break;
  }
  return { q, s: cur };
}
const EDGES = [[[0, 3], 0], [[1, 2], 0], [[0, 1], 1], [[2, 3], 1], [[0, 1, 2, 3], 0], [[0, 1, 2, 3], 1]];
const CORNERS = [[[0], 0], [[0], 1], [[1], 0], [[1], 1], [[2], 0], [[2], 1], [[3], 0], [[3], 1]];

// Bình phương tối thiểu cho phép chiếu (hoặc affine) từ các cặp (ô lưới -> pixel)
function solveMap(pairs, projective) {
  const K = projective ? 8 : 6, A = Array.from({ length: K }, () => new Float64Array(K + 1));
  const add = row => { for (let i = 0; i < K; i++) for (let j = 0; j <= K; j++) A[i][j] += row[i] * row[j]; };
  for (const [u0, v0, x, y] of pairs) {
    const u = (u0 - 4) / 4, v = (v0 - 4.5) / 4.5;
    if (projective) { add([u, v, 1, 0, 0, 0, -u * x, -v * x, x]); add([0, 0, 0, u, v, 1, -u * y, -v * y, y]); }
    else { add([u, v, 1, 0, 0, 0, x]); add([0, 0, 0, u, v, 1, y]); }
  }
  for (let i = 0; i < K; i++) A[i][i] += 1e-6;
  for (let i = 0; i < K; i++) {
    let p = i;
    for (let r = i + 1; r < K; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    [A[i], A[p]] = [A[p], A[i]];
    if (Math.abs(A[i][i]) < 1e-9) return null;
    for (let r = 0; r < K; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let k = i; k <= K; k++) A[r][k] -= f * A[i][k]; }
  }
  const m = A.map((r, i) => r[K] / r[i]);
  if (!projective) m.push(0, 0);
  return (u0, v0) => { const u = (u0 - 4) / 4, v = (v0 - 4.5) / 4.5, d = m[6] * u + m[7] * v + 1; return [(m[0] * u + m[1] * v + m[2]) / d, (m[3] * u + m[4] * v + m[5]) / d]; };
}

// Từ khung gần đúng, ghép quân với giao điểm gần nhất rồi tính lại phối cảnh, lặp vài vòng
function perspective(gray, w, h, corners, circles) {
  let q = corners, occ = new Set(), n = 0;
  for (let it = 0; it < 8; it++) {
    const H = homography(q), used = new Map();
    const cell = hyp(q[1][0] - q[0][0], q[1][1] - q[0][1]) / 8;
    for (const c of circles) {
      let b = null;
      for (let r = 0; r < 10; r++) for (let k = 0; k < 9; k++) { const p = H(k, r), d = hyp(p[0] - c.x, p[1] - c.y); if (!b || d < b.d) b = { d, r, k, c }; }
      if (b.d > cell * (it < 3 ? 0.48 : 0.34)) continue;
      const key = b.r * 16 + b.k;
      if (!used.has(key) || used.get(key).d > b.d) used.set(key, b);
    }
    n = used.size;
    if (n < 6) return null;
    const M = solveMap([...used.values()].map(b => [b.k, b.r, b.c.x, b.c.y]), it >= 2 && n >= 8);
    if (!M) return null;
    q = [M(0, 0), M(8, 0), M(8, 9), M(0, 9)];
    if (q.some(p => !isFinite(p[0]) || p[0] < -w * 0.15 || p[0] > w * 1.15 || p[1] < -h * 0.15 || p[1] > h * 1.15)) return null;
    occ = new Set(used.keys());
  }
  const cell = hyp(q[1][0] - q[0][0], q[1][1] - q[0][1]) / 8;
  const r = climb(gray, w, h, q, occ, [cell * 0.12, cell * 0.06, cell * 0.03], [...EDGES, ...CORNERS]);
  return { q: r.q, s: r.s, occ, n };
}
// Bàn thật quay từ trên xuống: lưới vuông nhưng quân đặt tay nằm lệch giao điểm nên không suy ra lưới từ quân được.
// Cộng dồn độ rõ của vạch theo từng cột, từng hàng ảnh rồi tìm 9 cột và 10 hàng cách đều trúng vạch.
// Máy quay hơi nghiêng thì vạch cũng nghiêng: chọn độ nghiêng cho vạch nổi rõ nhất trước đã.
function linesOf(gray, w, h, turn, a, z, n, lo, hi) {
  const lim = turn ? h : w, st = turn ? w : 1, go = turn ? 1 : w, d = Math.max(2, Math.round(lo * 0.07)), A = Math.max(0, Math.round(a)), Z = Math.min((turn ? w : h) - 1, Math.round(z)), mid = (A + Z) / 2;
  const sum = (tilt, skip) => {
    const v = new Float32Array(lim); let c = 0;
    for (let m = A; m <= Z; m += skip, c++) {
      const off = Math.round(tilt * (m - mid)), from = Math.max(d, d - off), to = Math.min(lim - d, lim - d - off);
      for (let p = from, i = (p + off) * st + m * go; p < to; p++, i += st) { const g = gray[i], l = gray[i - d * st] - g, r = gray[i + d * st] - g; if (l * r > 0) v[p] += Math.min(Math.abs(l), Math.abs(r), 14); }
    }
    for (let p = 0; p < lim; p++) v[p] = Math.sqrt(v[p] / c);
    return v;
  };
  let tilt = 0, sharp = 0;
  for (let t = -0.1; t <= 0.1001; t += 0.01) { const v = sum(t, 4); let s = 0; for (const x of v) s += x ** 4; if (s > sharp * (Math.abs(t) < 0.005 ? 0.97 : 1)) { sharp = s; tilt = t; } }
  const v = sum(tilt, 1), near = v.map((x, k) => Math.max(x, v[k - 1] || 0, v[k + 1] || 0)), all = [];
  for (let s = lo; s <= hi; s += 0.25) {
    let b = null;
    for (let p = 0; p + n * s < lim; p += 0.5) {
      let t = 0, low = 9;
      for (let k = 0; k <= n; k++) { const x = near[Math.round(p + k * s)] || 0; t += x; if (x < low) low = x; }
      // Vạch ngoài biên bàn là dấu hiệu đặt lệch một ô
      t = (t + 2 * low) / (n + 3) - 0.25 * ((near[Math.round(p - s)] || 0) + (near[Math.round(p + (n + 1) * s)] || 0));
      if (!b || t > b.t) b = { t, p, s, tilt, mid };
    }
    if (b) all.push(b);
  }
  const out = [];
  for (const b of all.sort((x, y) => y.t - x.t)) if (out.length < 3 && !out.some(o => Math.abs(o.p - b.p) < 0.4 * b.s && Math.abs(o.s - b.s) < 0.04 * b.s)) out.push(b);
  return out;
}
function snapLines(gray, w, h, circles, rm) {
  const xs = circles.map(c => c.x), ys = circles.map(c => c.y), lo = rm * 1.75, hi = rm * 4.2;
  const X = linesOf(gray, w, h, false, Math.min(...ys), Math.max(...ys), 8, lo, hi), Y = linesOf(gray, w, h, true, Math.min(...xs), Math.max(...xs), 9, lo, hi);
  let best = null;
  for (const x of X) for (const y of Y) {
    if (y.s / x.s < 0.8 || y.s / x.s > 1.25) continue;
    const at = (c, r) => { const U = x.p + c * x.s, V = y.p + r * y.s, px = (U + x.tilt * (V - y.tilt * y.mid - x.mid)) / (1 - x.tilt * y.tilt); return [px, V + y.tilt * (px - y.mid)]; };
    const q = [at(0, 0), at(8, 0), at(8, 9), at(0, 9)], occ = seats(q, circles);
    if (occ.size < Math.max(4, circles.length * 0.6)) continue;
    const s = gridScore(gray, w, h, q, occ, 2);
    if (!best || s > best.s) best = { q, occ, s };
  }
  if (!best || best.s < 0.3) return null;
  const r = climb(gray, w, h, best.q, best.occ, [2, 1, 0.5], [...EDGES, ...CORNERS]);
  return { corners: r.q, g: r.s, n: best.occ.size };
}
// ---- bàn nhìn xiên, hoặc quay ngang (sông nằm dọc)
// Tìm từng vạch kẻ: a, b là chỗ vạch cắt hai đầu dải đang xét; e là phần vạch nhìn thấy được
function strokes(gray, w, h, turn, t0, t1, d) {
  const lim = turn ? h : w, st = turn ? w : 1, go = turn ? 1 : w, M = 48, R = new Float32Array(M * lim), span = Math.round(Math.min(0.42 * (t1 - t0), lim * 0.3)), W = 2 * span + 1;
  for (let k = 0; k < M; k++) {
    const m = Math.round(t0 + (t1 - t0) * k / (M - 1)); let u = 0, v = 0;
    for (let p = d; p < lim - d; p++) { const i = p * st + m * go, g = gray[i], l = gray[i - d * st] - g, r = gray[i + d * st] - g, x = l * r > 0 ? Math.min(Math.abs(l), Math.abs(r), 10) / 10 : 0, o = k * lim + p; R[o - 1] = Math.max(u, v, x); u = v; v = x; }
  }
  const E = new Float32Array(lim * W);
  for (let a = 0; a < lim; a++) for (let j = 0; j < W; j++) {
    const b = a + j - span; if (b < 0 || b >= lim) continue;
    const f = (b - a) / (M - 1); let t = 0;
    for (let k = 0; k < M; k += 3) t += R[k * lim + ((a + f * k + 0.5) | 0)];
    if (t < 4) continue;
    for (let k = 1; k < M; k++) if (k % 3) t += R[k * lim + ((a + f * k + 0.5) | 0)];
    E[a * W + j] = t / M;
  }
  let top = 0; for (const x of E) if (x > top) top = x;
  const c = [];
  for (let a = 1; a < lim - 1; a++) for (let j = 1; j < W - 1; j++) { const i = a * W + j, x = E[i]; if (x > 0.3 * top && x > 0.2 && x >= E[i - 1] && x >= E[i + 1] && x >= E[i - W] && x >= E[i + W]) c.push({ a, b: a + j - span, e: x }); }
  const out = [];
  for (const x of c.sort((p, q) => q.e - p.e)) { if (out.length >= 34) break; if (!out.some(o => (Math.abs(o.a - x.a) < 2 * d && Math.abs(o.b - x.b) < 2 * d) || (o.a - x.a) * (o.b - x.b) < 0)) out.push({ ...x, m: (x.a + x.b) / 2, d: x.b - x.a }); }
  return out.sort((p, q) => p.m - q.m);
}
// Chọn N vạch cách nhau đúng kiểu phối cảnh: vị trí theo phép chiếu một chiều, và mọi vạch cùng chụm về một điểm
function family(L, N, lo, hi) {
  const all = [], n = L.length, tol = Math.max(1.6, lo * 0.1), done = new Set();
  if (n < N - 3) return all;
  // first[x]: vạch đầu tiên có vị trí từ x trở đi, để khỏi dò cả danh sách
  const first = [], end = L[n - 1].m + 2 * tol + 2; for (let x = 0, i = 0; x <= end; x++) { while (i < n && L[i].m < x) i++; first.push(i); }
  for (let i = 0; i < n; i++) for (let k = i + 2; k < n; k++) {
    const A = L[i], B = L[k], sl = (B.d - A.d) / (B.m - A.m), D = m => A.d + sl * (m - A.m);
    if (B.m - A.m < 2 * lo || Math.abs(sl) > 0.25) continue;
    for (let j = i + 1; j < k; j++) {
      const C = L[j];
      if (Math.abs(C.d - D(C.m)) > 2.5 * tol) continue;
      for (let q = 1; q < N - 1; q++) {
        const s1 = (C.m - A.m) / q; if (s1 > hi || s1 < lo) continue;
        for (let r = q + 1; r < N; r++) {
          const s3 = (B.m - C.m) / (r - q); if (s3 > hi || s3 < lo || s3 > 1.7 * s1 || s1 > 1.7 * s3) continue;
          const s2 = (B.m - A.m) / r, c = (s1 - s2) / (B.m - C.m), al = s1 + c * C.m, f = t => (A.m + al * t) / (1 + c * t);
          for (let p = 0; p + r < N; p++) {
            if (done.has(((i * 40 + j) * 40 + k) * 1000 + (p * 10 + q) * 10 + r)) continue;
            const x0 = f(-p), x1 = f(1 - p), y0 = f(N - 2 - p), y1 = f(N - 1 - p);
            if (!(x1 - x0 > 0.6 * lo && y1 - y0 > 0.6 * lo && x1 - x0 < 1.3 * hi && y1 - y0 < 1.3 * hi)) continue;
            let s = 0, miss = 0; const hit = [], at = [];
            for (let t = 0; t <= N + 1 && miss < 4; t++) { // N và N+1: hai vạch ngay ngoài biên
              const m = f((t <= N ? t : -1) - p); let b = -1;
              if (m > -tol) for (let z = first[Math.max(0, Math.floor(m - tol))] ?? n; z < n && L[z].m < m + tol; z++) if (L[z].m > m - tol && Math.abs(L[z].d - D(m)) < 2.5 * tol && (b < 0 || L[z].e > L[b].e)) b = z;
              if (t >= N) { if (b >= 0) s -= 0.6 * L[b].e; } else { if (b >= 0) s += L[b].e; else miss++; hit.push(b < 0 ? null : L[b]); at.push(b); }
            }
            if (miss > 3) continue;
            all.push({ s, hit, x0, y1 });
            // Bộ ba nào nằm gọn trong họ vừa tìm thì khỏi thử lại
            for (let x = 0; x < N; x++) if (at[x] >= 0) for (let y = x + 1; y < N; y++) if (at[y] >= 0) for (let z = y + 1; z < N; z++) if (at[z] >= 0) done.add(((at[x] * 40 + at[y]) * 40 + at[z]) * 1000 + (x * 10 + y - x) * 10 + z - x);
          }
        }
      }
    }
  }
  const out = [];
  for (const x of all.sort((p, q) => q.s - p.s)) { if (out.length >= 5) break; if (!out.some(o => Math.abs(o.x0 - x.x0) < 0.35 * lo && Math.abs(o.y1 - x.y1) < 0.35 * lo)) out.push(x); }
  return out;
}
// Nắn lưới theo giao điểm của các vạch đã nhận. Vạch nào lệch hẳn (viền kép, mép bàn) thì bỏ ra rồi tính lại
function meet(V, H, side, x0, x1, y0, y1) {
  V = [...V]; H = [...H];
  for (let it = 0; it < 6; it++) {
    const pairs = [];
    V.forEach((a, i) => a && H.forEach((b, j) => {
      if (!b) return;
      const p = a.d / (y1 - y0), q = b.d / (x1 - x0), x = (a.a + p * (b.a - q * x0 - y0)) / (1 - p * q), y = b.a + q * (x - x0);
      pairs.push(side ? [j, 9 - i, x, y, i, j] : [i, j, x, y, i, j]);
    }));
    if (pairs.length < 12) return null;
    const M = solveMap(pairs, true); if (!M) return null;
    const ev = V.map(() => [0, 0]), eh = H.map(() => [0, 0]);
    for (const [u, v, x, y, i, j] of pairs) { const p = M(u, v); ev[i][0] += Math.abs(p[0] - x); ev[i][1]++; eh[j][0] += Math.abs(p[1] - y); eh[j][1]++; }
    let worst = 0.9, drop = null;
    ev.forEach(([s, n], i) => { if (n && s / n > worst) { worst = s / n; drop = [V, i]; } }); eh.forEach(([s, n], j) => { if (n && s / n > worst) { worst = s / n; drop = [H, j]; } });
    if (!drop || it === 5 || drop[0].filter(Boolean).length <= 5) return M;
    drop[0][drop[1]] = null;
  }
}
function photoGrid(gray, w, h, circles, rm) {
  const xs = circles.map(c => c.x), ys = circles.map(c => c.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), lo = rm * 1.75, hi = rm * 6, d = Math.max(2, Math.round(rm * 0.14));
  if (x1 - x0 < 3 * lo || y1 - y0 < 3 * lo) return null;
  const V = strokes(gray, w, h, false, y0, y1, d), H = strokes(gray, w, h, true, x0, x1, d);
  const got = [];
  for (const side of [false, true]) for (const v of family(V, side ? 10 : 9, lo, hi)) for (const r of family(H, side ? 9 : 10, lo, hi)) {
    const M = meet(v.hit, r.hit, side, x0, x1, y0, y1); if (!M) continue;
    const q = [M(0, 0), M(8, 0), M(8, 9), M(0, 9)], occ = seats(q, circles);
    if (occ.size < Math.max(4, circles.length * 0.5)) continue;
    // full: đủ vạch tới đâu (19 là đủ cả), đã trừ vạch thừa ngay ngoài biên
    const full = (v.s + r.s) / 19;
    got.push({ q, occ, full, t: gridScore(gray, w, h, q, occ, 2, true) + full + 0.3 * occ.size / circles.length });
  }
  // Vài khung khá nhất: chỉnh cho trúng vạch rồi mới chọn
  let best = null;
  const seen = [], cell = q => hyp(q[1][0] - q[0][0], q[1][1] - q[0][1]) / 8;
  for (const c of got.sort((a, b) => b.t - a.t)) {
    if (seen.length >= 3) break;
    if (seen.some(o => o.q.every((p, i) => hyp(p[0] - c.q[i][0], p[1] - c.q[i][1]) < 0.4 * cell(c.q)))) continue;
    seen.push(c);
    const r = climb(gray, w, h, c.q, c.occ, [1.5, 0.75], [...EDGES, ...CORNERS], true), t = r.s + c.full + 0.3 * c.occ.size / circles.length;
    if (!best || t > best.t) best = { corners: r.q, g: r.s - 0.5 * (1 - c.full), n: c.occ.size, t };
  }
  return best && best.g > 0.3 ? best : null;
}
// Ô có quân ứng với một khung
function seats(q, circles) {
  const H = homography(q), cell = hyp(q[1][0] - q[0][0], q[1][1] - q[0][1]) / 8, occ = new Set();
  for (const c of circles) {
    let b = null;
    for (let r = 0; r < 10; r++) for (let k = 0; k < 9; k++) { const p = H(k, r), d = hyp(p[0] - c.x, p[1] - c.y); if (!b || d < b.d) b = { d, k, r }; }
    if (b.d < cell * 0.48) occ.add(b.r * 16 + b.k);
  }
  return occ;
}
function fitBoard(gray, w, h, circles, quick) {
  const rm = median(circles.map(c => c.r));
  const xs = circles.map(c => c.x), ys = circles.map(c => c.y);
  const ax = axisFits(xs, rm * 1.75, rm * 3.3), ay = axisFits(ys, rm * 1.75, rm * 3.3);
  const cands = [];
  for (const fx of ax) for (const fy of ay) {
    const ratio = fy.s / fx.s;
    if (ratio < 0.8 || ratio > 1.25) continue;
    const rx = refineAxis(xs, fx.s, fx.ph), ry = refineAxis(ys, fy.s, fy.ph);
    const inl = circles.map(c => {
      const i = (c.x - rx.ph) / rx.s, j = (c.y - ry.ph) / ry.s;
      return { i: Math.round(i), j: Math.round(j), e: Math.max(Math.abs(i - Math.round(i)), Math.abs(j - Math.round(j))), c };
    }).filter(p => p.e < 0.24);
    if (inl.length < 4) continue;
    // Thử mọi vị trí đặt khung 9x10
    const is = inl.map(p => p.i), js = inl.map(p => p.j), memo = new Map(), half = halfOf(Math.min(rx.s, ry.s));
    const line = (j, i, doc) => {
      const key = ((j + 512) * 1024 + i + 512) * 2 + doc;
      let v = memo.get(key);
      if (v === undefined) { const x = rx.ph + i * rx.s, y = ry.ph + j * ry.s; memo.set(key, v = clear(segEvidence(gray, w, h, x, y, doc ? x : x + rx.s, doc ? y + ry.s : y, half, false))); }
      return v;
    };
    for (let i0 = Math.min(...is) - 8; i0 <= Math.max(...is); i0++) for (let j0 = Math.min(...js) - 9; j0 <= Math.max(...js); j0++) {
      const inside = inl.filter(p => p.i >= i0 && p.i <= i0 + 8 && p.j >= j0 && p.j <= j0 + 9);
      if (inside.length < Math.max(4, inl.length * 0.6)) continue;
      const b = { x0: rx.ph + i0 * rx.s, y0: ry.ph + j0 * ry.s };
      b.x1 = b.x0 + 8 * rx.s; b.y1 = b.y0 + 9 * ry.s;
      if (b.x0 < -rx.s * 0.3 || b.y0 < -ry.s * 0.3 || b.x1 > w + rx.s * 0.3 || b.y1 > h + ry.s * 0.3) continue;
      const occ = new Set(inside.map(p => (p.j - j0) * 16 + (p.i - i0)));
      const g = lineScore(occ, (r, c, doc) => line(j0 + r, i0 + c, doc));
      const score = g + 0.6 * inside.length / circles.length - 0.25 * inside.reduce((a, p) => a + p.e, 0) / inside.length - 0.3 * Math.abs(ratio - 1);
      cands.push({ ...b, score, g, occ, n: inside.length });
    }
  }
  if (!cands.length) return null;
  cands.sort((a, b) => b.score - a.score);
  // Ảnh chụp màn hình: bàn vuông góc, chỉ cần chỉnh nhẹ 4 cạnh (quân 3D thường lệch tâm so với giao điểm)
  const top = cands[0], flat = climb(gray, w, h, rectCorners(top), top.occ, [2, 1, 0.5], EDGES);
  if (flat.s > 0.72) return { corners: flat.q, g: flat.s, n: top.n };
  if (quick) return null;
  let snap = snapLines(gray, w, h, circles, rm);
  if (snap && snap.g > 0.8) return { ...snap, photo: true };
  const tilt = photoGrid(gray, w, h, circles, rm);
  if (tilt && (!snap || tilt.g > snap.g)) snap = tilt;
  if (snap && snap.g > 0.7) return { ...snap, photo: true };
  // Ảnh chụp nghiêng: thử vài khung khả dĩ với phép chiếu
  let best = null;
  const tried = [];
  for (const c of cands) {
    if (tried.length >= (circles.length < 8 ? 2 : 4)) break;
    if (tried.some(t => Math.hypot(t.x0 - c.x0, t.y0 - c.y0, t.x1 - c.x1, t.y1 - c.y1) < rm * 0.8)) continue;
    tried.push(c);
    const p = perspective(gray, w, h, rectCorners(c), circles);
    if (p && (!best || p.s + 0.01 * p.n > best.s + 0.01 * best.n)) best = p;
  }
  // Vạch kẻ khớp vừa phải: chỉ dùng khi hơn cách nắn nghiêng
  if (snap && snap.g > 0.6 && (!best || snap.g + 0.01 * snap.n > best.s + 0.01 * best.n)) return snap;
  if (!best || best.s < Math.max(0.42, flat.s)) return flat.s > 0.42 ? { corners: flat.q, g: flat.s, n: top.n } : null;
  return { corners: best.q, g: best.s, n: best.n };
}
// Tìm mọi bàn cờ trong ảnh. Trả về 4 góc lưới (trên-trái, trên-phải, dưới-phải, dưới-trái) theo pixel ảnh gốc.
// Quân quá to hay quá nhỏ so với cỡ ảnh đang dò đều dễ trượt, nên dò ở vài cỡ rồi lấy kết quả khớp lưới rõ nhất.
export function findBoards(src) {
  const size = Math.max(src.width, src.height), all = [];
  for (const m of [560, 1100, 800, 400]) {
    if (m === 800 && all.length) break;
    if (m !== 560 && size <= 560 && m > 560) continue;
    all.push(...findAt(src, m));
    // Ảnh khoanh sát một bàn và khớp rõ: khỏi dò tiếp
    if (all.some(b => (b.grid > 0.85 && b.area > 0.4 * src.width * src.height) || (b.photo && b.grid > 0.75 && b.pieces > 9 && b.area > 0.25 * src.width * src.height))) break;
  }
  const mid = b => [0, 1].map(i => b.corners.reduce((a, p) => a + p[i], 0) / 4), keep = [];
  for (const b of all.sort((x, y) => y.grid + 0.01 * y.pieces - x.grid - 0.01 * x.pieces)) {
    const p = mid(b);
    if (!keep.some(o => { const q = mid(o); return hyp(p[0] - q[0], p[1] - q[1]) < 0.45 * Math.sqrt(Math.max(o.area, b.area)); })) keep.push(b);
  }
  return keep.sort((a, b) => b.area - a.area);
}

function findAt(src, most) {
  const k = Math.min(1, most / Math.max(src.width, src.height));
  const w = Math.round(src.width * k), h = Math.round(src.height * k);
  const cv = toCanvas(src, w, h);
  const gray = grayBlur(cv.getContext('2d').getImageData(0, 0, w, h).data, w, h);
  let circles = findCircles(gray, w, h, 8, Math.min(72, Math.round(Math.min(w, h) / 9)));
  const boards = [];
  for (let round = 0; round < 6 && circles.length >= 4; round++) {
    // Nhóm hình tròn cùng cỡ có tổng điểm lớn nhất
    let g = null;
    for (const c of circles) {
      const grp = circles.filter(o => o.r > c.r * 0.78 && o.r < c.r * 1.28);
      const s = grp.reduce((a, o) => a + o.s * o.r, 0);
      if (grp.length >= 4 && (!g || s > g.s)) g = { grp, s };
    }
    if (!g) break;
    const b = fitBoard(gray, w, h, g.grp, boards.some(o => o.photo)); // đã thấy bàn thật thì chỗ còn lại chỉ dò nhanh
    if (!b) { const drop = new Set(g.grp); circles = circles.filter(c => !drop.has(c)); continue; }
    const X = b.corners.map(p => p[0]), Y = b.corners.map(p => p[1]);
    const x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), pad = (x1 - x0) / 8 * 0.7;
    boards.push({ corners: b.corners.map(p => p.map(v => v / k)), grid: b.g, pieces: b.n, photo: b.photo, area: (x1 - x0) * (y1 - y0) / (k * k) });
    circles = circles.filter(c => c.x < x0 - pad || c.x > x1 + pad || c.y < y0 - pad || c.y > y1 + pad);
  }
  return boards;
}

// ------------------------------------------------------------------ nắn phối cảnh
function homography(c) { // (u,v) thuộc [0,8]x[0,9] -> pixel
  const src = [[0, 0], [8, 0], [8, 9], [0, 9]], A = [];
  for (let i = 0; i < 4; i++) {
    const [u, v] = src[i], [x, y] = c[i];
    A.push([u, v, 1, 0, 0, 0, -u * x, -v * x, x], [0, 0, 0, u, v, 1, -u * y, -v * y, y]);
  }
  for (let i = 0; i < 8; i++) {
    let p = i;
    for (let r = i + 1; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    [A[i], A[p]] = [A[p], A[i]];
    for (let r = 0; r < 8; r++) {
      if (r === i) continue;
      const f = A[r][i] / A[i][i];
      for (let k = i; k < 9; k++) A[r][k] -= f * A[i][k];
    }
  }
  const m = A.map((r, i) => r[8] / r[i]);
  const f = (u, v) => { const d = m[6] * u + m[7] * v + 1; return [(m[0] * u + m[1] * v + m[2]) / d, (m[3] * u + m[4] * v + m[5]) / d]; };
  f.m = m;
  return f;
}

const CELL = 60, MARGIN = 45, WW = 8 * CELL + 2 * MARGIN, WH = 9 * CELL + 2 * MARGIN;

function warp(src, corners) {
  const [a, b, , d] = corners;
  const cell = Math.max(hyp(b[0] - a[0], b[1] - a[1]) / 8, hyp(d[0] - a[0], d[1] - a[1]) / 9);
  const k = Math.min(1, 1.25 * CELL / cell);
  const w = Math.max(1, Math.round(src.width * k)), h = Math.max(1, Math.round(src.height * k));
  const im = toCanvas(src, w, h).getContext('2d').getImageData(0, 0, w, h).data;
  const [m0, m1, m2, m3, m4, m5, m6, m7] = homography(corners.map(p => [p[0] * w / src.width, p[1] * h / src.height])).m;
  const out = new Uint8ClampedArray(WW * WH * 4), W4 = w * 4, mx = w - 1.001, my = h - 1.001;
  for (let y = 0, o = 0; y < WH; y++) {
    const v = (y - MARGIN) / CELL;
    for (let x = 0; x < WW; x++, o += 4) {
      const u = (x - MARGIN) / CELL, d = m6 * u + m7 * v + 1;
      let sx = (m0 * u + m1 * v + m2) / d, sy = (m3 * u + m4 * v + m5) / d;
      sx = sx < 0 ? 0 : sx > mx ? mx : sx; sy = sy < 0 ? 0 : sy > my ? my : sy;
      const x0 = sx | 0, y0 = sy | 0, fx = sx - x0, fy = sy - y0, i = (y0 * w + x0) * 4, a = (1 - fx) * (1 - fy), b1 = fx * (1 - fy), c1 = (1 - fx) * fy, d1 = fx * fy;
      out[o] = im[i] * a + im[i + 4] * b1 + im[i + W4] * c1 + im[i + W4 + 4] * d1;
      out[o + 1] = im[i + 1] * a + im[i + 5] * b1 + im[i + W4 + 1] * c1 + im[i + W4 + 5] * d1;
      out[o + 2] = im[i + 2] * a + im[i + 6] * b1 + im[i + W4 + 2] * c1 + im[i + W4 + 6] * d1;
      out[o + 3] = 255;
    }
  }
  return out;
}

// ------------------------------------------------------------------ ô nào có quân
const ANG = 48, COS = [], SIN = [];
for (let i = 0; i < ANG; i++) { COS.push(Math.cos(2 * Math.PI * i / ANG)); SIN.push(Math.sin(2 * Math.PI * i / ANG)); }

// Bảng tia: mỗi điểm ảnh một dãy bit, bit a bật khi mép ở đó vuông góc với bán kính hướng a (hướng ngược lại dùng chung bit).
// Tính sẵn một lần nên lúc dò vòng chỉ còn tra bảng. Chừa lề để khỏi phải xét tràn khung.
const PAD = 34, PW = WW + 2 * PAD, HALF = ANG / 2;
function rays({ gx, gy }) {
  const m = new Uint32Array(PW * (WH + 2 * PAD));
  for (let y = 0; y < WH; y++) for (let x = 0; x < WW; x++) {
    const i = y * WW + x, u = gx[i], v = gy[i];
    if (u * u + v * v <= 9) continue;
    let b = 0;
    for (let a = 0; a < HALF; a++) { const p = Math.abs(u * COS[a] + v * SIN[a]); if (p > 3 && p > 1.8 * Math.abs(v * COS[a] - u * SIN[a])) b |= 1 << a; }
    m[(y + PAD) * PW + x + PAD] = b;
  }
  return m;
}
const spokes = new Map(); // bán kính -> độ lệch ô nhớ của điểm trên vòng, theo từng hướng
function spoke(r) {
  let o = spokes.get(r);
  if (!o) { o = Int32Array.from(COS, (c, a) => (Math.round(256 + r * SIN[a]) - 256) * PW + Math.round(256 + r * c) - 256); spokes.set(r, o); }
  return o;
}

function ringSupport(m, cx, cy, r) {
  let n = 0;
  if (Number.isInteger(cx) && Number.isInteger(cy)) {
    const p = spoke(r - 1), q = spoke(r), s = spoke(r + 1), i = (cy + PAD) * PW + cx + PAD;
    for (let a = 0, b = HALF; a < HALF; a++, b++) n += ((m[i + p[a]] | m[i + q[a]] | m[i + s[a]]) >> a & 1) + ((m[i + p[b]] | m[i + q[b]] | m[i + s[b]]) >> a & 1);
    return n / ANG;
  }
  for (let a = 0; a < ANG; a++) {
    let b = 0;
    for (let d = -1; d <= 1; d++) b |= m[(Math.round(cy + (r + d) * SIN[a]) + PAD) * PW + Math.round(cx + (r + d) * COS[a]) + PAD];
    n += b >> a % HALF & 1;
  }
  return n / ANG;
}

function locatePieces(px) {
  const gr = rays(gradients(grayBlur(px, WW, WH), WW, WH)), cnt = new Int32Array(40);
  // Với mỗi tâm, đi dọc từng tia một lượt là có điểm của mọi bán kính
  const scan = (r, c, rLo, rHi, off) => {
    const best = { s: 0 }, X = MARGIN + c * CELL, Y = MARGIN + r * CELL, K = rHi - rLo + 3, n = rHi - rLo + 1;
    if (n < 1) return best;
    const off1 = new Int32Array(ANG * K), turn = a => (a < HALF ? 2 * a : 2 * (a - HALF) + 1); // tia chẵn trước, tia lẻ sau
    for (let k = 0; k < K; k++) { const o = spoke(rLo - 1 + k); for (let a = 0; a < ANG; a++) off1[a * K + k] = o[turn(a)]; }
    let bs = 0, bR = 0, bx = 0, by = 0;
    for (let dy = -off; dy <= off; dy += 2) for (let dx = -off; dx <= off; dx += 2) {
      const i = (Y + dy + PAD) * PW + X + dx + PAD;
      for (let k = 0; k < n; k++) cnt[k] = 0;
      for (let a = 0, j = 0; a < ANG; a++) {
        if (a === HALF) { let top = 0; for (let k = 0; k < n; k++) if (cnt[k] > top) top = cnt[k]; if (top < 7) { for (let k = 0; k < n; k++) cnt[k] *= 2; break; } }
        const sh = (a < HALF ? 2 * a : 2 * (a - HALF) + 1) % HALF;
        let b = 0;
        for (let k = 0; k < K; k++, j++) b |= (gr[i + off1[j]] >> sh & 1) << k;
        if (!b) continue;
        b = (b | b >> 1 | b << 1) >> 1;
        for (let k = 0; k < n; k++) cnt[k] += b >> k & 1;
      }
      const far = 0.002 * hyp(dx, dy);
      for (let k = 0; k < n; k++) { const s = cnt[k] / ANG - far + 0.0025 * (rLo + k); if (s > bs || (s === bs && rLo + k < bR)) { bs = s; bR = rLo + k; bx = X + dx; by = Y + dy; } }
    }
    return bs ? { s: bs, x: bx, y: by, r: bR } : best;
  };
  const cells = [];
  for (let i = 0; i < 90; i++) cells.push(scan((i / 9) | 0, i % 9, 17, 31, 14));
  // Bán kính chung của bộ quân
  const strong = cells.filter(c => c.s > 0.75);
  const pool = strong.length >= 2 ? strong : [...cells].sort((a, b) => b.s - a.s).slice(0, 4);
  let R0 = 0, bs = -1;
  for (let R = 17; R <= 31; R++) { const s = pool.filter(c => Math.abs(c.r - R) <= 2).reduce((a, c) => a + c.s, 0); if (s > bs) { bs = s; R0 = R; } }
  const R1 = median(pool.filter(c => Math.abs(c.r - R0) <= 2).map(c => c.r));
  const S1 = median(pool.map(c => c.s));
  const out = cells.map((c, i) => (Math.abs(c.r - R1) <= 2 ? c : { ...scan((i / 9) | 0, i % 9, R1 - 2, R1 + 2, 14), alt: c }));
  // Quân đang được nhấc lên giữa nước đi thì to hơn và lệch xa giao điểm: ô nào vòng mờ thì dò rộng thêm
  out.forEach((c, i) => {
    if (S1 < 0.85 || c.s < 0.6 * S1 || c.s > 0.94 * S1) return;
    const w = scan((i / 9) | 0, i % 9, R1 + 3, Math.min(40, Math.round(R1 * 1.45)), 26);
    if (w.s > c.s + 0.05) out[i] = w;
  });
  out.gr = gr;
  return out;
}

// ------------------------------------------------------------------ tách chữ trên mặt quân
const PN = 56;

// Màu gặp nhiều nhất (chữ dày nét như 象 chiếm gần nửa vành nên lấy trung vị sẽ ra màu pha)
function commonColor([r, g, b]) {
  let best = -1, out = [0, 0, 0];
  for (let i = 0; i < r.length; i += 3) {
    let n = 0, s = [0, 0, 0];
    for (let j = 0; j < r.length; j += 2) if (Math.abs(r[j] - r[i]) + Math.abs(g[j] - g[i]) + Math.abs(b[j] - b[i]) < 36) { n++; s[0] += r[j]; s[1] += g[j]; s[2] += b[j]; }
    if (n > best) { best = n; out = s.map(v => v / n); }
  }
  return out;
}

function pieceInk(px, c, deg) {
  const n = PN * PN, rgb = new Float32Array(n * 3), rad = new Float32Array(n);
  const ca = Math.cos(deg * Math.PI / 180), sa = Math.sin(deg * Math.PI / 180);
  const ch = [[], [], []]; // màu mặt quân lấy ở vành sát mép, nơi ít nét chữ nhất
  for (let y = 0; y < PN; y++) for (let x = 0; x < PN; x++) {
    const u = (x + 0.5) / PN * 2 - 1, v = (y + 0.5) / PN * 2 - 1, i = y * PN + x;
    rad[i] = hyp(u, v);
    const sx = clamp(c.x + c.r * (u * ca - v * sa), 0, WW - 1.01), sy = clamp(c.y + c.r * (u * sa + v * ca), 0, WH - 1.01);
    const x0 = sx | 0, y0 = sy | 0, fx = sx - x0, fy = sy - y0, o = (y0 * WW + x0) * 4;
    for (let q = 0; q < 3; q++) {
      const val = (px[o + q] * (1 - fx) + px[o + 4 + q] * fx) * (1 - fy) + (px[o + WW * 4 + q] * (1 - fx) + px[o + WW * 4 + 4 + q] * fx) * fy;
      rgb[i * 3 + q] = val;
      if (rad[i] > (c.limit ?? 0.86) * 0.82 && rad[i] < (c.limit ?? 0.86)) ch[q].push(val);
    }
  }
  const base = commonColor(ch), d = new Float32Array(n), inner = [];
  for (let i = 0; i < n; i++) {
    d[i] = hyp(rgb[i * 3] - base[0], rgb[i * 3 + 1] - base[1], rgb[i * 3 + 2] - base[2]);
    if (rad[i] < 0.8) inner.push(d[i]);
  }
  inner.sort((a, b) => a - b);
  const top = Math.max(20, inner[Math.floor(inner.length * 0.95)]), lo = top * 0.33;
  const ink = new Float32Array(n);
  for (let i = 0; i < n; i++) ink[i] = clamp((d[i] - lo) / (top - lo), 0, 1);
  // Màu nét chữ và màu mặt quân
  const sum = [0, 0, 0]; let m = 0;
  for (let i = 0; i < n; i++) if (rad[i] < 0.75 && ink[i] > 0.7) { for (let q = 0; q < 3; q++) sum[q] += rgb[i * 3 + q]; m++; }
  const inkRgb = m ? sum.map(v => v / m) : base;
  return { ink, rad, rgb, base, inkRgb, contrast: top };
}

// Quân thường có vòng tròn trang trí quanh chữ, và ở quân 3D vòng này lệch tâm so với mép quân.
// Tìm vòng đó rồi thu vùng đọc vào bên trong để chỉ còn lại chữ.
function insideRing(gr, c, near) {
  const all = [];
  let top = 0;
  for (let R = near ? near - 1 : Math.round(c.r * 0.66); R <= (near ? near + 1 : c.r * 0.93); R += 0.5) {
    const m = Math.round(c.r * (near ? 0.3 : 0.2));
    let b = null;
    for (let dy = -m; dy <= m; dy++) for (let dx = -m; dx <= m; dx++) {
      if (R + hyp(dx, dy) > c.r * 1.06) continue;
      const s = ringSupport(gr, c.x + dx, c.y + dy, R) - 0.004 * hyp(dx, dy);
      if (!b || s > b.s) b = { s, R, dx, dy };
    }
    if (b) { all.push(b); top = Math.max(top, b.s); }
  }
  if (top < (near ? 0.55 : 0.82)) return { ...c, limit: 0.86 };
  // Đã biết cỡ vòng chung: chọn vòng rõ nhất và gần cỡ đó nhất
  if (near) { const v = b => b.s - 0.04 * Math.abs(b.R - near), b = all.reduce((p, q) => (v(q) > v(p) ? q : p)); return { x: c.x + b.dx, y: c.y + b.dy, r: b.R - 2, limit: 1, ring: b.R, s: b.s }; }
  // Lấy đỉnh đầu tiên tính từ trong ra: đó là vòng trong cùng
  let k = all.findIndex(b => b.s >= 0.95 * top);
  while (k + 1 < all.length && all[k + 1].s > all[k].s) k++;
  const b = all[k];
  return { x: c.x + b.dx, y: c.y + b.dy, r: b.R - 2, limit: 1, ring: b.R, s: b.s };
}

// Các quân trên một bàn cùng một bộ nên vòng phải bằng nhau. Quân nào lệch hẳn số đông
// (nét chữ, con trỏ chuột bị nhầm thành vòng) thì dò lại quanh cỡ chung.
function rings(gr, list) {
  for (const q of list) q.g = insideRing(gr, q);
  const R = list.filter(q => q.g.ring).map(q => q.g.ring);
  if (R.length < 3 || R.length < list.length * 0.5) return;
  // Vạch vòng có hai mép; lấy mép trong: cỡ nhỏ nhất mà đủ nhiều quân cùng có
  const many = v => R.filter(r => r >= v - 0.5 && r <= v + 0.5).length;
  let m = [...R].sort((a, b) => a - b).find(v => many(v) >= list.length * 0.3);
  while (m && many(m + 0.5) > many(m)) m += 0.5;
  if (!m || R.filter(r => Math.abs(r - m) <= 2).length < list.length * 0.5) return;
  const size = median(list.map(q => q.r));
  for (const q of list) if (!q.g.ring || Math.abs(q.g.ring - m) > 0.5) {
    // Quân đang nhấc lên to hơn thì vòng cũng to hơn theo
    const g = insideRing(gr, q, q.r > size + 3 ? Math.round(2 * m * q.r / size) / 2 : m);
    if (!q.g.ring || (g.ring && g.s > q.g.s - 0.12)) q.g = g;
  }
  // Bàn vẽ trên màn hình: tâm vòng cách giao điểm một khoảng đều nhau. Quân nào lệch riêng thì dò lại ngay chỗ đáng lẽ phải có.
  const on = list.filter(q => q.g.ring).map(q => [q.i % 9, (q.i / 9) | 0, q.g.x - MARGIN - (q.i % 9) * CELL, q.g.y - MARGIN - ((q.i / 9) | 0) * CELL]);
  let good = on, fx = null, fy = null;
  for (let it = 0; it < 3 && good.length >= 5; it++) {
    fx = plane(good.map(p => [p[0], p[1], p[2]])); fy = plane(good.map(p => [p[0], p[1], p[3]]));
    const e = on.map(p => hyp(p[2] - fx(p[0], p[1]), p[3] - fy(p[0], p[1]))), lim = Math.max(2, 1.5 * median(e));
    good = on.filter((p, i) => e[i] <= lim);
  }
  if (!fx || good.length < list.length * 0.6) return;
  const err = median(good.map(p => hyp(p[2] - fx(p[0], p[1]), p[3] - fy(p[0], p[1]))));
  if (err > 2) return;
  for (const q of list) {
    const c = q.i % 9, r = (q.i / 9) | 0, x = MARGIN + c * CELL + fx(c, r), y = MARGIN + r * CELL + fy(c, r);
    if (q.g.ring && hyp(q.g.x - x, q.g.y - y) <= 2) continue;
    let b = null;
    for (let R = m - 0.5; R <= m + 0.5; R += 0.5) for (let dy = -2; dy <= 2; dy += 0.5) for (let dx = -2; dx <= 2; dx += 0.5) {
      const s = ringSupport(gr, x + dx, y + dy, R);
      if (!b || s > b.s) b = { x: x + dx, y: y + dy, r: R - 2, limit: 1, ring: R, s };
    }
    // Lệch xa mà vòng riêng vẫn rõ hơn: quân đang được nhấc lên giữa nước đi
    if (b.s > 0.5 && b.s > (q.g.s || 0) - (hyp(q.g.x - x, q.g.y - y) > 6 ? 0.05 : 0.25)) q.g = b;
  }
}

// Mặt phẳng z = a + b*u + c*v khớp nhất với các điểm [u, v, z]; dùng trung vị nếu ít điểm
function plane(p) {
  const n = p.length, mu = p.reduce((a, q) => a + q[0], 0) / n, mv = p.reduce((a, q) => a + q[1], 0) / n, mz = median(p.map(q => q[2]));
  let uu = 6, vv = 6, uv = 0, uz = 0, vz = 0;
  for (const [u, v, z] of p) { const a = u - mu, b = v - mv, c = z - mz; uu += a * a; vv += b * b; uv += a * b; uz += a * c; vz += b * c; }
  const D = uu * vv - uv * uv, b = (uz * vv - vz * uv) / D, c = (vz * uu - uz * uv) / D;
  return (u, v) => mz + b * (u - mu) + c * (v - mv);
}
const FN = 32;

// Chuẩn hóa chữ về khung 32x32 rồi tính đặc trưng
function features(ink, size, limit) {
  const col = new Float32Array(size), row = new Float32Array(size);
  let tot = 0;
  const val = (x, y) => {
    const u = (x + 0.5) / size * 2 - 1, v = (y + 0.5) / size * 2 - 1;
    return hyp(u, v) < limit ? ink[y * size + x] : 0;
  };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { let v = val(x, y); v = v > 0.35 ? v : 0; col[x] += v; row[y] += v; tot += v; }
  if (tot < size * size * 0.01) return null;
  const range = a => {
    let s = 0, lo = 0, hi = size - 1;
    for (let i = 0; i < size; i++) { s += a[i]; if (s > tot * 0.012) { lo = i; break; } }
    s = 0;
    for (let i = size - 1; i >= 0; i--) { s += a[i]; if (s > tot * 0.012) { hi = i; break; } }
    return [lo, hi + 1];
  };
  const [x0, x1] = range(col), [y0, y1] = range(row);
  return describeInk(resample(val, size, x0, x1, y0, y1));
}

function resample(val, size, x0, x1, y0, y1) {
  let bw = x1 - x0, bh = y1 - y0;
  const mx = Math.max(bw, bh) / 1.45; // giữ một phần tỉ lệ gốc
  if (bw < mx) { x0 -= (mx - bw) / 2; bw = mx; }
  if (bh < mx) { y0 -= (mx - bh) / 2; bh = mx; }
  const im = new Float32Array(FN * FN), P = 2, IN = FN - 2 * P;
  for (let y = 0; y < FN; y++) for (let x = 0; x < FN; x++) {
    let s = 0;
    for (let q = 0; q < 4; q++) {
      const sx = x0 + ((x + 0.25 + 0.5 * (q & 1) - P) / IN) * bw - 0.5, sy = y0 + ((y + 0.25 + 0.5 * (q >> 1) - P) / IN) * bh - 0.5;
      const xi = Math.floor(sx), yi = Math.floor(sy), fx = sx - xi, fy = sy - yi;
      const g = (a, b) => (a >= 0 && b >= 0 && a < size && b < size ? val(a, b) : 0);
      s += (g(xi, yi) * (1 - fx) + g(xi + 1, yi) * fx) * (1 - fy) + (g(xi, yi + 1) * (1 - fx) + g(xi + 1, yi + 1) * fx) * fy;
    }
    im[y * FN + x] = s / 4;
  }
  return im;
}

function blur(a, n) {
  const t = new Float32Array(n * n), o = new Float32Array(n * n), k = [1, 4, 6, 4, 1];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x;
    if (x > 1 && x < n - 2) { t[i] = (a[i - 2] + 4 * a[i - 1] + 6 * a[i] + 4 * a[i + 1] + a[i + 2]) / 16; continue; }
    let s = 0; for (let d = -2; d <= 2; d++) { const q = x + d; if (q >= 0 && q < n) s += k[d + 2] * a[y * n + q]; } t[i] = s / 16;
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x;
    if (y > 1 && y < n - 2) { o[i] = (t[i - 2 * n] + 4 * t[i - n] + 6 * t[i] + 4 * t[i + n] + t[i + 2 * n]) / 16; continue; }
    let s = 0; for (let d = -2; d <= 2; d++) { const q = y + d; if (q >= 0 && q < n) s += k[d + 2] * t[q * n + x]; } o[i] = s / 16;
  }
  return o;
}

const unit = v => { let s = 0; for (const x of v) s += x * x; s = Math.sqrt(s) || 1; for (let i = 0; i < v.length; i++) v[i] /= s; return v; };

function describeInk(im) {
  const b = blur(im, FN), ncc = blur(b, FN);
  let m = 0;
  for (const v of ncc) m += v;
  m /= ncc.length;
  for (let i = 0; i < ncc.length; i++) ncc[i] -= m;
  unit(ncc);
  const G = 7, BINS = 8, hog = new Float32Array(G * G * BINS);
  for (let y = 1; y < FN - 1; y++) for (let x = 1; x < FN - 1; x++) {
    const i = y * FN + x, gx = b[i + 1] - b[i - 1], gy = b[i + FN] - b[i - FN], mag = hyp(gx, gy);
    if (mag < 0.02) continue;
    let a = Math.atan2(gy, gx) / Math.PI; if (a < 0) a += 1; a = (a % 1) * BINS;
    const cx = (x + 0.5) / FN * G - 0.5, cy = (y + 0.5) / FN * G - 0.5, xi = Math.floor(cx), yi = Math.floor(cy), ai = Math.floor(a);
    for (let p = 0; p < 2; p++) for (let q = 0; q < 2; q++) for (let z = 0; z < 2; z++) {
      const X = xi + p, Y = yi + q;
      if (X < 0 || Y < 0 || X >= G || Y >= G) continue;
      hog[(Y * G + X) * BINS + (ai + z) % BINS] += mag * (p ? cx - xi : 1 - cx + xi) * (q ? cy - yi : 1 - cy + yi) * (z ? a - ai : 1 - a + ai);
    }
  }
  for (let i = 0; i < hog.length; i++) hog[i] = Math.sqrt(hog[i]);
  return { im, ncc, hog: unit(hog) };
}

function dot(a, b) { // độ dài luôn chia hết cho 4
  let s0 = 0, s1 = 0, s2 = 0, s3 = 0;
  for (let i = 0; i < a.length; i += 4) { s0 += a[i] * b[i]; s1 += a[i + 1] * b[i + 1]; s2 += a[i + 2] * b[i + 2]; s3 += a[i + 3] * b[i + 3]; }
  return s0 + s1 + s2 + s3;
}

function similarity(a, b) {
  const s = dot(a.ncc, b.ncc), t = dot(a.hog, b.hog);
  return 0.5 * Math.max(0, s) + 0.5 * clamp((t - 0.5) / 0.5, 0, 1);
}

// ------------------------------------------------------------------ quân thật xoay mọi hướng
const HN = 16, TURN = 10, TURNS = 360 / TURN, TWIN = 0.84;
// Bản phác 16x16 của chữ: đủ để dò góc xoay, rẻ hơn nhiều so với so đầy đủ
function sketch(im) {
  const a = blur(im, HN); let m = 0;
  for (const v of a) m += v;
  m /= a.length;
  for (let i = 0; i < a.length; i++) a[i] -= m;
  return unit(a);
}
// Cắt khung chữ rồi đưa về N x N; kết quả như features + resample nhưng tách riêng hai chiều nên nhanh hơn
function glyph(a, n, N, P) {
  const col = new Float32Array(n), row = new Float32Array(n); let tot = 0;
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) { const v = a[i]; if (v > 0.35) { col[x] += v; row[y] += v; tot += v; } }
  if (tot < n * n * 0.01) return null;
  const axis = v => {
    let s = 0, lo = 0, hi = n - 1;
    for (let i = 0; i < n; i++) { s += v[i]; if (s > tot * 0.012) { lo = i; break; } }
    s = 0;
    for (let i = n - 1; i >= 0; i--) { s += v[i]; if (s > tot * 0.012) { hi = i; break; } }
    return [lo, hi + 1 - lo];
  };
  const X = axis(col), Y = axis(row), most = Math.max(X[1], Y[1]) / 1.45, at = new Int32Array(8 * N), w = new Float32Array(8 * N), IN = N - 2 * P;
  [X, Y].forEach(([lo, len], k) => {
    if (len < most) { lo -= (most - len) / 2; len = most; }
    for (let i = 0; i < N; i++) for (let q = 0; q < 2; q++) {
      const s = lo + ((i + 0.25 + 0.5 * q - P) / IN) * len - 0.5, f = Math.floor(s), o = 4 * (k * N + i) + 2 * q;
      if (f >= 0 && f < n) { at[o] = f; w[o] = (1 - s + f) / 2; }
      if (f + 1 >= 0 && f + 1 < n) { at[o + 1] = f + 1; w[o + 1] = (s - f) / 2; }
    }
  });
  const t = new Float32Array(n * N), im = new Float32Array(N * N);
  for (let y = 0; y < n; y++) { if (!row[y] && y && y < n - 1 && !row[y - 1] && !row[y + 1]) continue; for (let x = 0, o = 0; x < N; x++, o += 4) { const b = y * n; t[y * N + x] = a[b + at[o]] * w[o] + a[b + at[o + 1]] * w[o + 1] + a[b + at[o + 2]] * w[o + 2] + a[b + at[o + 3]] * w[o + 3]; } }
  for (let y = 0, o = 4 * N; y < N; y++, o += 4) { const a0 = at[o] * N, a1 = at[o + 1] * N, a2 = at[o + 2] * N, a3 = at[o + 3] * N, w0 = w[o], w1 = w[o + 1], w2 = w[o + 2], w3 = w[o + 3]; for (let x = 0; x < N; x++) im[y * N + x] = t[a0 + x] * w0 + t[a1 + x] * w1 + t[a2 + x] * w2 + t[a3 + x] * w3; }
  return im;
}
const half = (a, n) => { const k = n >> 1, o = new Float32Array(k * k); for (let y = 0; y < k; y++) for (let x = 0; x < k; x++) { const i = 2 * y * n + 2 * x; o[y * k + x] = (a[i] + a[i + 1] + a[i + n] + a[i + n + 1]) / 4; } return o; };
// Xoay mặt quân n x n một góc quanh tâm
function spin(a, n, deg, limit) {
  const top = (limit * n / 2) ** 2, o = new Float32Array(n * n), ca = Math.cos(deg * Math.PI / 180), sa = Math.sin(deg * Math.PI / 180), m = (n - 1) / 2;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x - m, v = y - m;
    if (u * u + v * v >= top) continue;
    const sx = m + u * ca - v * sa, sy = m + u * sa + v * ca, x0 = Math.floor(sx), y0 = Math.floor(sy);
    if (x0 < 0 || y0 < 0 || x0 >= n - 1 || y0 >= n - 1) continue;
    const fx = sx - x0, fy = sy - y0, i = y0 * n + x0;
    o[y * n + x] = (a[i] * (1 - fx) + a[i + 1] * fx) * (1 - fy) + (a[i + n] * (1 - fx) + a[i + n + 1] * fx) * fy;
  }
  return o;
}
// Quân thật có vành in màu quanh chữ. Tìm mép trong của vành theo chính màu mực: ngay ngoài mép là mực gần kín vòng, ngay trong mép gần như trống.
// Cả bộ quân chung một cỡ vành, nên lấy cỡ chung rồi chỉ dò lại tâm từng quân.
const RIM = Array.from({ length: 29 }, (_, k) => 8 + k / 2);
function trim(px, list, sides) {
  // Mỗi bên một màu mặt quân; quân nào lấy nhầm màu vành làm màu mặt thì theo số đông
  for (const side of ['w', 'b']) {
    const own = list.filter((q, n) => sides[n].side === side), mid = [0, 1, 2].map(k => median(own.map(q => q.base[k]))), con = median(own.map(q => q.contrast));
    for (const q of own) if (dist(q.base, mid) > 45) { q.base = mid; q.contrast = con; }
  }
  for (const q of list) {
    // Độ đậm mực quanh quân, đọc thẳng từ ảnh đã nắn
    const X = Math.round(q.g.x) - 28, Y = Math.round(q.g.y) - 28, a = (q.spot = { X, Y, v: new Float32Array(57 * 57) }), lo = q.contrast * 0.33, k = 1 / (q.contrast - lo);
    for (let y = 0; y < 57; y++) for (let x = 0; x < 57; x++) { const i = (clamp(Y + y, 0, WH - 1) * WW + clamp(X + x, 0, WW - 1)) * 4; a.v[y * 57 + x] = clamp((hyp(px[i] - q.base[0], px[i + 1] - q.base[1], px[i + 2] - q.base[2]) - lo) * k, 0, 1); }
  }
  const ring = (a, cx, cy, r) => { // phần vòng có mực
    let s = 0;
    for (let t = 0; t < ANG; t++) { const x = cx + r * COS[t], y = cy + r * SIN[t], x0 = x | 0, y0 = y | 0; if (x0 < 0 || y0 < 0 || x0 > 55 || y0 > 55) return 0; const fx = x - x0, fy = y - y0, i = y0 * 57 + x0; s += (a[i] * (1 - fx) + a[i + 1] * fx) * (1 - fy) + (a[i + 57] * (1 - fx) + a[i + 58] * fx) * fy; }
    return s / ANG;
  };
  const look = (q, radii, reach, step, from = q.g) => {
    const cx = from.x - q.spot.X, cy = from.y - q.spot.Y;
    let b = { s: -1 };
    for (let dy = -reach; dy <= reach; dy += step) for (let dx = -reach; dx <= reach; dx += step) {
      const c = RIM.map(r => (r >= radii[0] - 2 && r <= radii[1] + 1.5 ? ring(q.spot.v, cx + dx, cy + dy, r) : 0));
      for (let k = 4; k < RIM.length - 3; k++) if (RIM[k] >= radii[0] && RIM[k] <= radii[1]) {
        const s = Math.min(1, (c[k + 1] + c[k + 2]) / 2) - (c[k - 1] + c[k - 2] + c[k - 3] + c[k - 4]) / 4 - 0.01 * hyp(dx, dy);
        if (s > b.s) b = { s, R: RIM[k], x: from.x + dx, y: from.y + dy };
      }
    }
    return b;
  };
  const size = median(list.map(q => q.c.r)), got = list.map(q => look(q, [size * 0.55, Math.min(20.5, size * 0.95)], 3, 1.5)), sure = got.filter(b => b.s > 0.5);
  if (sure.length < 3 || sure.length < list.length * 0.5) return false;
  const R = median(sure.map(b => b.R));
  for (const q of list) {
    let b = look(q, [R - 0.5, R + 0.5], 3, 1);
    // Hụt tâm (quân ở mép bàn bị nhìn xiên): dò rộng quanh cả quân rồi chỉnh lại
    if (b.s < 0.6) { const w = look(q, [R - 0.5, R + 0.5], 9, 1.5, q.c), v = look(q, [R - 0.5, R + 0.5], 1, 0.5, w); if (v.s > b.s + 0.05) b = v; }
    const e = b.s > 0.35 ? b : { x: q.g.x, y: q.g.y };
    q.g = { x: e.x, y: e.y, r: R - 0.6, limit: 1, ring: R, s: b.s };
    const old = q.base; Object.assign(q, pieceInk(px, q.g, 0)); if (b.s <= 0.35) q.base = old;
  }
  return true;
}

// Dò góc bằng bản phác trước, rồi chỉ so đầy đủ ở vài góc hứa hẹn của những loại quân còn cạnh tranh
function turnedScores(q, tpls) {
  const lite = half(q.ink, PN), best = {};
  q.scores = {}; q.f = null; q.deg = 0; q.fs = {};
  q.spun = Array.from({ length: TURNS }, (_, k) => { const im = glyph(spin(lite, PN / 2, k * TURN, q.g.limit * 0.97), PN / 2, HN, 1); return im && sketch(im); });
  for (const t of tpls) {
    t.f.hn ||= sketch(half(t.f.im, FN));
    const b = (best[t.p] ||= new Float32Array(TURNS).fill(-1));
    for (let k = 0; k < TURNS; k++) if (q.spun[k]) { const s = dot(q.spun[k], t.f.hn); if (s > b[k]) b[k] = s; }
  }
  const rank = Object.entries(best).map(([p, b]) => ({ p, b, s: Math.max(...b) })).sort((a, b) => b.s - a.s), full = new Map();
  q.at = deg => { if (!full.has(deg)) { const im = glyph(spin(q.ink, PN, deg, q.g.limit), PN, FN, 2); full.set(deg, im && describeInk(im)); } return full.get(deg); };
  let top = -1;
  rank.forEach(({ p, b, s }, n) => {
    // Loại quân kém xa thì khỏi so kỹ, chỉ cần biết là thua
    if (n > 1 && s < rank[0].s - 0.15) { q.scores[p] = Math.min(top - 0.1, s - 0.2); return; }
    const peaks = [...b.keys()].filter(k => b[k] >= b[(k + 1) % TURNS] && b[k] >= b[(k + TURNS - 1) % TURNS]).sort((x, y) => b[y] - b[x]), degs = new Set();
    for (const k of peaks.slice(0, 2)) for (const d of [-5, 0, 5]) degs.add((k * TURN + d + 360) % 360);
    for (const deg of degs) {
      const f = q.at(deg);
      if (f) for (const t of tpls) if (t.p === p) { const v = similarity(f, t.f) - (deg ? 0.015 : 0); if (!(v <= q.scores[p])) { q.scores[p] = v; q.fs[p] = f; if (v > top) { top = v; q.f = f; q.deg = deg; } } }
    }
  });
  for (const p in VARIANTS) q.scores[p] ??= 0;
}
// Hai quân cùng chữ dù xoay khác nhau: giữ quân này ở góc đọc được, xoay quân kia đủ vòng rồi lấy lúc giống nhất
function turnedTwin(a, b) {
  let s = 0;
  const one = (p, q) => {
    const f = p.spun[Math.round(p.deg / TURN) % TURNS];
    if (!f || !p.f) return;
    const v = q.spun.map(g => (g ? dot(f, g) : 0)), k = v.indexOf(Math.max(...v));
    if (v[k] < 0.84) return;
    for (const d of [-5, 0, 5]) { const g = q.at((k * TURN + d + p.deg - Math.round(p.deg / TURN) * TURN + 720) % 360); if (g) s = Math.max(s, similarity(p.f, g)); }
  };
  one(a, b); one(b, a);
  return s;
}
// ------------------------------------------------------------------ quân bị che một phần (con trỏ chuột, vệt sáng…)
const dist = (a, b) => hyp(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// Điểm ảnh có màu không nằm giữa màu mặt quân và màu chữ là vật lạ: đánh dấu để bỏ qua khi so chữ
function cover(q, I) {
  const n = PN * PN, B = q.base, a = I.map((v, k) => v - B[k]), L = hyp(...a), lim = q.g.limit;
  if (L < 40) return null;
  const odd = new Uint8Array(n), thick = new Uint8Array(n), core = new Uint8Array(n), ok = new Float32Array(n), ink = new Float32Array(n);
  let bad = 0, tot = 0, any = false;
  for (let i = 0; i < n; i++) {
    const v = [q.rgb[i * 3] - B[0], q.rgb[i * 3 + 1] - B[1], q.rgb[i * 3 + 2] - B[2]], t = (v[0] * a[0] + v[1] * a[1] + v[2] * a[2]) / (L * L);
    const e = hyp(v[0] - t * a[0], v[1] - t * a[1], v[2] - t * a[2]);
    odd[i] = e > Math.max(40, 0.22 * L) || (t < -0.2 && t * L < -40) ? 1 : 0;
    ink[i] = clamp((t - 0.33) / 0.6, 0, 1);
    core[i] = !odd[i] && t > 0.6 && q.rad[i] < lim * 0.95 ? 1 : 0;
  }
  for (let y = 0; y < PN; y++) for (let x = 0; x < PN; x++) {
    const i = y * PN + x;
    // Chỉ tính mảng lạ đủ dày, bỏ hạt nhiễu và viền mờ của nét chữ
    let s = 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (x + dx >= 0 && y + dy >= 0 && x + dx < PN && y + dy < PN) s += odd[i + dy * PN + dx];
    if (s >= 12) { thick[i] = 1; any = true; }
  }
  for (let y = 0; y < PN; y++) for (let x = 0; x < PN; x++) {
    // Nới rộng ra để phủ luôn đường viền của vật che (thường cùng màu với chữ)
    const i = y * PN + x;
    ok[i] = 1;
    if (any) for (let dy = -4; dy <= 4 && ok[i]; dy++) for (let dx = -4; dx <= 4; dx++) if (dx * dx + dy * dy <= 18 && x + dx >= 0 && y + dy >= 0 && x + dx < PN && y + dy < PN && thick[i + dy * PN + dx]) { ok[i] = 0; break; }
    if (q.rad[i] < lim * 0.92) { tot++; bad += 1 - ok[i]; }
  }
  const rgb = [[], [], []];
  for (let i = 0; i < n; i++) if (core[i] && ok[i]) for (let k = 0; k < 3; k++) rgb[k].push(q.rgb[i * 3 + k]);
  return { ink, ok, occ: bad / tot, color: rgb[0].length > 12 ? rgb.map(median) : null };
}

// So chữ với mẫu, chỉ xét phần không bị che. Khung chữ có thể bị cụt nên thử nới về phía bị che.
function coveredScores(q, m, tpls) {
  const lim = q.g.limit * 0.96, val = a => (x, y) => { const i = y * PN + x; return q.rad[i] < lim ? a[i] : 0; };
  const seen = val(m.ink.map((v, i) => v * m.ok[i])), free = (x, y) => m.ok[y * PN + x];
  const near = blur(blur(m.ok.map(v => 1 - v), PN), PN), col = new Float32Array(PN), row = new Float32Array(PN);
  let tot = 0, a0 = PN, a1 = 0, b0 = PN, b1 = 0;
  for (let y = 0; y < PN; y++) for (let x = 0; x < PN; x++) {
    if (q.rad[y * PN + x] >= lim) continue;
    const v = seen(x, y);
    if (v > 0.5 && near[y * PN + x] < 0.02) { col[x] += v; row[y] += v; tot += v; }
    if (!free(x, y)) { a0 = Math.min(a0, x); a1 = Math.max(a1, x + 1); b0 = Math.min(b0, y); b1 = Math.max(b1, y + 1); }
  }
  const ends = a => {
    let s = 0, lo = 0, hi = 0;
    for (let i = 0; i < PN; i++) { if (s <= tot * 0.012) lo = i; s += a[i]; if (s < tot * 0.988) hi = i + 2; }
    return [lo, Math.min(PN, hi)];
  };
  const [x0, x1] = ends(col), [y0, y1] = ends(row), out = {};
  if (x1 - x0 < PN * 0.2 || y1 - y0 < PN * 0.2) return out;
  const pad = PN * 0.1, side = (own, far, s) => ((far - own) * s <= 1 ? [own] : [own, (own + far) / 2, far]);
  for (const X0 of side(x0, Math.max(a0, pad), -1)) for (const X1 of side(x1, Math.min(a1, PN - pad), 1)) for (const Y0 of side(y0, Math.max(b0, pad), -1)) for (const Y1 of side(y1, Math.min(b1, PN - pad), 1)) {
    const im = blur(blur(resample(seen, PN, X0, X1, Y0, Y1), FN), FN), w = blur(blur(resample(free, PN, X0, X1, Y0, Y1), FN), FN);
    for (let i = 0; i < w.length; i++) { im[i] /= Math.max(0.05, w[i]); if (w[i] < 0.35) w[i] = 0; }
    // Ngoài mặt quân thì không có gì để so nhưng cũng không phải bị che
    for (const t of tpls) { const s = maskedNcc(im, t.f.ncc, w); if (!(s <= out[t.p])) out[t.p] = s; }
  }
  return out;
}

function maskedNcc(a, b, w) {
  let W = 0, A = 0, B = 0, AB = 0, AA = 0, BB = 0;
  for (let i = 0; i < w.length; i++) { const k = w[i]; if (!k) continue; const p = a[i], q = b[i]; W += k; A += k * p; B += k * q; AB += k * p * q; AA += k * p * p; BB += k * q * q; }
  if (!W) return 0;
  const va = AA - A * A / W, vb = BB - B * B / W;
  return va > 1e-9 && vb > 1e-9 ? (AB - A * B / W) / Math.sqrt(va * vb) : 0;
}

// Hai quân cùng chữ trên cùng một bàn trông gần như y hệt: so trực tiếp với nhau, cho xê dịch chút ít
const TN = PN / 2;
function twinSheet(q) {
  const ink = q.m ? q.m.ink : q.ink, ok = q.m ? q.m.ok : null, a = new Float32Array(PN * PN), w = new Float32Array(PN * PN);
  for (let i = 0; i < a.length; i++) { w[i] = q.rad[i] < q.g.limit * 0.96 && (!ok || ok[i]) ? 1 : 0; a[i] = ink[i] * w[i]; }
  const A = blur(a, PN), W = blur(w, PN), s = { a: new Float32Array(TN * TN), w: new Float32Array(TN * TN) };
  for (let y = 0; y < TN; y++) for (let x = 0; x < TN; x++) { const i = y * TN + x, j = (2 * y + 1) * PN + 2 * x + 1; s.a[i] = A[j] / Math.max(0.05, W[j]); s.w[i] = W[j] > 0.5 ? 1 : 0; }
  return s;
}
function twinScore(p, q) {
  let best = 0;
  const w = new Float32Array(TN * TN), b = new Float32Array(TN * TN);
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    w.fill(0);
    for (let y = Math.max(0, -dy); y < Math.min(TN, TN - dy); y++) for (let x = Math.max(0, -dx); x < Math.min(TN, TN - dx); x++) { const i = y * TN + x, j = (y + dy) * TN + x + dx; b[i] = q.a[j]; w[i] = p.w[i] * q.w[j]; }
    best = Math.max(best, maskedNcc(p.a, b, w));
  }
  return best;
}

// ------------------------------------------------------------------ mẫu chữ
const VARIANTS = {
  K: '帥帅', A: '仕士', B: '相', N: '馬傌马', R: '車俥车', C: '炮砲', P: '兵',
  k: '將将', a: '士仕', b: '象', n: '馬傌马', r: '車俥车', c: '砲炮包', p: '卒',
};
const FONTS = ['MoeLI', 'SimSun', 'KaiTi', 'STKaiti', 'DFKai-SB', 'LiSu', 'STLiti', 'FangSong', 'Microsoft YaHei', 'Microsoft JhengHei', 'MS Gothic', 'Yu Gothic', 'Yu Mincho', 'Malgun Gothic', 'MingLiU'];
let bank = null, learned = [];

const enc = im => btoa(String.fromCharCode(...Array.from(im, v => Math.round(clamp(v, 0, 1) * 255))));
const dec = s => Float32Array.from(atob(s), c => c.charCodeAt(0) / 255);

function fontBank() {
  const out = [], seen = new Set(), S = 72;
  const c = new OffscreenCanvas(S, S);
  const g = c.getContext('2d', { willReadFrequently: true });
  for (const font of FONTS) for (const wt of ['normal', 'bold']) for (const ch of new Set(Object.values(VARIANTS).join(''))) {
    g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
    g.fillStyle = '#fff'; g.font = `${wt} 46px "${font}", SimSun`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(ch, S / 2, S / 2 + 2);
    const d = g.getImageData(0, 0, S, S).data, ink = new Float32Array(S * S);
    let key = ch;
    for (let i = 0; i < S * S; i++) { ink[i] = d[i * 4] / 255; if (i % 37 === 0) key += d[i * 4] >> 4; }
    if (seen.has(key)) continue;
    seen.add(key);
    const f = features(ink, S, 1.2);
    if (f) for (const p in VARIANTS) if (VARIANTS[p].includes(ch)) out.push({ p, f, src: font });
  }
  return out;
}

export async function loadTemplates() {
  if (bank) return;
  // Font chữ lệ đi kèm: rất gần kiểu chữ của các bộ quân gỗ
  const li = new FontFace('MoeLI', `url(${new URL('fonts/MoeLI.ttf', import.meta.url)})`);
  const [builtin, own] = await Promise.all([
    fetch(new URL('templates.json', import.meta.url)).then(r => (r.ok ? r.json() : [])).catch(() => []), loadLearned(),
    li.load().then(() => (self.fonts || document.fonts).add(li)).catch(() => {}),
  ]);
  const mk = src => t => ({ p: t.p, f: describeInk(dec(t.d)), src, raw: t });
  bank = [...fontBank(), ...builtin.map(mk('mẫu'))];
  learned = own.map(mk('đã học'));
}

// Đọc nháp một bàn cờ tự vẽ lúc mở app: trình duyệt dịch sẵn mã chạy nhanh, lần chụp đầu tiên khỏi phải chờ
// free(): còn rảnh hay không; có ảnh thật gửi tới thì thôi đọc nháp
export async function rehearse(free) {
  await loadTemplates();
  const s = 50, c = new OffscreenCanvas(500, 550), g = c.getContext('2d');
  g.fillStyle = '#e6c78f'; g.fillRect(0, 0, 500, 550);
  g.strokeStyle = '#5a3a18'; g.beginPath();
  for (let r = 1; r <= 10; r++) { g.moveTo(s, r * s); g.lineTo(9 * s, r * s); }
  for (let k = 1; k <= 9; k++) { g.moveTo(k * s, s); g.lineTo(k * s, 5 * s); g.moveTo(k * s, 6 * s); g.lineTo(k * s, 10 * s); }
  g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '25px SimSun';
  [...'車馬象士將士象馬車'].forEach((t, k) => [[1, '#222'], [10, '#b01818'], [4, '#222']].forEach(([r, color]) => {
    if (r === 4 && k % 2) return;
    g.beginPath(); g.arc((k + 1) * s, r * s, 21, 0, 7); g.fillStyle = '#f4d9a4'; g.fill(); g.strokeStyle = '#7a5526'; g.stroke();
    g.fillStyle = color; g.fillText(r === 4 ? '卒' : t, (k + 1) * s, r * s);
  }));
  for (let i = 0; i < 2; i++) {
    if (!await free()) return;
    const b = findBoards(c)[0];
    if (!b || !await free()) return;
    await readBoard(c, b.corners);
  }
}

// Ghi nhớ quân người dùng sửa tay để lần sau nhận đúng
export async function learn(items) {
  for (const { p, f } of items) {
    if (!f) continue;
    if (learned.some(t => t.p === p && similarity(t.f, f) > 0.97)) continue;
    learned.push({ p, f, src: 'đã học', raw: { p, d: enc(f.im) } });
  }
  if (learned.length > 600) learned = learned.slice(-600);
  await saveLearned(JSON.stringify(learned.map(t => t.raw)));
}

// ------------------------------------------------------------------ gộp lại
const redness = c => (c[0] - (c[1] + c[2]) / 2) / (30 + Math.max(...c));

function splitColors(list, photo) {
  // Lấy phần tối hơn giữa nét chữ và mặt quân: quân gỗ là nét chữ, quân nhựa màu là mặt quân
  const lum = c => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
  // Ảnh chụp thật hay bị lóa và ám màu đèn: xét mực chặn bớt ánh đỏ nhiều hay ít hơn ánh lục so với mặt quân, lóa không làm đổi tỉ lệ này
  const lost = (q, k) => (q.base[k] - q.inkRgb[k]) / Math.max(20, q.base[k]), veil = photo && list.every(q => lost(q, 1) > 0.08);
  const v = list.map(q => (veil ? 1 - lost(q, 0) / lost(q, 1) : redness(lum(q.inkRgb) < lum(q.base) ? q.inkRgb : q.base)));
  const s = [...v].sort((a, b) => a - b);
  let cut = 0.3, best = -1;
  for (let i = 1; i < s.length; i++) {
    const a = s.slice(0, i), b = s.slice(i), ma = a.reduce((x, y) => x + y, 0) / a.length, mb = b.reduce((x, y) => x + y, 0) / b.length;
    // Dưới đèn, quân đỏ lóa nhiều ít khác nhau còn quân đen rất đều: ảnh thật thì tính cả độ dao động của từng bên
    const sd = (l, m) => Math.max(0.03, Math.sqrt(l.reduce((x, y) => x + (y - m) ** 2, 0) / l.length));
    const bt = veil ? 100 - a.length * Math.log(sd(a, ma)) - b.length * Math.log(sd(b, mb)) : a.length * b.length * (mb - ma) ** 2;
    if (bt > best && a.length <= 16 && b.length <= 16) { best = bt; cut = (s[i - 1] + s[i]) / 2; }
  }
  return v.map(x => ({ side: x > cut ? 'w' : 'b', margin: Math.abs(x - cut) }));
}

function assign(cands, flip) {
  // cands: [{i, side, scores:{K..P}}]; chọn loại quân tốt nhất theo vị trí cho phép và số lượng tối đa
  const pick = cands.map(q => {
    const opts = [];
    for (const t of 'KABNRCP') {
      const p = q.side === 'w' ? t : t.toLowerCase();
      if (canStand(p, flip ? 89 - q.i : q.i)) opts.push({ p, s: q.scores[p] });
    }
    opts.sort((a, b) => b.s - a.s);
    return { q, opts, k: 0 };
  });
  for (let guard = 0; guard < 300; guard++) {
    const by = {};
    for (const x of pick) if (x.opts[x.k]) (by[x.opts[x.k].p] ||= []).push(x);
    const over = Object.entries(by).find(([p, l]) => l.length > MAX_COUNT[p.toUpperCase()]);
    if (!over) break;
    // Hạ quân nào mất ít điểm nhất khi chuyển sang lựa chọn kế tiếp
    over[1].sort((a, b) => (a.opts[a.k].s - (a.opts[a.k + 1]?.s ?? -1)) - (b.opts[b.k].s - (b.opts[b.k + 1]?.s ?? -1)));
    over[1][0].k++;
  }
  for (const side of ['w', 'b']) {
    const K = side === 'w' ? 'K' : 'k';
    if (pick.some(x => x.opts[x.k]?.p === K)) continue;
    let b = null;
    for (const x of pick) {
      const j = x.opts.findIndex(o => o.p === K);
      if (j >= 0 && (!b || x.opts[j].s - x.opts[x.k].s > b.d)) b = { x, j, d: x.opts[j].s - (x.opts[x.k]?.s ?? 0) };
    }
    if (b) b.x.k = b.j;
  }
  let total = 0;
  const out = pick.map(x => {
    const o = x.opts[x.k];
    total += o ? o.s : 0;
    const rival = x.opts.find(z => o && z.p !== o.p);
    return { i: x.q.i, p: o ? o.p : null, score: o ? o.s : 0, margin: o ? o.s - (rival ? rival.s : 0) : 0 };
  });
  for (const K of ['K', 'k']) if (!out.some(x => x.p === K)) total -= 2;
  return { out, total };
}

// Đọc bàn cờ với 4 góc lưới cho trước
export async function readBoard(src, corners, opt = {}) {
  await loadTemplates();
  const px = warp(src, corners), cells = locatePieces(px);
  // Ảnh rõ thì mọi quân đều có vòng gần như kín; ngưỡng theo chính ảnh đó để loại chữ trên sông và dấu ô
  const strong = cells.filter(c => c.s > 0.75).map(c => c.s);
  let list = [];
  const thr = opt.threshold ?? Math.max(0.56, strong.length >= 2 ? 0.74 * median(strong) : 0);
  for (let i = 0; i < 90; i++) {
    const c = cells[i];
    if (c.s < thr) continue;
    list.push(Object.assign(c, { i }));
  }
  rings(cells.gr, list);
  list = list.map(c => ({ i: c.i, c, g: c.g, ...pieceInk(px, c.g, 0) })).filter(q => q.contrast >= 24); // bỏ mặt trơn, không có chữ
  if (list.length > 32) { list.sort((a, b) => b.c.s - a.c.s); list.length = 32; }
  if (!list.length) return { board: new Array(90).fill(null), info: {}, flipped: false, quality: 0, turned: false };
  const sides = splitColors(list), all = [...bank, ...learned].filter(t => !opt.exclude || !opt.exclude.includes(t.src)), tpl = { w: all.filter(t => t.p < 'a'), b: all.filter(t => t.p >= 'a') };
  // Màu chữ chung của mỗi bên, rồi tìm phần bị che và xét lại bên cho quân bị che
  const tint = s => { const l = list.filter((q, n) => sides[n].side === s).map(q => q.inkRgb); return l.length ? [0, 1, 2].map(k => median(l.map(v => v[k]))) : null; };
  const tints = { w: tint('w'), b: tint('b') };
  list.forEach((q, n) => {
    const own = sides[n].side, view = s => tints[s] && cover(q, s === own && dist(q.inkRgb, tints[s]) < 40 ? q.inkRgb : tints[s]);
    let m = view(own);
    if (m && m.occ > 0.03 && m.color && tints.w && tints.b) {
      const foe = own === 'w' ? 'b' : 'w';
      if (dist(m.color, tints[foe]) < dist(m.color, tints[own])) { sides[n].side = foe; m = cover(q, tints[foe]); }
    }
    q.occ = m ? m.occ : 0;
    q.m = m && m.occ > 0.03 && m.occ < 0.6 ? m : null;
  });
  const sheets = list.map(twinSheet), pairs = list.map(() => []);
  for (let a = 0; a < list.length; a++) for (let b = 0; b < a; b++) {
    const s = twinScore(sheets[a], sheets[b]);
    if (s > 0.88) { pairs[a].push([b, s]); pairs[b].push([a, s]); }
  }
  const run = () => {
    const angles = [0];
    list.forEach((q, n) => {
      q.side = sides[n].side; q.scores = {}; q.best = {}; q.f = null; let top = -1;
      for (const deg of angles) {
       const ink = deg ? pieceInk(px, q.g, deg).ink : q.ink;
       // Thêm một lần cắt sát hơn, phòng khi mép vòng trang trí còn lọt vào
       for (const tight of angles.length === 1 ? [1, 0.92] : [1]) {
        const f = features(ink, PN, q.g.limit * tight);
        if (!f) continue;
        if (!q.f) q.f = f;
        const pen = (deg === 0 ? 0 : 0.015) + (tight < 1 ? 0.01 : 0);
        for (const t of tpl[q.side]) {
          const s = similarity(f, t.f) - pen;
          if (!(s <= q.scores[t.p])) { q.scores[t.p] = s; if (s > top) { top = s; q.f = f; q.deg = deg; } }
        }
       }
      }
      if (q.m && angles.length === 1) { const s = coveredScores(q, q.m, tpl[q.side]); for (const p in s) q.scores[p] = q.m.occ > 0.08 ? s[p] : Math.max(s[p], q.scores[p] ?? 0); }
      for (const p in VARIANTS) q.scores[p] ??= 0;
    });
    return settle(pairs);
  };
  const settle = pairs => {
    // Quân giống hệt nhau thì chia sẻ điểm cho nhau, quân bị che dựa vào quân còn rõ
    {
      const type = (q, t) => q.scores[q.side === 'w' ? t : t.toLowerCase()], wt = q => (q.m ? 0.15 : 1);
      const mixed = list.map((q, n) => {
        if (!pairs[n].length) return null;
        const o = {}, all = [[n, 1], ...pairs[n]], W = all.reduce((a, [k]) => a + wt(list[k]), 0);
        for (const t of 'KABNRCP') o[q.side === 'w' ? t : t.toLowerCase()] = all.reduce((a, [k]) => a + wt(list[k]) * type(list[k], t), 0) / W;
        return o;
      });
      mixed.forEach((o, n) => o && Object.assign(list[n].scores, o));
    }
    const a = assign(list, false), b = assign(list, true);
    const r = b.total > a.total + 0.05 ? { ...b, flip: true } : { ...a, flip: false };
    r.avg = r.total / list.length;
    return r;
  };
  let res = run(), turned = false;
  if (res.avg < 0.72 || opt.photo) {
    // Bàn thật: quân có thể xoay mọi hướng
    const keep = list.map(q => ({ ...q }));
    // Xét lại quân nào đỏ, quân nào đen theo cách dành cho ảnh thật (màu chữ cũng sạch hơn khi đã cắt vành)
    const was = sides.map(x => x.side);
    trim(px, list, sides); splitColors(list, true).forEach((x, n) => { sides[n] = x; });
    list.forEach((q, n) => { q.side = sides[n].side; turnedScores(q, tpl[q.side]); });
    // Hai bên dùng chung nhiều chữ (車, 馬, 炮) nên quân khác màu cũng giúp được nhau
    const mates = list.map(() => []);
    for (let a = 0; a < list.length; a++) for (let b = 0; b < a; b++) { const s = turnedTwin(list[a], list[b]); if (s > TWIN) { mates[a].push([b, s]); mates[b].push([a, s]); } }
    const r2 = settle(mates);
    if (r2.avg > res.avg + 0.06) { res = r2; turned = true; list.forEach((q, n) => { pairs[n] = mates[n]; }); } else list.forEach((q, n) => { Object.assign(q, keep[n]); sides[n].side = was[n]; });
  }
  const board = new Array(90).fill(null), info = {};
  res.out.forEach((o, n) => {
    if (!o.p) return;
    const sq = res.flip ? 89 - o.i : o.i, q = list[n];
    board[sq] = o.p;
    info[sq] = { score: o.score, margin: o.margin, ring: q.c.s, cell: o.i, f: q.f, colorMargin: sides[n].margin, occ: q.occ, twins: pairs[n].length, unsure: o.score < Math.max(0.5, res.avg - 0.25) || o.margin < (q.m ? 0.1 : 0.06) || q.c.s < 0.66 || (q.m && sides[n].margin < 0.04) }; // colorMargin < 0.04: không chắc đỏ hay đen
  });
  return { board, info, flipped: res.flip, quality: res.avg, turned, cells: cells.map(c => +c.s.toFixed(2)) };
}
