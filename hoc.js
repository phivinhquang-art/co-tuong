// Trang Học: sát pháp và phối hợp binh chủng (hình cơ bản + ví dụ + bài tập), cờ tàn (lời giải + đánh với máy), luyện nhanh.
import * as R from './rules.js';
import * as M from './mate.js';
import { Board } from './board.js';
import { Engine } from './engine.js';
import { play as beep, strike, sound, muter } from './sound.js';
import * as host from './host.js';
import { SATPHAP } from './hoc-satphap.js';
import { BAITAP, LUYEN } from './hoc-baitap.js';
import { NHOMPH, PHOIHOP, BAITAP_PH } from './hoc-phoihop.js';
import { NHOM, COTAN } from './hoc-cotan.js';
import { BIEN, SOM } from './hoc-bien.js';
import { HOA, KHAU } from './hoc-hoa.js';
import { SAI } from './hoc-sai.js';
import { point, child, chain, over, way, finish, split, shape } from './hoc-hinh.js';

await host.setup();
let saved = await host.loadState();
// ok: bài đã tự làm được; xem: ví dụ đã xem hết (số 0 là hình cơ bản); last: chỗ học gần nhất; best: chuỗi đúng dài nhất; sec: số giây mỗi nước khi tự chạy
const learn = { last: '', best: 0, sec: 3, ...saved.learn, ok: { ...saved.learn?.ok }, xem: { ...saved.learn?.xem } };
sound.on = saved.opt?.sound ?? true; sound.tone = saved.opt?.tieng ?? 'tram'; sound.call = saved.opt?.ho ?? 'shi';
let timer = 0, loud = null; // loud: vừa đổi tắt/bật tiếng, chờ lưu
const save = () => { timer ||= setTimeout(flush, 300); };
async function flush() {
  // Đọc lại bản mới nhất rồi chỉ thay phần học, để không đè lên ván cờ đang lưu
  clearTimeout(timer); timer = 0;
  const now = await host.loadState();
  if (Object.keys(now).length) saved = now;
  saved.learn = learn; if (loud !== null) saved.opt = { ...saved.opt, sound: loud };
  host.saveState(JSON.stringify(saved));
}
addEventListener('pagehide', () => { if (timer) { saved.learn = learn; if (loud !== null) saved.opt = { ...saved.opt, sound: loud }; host.saveState(JSON.stringify(saved), true); } });
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

muter(document.getElementById('mute'), on => { loud = on; save(); });

const view = document.getElementById('view');
const h = (tag, at = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const k in at) if (k.startsWith('on')) e[k] = at[k]; else if (at[k] != null && at[k] !== false) e.setAttribute(k, at[k]);
  e.append(...kids.flat(Infinity).filter(x => x != null && x !== false));
  return e;
};
const list = (tag, a) => h(tag, {}, a.map(t => h('li', {}, t)));
const pct = (a, b) => h('div', { class: 'meter' }, h('i', { style: `width:${b ? a / b * 100 : 0}%` }));
const king = (b, s) => b.indexOf(s === 'w' ? 'K' : 'k');
const same = (a, b) => a.from === b.from && a.to === b.to;
const SIDE = { w: 'Đỏ', b: 'Đen' };

// ------------------------------------------------------------------ bàn cờ lớn, dùng lại cho mọi bài
const holder = h('div', { id: 'main-board' });
const board = new Board(holder, 'wood', onSquare);
let act = null, sel = -1, dropped = false; // act: {nodes, cur, side: bên bạn đi (null = chỉ xem), free: được lật lại các nước, lock, arrows, title: chữ giữa sông, tag: [nước, chữ] trong danh sách nước, onMove, after, next}
const here = () => act.nodes[act.cur];
const myTurn = () => act?.side === here().turn && !act.lock && act.cur === act.nodes.length - 1;
board.canDrag = i => !!act && myTurn() && R.sideOf(here().board[i]) === here().turn;
// Hẹn giờ tự hủy khi người học đã sang bài khác
const later = (ms, f) => { const a = act; setTimeout(() => { if (act === a) f(); }, ms); };

function begin(a) {
  act = { cur: 0, side: null, free: false, lock: false, arrows: [], ...a };
  sel = -1;
  holder.classList.remove('slow');
  board.setFlip(!!a.flip); board.set(here().board, false); marks(); moves();
}
function marks() {
  const n = here(), o = { last: n.move, select: sel >= 0 ? sel : null, dots: sel >= 0 ? R.legalMovesFrom(n.board, sel) : [], arrows: act.arrows, title: act.title };
  holder.classList.toggle('goc', !!act.title);
  if (R.inCheck(n.board, n.turn)) o.check = king(n.board, n.turn);
  if (over(n)) { const w = M.whyMate(n.board, n.turn); o.shut = w.cover; o.arrows = w.by.map(from => ({ from, to: king(n.board, n.turn), kind: 'best' })); }
  board.mark(o);
}
function show(i) {
  const fwd = i === act.cur + 1, n = act.nodes[i];
  if (!n) return;
  // Đang tự đánh mà hết cờ thì đã có tiếng báo riêng, không kêu thêm tiếng chiếu
  if (fwd) strike(act.nodes[act.cur].turn, { capture: !!act.nodes[act.cur].board[n.move.to], check: R.inCheck(n.board, n.turn) && !(act.side && over(n)), land: dropped ? 0 : holder.classList.contains('slow') ? 0.68 : 0.12 });
  act.cur = i; act.arrows = []; act.title = ''; sel = -1;
  board.set(n.board, true, fwd ? n.move : null); marks(); moves(); act.after?.();
}
function step(m) { act.nodes.length = act.cur + 1; act.nodes.push(child(here(), m)); show(act.cur + 1); }
function back(i) { act.nodes.length = i + 1; show(i); }

function onSquare(i, how) {
  // Đang xem các biến: bấm vào ô mũi tên chỉ tới cũng là chọn biến đó
  const a = act && how === 'down' ? act.arrows.filter(a => a.pick && a.to === i) : [];
  if (a.length === 1) return a[0].pick();
  if (!act || !myTurn() || how === 'right' || i < 0) { if (sel >= 0) { sel = -1; marks(); } return; }
  const n = here(), own = R.sideOf(n.board[i]) === n.turn;
  if (sel >= 0 && !own) {
    const m = { from: sel, to: i }, can = R.pseudoMoves(n.board, sel).includes(i), ok = can && R.legalMovesFrom(n.board, sel).includes(i);
    sel = -1;
    if (ok) { dropped = how === 'drop'; act.onMove(m); dropped = false; return; }
    marks(); beep('wrong');
    if (can) say(R.inCheck(n.board, n.turn) ? 'Tướng bạn đang bị chiếu, phải đỡ trước.' : 'Không đi được: nước này làm hở Tướng của bạn.', 'bad');
    return;
  }
  if (how !== 'drop') sel = own && sel !== i ? i : -1;
  marks();
}

// ------------------------------------------------------------------ khung bài học
let ui = {};
const say = (t, cls = '') => { ui.say.className = cls; ui.say.replaceChildren(...[t].flat()); };
const btn = (t, f, cls) => h('button', { onclick: f, class: cls }, t);
const link = (t, href, cls) => h('a', { href, class: cls || 'go' }, t);
const buttons = (...b) => ui.btns.replaceChildren(...b.filter(Boolean));
function shell(head, body) {
  ui = { say: h('div', { id: 'say', role: 'status' }), mv: h('div', { class: 'mv' }), btns: h('div', { class: 'btns' }), guide: h('div', { class: 's-guide' }) };
  view.replaceChildren(h('div', { class: 'study' }, h('div', { class: 's-head' }, head), holder, h('div', { class: 's-ctrl' }, ui.say, ui.mv, ui.btns), ui.guide, h('div', { class: 's-body' }, body)));
}
function moves() {
  if (!ui.mv) return;
  const first = act.nodes[0].turn;
  ui.mv.replaceChildren(...act.nodes.slice(1).flatMap((n, k) => {
    const i = k + 1, red = act.nodes[k].turn === 'w', no = act.nodes[k].turn === first ? `${(k >> 1) + 1}. ` : '';
    const b = btn(no + n.note, () => act.free && show(i), `${red ? 'w' : ''}${i === act.cur ? ' on' : i > act.cur ? ' after' : ''}`);
    if (!act.free) b.tabIndex = -1;
    return act.tag?.[0] === i ? [h('span', { class: 'tag' }, act.tag[1]), b] : b;
  }));
  const on = ui.mv.querySelector('.on');
  if (on) ui.mv.scrollTop = on.offsetTop - ui.mv.offsetTop - ui.mv.clientHeight / 2;
}

