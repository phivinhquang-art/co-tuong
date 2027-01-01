import * as R from './rules.js';
import { Board } from './board.js';
import { Engine } from './engine.js';
import { play as beep, strike, sound, muter } from './sound.js';
import * as host from './host.js';

const $ = id => document.getElementById(id);
// Ván cờ và cài đặt: bản trên máy lưu ra file data\van-co.json, bản web lưu trong trình duyệt
await host.setup();
const saved = await host.loadState();
let saveTimer = 0;
const flush = () => { clearTimeout(saveTimer); saveTimer = 0; host.saveState(JSON.stringify(saved)); };
const store = { get: (k, d) => saved[k] ?? d, set: (k, v) => { saved[k] = v; saveTimer ||= setTimeout(flush, 600); } };
addEventListener('pagehide', () => { if (saveTimer) host.saveState(JSON.stringify(saved), true); });

// Quay lại từ trang Học bằng nút Back: nạp lại để không ghi đè tiến độ học vừa lưu
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

// ------------------------------------------------------------------ trạng thái
// nodes[0] là thế đầu; nodes[i] là thế sau nước thứ i. ev = {lines, ms} do engine chấm.
let nodes = [], cur = 0, flip = false, sel = -1, edit = null, tab = 'chart', result = null;
let shot = null; // {src: canvas, boards, pick, read, corners}
let unsure = [], online = '';
let home = location.hash !== '#ban'; // đang ở màn hình chính: bàn cờ nằm phía sau và engine nghỉ
let entered = !home; // đã vào bàn cờ lần nào từ khi mở app chưa
const opt = Object.assign({ time: 10, pv: 3, bot: '', level: 3, hint: matchMedia('(max-width: 680px)').matches, sound: true, tieng: 'tram', ho: 'shi' }, store.get('opt', {}));

const node = (board, turn, move = null, from = null) => ({ board, turn, move, note: move ? R.describe(from.board, move) : null, ev: null });
const here = () => nodes[cur];
const startFen = () => R.toFen(nodes[0].board, nodes[0].turn);

const big = new Board($('main-board'), 'wood', onSquare);
const small = new Board($('ana-board'), 'flat');
big.canDrag = i => (edit ? !!edit.board[i] : R.sideOf(here().board[i]) === here().turn && !botTurn());

// ------------------------------------------------------------------ điểm số
// Quy mọi điểm về phía Đỏ: {cp} hoặc {mate: >0 Đỏ thắng, <0 Đen thắng} hoặc {over: 'w'|'b'}
function redScore(n, k = 0) {
  if (!R.legalMoves(n.board, n.turn).length) return { over: R.other(n.turn) };
  const l = n.ev?.lines?.[k];
  if (!l) return null;
  const s = n.turn === 'w' ? 1 : -1;
  return l.mate != null ? { mate: l.mate * s } : { cp: l.cp * s };
}
const value = s => (s.over ? (s.over === 'w' ? 1e4 : -1e4) : s.mate != null ? Math.sign(s.mate) * (9000 - Math.abs(s.mate) * 10) : s.cp);
function text(s, side) {
  if (!s) return '…';
  const v = value(s) * (side === 'w' ? 1 : -1);
  if (s.over) return v > 0 ? 'Thắng' : 'Thua';
  if (s.mate != null) return `${v > 0 ? 'Thắng' : 'Thua'} sau ${Math.abs(s.mate)}`;
  return v > 0 ? '+' + v : v < 0 ? '−' + -v : '0';
}
// Điểm -> cơ hội (0..1), dùng để xếp loại nước đi
const chance = v => 1 / (1 + Math.exp(-v / 180));
function grade(i) {
  const a = nodes[i - 1], b = nodes[i], sa = redScore(a), sb = redScore(b);
  if (!sa || !sb || sa.over) return null;
  if (a.ev?.lines[0]?.pv[0] === R.toUci(b.move)) return { q: 5, t: 'Tốt nhất' };
  const s = a.turn === 'w' ? 1 : -1, loss = chance(value(sa) * s) - chance(value(sb) * s);
  return loss < 0.025 ? { q: 4, t: 'Tốt' } : loss < 0.06 ? { q: 3, t: 'Được' } : loss < 0.12 ? { q: 2, t: 'Chưa chuẩn' } : loss < 0.22 ? { q: 1, t: 'Sai lầm' } : { q: 0, t: 'Sai nặng' };
}

// ------------------------------------------------------------------ engine
const engine = new Engine({
  info: i => { if (!i.hotkey) $('b-snip').title = 'Khoanh vùng bàn cờ trên màn hình (phím tắt Ctrl+Alt+C đang bị chương trình khác dùng)'; },
  state: s => { online = s; drawStatus(); if (!s) analyse(); },
  progress: r => { if (r.node.ev && r.fill && (r.node.ev.ms || 0) > r.lines[0]?.time) return; r.node.ev = { lines: r.lines.filter(Boolean), ms: r.lines[0]?.time || 0 }; queueDraw(r.node); },
  done: r => { if (r.node.ev) r.node.ev.done = Math.max(r.node.ev.done || 0, r.ms); queueDraw(r.node); save(); if (r.node === here()) botMove(); idle(); },
  snip: b => { snipWait = false; if (b) { $('b-again').hidden = !host.LIVE; loadBlob(b); } },
});

const pvCount = () => (opt.bot && opt.level < 3 ? 5 : opt.pv);
function request(n, i, ms, fill) {
  engine.go({ node: n, fen: startFen(), moves: nodes.slice(1, i + 1).map(x => R.toUci(x.move)), ms, multipv: fill ? 1 : pvCount(), fill });
}

