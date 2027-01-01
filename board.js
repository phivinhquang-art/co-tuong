// Vẽ bàn cờ bằng SVG, hai kiểu: 'wood' (bàn gỗ lớn) và 'flat' (bàn phân tích).
import { GLYPH, sideOf } from './rules.js';

const NS = 'http://www.w3.org/2000/svg';
const S = 100, MX = 82, MY = 96, W = 8 * S + 2 * MX, H = 9 * S + 2 * MY;
export const RATIO = W / H;

const el = (tag, attrs = {}, parent, text) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
};

// Vân gỗ vẽ một lần bằng canvas
function woodTexture() {
  const c = document.createElement('canvas'); c.width = 482; c.height = 546;
  const g = c.getContext('2d'), grd = g.createRadialGradient(241, 240, 60, 241, 273, 420);
  grd.addColorStop(0, '#edcf9f'); grd.addColorStop(0.6, '#dcb57d'); grd.addColorStop(1, '#c4965c');
  g.fillStyle = grd; g.fillRect(0, 0, c.width, c.height);
  let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 260; i++) {
    const x = rnd() * c.width, a = rnd() * 6, w = 0.4 + rnd() * 1.8, ph = rnd() * 6;
    g.strokeStyle = rnd() < 0.6 ? `rgba(120,74,30,${0.03 + rnd() * 0.07})` : `rgba(255,240,210,${0.03 + rnd() * 0.08})`;
    g.lineWidth = w; g.beginPath();
    for (let y = -10; y < c.height + 10; y += 24) g.lineTo(x + Math.sin(y / 90 + ph) * a, y);
    g.stroke();
  }
  return c.toDataURL('image/jpeg', 0.85);
}