// ------------------------------------------------------------------ bảng hướng dẫn: tên bài, B1 B2 B3 và các biến
// g: {loai, ten, khau: [câu thuộc, điều nhớ], phu, buoc: [B1, B2, B3], hoa: thế giữ hòa, path: lời chỉ đường tới hình, goc: thế cờ của hình, flip, jump, rows, side, goi: câu nhắc dưới các biến}
// rows: biến rẽ ra từ hình; side: biến phụ, đối phương đi khác trước khi tới hình. Mỗi dòng: {no, name, reply, end, f | href, ok, key, phu}
// Trả về hàm tô sáng (bước, dòng, các dòng đã xem)
function guide(g) {
  const B = g.buoc || [], rows = [], steps = {}, hinh = g.hoa ? 'hình hòa' : 'hình cơ bản';
  const row = r => {
    const e = h(r.f ? 'button' : 'a', { class: `way${r.phu ? ' phu' : g.sai ? ' sai' : ''}${r.ok ? ' ok' : ''}`, onclick: r.f, href: r.href, 'data-k': r.key }, h('i', {}, r.no), h('span', {}, h('b', {}, r.name), r.reply && ` → ${r.reply}`, r.end && h('small', {}, `, ${r.end}`), r.vi && h('small', { class: 'vi' }, r.vi)));
    rows.push(e); return e;
  };
  const step = (i, t, ...more) => steps[i] = h('div', { class: 'g-step' }, h('p', {}, h('b', {}, `B${B[0] ? i : i - 1}: ${t}`), B[i - 1] && ` ${B[i - 1]}`), ...more);
  const main = (g.rows || []).map(row), side = (g.side || []).map(row), more = side.length > 0 && h('details', {}, h('summary', {}, `Đối phương đi khác trước khi tới hình (${side.length})`), side);
  ui.guide.replaceChildren(h('section', { class: `guide${g.sai ? ' g-sai' : ''}`, 'aria-label': 'Bảng hướng dẫn' }, h('div', { class: 'g-top' }, g.loai), h('div', { class: 'g-box' },
    h('b', { class: 'g-ten' }, g.ten), g.khau && h('div', { class: 'g-khau' }, h('small', {}, 'Khẩu quyết'), h('b', {}, g.khau[0]), g.khau[1] && h('p', {}, 'Nhớ: ', g.khau[1])), h('p', { class: 'g-sub' }, g.phu || (g.hoa ? 'Cách giữ hòa:' : 'Cách đánh:')),
    g.sai ? main : [B[0] && step(1, 'Chuẩn bị.'),
      step(2, g.hoa ? 'Về hình hòa.' : 'Đưa về hình cơ bản.', g.goc && h('p', { class: 'g-path' }, g.path), more),
      step(3, g.hoa ? 'Đối phương thử cách nào cũng giữ được hình.' : 'Từ hình đó, tính từng biến.', main, g.goi && h('p', { class: 'g-path' }, g.goi))])));
  if (g.goc) steps[2].prepend(h('button', { class: 'g-mini', onclick: g.jump, title: `Nhảy tới ${hinh}`, 'aria-label': `Nhảy tới ${hinh}` }, mini(g.goc, g.flip)));
  return (s, j = -1, seen) => {
    for (const i in steps) steps[i].classList.toggle('on', +i === s);
    rows.forEach((e, i) => { e.classList.toggle('on', i === j); if (seen?.has(i)) e.classList.add('seen'); });
    if (more && j >= main.length) more.open = true;
  };
}
const ends = v => (v.turns > 1 ? `hết cờ sau ${v.turns} nước` : 'hết cờ');

// Xem từng nước bằng nút Tiến, Lùi; muốn máy tự đi thì bấm Tự chạy. Đi tới hình cơ bản, dừng lại, rồi xem từng biến rẽ ra từ hình.
// o: {at, ways, som} như split() trả về; me: bên mình; k, cur: biến và nước mở đầu; guide: bảng hướng dẫn; intro: lời dẫn ở thế đầu;
// end: câu thêm khi hết biến; foot(k): các nút bên phải (nút cuối sáng lên khi đã xem đủ); seen(): gọi khi đã xem đủ các biến
// hoa: hình của bài là hình hòa. sai: mỗi "biến" là một nước đi sai của đối phương của me (xem slips)
function player(o) {
  const me = o.me || 'w', our = SIDE[me], foe = SIDE[R.other(me)], n = o.ways.length, goc = o.at, all = [...o.ways, ...o.som], seen = new Set();
  const abc = j => (j < n ? `${j + 1}` : String.fromCharCode(97 + j - n)), word = o.sai ? 'Nước sai' : 'Biến', hinh = o.hoa ? 'hình hòa' : 'hình cơ bản', called = j => (j < n ? `${word} ${abc(j)}` : `Biến phụ ${abc(j)}`), prefix = (v, i) => v.line.slice(0, i).join();
  let k = o.k || 0, w = all[k], run = 0, auto = false, tick = 0;
  const end = () => act.cur === w.nodes.length - 1, stop = () => { clearInterval(run); run = 0; };
  const take = j => { k = j; w = all[j]; act.nodes = w.nodes; act.tag = w.at < 0 ? null : [w.at + 1, j >= n || o.sai ? called(j) : `${hinh[0].toUpperCase()}${hinh.slice(1)}${n > 1 ? `, ${called(j).toLowerCase()}` : ''}`]; };
  const stand = (j, i) => { take(j); show(i); };
  // Chọn một biến: về chỗ rẽ cho người học nhìn lại hình, rồi đối phương mới đi
  const pick = j => {
    const v = all[j], a = act, here = act.cur === v.at && prefix(w, v.at) === prefix(v, v.at);
    if (here) take(j); else stand(j, v.at);
    const t = ++tick;
    setTimeout(() => { if (act === a && t === tick) show(v.at + 1); }, here ? 0 : 900);
  };
  // Hết một biến thì xem tiếp biến chưa xem; hết biến phụ thì về lại đường chính. Trả về [chữ trên nút, việc khi bấm, việc khi tự chạy]
  const follow = () => {
    if (k >= n) { const i = w.at; return ['Về đường chính ▶', () => stand(0, i), () => stand(0, i)]; }
    const j = o.ways.findIndex((_, i) => !seen.has(i));
    return j < 0 ? null : [`${called(j)} ▶`, () => pick(j), () => stand(j, all[j].at)];
  };
  const go = () => { if (end()) follow()?.[1](); else show(act.cur + 1); };
  // Máy tự đi thì quân trượt chậm; tự bấm (nút, phím mũi tên, danh sách nước) thì dừng tự chạy
  const slide = () => { auto = true; holder.classList.add('slow'); if (!end()) show(act.cur + 1); else { const f = follow(); if (f) f[2](); else stand(0, 0); } auto = false; };
  const start = () => { clearInterval(run); const a = act; run = setInterval(() => { if (act === a) slide(); else stop(); }, learn.sec * 1000); };
  const jump = () => { const j = o.ways.findIndex((_, i) => !seen.has(i)); stand(Math.max(j, 0), goc); };

  const first = btn('⏮', () => show(0)), prev = btn('◀ Lùi', () => show(act.cur - 1)), next = btn('', go, 'gold'), home = btn('', jump), foot = h('span', { class: 'ft' });
  const play = btn('', () => { if (run) { stop(); draw(); } else { start(); slide(); } });
  const speed = h('select', { title: 'Tốc độ tự chạy', 'aria-label': 'Tốc độ tự chạy', onchange() { learn.sec = +speed.value; save(); if (run) start(); } },
    [2, 3, 5, 8].map(n => h('option', { value: n, selected: n === learn.sec }, `${n} giây/nước`)));
  first.title = 'Về đầu';
  const mine = w.nodes.slice(1, goc + 1).filter((_, i) => w.nodes[i].turn === me).map(x => x.note);
  const light = o.guide && guide({
    ...o.guide, goc: goc >= 0 && all[0].nodes[goc], flip: o.flip, jump,
    path: !goc ? `Thế này đã ở sẵn ${hinh}.` : mine.length > 3 ? `Từ đầu tới hình mất ${mine.length} nước. Bấm vào hình nhỏ để nhảy thẳng tới đó.` : `Ở đây: ${mine.join(', ')}.`,
    rows: goc < 0 && !o.sai ? [] : o.ways.map((v, j) => ({ no: abc(j), name: v.name, reply: v.reply, end: v.end || ends(v), vi: v.vi, f: () => pick(j), ok: v.ok })),
    side: o.som.map((v, j) => ({ no: abc(n + j), name: v.name, reply: v.reply, end: `nước ${v.no}, ${v.end || ends(v)}`, f: () => pick(n + j), phu: true })),
  });
  // Những nước sai có thể đi ngay ở chỗ đang đứng
  const traps = i => (o.sai ? all.map((_, j) => j).filter(j => all[j].at === i && prefix(all[j], i) === prefix(w, i)) : []);
  // Các cách đi của đối phương ở nước thứ i, tính trên mọi biến cùng đi tới đó: [[nước, [biến]]]
  const forks = i => {
    if (o.sai || w.nodes[i].turn === me) return [];
    const g = new Map(), p = prefix(w, i);
    all.forEach((v, j) => { if (v.line.length > i && prefix(v, i) === p) g.set(v.line[i], [...(g.get(v.line[i]) || []), j]); });
    return g.size > 1 ? [...g] : [];
  };

  function draw() {
    tick++;
    const i = act.cur, last = end(), x = here(), mover = SIDE[R.other(x.turn)], f = last ? [] : forks(i), bad = last ? [] : traps(i), t = [];
    if (last && k < n) { seen.add(k); if (seen.size === n) o.seen?.(); }
    const nx = last && follow(), left = o.ways.map((_, j) => j).filter(j => !seen.has(j));
    if (!auto || (last && !nx)) stop();
    if (!auto) holder.classList.remove('slow');
    act.title = i === goc ? hinh.toUpperCase() : last && w.ve ? 'HÌNH HÒA' : '';
    act.arrows = bad.length ? [{ ...R.fromUci(all[bad[0]].dung), kind: 'best' }, ...bad.map(j => ({ ...R.fromUci(all[j].line[i]), kind: 'sai', no: abc(j), pick: () => pick(j) }))] : f.map(([u, js]) => {
      const a = R.fromUci(u), ms = js.filter(j => j < n);
      if (ms.length && i < goc) return { ...a, kind: 'best', pick: () => stand(ms.includes(k) ? k : ms[0], i + 1) };
      return { ...a, kind: ms.length ? 'bien' : 'phu', no: (ms.length ? ms : js).map(abc).join('·'), pick: () => pick(ms.find(j => !seen.has(j)) ?? js[0]) };
    });
    marks();
    light?.(i === goc || (i && i < goc) ? 2 : i < goc ? 1 : 3, i > w.at && w.at >= 0 ? k : -1, seen);

    if (last) {
      const done = over(x);
      if (done) t.push(h('b', {}, 'Hết cờ. '), M.whyMate(x.board, x.turn).text); else if (w.ket) t.push(h('b', {}, w.ket[0]), w.ket[1]); else t.push(h('b', {}, 'Hòa. '), 'Từ đây hai bên chỉ còn đi quanh, không bên nào thắng được.');
      if (k < n && n > 1) t.push(left.length ? ` Còn ${word.toLowerCase()} ${left.map(abc).join(', ')} chưa xem.` : ` Bạn đã xem đủ ${n} ${word.toLowerCase()}.`);
      if (o.end) t.push(' ' + o.end);
    } else {
      if (o.sai && i && i === w.at + 1) t.push(h('b', {}, `${w.ket === KET.d ? 'Chậm' : 'Sai'}: ${foe} đi ${x.note}. `), w.vi || `Nghĩ xem ${our} đáp thế nào rồi bấm "Tiến".`);
      else if (i && i === w.at + 1) t.push(h('b', {}, `${n > 1 || k >= n ? called(k) + '. ' : ''}${foe} vừa đi ${x.note}. `), `Nghĩ xem ${our} đáp thế nào rồi bấm "Tiến".`);
      else if (i) t.push(h('b', {}, `${i === w.at + 2 ? `${our} đáp` : `${mover} vừa đi`} ${x.note}. `));
      if (o.intro && (!i || (i === 1 && goc !== 1 && !o.sai))) t.push(o.intro + ' ');
      const odd = f.filter(([, js]) => js.every(j => j >= n));
      if (bad.length) t.push(`Ở đây ${foe} phải đi ${R.describe(x.board, R.fromUci(all[bad[0]].dung)).full} (mũi tên xanh). Đi theo mũi tên đỏ là ${o.hong || 'hỏng'}, bấm số để xem vì sao.`);
      else if (i === goc) t.push(h('b', {}, `Đây là ${hinh}. `), f.length ? `${foe} có ${f.length} cách đi, xem mũi tên đánh số. Bấm từng số để học cách đáp.` : n > 1 ? '' : `${foe} chỉ còn một nước: ${w.name}.`);
      else if (odd.length) t.push(`Chỗ này ${foe} có thể đi khác: ${odd.map(([u, js]) => `${js.map(abc).join(', ')}. ${R.describe(x.board, R.fromUci(u)).full}`).join('; ')}. Bấm chữ trên bàn để xem.`);
      else if (f.length) t.push(`Chỗ này ${foe} lại có ${f.length} cách đi, xem mũi tên đánh số.`);
    }
    say(t, o.sai && i > w.at ? 'bad' : last ? 'good' : '');
    first.disabled = prev.disabled = !i; next.disabled = last && !nx;
    next.textContent = nx ? nx[0] : i === goc && n > 1 ? `Biến ${abc(k)} ▶` : 'Tiến ▶';
    home.textContent = `${i > goc ? 'Về' : 'Tới'} ${hinh}`; home.hidden = goc < 0; home.disabled = i === goc;
    play.textContent = run ? 'Dừng' : last && !nx ? 'Chạy lại' : 'Tự chạy';
    const b = o.foot?.(k, last && !nx) || [];
    if (b.length) b.at(-1).className = last && !nx ? 'go' : 'chip';
    foot.replaceChildren(...b);
  }
  begin({ nodes: w.nodes, cur: o.cur || 0, free: true, flip: o.flip, after: draw, next: go });
  take(k); moves();
  buttons(first, prev, next, play, speed, home, h('span', { class: 'sp' }), foot);
  draw();
}