function analyse(force) {
  if (home || edit || online) return;
  const n = here();
  if (!R.legalMoves(n.board, n.turn).length || R.validate(n.board, n.turn).length) { engine.stop(); idle(); return; }
  if (!force && opt.time && n.ev?.done >= opt.time * 1000 && n.ev.lines.length >= Math.min(pvCount(), R.legalMoves(n.board, n.turn).length)) { engine.stop(); idle(); botMove(); return; }
  if (n.ev) n.ev.done = 0;
  request(n, cur, opt.time * 1000, false);
}

// Rảnh thì chấm bù những nước bạn đi nhanh quá chưa kịp chấm
function idle() {
  if (home || edit || engine.cur || engine.next || online) return;
  const i = nodes.findIndex((n, k) => k !== cur && (n.ev?.ms || 0) < 900 && !n.ev?.done && R.legalMoves(n.board, n.turn).length);
  if (i >= 0) request(nodes[i], i, 1200, true);
}

const botTurn = () => opt.bot && !edit && here().turn === opt.bot && cur === nodes.length - 1 && !result;
function botMove() {
  if (!botTurn()) return;
  const n = here(), ls = n.ev?.lines;
  if (!ls?.length) return;
  const v = l => (l.mate != null ? Math.sign(l.mate) * 9000 : l.cp);
  // Mức dễ / vừa: chọn ngẫu nhiên trong các nước kém hơn nước tốt nhất không quá xa
  const room = { 1: 220, 2: 70, 3: 0 }[opt.level], ok = ls.filter(l => v(ls[0]) - v(l) <= room && v(l) > -8000);
  const pick = opt.level === 3 || !ok.length ? ls[0] : ok[(Math.random() * ok.length) | 0];
  play(R.fromUci(pick.pv[0]));
}

// ------------------------------------------------------------------ đi quân
function play(m) {
  const n = here();
  if (!R.legalMovesFrom(n.board, m.from).includes(m.to)) return false;
  nodes.length = cur + 1;
  nodes.push(node(R.applyMove(n.board, m), R.other(n.turn), m, n));
  message('');
  go(cur + 1, true);
  return true;
}

let land = 0.12; // quân trượt tới nơi sau chừng này giây; kéo thả thì kêu ngay
function go(i, moved) {
  const step = i === cur + 1 ? nodes[i]?.move : null;
  const back = i === cur - 1;
  cur = Math.max(0, Math.min(nodes.length - 1, i));
  sel = -1;
  if (cur) unsure = [];
  result = R.adjudicate(nodes.slice(0, cur + 1));
  if (step) {
    const side = nodes[cur - 1].turn;
    strike(side, { capture: !!nodes[cur - 1].board[step.to], check: R.inCheck(here().board, here().turn), over: result && moved && (result.winner ? 'end' : 'draw'), land });
  } else if (back) beep('move', here().turn, land);
  big.set(here().board, true, step); small.set(here().board, true, step);
  draw(); analyse(); save();
  if (moved || cur === nodes.length - 1) requestAnimationFrame(() => { const w = $('moves-wrap'); w.scrollTop = w.scrollHeight; });
}

function newGame(board, turn, why) {
  nodes = [node(board, turn)]; cur = 0; sel = -1; unsure = why?.unsure || [];
  result = null;
  small.setFlip(flip); big.setFlip(flip);
  if (!why?.keepShot) setTab('chart');
  message('');
  go(0);
}

function onSquare(i, how) {
  if (edit) return editSquare(i, how);
  if (how === 'right' || i < 0 || botTurn()) { sel = -1; return marks(); }
  const n = here(), own = R.sideOf(n.board[i]) === n.turn;
  if (sel >= 0 && !own) {
    if (how === 'drop') land = 0;
    if (!play({ from: sel, to: i })) { sel = -1; marks(); beep('wrong'); }
    land = 0.12;
    return;
  }
  if (how === 'drop') { marks(); return; }
  sel = own ? (sel === i ? -1 : i) : -1;
  marks();
}

// ------------------------------------------------------------------ vẽ
let pending = 0;
function queueDraw(n) {
  if (pending) return;
  pending = setTimeout(() => { pending = 0; draw(); }, 120);
}

function marks() {
  const n = edit || here(), a = [];
  if (!edit) {
    const pv = n.ev?.lines?.[0]?.pv;
    if (pv?.[1]) a.push({ ...R.fromUci(pv[1]), kind: 'reply' });
    if (pv?.[0]) a.push({ ...R.fromUci(pv[0]), kind: 'best' });
  }
  const chk = !edit && R.inCheck(n.board, n.turn) ? n.board.indexOf(n.turn === 'w' ? 'K' : 'k') : null;
  big.mark({ last: edit ? null : n.move, select: sel >= 0 ? sel : null, dots: sel >= 0 && !edit ? R.legalMovesFrom(n.board, sel) : [], check: chk, unsure, arrows: opt.hint ? a : [] });
  small.mark({ last: edit ? null : n.move, arrows: a });
}

function draw() {
  marks();
  const n = here(), s = edit ? null : redScore(n);
  for (const c of 'wb') {
    const o = $('score-' + c), t = edit ? '–' : text(s, c);
    o.textContent = t;
    o.className = (s && value(s) * (c === 'w' ? 1 : -1) < 0 ? 'neg ' : '') + (/[a-z]/i.test(t) ? 'word' : '');
  }
  drawStatus(); drawBest(); drawMoves(); drawChart(); drawTurn();
}