export class Board {
  constructor(host, kind, onSquare) {
    this.kind = kind; this.flip = false; this.pieces = new Map(); this.onSquare = onSquare;
    const wood = kind === 'wood', u = kind;
    const svg = this.svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'board ' + kind, role: 'img', 'aria-label': wood ? 'Bàn cờ' : 'Bàn phân tích' }, host);
    const defs = el('defs', {}, svg);
    if (wood) {
      const g1 = el('radialGradient', { id: 'top', cx: '42%', cy: '34%', r: '75%' }, defs);
      el('stop', { offset: '0', 'stop-color': '#fbe6bd' }, g1); el('stop', { offset: '.65', 'stop-color': '#f0cd92' }, g1); el('stop', { offset: '1', 'stop-color': '#d9a964' }, g1);
      const g2 = el('linearGradient', { id: 'side', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      el('stop', { offset: '.45', 'stop-color': '#d8a45c' }, g2); el('stop', { offset: '1', 'stop-color': '#935d22' }, g2);
      const f = el('filter', { id: 'sh', x: '-40%', y: '-40%', width: '190%', height: '190%' }, defs);
      el('feDropShadow', { dx: 5, dy: 9, stdDeviation: 5, 'flood-color': '#3a1d05', 'flood-opacity': 0.55 }, f);
    }
    for (const [id, col] of [['best', '#7cb740'], ['reply', '#c21fc2'], ['bien', '#1f9d3a'], ['phu', '#e07b12'], ['sai', '#d3221b']]) {
      const m = el('marker', { id: `${u}-${id}`, viewBox: '0 0 10 10', refX: 6.5, refY: 5, markerWidth: 3.6, markerHeight: 3.6, orient: 'auto-start-reverse' }, defs);
      el('path', { d: 'M0 0 L10 5 L0 10 L2.6 5 Z', fill: col }, m);
    }
    if (wood) el('image', { href: woodTexture(), width: W, height: H, preserveAspectRatio: 'none' }, svg);
    else el('rect', { width: W, height: H, fill: '#ecc88c' }, svg);
    this.drawGrid(svg, wood);
    this.gLabels = el('g', { class: 'labels' }, svg);
    this.gUnder = el('g', {}, svg);
    this.gPieces = el('g', {}, svg);
    this.gOver = el('g', { class: 'over' }, svg);
    this.drawLabels();
    if (onSquare) this.bindInput();
  }

  xy(i) { const j = this.flip ? 89 - i : i; return [MX + (j % 9) * S, MY + ((j / 9) | 0) * S]; }

  drawGrid(svg, wood) {
    const col = wood ? '#8a6236' : '#4a3a28', g = el('g', { stroke: col, 'stroke-width': wood ? 2.6 : 2.4, fill: 'none', 'stroke-linecap': 'square' }, svg);
    const x = c => MX + c * S, y = r => MY + r * S;
    let d = '';
    for (let r = 0; r < 10; r++) d += `M${x(0)} ${y(r)}H${x(8)}`;
    for (let c = 0; c < 9; c++) d += c % 8 ? `M${x(c)} ${y(0)}V${y(4)}M${x(c)} ${y(5)}V${y(9)}` : `M${x(c)} ${y(0)}V${y(9)}`;
    d += `M${x(3)} ${y(0)}L${x(5)} ${y(2)}M${x(5)} ${y(0)}L${x(3)} ${y(2)}M${x(3)} ${y(7)}L${x(5)} ${y(9)}M${x(5)} ${y(7)}L${x(3)} ${y(9)}`;
    el('path', { d }, g);
    let k = '';
    for (const [r, c] of [[2, 1], [2, 7], [7, 1], [7, 7], ...[0, 2, 4, 6, 8].flatMap(c => [[3, c], [6, c]])])
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        if ((c === 0 && a < 0) || (c === 8 && a > 0)) continue;
        k += `M${x(c) + a * 8} ${y(r) + b * 24}v${-b * 16}h${a * 16}`;
      }
    el('path', { d: k, 'stroke-width': 2 }, g);
    el('rect', { x: x(0) - 12, y: y(0) - 12, width: 8 * S + 24, height: 9 * S + 24, 'stroke-width': wood ? 7 : 5 }, g);
    const t = { 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'river', fill: wood ? '#8a6a45' : '#4a3a28' };
    for (const [ch, c] of [['楚', 1.6], ['河', 2.5], ['漢', 5.5], ['界', 6.4]]) el('text', { ...t, x: x(c), y: y(4.5) }, svg, ch);
  }

  drawLabels() {
    this.gLabels.replaceChildren();
    const han = '一二三四五六七八九', wood = this.kind === 'wood';
    for (let c = 0; c < 9; c++) for (const top of [true, false]) {
      const black = top !== this.flip, X = MX + c * S, Y = top ? 34 : H - 20;
      const n = black ? (this.flip ? 9 - c : c + 1) : (this.flip ? c + 1 : 9 - c);
      if (wood) el(black ? 'circle' : 'rect', black ? { cx: X, cy: Y, r: 14 } : { x: X - 14, y: Y - 14, width: 28, height: 28, rx: 7 }, this.gLabels);
      el('text', { x: X, y: Y, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, this.gLabels, black ? n : han[n - 1]);
    }
  }

  // Khi xếp cờ thì giữ trang đứng yên để kéo quân bằng ngón tay
  setHold(on) { this.hold = on; this.svg.classList.toggle('hold', on); }

  setFlip(f) { if (f === this.flip) return; this.flip = f; this.drawLabels(); this.board && this.set(this.board, false); }

  makePiece(p) {
    const red = sideOf(p) === 'w', g = el('g', { class: `pc ${red ? 'red' : 'black'}` });
    if (this.kind === 'wood') {
      el('circle', { r: 46, cy: 7, fill: 'url(#side)', filter: 'url(#sh)' }, g);
      el('circle', { r: 45, cy: -1, fill: 'url(#top)' }, g);
      el('circle', { r: 36, cy: -1, class: 'ring' }, g);
      el('text', { y: 0, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g, GLYPH[p]);
    } else {
      el('circle', { r: 46, class: 'disc' }, g);
      el('text', { y: 1, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g, GLYPH[p]);
    }
    return g;
  }

  // Cập nhật quân; move = nước vừa đi để có hiệu ứng trượt
  set(board, animate = true, move = null) {
    const old = this.board;
    this.board = board;
    if (move && old && this.pieces.has(move.from) && board[move.to] === old[move.from]) {
      this.pieces.get(move.to)?.remove();
      this.pieces.set(move.to, this.pieces.get(move.from)); this.pieces.delete(move.from);
      const g = this.pieces.get(move.to); this.gPieces.appendChild(g); g.dataset.p = board[move.to];
    }
    for (let i = 0; i < 90; i++) {
      let g = this.pieces.get(i);
      if (g && g.dataset.p !== board[i]) { g.remove(); this.pieces.delete(i); g = null; }
      if (!board[i]) continue;
      if (!g) { g = this.makePiece(board[i]); g.dataset.p = board[i]; this.gPieces.appendChild(g); this.pieces.set(i, g); g.classList.add('still'); }
      else g.classList.toggle('still', !animate);
      const [x, y] = this.xy(i);
      g.style.transform = `translate(${x}px,${y}px)`;
    }
    if (animate) requestAnimationFrame(() => requestAnimationFrame(() => this.pieces.forEach(g => g.classList.remove('still'))));
  }

  // {last:{from,to}, select, dots:[ô], check:ô, unsure:[ô], shut:[ô Tướng không vào được], arrows:[{from,to,kind,no: số trên mũi tên,pick: bấm vào số}], title: chữ giữa sông}
  mark(o) {
    this.gUnder.replaceChildren(); this.gOver.replaceChildren(); this.badges = [];
    if (o.title) { const g = el('g', { class: 'title' }, this.gUnder); el('rect', { x: W / 2 - 122, y: H / 2 - 23, width: 244, height: 46, rx: 23 }, g); el('text', { x: W / 2, y: H / 2 + 1, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g, o.title); }
    const br = (i, cls) => { const [x, y] = this.xy(i), a = 50, b = 28; el('path', { class: cls, d: `M${x - a} ${y - b}V${y - a}H${x - b}M${x + b} ${y - a}H${x + a}V${y - b}M${x + a} ${y + b}V${y + a}H${x + b}M${x - b} ${y + a}H${x - a}V${y + b}` }, this.gUnder); };
    if (o.last) { const [x, y] = this.xy(o.last.from); el('circle', { cx: x, cy: y, r: 13, class: 'origin' }, this.gUnder); br(o.last.to, 'bracket'); }
    if (o.select != null) br(o.select, 'bracket sel');
    for (const i of o.unsure || []) { const [x, y] = this.xy(i); el('circle', { cx: x, cy: y, r: 51, class: 'unsure' }, this.gOver); }
    if (o.check != null) { const [x, y] = this.xy(o.check); el('circle', { cx: x, cy: y, r: 52, class: 'check' }, this.gUnder); }
    for (const i of o.dots || []) { const [x, y] = this.xy(i); el('circle', { cx: x, cy: y, r: this.board[i] ? 50 : 13, class: this.board[i] ? 'cap' : 'dot' }, this.gOver); }
    for (const i of o.shut || []) { const [x, y] = this.xy(i), a = 20; el('path', { class: 'shut', d: `M${x - a} ${y - a}L${x + a} ${y + a}M${x + a} ${y - a}L${x - a} ${y + a}` }, this.gOver); }
    for (const a of o.arrows || []) {
      let [x1, y1] = this.xy(a.from), [x2, y2] = this.xy(a.to);
      if (a.no) {
        // Số nằm ở ô sắp tới; ô đó có quân hoặc hai mũi tên cùng tới thì lùi số lại một chút
        const d = Math.hypot(x2 - x1, y2 - y1), full = this.board[a.to] || o.arrows.some(b => b !== a && b.to === a.to), at = (full ? Math.max(52, d - 66) : d) / d, tip = full ? 1 : (d - 30) / d, X = x2 - x1, Y = y2 - y1;
        this.badges.push({ x: x1 + X * at, y: y1 + Y * at, a }); x2 = x1 + X * tip; y2 = y1 + Y * tip; x1 += X * 40 / d; y1 += Y * 40 / d;
      }
      el('line', { x1, y1, x2, y2, class: 'arrow ' + a.kind, 'marker-end': `url(#${this.kind}-${a.kind})` }, this.gOver);
    }
    // Số vẽ sau cùng để không bị mũi tên khác che
    for (const { x, y, a } of this.badges) {
      const g = el('g', { class: 'badge ' + a.kind }, this.gOver), r = 26, w = r * 2 + (a.no.length - 1) * 13;
      el('rect', { x: x - w / 2, y: y - r, width: w, height: r * 2, rx: r }, g); el('text', { x, y: y + 1, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g, a.no);
    }
  }

  squareAt(ev) {
    const r = this.svg.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * W, y = (ev.clientY - r.top) / r.height * H;
    const c = Math.round((x - MX) / S), q = Math.round((y - MY) / S);
    if (c < 0 || c > 8 || q < 0 || q > 9 || Math.hypot(x - MX - c * S, y - MY - q * S) > 52) return -1;
    const i = q * 9 + c;
    return this.flip ? 89 - i : i;
  }

  badgeAt(ev) {
    const r = this.svg.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * W, y = (ev.clientY - r.top) / r.height * H;
    return this.badges?.find(b => b.a.pick && Math.hypot(b.x - x, b.y - y) < 34)?.a;
  }

  bindInput() {
    // Ngón tay: vuốt trên bàn để cuộn trang, chạm rồi nhấc lên mới tính là bấm ô. Chỉ khi xếp cờ (hold) mới kéo quân bằng tay.
    let from = -1, sx = 0, sy = 0, dragging = false, tap = null;
    this.svg.addEventListener('contextmenu', e => { e.preventDefault(); this.onSquare(this.squareAt(e), 'right'); });
    this.svg.addEventListener('pointerdown', e => {
      if (e.button) return;
      if (e.pointerType === 'touch' && !this.hold) { from = -1; tap = e.isPrimary === false ? null : e; return; }
      const b = this.badgeAt(e);
      if (b) { from = -1; b.pick(); return; }
      from = this.squareAt(e); sx = e.clientX; sy = e.clientY; dragging = false;
      this.svg.setPointerCapture(e.pointerId);
      this.onSquare(from, 'down');
    });
    this.svg.addEventListener('pointermove', e => {
      if (from < 0 || !(e.buttons & 1)) return;
      const g = this.pieces.get(from);
      if (!g || !g.classList.contains('drag') && Math.hypot(e.clientX - sx, e.clientY - sy) < 6) return;
      if (!this.canDrag || !this.canDrag(from)) return;
      dragging = true;
      const r = this.svg.getBoundingClientRect();
      g.classList.add('drag', 'still'); this.gPieces.appendChild(g);
      g.style.transform = `translate(${(e.clientX - r.left) / r.width * W}px,${(e.clientY - r.top) / r.height * H}px)`;
    });
    const up = e => {
      if (tap && e.pointerType === 'touch') {
        const t = tap; tap = null;
        if (e.type !== 'pointerup' || Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY) > 12) return;
        const b = this.badgeAt(e);
        if (b) b.pick(); else this.onSquare(this.squareAt(e), 'down');
        return;
      }
      if (from < 0) return;
      const g = this.pieces.get(from), f = from;
      from = -1;
      if (!dragging) return;
      dragging = false;
      if (g) { g.classList.remove('drag'); const [x, y] = this.xy(f); g.style.transform = `translate(${x}px,${y}px)`; }
      const to = this.squareAt(e);
      if (to !== f && e.type === 'pointerup') this.onSquare(to, 'drop');
    };
    this.svg.addEventListener('pointerup', up);
    this.svg.addEventListener('pointercancel', up);
  }
}
