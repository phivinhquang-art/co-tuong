// Bản web: thay cho CoTuong.exe. Engine chạy trong trình duyệt, ván cờ lưu ngay trên máy người dùng.
// File này được cả giao diện lẫn vision-worker.js dùng, nên không đụng tới document ở mức ngoài cùng.
const KEY = 'cotuong-state', MEMORY = 'cotuong-learned';
const phone = () => navigator.userAgentData?.mobile || /Android|iPhone|iPad|Mobile/.test(navigator.userAgent) || !navigator.mediaDevices?.getDisplayMedia;
const shown = t => Object.assign(new Error(t), { shown: true });

export const RETRY = 'Hãy tải lại trang';

// Engine nhiều luồng cần trang được "cách ly". GitHub Pages không gửi được hai header đó nên sw.js thêm vào.
export async function setup() {
  const b = document.getElementById('b-snip');
  if (!b) { /* trang Học không có nút chụp */ } else if (phone()) { b.textContent = 'Chụp bàn cờ'; b.title = 'Mở máy ảnh để chụp bàn cờ'; } else b.title = 'Chọn thẻ hoặc cửa sổ đang có bàn cờ để chụp một ảnh';
  const c = document.querySelector('[data-go=chup]');
  if (c) { if (phone()) c.querySelector('b').textContent = 'Chụp bàn cờ'; c.querySelector('span').textContent = phone() ? 'Dùng máy ảnh chụp bàn cờ' : 'Chọn cửa sổ đang có bàn cờ'; }
  const a = document.createElement('a');
  a.href = 'README.md'; a.target = '_blank'; a.textContent = 'Nguồn và giấy phép';
  (document.querySelector('.credit') || document.body.appendChild(Object.assign(document.createElement('p'), { className: 'credit' }))).append(' ', a, '.');
  if (crossOriginIsolated) { sessionStorage.removeItem('coi'); return; }
  if (!navigator.serviceWorker) return advise();
  try {
    await navigator.serviceWorker.register('sw.js');
    await navigator.serviceWorker.ready;
    if (sessionStorage.getItem('coi')) return advise();
    sessionStorage.setItem('coi', '1');
    location.reload();
    await new Promise(() => {});
  } catch { advise(); }
}

// Trình duyệt trong Zalo, Facebook: vẫn chơi được bằng engine nhẹ, nhưng chỉ cách mở Chrome để tính mạnh hơn
function advise() {
  light = true;
  if (sessionStorage.getItem('khuyen')) return;
  const el = (t, a, ...k) => { const x = Object.assign(document.createElement(t), a); x.append(...k); return x; }, url = location.origin + location.pathname.replace(/[^/]*$/, '');
  const copy = el('button', { textContent: 'Chép link', async onclick() { try { await navigator.clipboard.writeText(url); copy.textContent = 'Đã chép, dán vào Chrome'; } catch { prompt('Chép link này rồi dán vào Chrome:', url); } } });
  const row = el('div', { className: 'row' }), box = el('div', { className: 'tip-web' }, el('p', { textContent: 'Bạn đang mở trong một trình duyệt hạn chế (như Zalo, Facebook). Trang vẫn chấm điểm và gợi ý bằng engine nhẹ, yếu hơn. Muốn tính mạnh nhất thì mở bằng Chrome.' }), row);
  if (/Android/.test(navigator.userAgent)) row.append(el('a', { textContent: 'Mở bằng Chrome', href: `intent://${url.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end` }));
  row.append(copy, el('button', { textContent: 'Đóng', onclick() { sessionStorage.setItem('khuyen', '1'); box.remove(); } }));
  const h1 = document.querySelector('.menu h1'), view = document.getElementById('view');
  if (h1) h1.after(box); else view?.before(box);
}

export const loadState = async () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
export const saveState = s => { try { localStorage.setItem(KEY, s); } catch { /* bộ nhớ đầy hoặc bị chặn */ } };

// Quân đã học: đọc và ghi từ worker, nơi không có localStorage
export const loadLearned = async () => { try { return await (await (await caches.open(MEMORY)).match('learned.json')).json(); } catch { return []; } };
export const saveLearned = async s => { try { await (await caches.open(MEMORY)).put('learned.json', new Response(s)); } catch { /* bị chặn */ } };

// ------------------------------------------------------------------ engine
let on = null, worker = null, light = false, busy = false; // light: đang dùng engine nhẹ; busy: engine nhẹ đang tính; multi: số nước cần gợi ý, gửi lại mỗi khi mở worker mới
let multi = '';
export const weak = () => light;

export function connect(handlers) { on = handlers; setTimeout(() => on.hello()); }

// Trình duyệt chậm hơn bản cài trên máy, nên dùng ít luồng và ít bộ nhớ hơn
export const info = async () => ({ cpus: navigator.hardwareConcurrency || 2, most: 4, hash: 64, hotkey: true });