const human = v => (v >= 1e6 ? (v / 1e6).toFixed(1).replace('.', ',') + 'M' : Math.round(v / 1e3) + 'K');
function drawStatus() {
  const n = nodes.length && !edit ? here() : null, l = n?.ev?.lines?.[0], el = $('status');
  if (online) el.textContent = online;
  else if (edit) el.textContent = 'Đang sửa thế cờ';
  else if (!n) el.textContent = 'Đang khởi động engine…';
  else if (redScore(n)?.over) el.textContent = result?.text || 'Hết ván';
  else if (l) el.textContent = `Độ sâu:${l.depth} Điểm:${text(redScore(n), 'w')} Thời gian:${Math.max(1, Math.round((l.time || 0) / 1000))}s NPS:${human(l.nps || 0)}`;
  else el.textContent = 'Đang tính…';
  el.title = 'Điểm trên dòng này tính theo bên Đỏ: dương là Đỏ lợi, âm là Đen lợi';
}

const pair = s => `<span class="sc"><i class="r"></i>${text(s, 'w')}<i class="k"></i>${text(s, 'b')}</span>`;
function drawBest() {
  const n = here(), ul = $('best');
  if (edit) { ul.replaceChildren(); return; }
  const ls = (n.ev?.lines || []).slice(0, opt.pv);
  ul.replaceChildren(...ls.map((l, k) => {
    let b = n.board, t = n.turn;
    const names = [];
    for (const u of l.pv.slice(0, 9)) { const m = R.fromUci(u); if (!b[m.from]) break; names.push(R.describe(b, m)); b = R.applyMove(b, m); t = R.other(t); }
    const li = document.createElement('li'), bt = document.createElement('button');
    bt.innerHTML = `<b>${names[0].full}</b>${pair(redScore(n, k))}<span class="pv">${names.slice(1).map(x => x.short).join('  ')}</span>`;
    bt.title = 'Bấm để đi nước này';
    bt.onclick = () => play(R.fromUci(l.pv[0]));
    li.append(bt);
    return li;
  }));
  if (!ls.length) { const li = document.createElement('li'); li.textContent = redScore(n)?.over ? result?.text || '' : 'Đang tính…'; ul.append(li); }
}

function drawMoves() {
  const tb = $('moves'), rows = [];
  for (let i = 1; i < nodes.length; i++) {
    const n = nodes[i], s = redScore(n), g = grade(i), side = nodes[i - 1].turn, tr = document.createElement('tr');
    const cls = c => (s && value(s) * (c === 'w' ? 1 : -1) > 0 ? 'pos' : 'neg');
    tr.className = side + (i === cur ? ' cur' : '');
    tr.innerHTML = `<td>${i}</td><td>${n.note.full}</td><td class="${cls('w')}">${text(s, 'w')}</td><td class="${cls('b')}">${text(s, 'b')}</td><td>${g ? `<span class="q q${g.q}">${g.t}</span>` : ''}</td>`;
    tr.onclick = () => go(i);
    rows.push(tr);
  }
  tb.replaceChildren(...rows);
  if (!rows.length) tb.innerHTML = '<tr><td colspan="5" style="cursor:default;color:var(--dim)">Chưa có nước nào. Bấm vào quân trên bàn lớn để đi.</td></tr>';
  $('n-first').disabled = $('n-prev').disabled = $('n-undo').disabled = !cur;
  $('n-next').disabled = $('n-last').disabled = cur === nodes.length - 1;
}

function drawTurn() {
  const t = (edit || here()).turn, over = !edit && result?.final;
  // Bên đến lượt sáng lên ở thanh đầu bàn cờ và ở bảng tên
  for (const [id, side] of [['bar-top', flip ? 'w' : 'b'], ['bar-bot', flip ? 'b' : 'w']]) {
    const on = side === t && !over, name = side === 'w' ? 'Đỏ' : 'Đen', own = $('name-' + side).value.trim(), who = own && own !== name ? `${own} (${name})` : name;
    $(id).className = `bar ${side}${on ? ' on' : ''}`;
    $(id).textContent = over ? `${who}${result.winner === side ? ' thắng' : result.winner ? ' thua' : ''}` : on ? (botTurn() ? `Máy đang nghĩ (${name})` : `▶ Đến lượt ${who} đi`) : who;
    $(id).title = on || over ? '' : 'Bấm để chuyển lượt đi sang bên này';
    $(id).onclick = () => { if (!on && !over) setTurn(side); };
  }
  for (const c of 'wb') $('plate-' + c).className = `plate ${c === 'w' ? 'red' : 'green'} ${over ? '' : c === t ? 'on' : 'off'}`;
  document.title = home ? 'Cờ Tướng' : over ? 'Cờ Tướng - Hết ván' : `${t === 'w' ? 'Đỏ' : 'Đen'} đi - Cờ Tướng`;
  for (const b of $('turn').querySelectorAll('button')) b.classList.toggle('on', b.dataset.v === t);
  $('lv-wrap').hidden = !opt.bot;
  if (result && !edit) message(result.text);
  else if (msgAuto) message('');
}

let msgAuto = false;
function message(t, { err = false, act = null } = {}) {
  const m = $('msg');
  msgAuto = !!t && t === result?.text;
  m.hidden = !t; m.className = err ? 'err' : ''; m.textContent = t;
  if (act) { const b = document.createElement('button'); b.textContent = act[0]; b.onclick = act[1]; m.append(b); }
}