// Những chỗ dễ đi sai trên đường giải. ds: [[thứ tự nước sai (từ 0), cả đường đi, nước đúng, vì sao sai, kết cục]]; err: bên đi sai
const KET = { h: ['Hòa. ', 'Đỏ hết đòn, hai bên còn cân.'], b: ['Đỏ hết đòn. ', 'Từ đây Đen thắng lại được.'], c: ['Chưa hết cờ. ', 'Đỏ vẫn hơn nhưng hết đòn chiếu, phải đánh lại từ đầu.'], d: ['Chưa hết cờ. ', 'Đỏ vẫn còn đòn nhưng phải đi lâu hơn. Đi đúng thì đã hết cờ rồi.'] };
function slips(fen, luot, err, ds, o) {
  const ways = ds.map(([at, s, dung, vi, kq]) => { const v = way(chain(fen, luot, s.split(' ')), at, { dung, vi }); return { ...v, ket: KET[kq], end: o.end?.(v) || `nước ${v.no}` }; });
  player({ at: -1, som: [], ways, sai: true, me: R.other(err), ...o, end: '', ways: ways.map((v, j) => ({ ...v, ...o.more?.(v, j) })) });
}

// Vì sao một nước trong bài chiếu hết là sai: nhìn xem nó có chiếu không và Đen đỡ bằng cách nào
function why(v) {
  const a = v.nodes[v.at], b = v.nodes[v.at + 1], c = v.nodes[v.at + 2], name = (n, i) => R.NAMES[n.board[i].toUpperCase()], quan = name(a, b.move.from), k = b.board.indexOf('k'), order = v.main.slice((v.at >> 1) + 1).includes(v.line[v.at]) ? 'Nước này để dành cho lúc sau, đi bây giờ là sớm. ' : '';
  if (!c) return order;
  const r = c.move, do_ = name(b, r.from), an = b.board[r.to];
  if (!R.inCheck(b.board, 'b')) return `${order ? order + 'Chưa chiếu được' : 'Nước này không chiếu'} nên Đen rảnh tay. Đen đi ${c.note}${an ? `, ăn mất ${name(b, r.to)}` : R.inCheck(c.board, 'w') ? ', chiếu ngược lại' : ''}.`;
  if (r.to === b.move.to) return `${order}${quan} vừa tới nơi thì bị ${do_} ăn mất.`;
  if (an) return `${order}${do_} vừa tránh được nước chiếu vừa ăn mất ${name(b, r.to)}.`;
  if (r.from === k) return `${order}Tướng Đen còn đường chạy: ${c.note}. Ô đó chưa có quân nào khóa.`;
  // Chiếu bằng Pháo: ngòi bỏ đi, hoặc có thêm quân chen vào
  const line = (i, j, x) => (i % 9 === j % 9 && x % 9 === i % 9 && (x - i) * (x - j) < 0) || (((i / 9) | 0) === ((j / 9) | 0) && ((x / 9) | 0) === ((i / 9) | 0) && (x - i) * (x - j) < 0), C = b.board.map((p, i) => (p === 'C' ? i : -1)).filter(i => i >= 0 && line(i, k, r.from));
  if (C.length && !line(C[0], k, r.to)) return `${order}${do_} làm ngòi cho Pháo bỏ đi chỗ khác, thế là hết chiếu.`;
  return `${order}${do_} che được: ${c.note}.`;
}
// Những nước dễ nhầm của một ví dụ hay bài tập: SAI['bai/b3'] = [[thứ tự nước sai, cả đường đi, nước đúng, kết cục]]
function mistakes(key, fen, g, main, foot) {
  slips(fen, 'w', 'w', SAI[key].map(([at, s, dung, kq]) => [at, s, dung, '', kq]), {
    k: 0, cur: 0, hong: 'chưa đúng', more: (v, j) => ({ vi: why({ ...v, main }), end: `nước ${v.no}, ${{ h: 'hết đòn, còn cân', b: 'Đen thắng lại', c: 'hết đòn chiếu', d: 'thắng chậm hơn' }[SAI[key][j][3]]}` }), intro: 'Mũi tên xanh là nước đúng, mũi tên đỏ là nước dễ nhầm.', foot,
    guide: { sai: true, loai: 'ĐI SAI THÌ SAO', ten: g?.ten || 'Nước dễ nhầm', phu: 'Những nước dễ nhầm ở bài này:' },
  });
}

