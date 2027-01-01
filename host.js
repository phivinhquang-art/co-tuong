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
  if (!navigator.serviceWorker) return;
  try {
    await navigator.serviceWorker.register('sw.js');
    await navigator.serviceWorker.ready;
    if (sessionStorage.getItem('coi')) return;
    sessionStorage.setItem('coi', '1');
    location.reload();
    await new Promise(() => {});
  } catch { /* không có service worker: engineRestart sẽ báo */ }
}

export const loadState = async () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
export const saveState = s => { try { localStorage.setItem(KEY, s); } catch { /* bộ nhớ đầy hoặc bị chặn */ } };

// Quân đã học: đọc và ghi từ worker, nơi không có localStorage
export const loadLearned = async () => { try { return await (await (await caches.open(MEMORY)).match('learned.json')).json(); } catch { return []; } };
export const saveLearned = async s => { try { await (await caches.open(MEMORY)).put('learned.json', new Response(s)); } catch { /* bị chặn */ } };

// ------------------------------------------------------------------ engine
let on = null, worker = null;

export function connect(handlers) { on = handlers; setTimeout(() => on.hello()); }

// Trình duyệt chậm hơn bản cài trên máy, nên dùng ít luồng và ít bộ nhớ hơn
export const info = async () => ({ cpus: navigator.hardwareConcurrency || 2, most: 4, hash: 64, hotkey: true });

export function engineRestart() {
  worker?.terminate(); worker = null;
  if (!crossOriginIsolated) throw shown('Trình duyệt này không chạy được engine. Hãy mở bằng Chrome, Edge hoặc Safari mới');
  const w = worker = new Worker('engine-worker.js');
  on.wait('Đang khởi động engine…');
  return new Promise((ok, no) => {
    let ready = false;
    const fail = t => { if (worker !== w) return; w.terminate(); worker = null; if (ready) on.exit(); else no(shown(t)); };
    w.onmessage = ({ data: m }) => {
      if (worker !== w) return;
      if (m.line != null) on.line(m.line);
      else if (m.load != null) on.wait(`Đang tải engine lần đầu: ${m.load}%`);
      else if (m.ready) { ready = true; ok(); } else if (m.error) fail(m.error);
    };
    w.onerror = e => { e.preventDefault(); fail('Không khởi động được engine. ' + RETRY); };
  });
}

export async function engineSend(s) {
  if (!worker) return false;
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