// ------------------------------------------------------------------ đồ thị
function drawChart() {
  const box = $('chart');
  if (tab !== 'chart') return;
  const w = box.clientWidth, h = box.clientHeight, P = { l: 40, r: 10, t: 8, b: 18 };
  const pts = nodes.map((n, i) => { const s = redScore(n); return s && { i, s, v: value(s) }; }).filter(Boolean);
  if (nodes.length < 2 || w < 60 || h < 60) { box.innerHTML = '<div class="none">Đồ thị điểm sẽ hiện khi bạn đi quân.<br>Đường ở trên: Đỏ lợi. Đường ở dưới: Đen lợi.</div>'; return; }
  const X = i => P.l + (w - P.l - P.r) * i / Math.max(10, nodes.length - 1), Y = v => P.t + (h - P.t - P.b) * (0.5 - Math.atan(v / 350) / Math.PI);
  const y0 = Y(0), line = pts.map((p, k) => `${k ? 'L' : 'M'}${X(p.i).toFixed(1)} ${Y(p.v).toFixed(1)}`).join('');
  const area = pts.length ? line + `L${X(pts.at(-1).i)} ${y0}L${X(pts[0].i)} ${y0}Z` : '';
  const ticks = [1000, 300, 0, -300, -1000].map(v => `<line x1="${P.l}" x2="${w - P.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#fff" stroke-opacity="${v ? 0.12 : 0.5}"/><text x="${P.l - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="#d3b59a">${v > 0 ? '+' + v : v < 0 ? '−' + -v : 0}</text>`).join('');
  const c = pts.find(p => p.i === cur);
  box.innerHTML = `<svg><defs><clipPath id="up"><rect width="${w}" height="${y0}"/></clipPath><clipPath id="dn"><rect y="${y0}" width="${w}" height="${h}"/></clipPath></defs>${ticks}
    <text x="${w - P.r}" y="${P.t + 10}" text-anchor="end" font-size="11" fill="#fbeed6">Đỏ lợi</text><text x="${w - P.r}" y="${h - P.b - 4}" text-anchor="end" font-size="11" fill="#fbeed6">Đen lợi</text>
    <text x="${P.l}" y="${h - 4}" font-size="11" fill="#d3b59a">Nước 0</text><text x="${X(nodes.length - 1)}" y="${h - 4}" text-anchor="middle" font-size="11" fill="#d3b59a">${nodes.length > 3 ? nodes.length - 1 : ''}</text>
    <path d="${area}" fill="#e23b2e" fill-opacity=".45" clip-path="url(#up)"/><path d="${area}" fill="#20b04a" fill-opacity=".38" clip-path="url(#dn)"/>
    <path d="${line}" fill="none" stroke="#fbeed6" stroke-width="2" stroke-linejoin="round"/>${c ? `<circle cx="${X(c.i)}" cy="${Y(c.v)}" r="5" fill="#fbeed6" stroke="#3a0808" stroke-width="2"/>` : ''}<line id="ch-x" y1="${P.t}" y2="${h - P.b}" stroke="#ffe09a" stroke-width="1" visibility="hidden"/></svg>`;
  const at = e => { const x = e.clientX - box.getBoundingClientRect().left; let b = null; for (const p of pts) if (!b || Math.abs(X(p.i) - x) < Math.abs(X(b.i) - x)) b = p; return b; };
  box.onmousemove = e => {
    const p = at(e); if (!p) return;
    const ln = box.querySelector('#ch-x'); ln.setAttribute('x1', X(p.i)); ln.setAttribute('x2', X(p.i)); ln.setAttribute('visibility', 'visible');
    const tip = box.querySelector('.tip') || box.appendChild(Object.assign(document.createElement('div'), { className: 'tip' }));
    tip.textContent = `${p.i ? p.i + '. ' + nodes[p.i].note.full : 'Thế đầu'}: Đỏ ${text(p.s, 'w')}, Đen ${text(p.s, 'b')}`;
    tip.style.top = '4px'; tip.style.left = Math.max(2, Math.min(w - tip.offsetWidth - 2, X(p.i) - tip.offsetWidth / 2)) + 'px';
  };
  box.onmouseleave = () => { box.querySelector('.tip')?.remove(); box.querySelector('#ch-x')?.setAttribute('visibility', 'hidden'); };
  box.onclick = e => { const p = at(e); if (p && nodes.length > 1 && !edit) go(p.i); };
}

function setTab(t) {
  tab = t;
  for (const b of $('photo-tabs').children) b.classList.toggle('on', b.dataset.tab === t);
  $('chart').hidden = t !== 'chart'; $('shot').hidden = t !== 'image';
  if (t === 'chart') { if (nodes.length) drawChart(); } else drawShot();
}

// ------------------------------------------------------------------ ảnh -> thế cờ
const worker = new Worker('vision-worker.js', { type: 'module' });
const waits = new Map();
let wid = 0, snipWait = false;
worker.onmessage = e => { const w = waits.get(e.data.id); waits.delete(e.data.id); e.data.err ? w[1](new Error(e.data.err)) : w[0](e.data.r); };
worker.onerror = e => { for (const w of waits.values()) w[1](new Error(e.message || 'worker')); waits.clear(); };
const vision = (op, a = {}, tr = []) => new Promise((ok, no) => { waits.set(++wid, [ok, no]); worker.postMessage({ id: wid, op, a }, tr); });
vision('warm').catch(() => {});

const busy = t => { $('busy').hidden = !t; if (t) $('busy-t').textContent = t; };

// Engine nghỉ trong lúc đọc ảnh cho nhanh; đọc hỏng thì tính tiếp ván đang có
const resume = () => { if ((!engine.cur || engine.cur.stopping) && !engine.next) analyse(); };