// ------------------------------------------------------------------ bài tập chiếu hết
// t: {key, fen, n, guide: bảng hướng dẫn chung của bài, next: [chữ, link], clean(ok): báo làm đúng ngay từ đầu hay không}
function task(t) {
  const p = R.parseFen(t.fen), start = point(p.board, 'w');
  let left = t.n, hints = 0, slips = 0;
  const redo = () => task(t);
  const bar = done => buttons(
    !done && btn('Gợi ý', hint), !done && btn('Xem lời giải', solve), done && btn('Xem các biến', () => lecture(act.nodes, 0, 'Đây là cách bạn vừa giải.')), done && SAI[t.sai] && btn('Đi sai thì sao?', wrong), (done || act.cur > 0) && btn('Làm lại', redo),
    h('span', { class: 'sp' }), t.next && link(t.next[0], t.next[1], done ? 'go' : 'chip'));
  const ask = () => say(left === t.n && !act.cur ? `Đỏ đi trước, chiếu liên tục và hết cờ trong ${t.n} nước. Bấm vào quân Đỏ để đi.` : `Đúng rồi. Còn ${left} nước nữa là hết cờ.`, act.cur ? 'good' : '');

  function right() {
    const why = M.whyMate(here().board, 'b').text;
    act.free = true; act.side = null; act.lock = false;
    say([h('b', {}, 'Hết cờ, bạn làm đúng! '), why], 'good');
    learn.ok[t.key] = 1; save(); t.clean?.(!hints && !slips); beep('end', 'w', 0.45);
    document.querySelector(`[data-k="${t.key}"]`)?.classList.add('ok');
    moves(); bar(true);
  }
  function reply(then) {
    act.lock = true;
    later(520, () => { step(M.defend(here().board, left - 1)); left = M.mateIn(here().board, left - 1); act.lock = false; then(); });
  }
  function onMove(m) {
    const good = M.winners(here().board, left).some(w => same(w, m)), at = act.cur;
    step(m);
    if (good) { if (over(here())) right(); else { say('Đúng. Xem Đen đỡ thế nào…', 'good'); reply(() => { ask(); bar(); }); } return; }
    slips++; t.clean?.(false, true); act.lock = true;
    const chk = R.inCheck(here().board, 'b'), r = chk && M.defend(here().board, left - 1), end = ms => later(ms, () => { beep('wrong'); back(at); act.lock = false; });
    if (!chk) { say([h('b', {}, 'Chưa đúng. '), 'Nước này không chiếu nên Đen kịp đỡ. Bài này phải chiếu liên tục.'], 'bad'); end(1500); return; }
    say([h('b', {}, 'Chưa đúng. '), `Đen còn đỡ được bằng ${R.describe(here().board, r).full}. Bạn thử nước khác.`], 'bad');
    later(800, () => { step(r); end(1500); });
  }
  function hint() {
    if (act.lock || act.side === null) return;
    const m = M.winners(here().board, left)[0], name = R.NAMES[here().board[m.from]];
    hints++; t.clean?.(false);
    if (hints % 2) { sel = m.from; say(`Hãy dùng quân ${name} đang được khoanh.`); } else { act.arrows = [{ ...m, kind: 'best' }]; say(`Đi ${R.describe(here().board, m).full}. Nghĩ xem vì sao nhé.`); }
    marks();
  }
  function solve() {
    if (act.lock) return;
    t.clean?.(false);
    // Tính sẵn cả lời giải từ thế đang đứng, rồi để người học tự bấm Tiến, Lùi
    lecture(finish(act.nodes.slice(0, act.cur + 1)), act.cur, 'Bấm "Tiến" để xem từng nước, "Lùi" để quay lại. Muốn máy tự đi thì bấm "Tự chạy".', 'Bấm "Tự làm lại" để được tính là xong.');
  }
  // Giảng lời giải: về hình cơ bản rồi xem từng biến
  function lecture(nodes, cur, intro, end) {
    player({ ...split(nodes), cur, intro, end, guide: t.guide || { loai: 'LUYỆN NHANH', ten: 'Lời giải' }, foot: () => [SAI[t.sai] && btn('Đi sai thì sao?', wrong), btn('Tự làm lại', redo), t.next && link(t.next[0], t.next[1])].filter(Boolean) });
  }
  const wrong = () => mistakes(t.sai, t.fen, t.guide, finish([start]).slice(1).filter((_, i) => i % 2 === 0).map(n => R.toUci(n.move)), () => [btn('Tự làm lại', redo), t.next && link(t.next[0], t.next[1])].filter(Boolean));
  if (t.guide) guide(t.guide)(1); else ui.guide.replaceChildren();
  begin({ nodes: [start], side: 'w', onMove });
  ask(); bar();
}

// ------------------------------------------------------------------ cờ tàn: đánh với máy
let engine = null, down = 'Đang khởi động engine…', want = null;
function wake() {
  engine ||= new Engine({
    info() {}, progress() {}, snip(b) { if (b && ui.say) say('Muốn đọc thế cờ từ ảnh, bạn bấm "Bàn cờ" ở góc trên rồi chụp lại.'); },
    state(t) { down = t; if (t) { if (want) want.wait(t); } else if (want) want.send(); },
    done(r) { if (want?.req === r) { const w = want; want = null; w.ok(r.lines[0]); } },
  });
}
// Hỏi engine về thế đang đứng: trả về {pv, cp | mate} tính cho bên đến lượt
function ask(ms, ok) {
  wake();
  const a = act, n0 = act.nodes[0];
  want = {
    ok: l => { if (act === a && l) ok(l); }, wait: t => { if (act === a) say(t); },
    send() { this.req = { fen: R.toFen(n0.board, n0.turn), moves: a.nodes.slice(1, a.cur + 1).map(n => R.toUci(n.move)), ms, multipv: 1 }; engine.go(this.req); },
  };
  if (down) want.wait(down); else want.send();
}
const HOLD = 15; // giữ được bấy nhiêu nước thì coi như đã giữ hòa

// BIEN[id] = [[at, lời giải, sai], …]: mỗi biến là một cách đi của đối phương; at là thứ tự nước (từ 0) mà đối phương rẽ sang biến đó;
// sai = 1: thế vốn hòa nhưng đối phương đi biến này thì thua
const memo = {};
const lines = c => c.bien || BIEN[c.id];
const variants = c => memo[c.id] ||= lines(c).map(([at, s, slip]) => {
  return way(chain(c.f, c.luot, s.split(' ')), at, { slip, win: !!slip || c.kq === 'thang' });
}).map((v, k, all) => {
  // Rẽ ra vài nước rồi gặp lại thế cờ của một biến đứng trước
  const spot = n => n.turn + n.board.join(), seen = v.nodes.slice(v.at + 2, v.at + 8).map(spot);
  v.join = all.slice(0, k).findIndex(w => w.nodes.some(n => seen.includes(spot(n)))) + 1;
  return v;
});
// Biến phụ: đối phương đi khác trước khi tới hình cơ bản
const sides = c => (SOM[c.id] || []).map(([at, s]) => way(chain(c.f, c.luot, s.split(' ')), at, { win: c.kq === 'thang' }));
const beaten = (c, k) => learn.ok[`ct/${c.id}/${k + 1}`], won = c => lines(c).filter((_, k) => beaten(c, k)).length, passed = c => won(c) === lines(c).length;
// Thế Đỏ luôn thắng (có tat): chỉ ghi 100% thắng, không dạy cách hòa. Dâng quân vào miệng cho ăn cũng không tính là "đi sai là hòa".
for (const c of COTAN) {
  const X = HOA[c.id];
  if (!X || c.kq !== 'thang') continue;
  X.sai = (X.sai || []).filter(([at, line]) => {
    const ms = line.split(' ').map(R.fromUci), b = ms.slice(0, at).reduce(R.applyMove, R.parseFen(c.f).board), m = ms[at], b2 = R.applyMove(b, m), x = ms[at + 1];
    return !(x && b2[x.to] && (X.tat || (x.to === m.to && !b[m.to])));
  });
  if (X.tat) Object.assign(X, { hinh: [], tom: 'Đỏ đi đúng là chắc chắn thắng.', ti: '' });
}
// Hình hòa của một thế thắng, viết thành thế cờ riêng để xem và tự đánh: bạn cầm Đen, giữ hòa
const holds = c => memo[c.id + '.h'] ||= (HOA[c.id]?.hinh || []).map((x, j) => ({ ...x, id: `${c.id}.h${j + 1}`, me: c, luot: x.luot || 'w', kq: 'hoa', cam: 'b', bien: x.bien.map(s => [0, s]) }));