export function engineRestart() {
  worker?.terminate(); worker = null;
  if (light || !crossOriginIsolated) return lighter();
  const w = worker = new Worker('engine-worker.js');
  on.wait('Đang khởi động engine…');
  return new Promise((ok, no) => {
    let ready = false;
    const fail = t => { if (worker !== w) return; w.terminate(); worker = null; if (ready) on.exit(); else lighter().then(ok, () => no(shown(t))); };
    w.onmessage = ({ data: m }) => {
      if (worker !== w) return;
      if (m.line != null) on.line(m.line);
      else if (m.load != null) on.wait(`Đang tải engine lần đầu: ${m.load}%`);
      else if (m.ready) { ready = true; ok(); } else if (m.error) fail(m.error);
    };
    w.onerror = e => { e.preventDefault(); fail('Không khởi động được engine. ' + RETRY); };
  });
}

// Engine nhẹ (engine-nhe.js) không cần trang được "cách ly" nên chạy được cả trong Zalo, Facebook. Pikafish hỏng thì cũng chuyển sang đây.
function lighter() {
  light = true; busy = false;
  const w = worker = new Worker('engine-nhe.js', { type: 'module' });
  return new Promise((ok, no) => {
    w.onmessage = ({ data: m }) => {
      if (worker !== w) return;
      if (m.ready) return ok();
      if (m.line.startsWith('bestmove')) busy = false;
      on.line(m.line);
    };
    w.onerror = e => { e.preventDefault(); no(shown('Trình duyệt này không tính điểm được. Hãy mở bằng Chrome')); };
  });
}

export async function engineSend(s) {
  if (!worker) return false;
  if (light) {
    if (s === 'stop') { // đang tính thì không nghe được lệnh dừng: tắt đi, mở cái mới
      if (busy) { worker.terminate(); lighter().catch(() => {}); setTimeout(() => on.line('bestmove (none)')); }
      return true;
    }
    if (/^go/m.test(s)) { if (multi) s = multi + '\n' + s; busy = true; }
    const v = s.match(/^setoption name MultiPV.*$/gm); if (v) multi = v.at(-1);
  }
  worker.postMessage(s);
  return true;
}

// ------------------------------------------------------------------ chụp
let camera = null, film = null, idle = 0;

// Chụp xong vẫn giữ cửa sổ đã chọn để bấm "Chụp lại" là có ngay ảnh mới. Để yên 15 phút thì tự thôi.
function release() {
  clearTimeout(idle);
  film?.srcObject.getTracks().forEach(t => t.stop()); film = null;
  const b = document.getElementById('b-again'); if (b) b.hidden = true;
}
async function shoot(wait) {
  const v = film;
  await new Promise(r => setTimeout(r, wait));
  const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
  c.getContext('2d').drawImage(v, 0, 0);
  on.snip(await new Promise(r => c.toBlob(r, 'image/png')));
  clearTimeout(idle); idle = setTimeout(release, 15 * 60e3);
  const b = document.getElementById('b-again');
  if (b && film) { b.hidden = false; b.title = 'Chụp lại đúng cửa sổ vừa chọn, khỏi chọn lại'; }
  return true;
}

export async function capture(again) {
  if (again && film) { try { return await shoot(120); } catch { release(); return false; } }
  if (phone()) {
    if (!camera) {
      camera = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', hidden: true });
      camera.setAttribute('capture', 'environment');
      camera.onchange = () => { const f = camera.files[0]; on.snip(f || null); camera.value = ''; };
      camera.oncancel = () => on.snip(null);
      document.body.append(camera);
    }
    camera.click();
    return true;
  }
  let stream;
  try {
    // Không cho chọn cả màn hình: khi đó ảnh sẽ dính luôn bàn cờ của trang này
    const o = { video: { displaySurface: 'window', frameRate: 5 }, audio: false, monitorTypeSurfaces: 'exclude', selfBrowserSurface: 'exclude' };
    const c = globalThis.CaptureController ? o.controller = new CaptureController() : null;
    stream = await navigator.mediaDevices.getDisplayMedia(o);
    try { c?.setFocusBehavior('no-focus-change'); } catch { /* trình duyệt cũ */ }
  } catch (e) {
    if (e.name !== 'NotAllowedError' && e.name !== 'AbortError') return false;
    on.snip(null); return true; // người dùng bấm Hủy
  }
  try {
    release();
    const v = film = Object.assign(document.createElement('video'), { srcObject: stream, muted: true });
    stream.getVideoTracks()[0].onended = () => { if (film === v) release(); }; // người dùng bấm "Ngừng chia sẻ"
    await v.play();
    return await shoot(350); // khung hình đầu có khi còn đen
  } catch { stream.getTracks().forEach(t => t.stop()); release(); return false; }
}