async function loadBlob(p) {
  enter();
  try {
    engine.stop();
    busy('Đang tìm bàn cờ trong ảnh…');
    const bmp = await createImageBitmap(await p, { imageOrientation: 'from-image' });
    const k = Math.min(1, 2600 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    if (k < 1) bmp.close();
    await useCanvas(c, k < 1 ? null : bmp);
  } catch (e) { message(e.name === 'InvalidStateError' ? 'Không mở được file này. Bạn thử ảnh JPG hoặc PNG' : 'Không đọc được ảnh này: ' + e.message, { err: true }); }
  busy(''); resume();
}

const sendImage = async (c, bmp) => { bmp ||= await createImageBitmap(c); return vision('image', { bitmap: bmp }, [bmp]); };
async function useCanvas(c, bmp) {
  const { boards } = await sendImage(c, bmp);
  shot = { src: c, boards, pick: 0, read: null, corners: boards[0]?.corners };
  $('tab-image').hidden = false;
  if (!boards.length) {
    const w = c.width, h = c.height;
    shot.corners = [[w * .1, h * .1], [w * .9, h * .1], [w * .9, h * .9], [w * .1, h * .9]];
    setTab('image'); busy(''); openCrop('Chưa tự tìm được bàn cờ trong ảnh. Bạn kéo giúp 4 góc nhé');
    return;
  }
  await readShot();
}

async function readShot(o = {}) {
  engine.stop();
  busy('Đang đọc các quân cờ…');
  const r = await vision('read', { corners: shot.corners, opt: o });
  busy('');
  if (r.board.filter(Boolean).length < 2) {
    setTab('image');
    message('Không thấy quân cờ nào trong khung này.', { err: true, act: ['Chỉnh lại khung', () => openCrop()] });
    resume();
    return;
  }
  shot.read = r;
  endEdit();
  flip = r.flipped;
  const uns = Object.entries(r.info).filter(([, v]) => v.unsure).map(([k]) => +k), count = r.board.filter(Boolean).length;
  // Lượt đi: ảnh không cho biết, trừ khi một bên đang bị chiếu
  let turn = 'w', forced = false;
  const e1 = R.validate(r.board, 'w'), e2 = R.validate(r.board, 'b');
  if (e1.length && !e2.length) { turn = 'b'; forced = true; } else if (e2.length && !e1.length) forced = true;
  setTab('image');
  if (e1.length && e2.length) {
    unsure = uns; big.setFlip(flip); small.setFlip(flip);
    startEdit(r.board, 'w', true);
    message(`Đọc được ${count} quân nhưng thế cờ chưa hợp lệ: ${e1.slice(0, 3).join('; ')}. Bạn sửa lại rồi bấm Xong`, { err: true });
    return;
  }
  newGame(r.board, turn, { unsure: uns, keepShot: true });
  drawShot();
  const parts = [`Đã đọc ${count} quân.`];
  if (uns.length) parts.push(`${uns.length} quân khoanh cam là chưa chắc.`);
  parts.push(forced ? `Lượt đi: ${turn === 'w' ? 'Đỏ' : 'Đen'} (vì đang bị chiếu).` : 'Đang tính cho lượt Đỏ, đổi ở "Lượt đi" nếu Đen đi.');
  beep('photo');
  message(parts.join(' '), { act: ['Sửa quân', () => startEdit(here().board, here().turn, true)] });
}

function drawShot() {
  if (!shot) return;
  const c = $('shot-cv'), k = Math.min(1, 900 / shot.src.width);
  c.width = shot.src.width * k; c.height = shot.src.height * k;
  const g = c.getContext('2d');
  g.drawImage(shot.src, 0, 0, c.width, c.height);
  g.strokeStyle = '#8fe03a'; g.lineWidth = Math.max(2, c.width / 250); g.beginPath();
  shot.corners.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] * k, p[1] * k)); g.closePath(); g.stroke();
  const box = $('shot-boards'); box.replaceChildren();
  if (shot.boards.length > 1) shot.boards.forEach((b, i) => {
    const bt = document.createElement('button'); bt.textContent = 'Bàn ' + (i + 1); bt.className = i === shot.pick ? 'on' : '';
    bt.onclick = () => { shot.pick = i; shot.corners = b.corners; readShot(); };
    box.append(bt, ' ');
  });
}