// Vào đánh phải thấy đủ quân như đề bài. Hình cơ bản mà đã mất bớt quân thì lùi về chỗ cuối cùng còn đủ quân; xa quá (trên 8 nước mỗi bên) thì đành vào ngay hình và nói rõ
const count = n => n.board.filter(Boolean).length;
function opening(c, v) {
  let i = v.at; while (i && count(v.nodes[i]) < count(v.nodes[0])) i--;
  return v.slip || v.at - i > 16 ? v.at : i;
}
// Những quân đã mất từ đầu bài tới thế n, ví dụ "Đen đã mất 1 Tượng, 2 Sĩ"
function gone(a, n) {
  const t = { w: [], b: [] };
  for (const p of 'RNCPABrncpab') { const d = a.board.filter(x => x === p).length - n.board.filter(x => x === p).length; if (d > 0) t[R.sideOf(p)].push(`${d} ${R.NAMES[p.toUpperCase()]}`); }
  return ['b', 'w'].filter(s => t[s].length).map(s => `${SIDE[s]} đã mất ${t[s].join(', ')}`).join(', ');
}

// o.k: biến đang tập, vào thẳng chỗ rẽ; không có k thì đánh từ đầu và máy tự chọn một biến, không báo trước. o.next: thế tiếp theo
function fight(c, o) {
  const vs = variants(c), many = vs.length > 1, whole = o.k == null, me = c.cam || 'w', foe = SIDE[R.other(me)];
  const rest = vs.map((_, k) => k).filter(k => !beaten(c, k)), some = rest.length ? rest : vs.map((_, k) => k), tough = some.filter(k => !(count(vs[k].nodes[vs[k].at + 2] || vs[k].nodes.at(-1)) < count(vs[k].nodes[vs[k].at + 1]))), pool = tough.length ? tough : some; // biến đối phương thí quân ngay thì để sau cùng
  const k = whole ? pool[(Math.random() * pool.length) | 0] : o.k, v = vs[k], dau = whole ? 0 : opening(c, v), early = !whole && dau < v.at, from = whole || early ? dau : v.at + 1, win = () => c.kq === 'thang' || (!!v.slip && act.cur > v.at && onLine(v.at + 1)), again = () => fight(c, o);
  const goal = c.me ? `Bạn cầm Đen, máy cầm Đỏ tìm cách thắng. Giữ được ${HOLD} nước là đạt.` : whole && many ? `Bạn cầm ${SIDE[me]}. Máy đã chọn sẵn một biến, bạn tìm cách đáp.` : v.slip ? `Thế này vốn hòa nhưng ${foe} vừa đi sai. Bạn cầm ${SIDE[me]}, hãy thắng.` : c.kq === 'thang' ? `Bạn cầm ${SIDE[me]}, hãy thắng máy.` : `Bạn cầm ${SIDE[me]}, giữ hòa trong ${HOLD} nước là đạt.`;
  let mine = 0, warned = false, luot = 0; // luot tăng mỗi khi đi lại, để nước máy đang chờ của lần trước tự hủy
  const mat = whole || early ? '' : gone(v.nodes[0], v.nodes[v.at]);
  const onLine = n => act.nodes.slice(1, n + 1).every((x, i) => R.toUci(x.move) === v.line[i]); // còn đi đúng theo biến tới nước thứ n
  const before = () => { let i = act.cur - 1; while (i >= from && act.nodes[i].turn !== me) i--; return i >= from ? i : -1; };
  const bar = () => buttons(btn('Gợi ý', hint), before() >= 0 && btn('Đi lại', undo), btn('Đánh lại từ đầu', again), mat && link('Đánh từ lúc đủ quân', `#/co-tan/${c.id}/danh`, 'chip'), h('span', { class: 'sp' }), link('Xem lời giải', c.me ? `#/co-tan/${c.me.id}/${c.id.split('.')[1]}` : `#/co-tan/${c.id}/v${k + 1}`, 'chip'));
  const stop = (t, cls, next) => {
    act.side = null; act.lock = false; act.free = true; say(t, cls); moves();
    buttons(btn('Đánh lại', again), before() >= 0 && btn('Đi lại', undo), h('span', { class: 'sp' }), next && link(next[0], next[1]));
  };
  const pass = t => {
    const hit = !many || early || (act.cur > v.at && onLine(v.at + 1));
    if (hit) { learn.ok[`ct/${c.id}/${k + 1}`] = 1; save(); document.querySelector(`[data-k="${c.id}/${k + 1}"]`)?.classList.add('ok'); }
    beep('end', 'w', 0.45);
    const left = vs.findIndex((_, j) => !beaten(c, j)), so = `${won(c)}/${vs.length} biến`;
    stop([h('b', {}, 'Đạt! '), t, !many ? '' : !hit ? ` Bạn đi đường khác nên chưa tính vào biến nào (${so}).` : left < 0 ? ` Bạn đã thuộc đủ ${vs.length} biến.` : ` Đây là biến ${k + 1}, bạn đã xong ${so}.`], 'good',
      left >= 0 && many && !c.me ? [`Biến ${left + 1}`, `#/co-tan/${c.id}/d${left + 1}`] : o.next);
  };
  function ended() {
    const r = R.adjudicate(act.nodes.slice(0, act.cur + 1));
    if (!r) return false;
    if (r.winner === me && r.final) pass(r.text + '. ' + M.whyMate(here().board, here().turn).text);
    else if (r.winner === null && !win()) pass(r.text + '.');
    else { beep('draw', 'w', 0.45); stop([h('b', {}, 'Chưa đạt. '), r.text + '. Bấm "Đi lại" để thử cách khác.'], 'bad'); }
    return true;
  }
  const mateText = n => (Math.abs(n) > 1 ? ` sau khoảng ${Math.abs(n)} nước` : '');
  function machine() {
    act.lock = true;
    const move = m => { step(m); act.lock = false; if (!ended()) ready(); };
    // Bạn còn đi đúng bài thì máy đi theo biến; bạn đi khác thì engine tự tìm cách đỡ tốt nhất
    if (v.line[act.cur] && onLine(act.cur)) { const t = luot; say('Máy đang đi…'); later(600, () => { if (t === luot) move(R.fromUci(v.line[act.cur])); }); return; }
    say('Máy đang nghĩ…');
    ask(1000, l => {
      const val = l.mate != null ? (l.mate > 0 ? -9999 : 9999) : -l.cp; // điểm theo phía bạn
      const lost = host.weak?.() ? val < -9000 : win() ? val < 100 : val < -300, go = () => move(R.fromUci(l.pv[0]));
      if (lost && !warned) {
        warned = true; beep('wrong');
        say([h('b', {}, win() ? 'Nước vừa rồi làm mất thế thắng. ' : 'Nước vừa rồi làm bạn thua' + (l.mate > 0 ? mateText(l.mate) : '') + '. '), 'Nên đi lại nước đó.'], 'bad');
        buttons(btn('Đi lại nước đó', undo, 'gold'), btn('Cứ đánh tiếp', go));
      } else { if (!lost) warned = false; go(); }
    });
  }
  function ready() {
    if (!win() && mine >= HOLD) return pass(`Bạn giữ vững ${HOLD} nước, thế này hòa.`);
    const an = act.cur >= from + 2 && act.nodes[act.cur - 2].board[act.nodes[act.cur - 1].move.to];
    say([an ? `Bạn vừa ăn ${R.NAMES[an.toUpperCase()]} của ${foe}. ` : '', act.cur ? h('b', {}, `${foe} đi ${here().note}. `) : '', !act.cur || (!whole && act.cur === from && !early) ? goal + (mat ? ` Bài này vào thẳng hình cơ bản, tới đây ${mat}.` : '') : win() ? 'Đến lượt bạn.' : `Đến lượt bạn. Đã giữ ${mine}/${HOLD} nước.`]);
    bar();
  }
  function undo() {
    const i = before();
    if (i < 0) return;
    luot++; mine = Math.max(0, mine - 1); warned = false; want = null; engine?.stop();
    act.side = me; act.free = false; act.lock = false; back(i); ready();
  }
  function hint() {
    if (act.lock || act.side === null) return;
    const tell = m => { act.arrows = [{ ...m, kind: 'best' }]; marks(); say(`Nên đi ${R.describe(here().board, m).full}.`); };
    if (v.line[act.cur] && onLine(act.cur)) return tell(R.fromUci(v.line[act.cur]));
    act.lock = true; say('Để mình tính thử…');
    ask(1500, l => { act.lock = false; tell(R.fromUci(l.pv[0])); });
  }
  begin({ nodes: v.nodes.slice(0, from === v.at + 1 ? v.at + 1 : dau + 1), cur: dau, side: me, flip: me === 'b', onMove(m) { mine++; step(m); if (!ended()) machine(); } });
  if (whole && here().turn === me) return ready();
  if (early) {
    const noi = `Biến ${k + 1}. Bắt đầu từ lúc còn đủ quân. Đưa về hình cơ bản, rồi ${foe} sẽ đi ${v.name}. `;
    if (here().turn === me) { ready(); say([noi, goal]); return; }
    say(noi); buttons(); act.lock = true; later(1200, machine); return;
  }
  if (!whole) { act.arrows = [{ ...R.fromUci(v.line[v.at]), kind: 'bien', no: `${k + 1}` }]; act.title = v.at === vs[0].at ? 'HÌNH CƠ BẢN' : ''; marks(); }
  say(whole ? goal : `Biến ${k + 1}: ${foe} sắp đi ${v.name}. Bạn nhớ cách đánh chưa?`); buttons();
  act.lock = true; later(whole ? 700 : 1200, whole ? machine : () => { step(R.fromUci(v.line[v.at])); act.lock = false; ready(); });
}