// Hộp chỉnh 4 góc
let crop = null;
function openCrop(title) {
  $('d-crop').querySelector('h3').textContent = title || 'Kéo 4 chấm vào 4 góc lưới bàn cờ';
  crop = { q: shot.corners.map(p => [...p]), src: shot.src, drag: -1 };
  $('d-crop').showModal(); paintCrop();
}
function paintCrop() {
  const c = $('crop-cv'), { src, q } = crop, k = Math.min(1, 1500 / Math.max(src.width, src.height));
  crop.k = k; c.width = src.width * k; c.height = src.height * k;
  const g = c.getContext('2d'), u = Math.max(c.width, c.height) / 900; crop.u = u;
  g.drawImage(src, 0, 0, c.width, c.height);
  const p = q.map(v => [v[0] * k, v[1] * k]);
  g.lineWidth = 2 * u; g.strokeStyle = 'rgba(143,224,58,.95)'; g.beginPath(); p.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](...v)); g.closePath(); g.stroke();
  // Lưới 9x10 theo phối cảnh để căn cho dễ
  const M = quad(p); g.lineWidth = u; g.strokeStyle = 'rgba(143,224,58,.6)'; g.beginPath();
  for (let r = 0; r < 10; r++) { g.moveTo(...M(0, r / 9)); g.lineTo(...M(1, r / 9)); }
  for (let i = 0; i < 9; i++) { g.moveTo(...M(i / 8, 0)); g.lineTo(...M(i / 8, 1)); }
  g.stroke();
  for (const v of p) { g.beginPath(); g.arc(...v, 11 * u, 0, 7); g.fillStyle = 'rgba(255,152,0,.55)'; g.fill(); g.lineWidth = 2.5 * u; g.strokeStyle = '#fff'; g.stroke(); g.beginPath(); g.arc(...v, 2 * u, 0, 7); g.fillStyle = '#fff'; g.fill(); }
}
function quad([a, b, c, d]) { // hình vuông đơn vị -> tứ giác
  const sx = a[0] - b[0] + c[0] - d[0], sy = a[1] - b[1] + c[1] - d[1], dx1 = b[0] - c[0], dx2 = d[0] - c[0], dy1 = b[1] - c[1], dy2 = d[1] - c[1];
  const den = dx1 * dy2 - dx2 * dy1 || 1e-9, g = (sx * dy2 - dx2 * sy) / den, h = (dx1 * sy - sx * dy1) / den;
  return (u, v) => { const w = g * u + h * v + 1; return [((b[0] - a[0] + g * b[0]) * u + (d[0] - a[0] + h * d[0]) * v + a[0]) / w, ((b[1] - a[1] + g * b[1]) * u + (d[1] - a[1] + h * d[1]) * v + a[1]) / w]; };
}
{
  const c = $('crop-cv'), pos = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * c.width, (e.clientY - r.top) / r.height * c.height]; };
  c.onpointerdown = e => {
    const [x, y] = pos(e), d = crop.q.map(p => Math.hypot(p[0] * crop.k - x, p[1] * crop.k - y)), i = d.indexOf(Math.min(...d));
    if (d[i] < 60 * crop.u) { crop.drag = i; crop.off = [crop.q[i][0] - x / crop.k, crop.q[i][1] - y / crop.k]; c.setPointerCapture(e.pointerId); }
  };
  c.onpointermove = e => {
    if (!crop || crop.drag < 0) return;
    const [x, y] = pos(e);
    crop.q[crop.drag] = [Math.max(0, Math.min(crop.src.width, x / crop.k + crop.off[0])), Math.max(0, Math.min(crop.src.height, y / crop.k + crop.off[1]))];
    paintCrop();
  };
  c.onpointerup = c.onpointercancel = () => { if (crop) crop.drag = -1; };
  $('c-rot').onclick = () => {
    const s = crop.src, n = document.createElement('canvas'); n.width = s.height; n.height = s.width;
    const g = n.getContext('2d'); g.translate(n.width, 0); g.rotate(Math.PI / 2); g.drawImage(s, 0, 0);
    const q = crop.q.map(([x, y]) => [s.height - y, x]);
    crop.src = n; crop.q = [q[3], q[0], q[1], q[2]]; paintCrop();
  };
  $('c-cancel').onclick = () => $('d-crop').close();
  $('c-ok').onclick = async () => {
    $('d-crop').close();
    try {
      if (crop.src !== shot.src) { busy('Đang đọc các quân cờ…'); shot.src = crop.src; shot.boards = []; await sendImage(crop.src); }
      shot.corners = crop.q;
      await readShot({ photo: $('c-photo').checked });
    } catch (e) { busy(''); message('Không đọc được: ' + e.message, { err: true }); resume(); }
  };
}

// ------------------------------------------------------------------ sửa thế cờ
function startEdit(board, turn, fromImage) {
  edit = { board: board.slice(), turn, pick: null, fromImage, back: { board, turn } };
  engine.stop(); sel = -1; result = null; big.setHold(true);
  $('editor').hidden = false; $('b-edit').disabled = true;
  big.set(edit.board, false); small.set(edit.board, false);
  palette(); draw();
}
function endEdit() { edit = null; big.setHold(false); sel = -1; $('editor').hidden = true; $('b-edit').disabled = false; }

function palette() {
  const box = $('pal'); box.replaceChildren();
  for (const p of 'KABNRCPkabnrcp') {
    const b = document.createElement('button'), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '-52 -52 104 110'); s.setAttribute('class', 'board wood'); s.style.boxShadow = 'none'; s.append(big.makePiece(p)); b.append(s);
    b.title = `${R.NAMES[p.toUpperCase()]} ${p < 'a' ? 'Đỏ' : 'Đen'}`; b.className = edit.pick === p ? 'on' : '';
    b.onclick = () => { edit.pick = edit.pick === p ? null : p; sel = -1; palette(); marks(); };
    box.append(b);
  }
}

function editSquare(i, how) {
  const b = edit.board;
  if (how === 'right') { if (i >= 0) b[i] = null; } else if (how === 'drop') {
    if (sel >= 0) { if (i >= 0) b[i] = b[sel]; b[sel] = null; unsure = unsure.filter(x => x !== sel && x !== i); }
    sel = -1;
  } else if (i < 0) sel = -1;
  else if (edit.pick) { b[i] = b[i] === edit.pick ? null : edit.pick; unsure = unsure.filter(x => x !== i); } else if (sel >= 0 && sel !== i) { b[i] = b[sel]; b[sel] = null; sel = -1; } else sel = b[i] && sel !== i ? i : -1;
  big.set(b, false); small.set(b, false); marks();
}

$('e-clear').onclick = () => { edit.board = new Array(90).fill(null); edit.board[4] = 'k'; edit.board[84] = 'K'; unsure = []; sel = -1; big.set(edit.board, false); small.set(edit.board, false); marks(); };
$('e-start').onclick = () => { edit.board = R.parseFen(R.START_FEN).board; unsure = []; sel = -1; big.set(edit.board, false); small.set(edit.board, false); marks(); };
$('e-cancel').onclick = () => {
  const { back, fromImage } = edit;
  endEdit();
  // Thế đọc từ ảnh còn lỗi thì không mở được: quay lại ván đang có
  if (fromImage && R.validate(back.board, back.turn).length) unsure = [];
  message(''); go(cur);
};
$('e-ok').onclick = () => {
  const err = R.validate(edit.board, edit.turn);
  if (err.length) { message(err.slice(0, 4).join('; '), { err: true }); return; }
  const { board, turn, fromImage } = edit, info = shot?.read?.info;
  if (fromImage && info) {
    // Học lại những quân bạn vừa sửa hoặc xác nhận
    const items = [];
    for (const [k, v] of Object.entries(info)) if (board[k] && v.f && (v.unsure || board[k] !== shot.read.board[k])) items.push({ p: board[k], f: v.f });
    if (items.length) vision('learn', { items }).catch(() => {});
    shot.read.board = board.slice();
  }
  endEdit();
  newGame(board, turn, { keepShot: fromImage });
};

// ------------------------------------------------------------------ nút bấm
$('b-new').onclick = () => { endEdit(); flip = opt.bot === 'w'; const s = R.parseFen(R.START_FEN); newGame(s.board, s.turn); };
$('b-edit').onclick = () => { message(''); startEdit(here().board, here().turn, cur === 0 && tab === 'image'); };
$('b-flip').onclick = () => { flip = !flip; big.setFlip(flip); small.setFlip(flip); marks(); drawTurn(); save(); };
$('b-open').onclick = () => $('file').click();
$('file').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) loadBlob(f); };
const snap = again => async () => {
  if (snipWait) return;
  snipWait = true; setTimeout(() => { snipWait = false; }, 4000);
  if (!await host.capture(again)) { snipWait = false; enter(); message('Không chụp được màn hình', { err: true }); }
};
$('b-snip').onclick = snap(false); $('b-again').onclick = snap(true);
$('shot-fix').onclick = () => openCrop();
$('photo-tabs').onclick = e => e.target.dataset.tab && setTab(e.target.dataset.tab);
$('turn').onclick = e => e.target.dataset.v && setTurn(e.target.dataset.v);
function setTurn(v) {
  if (v === (edit || here()).turn) return;
  if (edit) { edit.turn = v; drawTurn(); return; }
  // Đổi lượt = coi thế đang xem là một thế mới do bên kia đi trước
  const b = here().board, err = R.validate(b, v);
  if (err.length) { message(err[0], { err: true }); return; }
  if (nodes.length > 1 && !confirm('Đổi lượt sẽ bắt đầu ván mới từ thế cờ đang xem. Tiếp tục?')) return;
  newGame(b, v, { unsure, keepShot: tab === 'image' });
}
$('n-first').onclick = () => go(0); $('n-prev').onclick = () => go(cur - 1); $('n-next').onclick = () => go(cur + 1); $('n-last').onclick = () => go(nodes.length - 1);
$('n-undo').onclick = undo;
function undo() {
  if (!cur || edit) return;
  // Đánh với máy: lùi về lượt của mình
  let k = cur - 1;
  if (opt.bot && nodes[k].turn === opt.bot && k > 0) k--;
  nodes.length = k + 1; cur = Math.min(cur, k); go(k);
}

const bindSel = (id, key, num, after) => { const e = $(id); e.value = String(opt[key]); e.onchange = () => { opt[key] = num ? +e.value : e.value; store.set('opt', opt); after(); }; };
bindSel('o-time', 'time', true, () => analyse(true));
bindSel('o-pv', 'pv', true, () => analyse(true));
bindSel('o-level', 'level', true, () => analyse(true));
bindSel('o-bot', 'bot', false, () => { if (opt.bot) { flip = opt.bot === 'w'; big.setFlip(flip); small.setFlip(flip); } draw(); analyse(); });
$('o-sound').checked = sound.on = opt.sound; $('o-tone').value = sound.tone = opt.tieng; $('o-call').value = sound.call = opt.ho;
const mutes = ['mute-home', 'mute-ban'].map(id => muter($(id), on => { opt.sound = $('o-sound').checked = on; store.set('opt', opt); loa(); }));
function loa() { for (const f of mutes) f(); }
const sample = () => { beep('move', 'w'); beep('capture', 'b', 0.6); beep('move', 'w', 1.5); beep('check', 'w', 1.62); };
$('o-sound').onchange = e => { opt.sound = sound.on = e.target.checked; store.set('opt', opt); loa(); sample(); };
$('o-tone').onchange = e => { opt.tieng = sound.tone = e.target.value; opt.sound = sound.on = $('o-sound').checked = true; store.set('opt', opt); loa(); sample(); };
$('o-call').onchange = e => { opt.ho = sound.call = e.target.value; opt.sound = sound.on = $('o-sound').checked = true; store.set('opt', opt); loa(); beep('check'); };
$('o-hint').checked = opt.hint;
$('o-hint').onchange = e => { opt.hint = e.target.checked; store.set('opt', opt); marks(); };

$('b-more').onclick = () => { $('fen').value = R.toFen((edit || here()).board, (edit || here()).turn); $('d-more').showModal(); };
$('m-close').onclick = () => $('d-more').close();
$('m-copy').onclick = async () => { try { await navigator.clipboard.writeText($('fen').value); } catch { $('fen').select(); document.execCommand('copy'); } $('m-copy').textContent = 'Đã chép'; setTimeout(() => { $('m-copy').textContent = 'Chép FEN'; }, 1200); };
$('m-apply').onclick = () => {
  try {
    const p = R.parseFen($('fen').value), err = R.validate(p.board, p.turn);
    if (err.length) throw new Error(err[0]);
    endEdit(); $('d-more').close(); newGame(p.board, p.turn);
  } catch (e) { $('d-more').close(); message(e.message, { err: true }); }
};
$('m-save').onclick = () => {
  const L = [`${$('name-w').value} (Đỏ) - ${$('name-b').value} (Đen)`, 'FEN: ' + startFen(), ''];
  for (let i = 1; i < nodes.length; i++) { const s = redScore(nodes[i]), g = grade(i); L.push(`${i}. ${nodes[i - 1].turn === 'w' ? 'Đỏ' : 'Đen'}: ${nodes[i].note.full}   [Đỏ ${text(s, 'w')} | Đen ${text(s, 'b')}]${g ? '  ' + g.t : ''}`); }
  if (result) L.push('', result.text);
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + L.join('\r\n')], { type: 'text/plain' })); a.download = 'bien-ban-co-tuong.txt'; a.click();
};
for (const c of 'wb') $('name-' + c).onchange = () => { save(); drawTurn(); };