// ------------------------------------------------------------------ các trang
// Bàn nhỏ ở danh sách: thế cờ lúc kết thúc hoặc lúc bắt đầu
function mini(n, flip) {
  const d = h('div', { 'aria-hidden': 'true' }), b = new Board(d, 'flat');
  b.setFlip(!!flip); b.set(n.board, false); b.mark({ last: n.move });
  return d;
}
const thumb = (fen, line) => mini(chain(fen, 'w', line ? line.split(' ') : []).at(-1));
const ALL_BT = { ...BAITAP, ...BAITAP_PH };
const tasks = L => ALL_BT[L.id], solved = L => tasks(L).filter((_, k) => learn.ok[`${L.id}/${k + 1}`]).length;
// Phần nên học tiếp của một bài: h = hình cơ bản, v1… = ví dụ, b1… = bài tập
const todo = L => {
  if (!learn.xem[`${L.id}/0`]) return 'h';
  const v = L.vd.findIndex((_, k) => !learn.xem[`${L.id}/${k + 1}`]), b = tasks(L).findIndex((_, k) => !learn.ok[`${L.id}/${k + 1}`]);
  return v >= 0 ? `v${v + 1}` : b >= 0 ? `b${b + 1}` : '';
};
const out = (t, href) => h('a', { href, target: '_blank', rel: 'noopener' }, t);

// Hai mục học theo bài, cùng một kiểu trang: nhom = cách chia nhóm ở danh sách, anh = hình nhỏ trên thẻ, sau = đi đâu khi học hết
const MUC = {
  'sat-phap': {
    loai: 'SÁT PHÁP CĂN BẢN', ds: SATPHAP, h1: '19 sát pháp cơ bản', sau: ['Sang Phối hợp', '#/phoi-hop'], anh: L => thumb(L.vd[0][0], L.vd[0][1]),
    mo: ['Mỗi bài bắt đầu bằng hình cơ bản: thế ít quân nhất mà vẫn đủ đòn. Nhớ hình đó trước, rồi từ hình đó mới tính từng biến của đối phương. Sau đó là 4 ví dụ và phần bài tập tự giải.'],
    nguon: () => ['Thứ tự 19 bài theo loạt video ', out('Sát Pháp Kinh Điển Đại Toàn', 'https://www.youtube.com/playlist?list=PL2OgP-dgpkmaQzCTwqqCTslA3tTSK_tV9'), ' của thầy Trần Quyết Thắng. Cách trình bày hình cơ bản rồi tới các biến học theo video ', out('Đơn mã thắng đơn sỹ', 'https://www.youtube.com/watch?v=ao748N4vEy0'), '. Lời giảng và thế cờ ở đây được soạn riêng, đã kiểm từng nước bằng Pikafish.'],
  },
  'phoi-hop': {
    loai: 'PHỐI HỢP BINH CHỦNG', ds: PHOIHOP, nhom: NHOMPH, h1: 'Phối hợp binh chủng', sau: ['Sang Cờ tàn', '#/co-tan'], anh: L => thumb(L.goc[0], L.goc[1]),
    mo: ['Cho hai, ba loại quân cùng đánh vào cung Tướng thì gọi là phối hợp binh chủng. Từng kiểu gọi là liên công, ví dụ Xe Pháo Tốt liên công.', 'Mỗi bài có hình cơ bản, việc của từng quân, chiến lược, ví dụ và bài tập. Cuối bài có thế cờ tàn để đánh thật với máy.'],
    nguon: () => ['Tên gọi liên công (聯攻) theo sách ', out('象棋杀法专项训练 提高篇', 'https://www.sanmin.com.tw/product/index/007633347'), ', có các chương Xe Pháo, Xe Mã và Mã Pháo liên công. Lời giảng và thế cờ ở đây được soạn riêng, đã kiểm từng nước bằng Pikafish.'],
  },
};
const partName = (L, p) => (p === 'h' ? 'Hình cơ bản' : p[0] === 'v' ? `Ví dụ ${p.slice(1)} trong ${L.vd.length}` : `Bài tập ${p.slice(1)} trong ${tasks(L).length}`);

function pageMuc(muc) {
  const S = MUC[muc], ds = S.ds, nx = ds.find(L => learn.last === L.id && todo(L)) || ds.find(todo), all = ds.reduce((a, L) => a + tasks(L).length, 0), ok = ds.reduce((a, L) => a + solved(L), 0);
  const begun = ds.some(L => solved(L) || Object.keys(learn.xem).some(x => x.startsWith(L.id + '/')));
  const card = L => {
    const s = solved(L), t = tasks(L).length;
    return h('a', { class: 'card', href: `#/${muc}/${L.id}/${todo(L) || 'h'}` }, S.anh(L),
      h('div', {}, h('small', {}, `Bài ${ds.indexOf(L) + 1}`), h('b', {}, L.ten), h('small', {}, L.khac), h('div', { class: 'foot' }, s === t ? h('span', { class: 'done' }, 'Đã xong ✓') : `${s}/${t} bài tập`, pct(s, t))));
  };
  view.replaceChildren(
    h('h1', {}, S.h1), ...S.mo.map(t => h('p', { class: 'dim' }, t)),
    nx ? h('div', { class: 'next' }, h('div', {}, h('span', { class: 'dim' }, begun ? 'Học tiếp' : 'Bắt đầu từ đây'), h('b', {}, `Bài ${ds.indexOf(nx) + 1}. ${nx.ten}`), h('span', { class: 'dim' }, partName(nx, todo(nx)))), link('Vào học', `#/${muc}/${nx.id}/${todo(nx)}`))
      : h('p', { class: 'done' }, 'Bạn đã học xong toàn bộ mục này.'),
    h('p', {}, `Đã giải ${ok}/${all} bài tập`),
    ...(S.nhom ? S.nhom.flatMap(g => [h('h1', {}, g.ten), h('p', { class: 'dim' }, g.mo), h('div', { class: 'cards' }, ds.filter(L => L.nhom === g.id).map(card))]) : [h('div', { class: 'cards' }, ds.map(card))]),
    h('p', { class: 'src' }, S.nguon()));
}

function pageLesson(muc, id, part = 'h') {
  const S = MUC[muc], ds = S.ds, i = ds.findIndex(L => L.id === id), L = ds[i], up = ds[i + 1];
  if (!L) return pageMuc(muc);
  const bt = tasks(L), kind = part[0], k = Math.max(0, Math.min((kind === 'v' ? L.vd : bt).length, +part.slice(1)) - 1), url = s => `#/${muc}/${L.id}/${s}`;
  learn.last = L.id; save();
  const chip = (t, key, ok, title) => h('a', { class: `chip${ok ? ' ok' : ''}${part === key ? ' on' : ''}`, href: url(key), title, 'data-k': `${key[0] === 'b' ? '' : 'v:'}${L.id}/${key.slice(1) || 0}` }, t);
  const seen = j => () => { learn.xem[`${L.id}/${j}`] = 1; save(); document.querySelector(`[data-k="v:${L.id}/${j}"]`)?.classList.add('ok'); };
  const links = (t, ids, at, from) => { const a = ids?.map(x => from.find(y => y.id === x)).filter(Boolean); return a?.length > 0 && [h('h2', {}, t), h('p', { class: 'links' }, a.map(x => h('a', { href: at + x.id }, x.ten)))]; };
  let last = 0;
  shell([
    h('a', { href: '#/' + muc }, '◀ Tất cả bài'), h('h1', {}, `Bài ${i + 1}. ${L.ten}`, h('small', {}, L.han)), h('p', { class: 'dim' }, L.khac),
    h('div', { class: 'chips' }, chip('Hình cơ bản', 'h', learn.xem[`${L.id}/0`]), h('span', {}, 'Ví dụ'), L.vd.map((v, j) => chip(j + 1, `v${j + 1}`, learn.xem[`${L.id}/${j + 1}`], v[3] || `Ví dụ ${j + 1}`))),
    h('div', { class: 'chips' }, h('span', {}, 'Bài tập'), bt.flatMap(([n], j) => [n !== last && h('span', {}, `${last = n} nước:`), chip(j + 1, `b${j + 1}`, learn.ok[`${L.id}/${j + 1}`], `Chiếu hết trong ${n} nước`)])),
  ], [
    h('p', {}, L.y), L.vai && [h('h2', {}, 'Việc của từng quân'), h('ul', {}, Object.entries(L.vai).map(([p, t]) => h('li', {}, h('b', {}, `${R.NAMES[p]}: `), t)))],
    h('h2', {}, 'Nhận ra khi nào'), list('ul', L.nhan), h('h2', {}, L.vai ? 'Chiến lược' : 'Cách làm'), list('ol', L.lam), h('p', { class: 'note' }, h('b', {}, 'Lưu ý: '), L.nho),
    links('Đánh thật với máy', L.ct, '#/co-tan/', COTAN), links('Sát pháp hay gặp', L.lq, '#/sat-phap/', SATPHAP), links('Hay gặp khi phối hợp', PHOIHOP.filter(p => p.lq.includes(L.id)).map(p => p.id), '#/phoi-hop/', PHOIHOP),
    L.vid && h('p', {}, out(`Xem video bài ${i + 1} của thầy Trần Quyết Thắng`, 'https://www.youtube.com/watch?v=' + L.vid)),
  ]);
  const g = { loai: S.loai, ten: L.ten, buoc: L.buoc };
  if (kind === 'h') player({ ...shape(L.goc), guide: g, intro: 'Thế này chỉ giữ lại những quân cần thiết. Bấm "Tiến" để đưa về hình cơ bản.', foot: () => [link('Xem ví dụ', url('v1'))], seen: seen(0) });
  else if (kind === 'v') {
    const key = `${L.id}/v${k + 1}`, [fen, line, note, ten] = L.vd[k], nx = k + 1 < L.vd.length ? ['Ví dụ tiếp', url(`v${k + 2}`)] : ['Làm bài tập', url('b1')];
    player({ ...split(chain(fen, 'w', line.split(' '))), guide: { ...g, phu: `Ví dụ ${k + 1}${ten ? ': ' + ten : ''}` }, intro: note, foot: () => [SAI[key] && btn('Đi sai thì sao?', () => mistakes(key, fen, g, line.split(' ').filter((_, j) => j % 2 === 0), () => [btn('Xem lại ví dụ', route), link(nx[0], nx[1])])), link(nx[0], nx[1])].filter(Boolean), seen: seen(k + 1) });
  } else {
    const [n, fen] = bt[k];
    task({ key: `${L.id}/${k + 1}`, sai: `${L.id}/b${k + 1}`, fen, n, guide: g, next: k + 1 < bt.length ? ['Bài tiếp', url(`b${k + 2}`)] : up ? [`Sang bài ${i + 2}`, `#/${muc}/${up.id}/h`] : S.sau });
  }
}