addEventListener('paste', e => {
  const f = [...(e.clipboardData?.items || [])].find(i => i.type.startsWith('image/'));
  if (f) { e.preventDefault(); loadBlob(f.getAsFile()); }
});
addEventListener('dragover', e => { e.preventDefault(); if ([...e.dataTransfer.types].includes('Files')) $('drop').hidden = false; });
addEventListener('dragleave', e => { if (!e.relatedTarget) $('drop').hidden = true; });
addEventListener('drop', e => { e.preventDefault(); $('drop').hidden = true; const f = [...e.dataTransfer.files].find(x => x.type.startsWith('image/')); if (f) loadBlob(f); });
addEventListener('keydown', e => {
  if (home || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || document.querySelector('dialog[open]') || edit) return;
  const k = { ArrowLeft: cur - 1, ArrowRight: cur + 1, Home: 0, End: nodes.length - 1 }[e.key];
  if (k !== undefined) { e.preventDefault(); go(k); } else if (e.ctrlKey && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
});
addEventListener('resize', () => nodes.length && drawChart());

// ------------------------------------------------------------------ màn hình chính
// Địa chỉ không có đuôi là màn hình chính, #ban là bàn cờ; nhờ vậy nút Back và trang Học quay về đúng chỗ
function showHome() {
  home = true; engine.stop();
  $('home').hidden = false; document.querySelector('main').inert = true;
  const n = nodes.length - 1;
  $('h-ban').textContent = n > 0 ? `Ván đang dở${opt.bot ? ' với máy' : ''}, đã đi ${n} nước` : opt.bot && entered ? 'Ván mới với máy' : 'Tự đi từng nước, có chấm điểm';
  drawTurn(); progress();
}
function enter() {
  if (!home) return;
  home = false; entered = true;
  $('home').hidden = true; document.querySelector('main').inert = false;
  if (location.hash !== '#ban') location.hash = 'ban';
  draw(); analyse();
}
async function progress() {
  const [{ SATPHAP }, { BAITAP }, { PHOIHOP, BAITAP_PH }, { COTAN }, { BIEN }] = await Promise.all(['satphap', 'baitap', 'phoihop', 'cotan', 'bien'].map(f => import(`./hoc-${f}.js`)));
  const { ok = {}, best = 0 } = saved.learn || {}, count = (ds, bt) => { const all = ds.flatMap(L => bt[L.id].map((_, k) => `${L.id}/${k + 1}`)); return `${ds.length} bài, đã giải ${all.filter(k => ok[k]).length}/${all.length} bài tập`; };
  $('h-sat').textContent = count(SATPHAP, BAITAP); $('h-phoi').textContent = count(PHOIHOP, BAITAP_PH);
  $('h-tan').textContent = `${COTAN.length} thế, đã đạt ${COTAN.filter(c => BIEN[c.id].every((_, k) => ok[`ct/${c.id}/${k + 1}`])).length}`;
  if (best) $('h-luyen').textContent = `Kỷ lục ${best} bài đúng liên tiếp`;
}
const GO = {
  ban() { if (!entered && nodes.length < 2 && opt.bot) { opt.bot = $('o-bot').value = ''; store.set('opt', opt); } enter(); beep('move'); },
  may() {
    const d = $('d-bot');
    d.querySelector(`[name=side][value=${opt.bot === 'w' ? 'b' : 'w'}]`).checked = true; d.querySelector(`[name=level][value="${opt.level}"]`).checked = true;
    $('bot-note').hidden = nodes.length < 2; d.showModal();
  },
  chup: () => $('b-snip').click(), anh: () => $('b-open').click(),
  xep() { enter(); if (!edit) $('b-edit').click(); },
};
$('home').onclick = e => GO[e.target.closest('[data-go]')?.dataset.go]?.();
$('b-home').onclick = () => { location.hash = ''; };
$('bot-cancel').onclick = () => $('d-bot').close();
$('bot-ok').onclick = () => {
  const v = k => $('d-bot').querySelector(`[name=${k}]:checked`).value;
  opt.bot = $('o-bot').value = R.other(v('side')); opt.level = +v('level'); $('o-level').value = v('level'); store.set('opt', opt);
  $('d-bot').close(); enter(); $('b-new').click(); beep('move');
};
addEventListener('hashchange', () => (location.hash === '#ban' ? enter() : home || showHome()));

// ------------------------------------------------------------------ nhớ ván đang chơi
function save() {
  if (edit || !nodes.length) return;
  store.set('game', { fen: startFen(), moves: nodes.slice(1).map(n => R.toUci(n.move)), ev: nodes.map(n => n.ev && { lines: n.ev.lines, ms: n.ev.ms, done: n.ev.done }), cur, flip, names: [$('name-w').value, $('name-b').value] });
}
(function restore() {
  const g = store.get('game', null);
  try {
    if (!g) throw 0;
    const p = R.parseFen(g.fen);
    if (R.validate(p.board, p.turn).length) throw 0;
    nodes = [node(p.board, p.turn)];
    for (const u of g.moves) { const n = nodes.at(-1), m = R.fromUci(u); if (!R.legalMovesFrom(n.board, m.from).includes(m.to)) break; nodes.push(node(R.applyMove(n.board, m), R.other(n.turn), m, n)); }
    nodes.forEach((n, i) => { n.ev = g.ev?.[i] || null; });
    flip = !!g.flip; [$('name-w').value, $('name-b').value] = g.names || ['Đỏ', 'Đen'];
    big.setFlip(flip); small.setFlip(flip); go(g.cur || 0);
  } catch { const s = R.parseFen(R.START_FEN); newGame(s.board, s.turn); }
})();
if (home) showHome();