let loai = 'Tất cả';
function pageCoTan() {
  const kinds = ['Tất cả', ...new Set(COTAN.map(c => c.loai))], pick = COTAN.filter(c => loai === 'Tất cả' || c.loai === loai);
  view.replaceChildren(
    h('h1', {}, 'Cờ tàn'), h('p', { class: 'dim' }, 'Mỗi thế đều đưa về hình cơ bản trước, rồi từ hình đó tính các biến (tối đa 4) của đối phương. Xem lời giải từng biến, rồi tự đánh tới khi thắng hoặc giữ hòa được đủ các biến. Thế ghi 100% thắng thì chỉ cần học cách thắng. Các thế còn lại có cả cách giữ hòa và những chỗ đi sai là mất thế thắng.'),
    h('div', { class: 'chips' }, kinds.map(k => btn(k, () => { loai = k; pageCoTan(); }, `chip${k === loai ? ' on' : ''}`))),
    ...NHOM.flatMap(g => {
      const cs = pick.filter(c => c.nhom === g.id), full = COTAN.filter(c => c.nhom === g.id);
      return cs.length ? [h('h1', {}, g.ten), h('p', { class: 'dim' }, g.mo, ` Đã đạt ${full.filter(passed).length}/${full.length}.`), h('div', { class: 'cards' }, cs.map(c => h('a', { class: 'card', href: `#/co-tan/${c.id}` }, thumb(c.f),
        h('div', {}, h('b', {}, c.ten), h('small', {}, c.loai), h('div', { class: 'foot' }, badge(c), passed(c) ? h('span', { class: 'done' }, ' Đã đạt ✓') : ` ${won(c)}/${BIEN[c.id].length} biến`)))))] : [];
    }),
    h('p', { class: 'src' }, 'Phần lớn thế cờ và bốn cờ thế cổ lấy từ Wikipedia tiếng Trung, bài ', h('a', { href: 'https://zh.wikipedia.org/wiki/象棋勝和定式', target: '_blank', rel: 'noopener' }, '象棋勝和定式'), ' và ', h('a', { href: 'https://zh.wikipedia.org/wiki/百局象棋譜', target: '_blank', rel: 'noopener' }, '百局象棋譜'), ' (CC BY-SA 4.0). Lời giảng tiếng Việt soạn riêng, lời giải do Pikafish đánh.'));
}
const badge = c => h('span', { class: 'kq ' + c.kq }, c.kq === 'hoa' ? 'Hòa' : HOA[c.id]?.tat ? '100% thắng' : 'Đỏ thắng');

const LOAITAN = { 'co-ban': 'CỜ TÀN CƠ BẢN', 'nang-cao': 'CỜ TÀN NÂNG CAO', 'co-the': 'CỜ THẾ CỔ' };
// part: v1… xem lời giải, d1… tự đánh từng biến, danh: đánh từ đầu, h1… hình hòa, g1… tự giữ hình hòa, s1… đi sai ở đâu
function pageEnd(id, part = '') {
  const i = COTAN.findIndex(c => c.id === id), c = COTAN[i], up = COTAN[i + 1];
  if (!c) return pageCoTan();
  const X = HOA[c.id] || {}, hs = holds(c), vs = variants(c), goc = vs[0].at, win = c.kq === 'thang', me = c.cam || 'w', foe = SIDE[R.other(me)], flip = me === 'b';
  let kind = part === 'danh' ? 'danh' : 'vdhgs'.includes(part[0]) ? part[0] : 'v', num = Math.max(1, +part.slice(1) || 1) - 1;
  if ((kind === 'h' || kind === 'g') && !hs.length || kind === 's' && !X.sai?.length) kind = 'v';
  const many = vs.length > 1, whole = kind === 'danh', k = whole ? 0 : Math.min(vs.length - 1, num), url = s => `#/co-tan/${c.id}/${s}`, todo = Math.max(0, vs.findIndex((_, j) => !beaten(c, j)));
  const chip = (t, href, on, title, ok) => h('a', { class: `chip${on ? ' on' : ''}${ok ? ' ok' : ''}`, href, title }, t), hong = win ? 'Đi sai là hòa' : me === 'w' || c.nhom === 'co-the' ? 'Đi sai là thua' : 'Đen đi sai là thua';
  const H = hs[Math.min(hs.length - 1, num)], draw = kind === 'h' || kind === 'g', doi = X.doi && COTAN.find(x => x.id === X.doi);
  // Các hình đặt cạnh nhau: nhìn hình là biết thắng hay hòa
  const pic = (n, kq, t, href) => h('a', { class: 'pic', href }, mini(n, flip), h('span', { class: 'kq ' + kq }, kq === 'hoa' ? 'Hòa' : 'Đỏ thắng'), h('small', {}, t));
  const pics = [
    c.nhom !== 'co-the' && pic(vs[0].nodes[goc], c.kq, win ? 'Hình cơ bản để thắng' : 'Hình giữ hòa', url('v1')), ...hs.map((x, j) => pic(variants(x)[0].nodes[0], 'hoa', x.ten, url(`h${j + 1}`))),
    doi && pic(variants(doi)[0].nodes[variants(doi)[0].at], doi.kq, doi.ten, `#/co-tan/${doi.id}`),
  ].filter(Boolean);
  const so = pics.length > 1 && [h('h2', {}, 'Nhìn hình biết kết quả'), h('div', { class: 'pics' }, pics)];
  shell([
    h('a', { href: '#/co-tan' }, '◀ Tất cả thế'), draw ? h('h1', {}, `Hình hòa: ${H.ten}`) : h('h1', {}, c.ten, c.han && h('small', {}, c.han)),
    draw ? h('p', {}, badge(H), ` Đen đi đúng là hòa, Đỏ không thắng được. Hình này khác thế đầu bài "${c.ten}".`) : h('p', {}, badge(c), h('span', { class: 'dim' }, ` ${NHOM.find(g => g.id === c.nhom).ten}, ${c.luot === 'b' ? 'Đen' : 'Đỏ'} đi trước. `), kind === 's' && win ? 'Thế đầu bài Đỏ thắng, đi sai mới thành hòa.' : X.tom || ''),
    h('div', { class: 'chips' }, h('span', {}, 'Xem'), chip(win ? 'Cách thắng' : 'Cách giữ hòa', url('v1'), kind === 'v'), hs.length > 0 && chip('Cách giữ hòa', url('h1'), kind === 'h'), X.sai?.length > 0 && chip(hong, url('s1'), kind === 's')),
    h('div', { class: 'chips' }, h('span', {}, 'Tự đánh'), many && chip(win ? 'Thắng từng biến' : 'Giữ hòa từng biến', url(`d${(kind === 'd' ? k : todo) + 1}`), kind === 'd', null, passed(c)), chip(win ? 'Thắng, đánh từ đầu' : 'Giữ hòa, đánh từ đầu', url('danh'), whole, many ? 'Máy tự chọn một biến, không báo trước' : null),
      hs.length > 0 && chip('Cầm Đen giữ hòa', url(`g${kind === 'h' ? num + 1 : 1}`), kind === 'g', null, hs.every(won))),
  ], kind === 'h' || kind === 'g' ? [
    h('p', {}, H.y), hs.length > 1 && h('p', { class: 'links' }, hs.map((x, j) => h('a', { href: url(kind + (j + 1)) }, `${j + 1}. ${x.ten}`))), X.ti && h('p', { class: 'dim' }, X.ti), so,
  ] : kind === 's' ? [X.y && h('p', {}, X.y), X.ti && h('p', { class: 'dim' }, X.ti), so]
    : [h('p', {}, c.y), h('h2', {}, !win && me === 'b' ? 'Cách giữ hòa' : 'Cách đánh'), list('ol', c.cach), h('p', { class: 'note' }, h('b', {}, 'Lưu ý: '), c.nho), X.y && [h('h2', {}, win ? 'Khi nào thành hòa' : 'Khi nào thì thua'), h('p', {}, X.y)], X.ti && h('p', { class: 'dim' }, X.ti), so]);
  const g = { loai: LOAITAN[c.nhom], ten: c.ten, khau: KHAU[c.id], buoc: c.buoc, hoa: !win }, next = up && ['Thế tiếp', `#/co-tan/${up.id}`];

  if (kind === 's') {
    const err = me, tail = v => `nước ${v.no}, ${win ? 'thành hòa' : over(v.nodes.at(-1)) ? `thua sau ${v.turns} nước` : 'thua'}`;
    return slips(c.f, c.luot, err, X.sai, {
      k: Math.min(X.sai.length - 1, num), cur: 0, flip, end: tail, more: (v, j) => ({ ve: win && X.sai[j][5], ket: win ? ['Hòa. ', X.sai[j][5] ? 'Đen đã về được hình hòa.' : 'Đỏ không còn cách nào thắng nữa.'] : ['Thua. ', `${SIDE[R.other(err)]} thắng chắc.`] }),
      guide: { sai: true, loai: (win ? 'Đi sai là hòa' : 'Đi sai là thua').toUpperCase(), ten: c.ten, phu: `Những chỗ ${SIDE[err]} dễ đi sai:` }, intro: 'Mũi tên xanh là nước đúng, mũi tên đỏ là nước sai.',
      foot: () => [hs.length ? link('Xem hình hòa', url('h1')) : link('Tự đánh', url('danh'))],
    });
  }
  if (kind === 'h') {
    const ws = variants(H), nx = hs[num + 1];
    return player({ at: 0, me: 'b', hoa: true, flip, guide: { loai: 'CÁCH GIỮ HÒA', ten: H.ten, khau: KHAU[H.id], buoc: H.buoc, hoa: true }, som: [], ways: ws.map((v, j) => ({ ...v, end: 'giữ được hòa', ok: beaten(H, j) })), intro: '', foot: () => [nx ? link(`Hình hòa ${num + 2}`, url(`h${num + 2}`)) : link('Tự giữ hòa', url(`g${num + 1}`))] });
  }
  if (kind === 'g') {
    guide({ loai: 'TỰ GIỮ HÒA', ten: H.ten, khau: KHAU[H.id], buoc: H.buoc, hoa: true, goc: variants(H)[0].nodes[0], flip: true, path: 'Bấm vào hình nhỏ để xem lại cách giữ.', jump: () => { location.hash = url(`h${num + 1}`); } })(3);
    return fight(H, { k: null, next: hs[num + 1] ? [`Giữ hình ${num + 2}`, url(`g${num + 2}`)] : next });
  }
  if (kind !== 'v') {
    const on = guide({ ...g, goc: vs[0].nodes[goc], flip, path: 'Bấm vào hình nhỏ để xem lại lời giải.', jump: () => { location.hash = url(`v${k + 1}`); }, goi: 'Bấm vào một biến để tự đánh biến đó.',
      rows: vs.map((v, j) => ({ no: j + 1, name: v.name, end: v.at !== goc && `rẽ ra ở nước ${v.no}`, href: url(`d${j + 1}`), ok: beaten(c, j), key: `${c.id}/${j + 1}` })) });
    on(whole ? 1 : 3, whole ? -1 : k);
    return fight(c, { k: whole ? null : k, next: hs.length && !hs.every(won) ? ['Giờ thử giữ hòa', url('g1')] : next });
  }
  // Chữ cuối mỗi dòng biến: về giống biến nào, thắng sau mấy nước hay giữ hòa
  const note = v => (v.at > goc && v.main ? `nước ${v.no}, ` : '') + (v.slip ? 'nước sai, ' : '') + (v.join ? `rồi về giống biến ${v.join}, ` : '') + (v.win ? `thắng sau ${v.turns} nước` : 'giữ được hòa');
  const far = vs[0].nodes.slice(0, goc).filter(n => n.turn === me).length, hinh = win ? 'hình cơ bản' : 'hình hòa';
  player({
    at: goc, me, flip, k, hoa: !win, cur: k ? vs[k].at : 0, guide: g, som: sides(c).map(v => ({ ...v, end: note(v) })), ways: vs.map((v, j) => ({ ...v, main: true, end: note({ ...v, main: true }), ok: beaten(c, j) })),
    intro: !goc ? '' : far > 3 ? `Từ đây tới ${hinh} mất ${far} nước. Xem từng nước, hoặc bấm "Tới ${hinh}".` : `Bấm "Tiến" để đưa về ${hinh} trước đã.`,
    foot: (j, done) => [done && hs.length ? link('Xem cách giữ hòa', url('h1')) : done && X.sai?.length ? link('Xem chỗ dễ sai', url('s1')) : link(many && j < vs.length ? `Tự đánh biến ${j + 1}` : 'Tự đánh', url(many && j < vs.length ? `d${j + 1}` : 'danh'))],
  });
}

let run = 0; // chuỗi đúng liên tiếp của lần luyện này
function pageLuyen(n, at) {
  n = +n || 2;
  const pool = LUYEN[n], key = k => `l${n}/${k + 1}`, rest = pool.map((_, k) => k).filter(k => !learn.ok[key(k)] && k !== at - 1), from = rest.length ? rest : pool.map((_, k) => k).filter(k => k !== at - 1);
  const nx = from[(Math.random() * from.length) | 0];
  if (!at) { location.replace(`#/luyen/${n}/${nx + 1}`); return; }
  const k = Math.min(pool.length, +at) - 1, streak = h('b', {}, run), best = h('b', {}, learn.best);
  shell([
    h('h1', {}, 'Luyện nhanh'), h('p', { class: 'dim' }, 'Thế cờ trộn lẫn mọi sát pháp, không báo trước là đòn nào, giống như khi đánh thật.'),
    h('div', { class: 'chips' }, h('span', {}, 'Hết cờ trong'), [1, 2, 3, 4].map(j => h('a', { class: `chip${j === n ? ' on' : ''}`, href: `#/luyen/${j}` }, `${j} nước`))),
  ], [h('p', {}, `Bài ${k + 1}. Đã giải ${pool.filter((_, j) => learn.ok[key(j)]).length}/${pool.length} bài loại ${n} nước.`), h('p', {}, 'Đúng liên tiếp: ', streak, '. Kỷ lục của bạn: ', best, '.'), h('p', { class: 'dim' }, 'Chuỗi chỉ tính khi bạn làm đúng ngay lần đầu, không dùng gợi ý.')]);
  let dirty = false;
  task({ key: key(k), fen: pool[k], n, next: ['Bài khác', `#/luyen/${n}/${nx + 1}`], clean(ok) { if (ok && !dirty) { run++; learn.best = Math.max(learn.best, run); save(); } else run = 0; dirty = true; streak.textContent = run; best.textContent = learn.best; } });
}

function route() {
  let [, tab, a, b] = location.hash.split('/').map(decodeURIComponent);
  if (!tab) tab = 'sat-phap';
  act = null; want = null; ui = {}; engine?.stop(); holder.classList.remove('goc', 'slow');
  for (const x of document.getElementById('nav').children) x.classList.toggle('on', x.hash === '#/' + tab);
  if (tab === 'co-tan') a ? pageEnd(a, b) : pageCoTan(); else if (tab === 'luyen') pageLuyen(a, b); else { if (!MUC[tab]) tab = 'sat-phap'; a ? pageLesson(tab, a, b) : pageMuc(tab); }
  document.title = (view.querySelector('h1')?.firstChild?.textContent || 'Học') + ' - Học cờ tướng';
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
addEventListener('keydown', e => {
  if (!act?.free || e.ctrlKey || e.altKey || e.target.tagName === 'SELECT') return;
  if (e.key === 'ArrowRight' && act.next) { e.preventDefault(); act.next(); return; }
  const i = { ArrowLeft: act.cur - 1, ArrowRight: act.cur + 1, Home: 0, End: act.nodes.length - 1 }[e.key];
  if (i !== undefined) { e.preventDefault(); show(i); }
});
route();
// Bản trên máy: giữ liên lạc với CoTuong.exe để chương trình không tự tắt khi đang ở trang Học
if (host.LIVE) wake();
