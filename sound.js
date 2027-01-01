// Âm thanh tính trực tiếp trên máy; riêng tiếng hô khi chiếu Tướng là file ngắn trong thư mục tieng.
// Tiếng quân cờ dựng theo cách gỗ thật rung: cú chạm rất ngắn làm bàn và quân rung ở nhiều tần số, mỗi tần số tắt dần một kiểu.
let ctx = null, bus = null;
export const sound = { on: true, tone: 'tram', call: 'shi', played: [] };

// Mỗi tần số rung: [Hz, độ mạnh, giây tắt dần]. cham: thời gian chạm (giây), càng ngắn càng đanh; nut: tiếng hai quân đập nhau khi ăn (không có thì dùng quan)
const TONES = {
  gion: { cham: 0.00028, vang: 0.16, ban: [[345, 0.32, 0.042], [590, 0.6, 0.033], [960, 1, 0.026], [1570, 1, 0.019], [2480, 0.85, 0.013], [3850, 0.6, 0.008]], quan: [[1720, 0.9, 0.017], [2790, 1, 0.012], [4150, 0.7, 0.008], [5900, 0.4, 0.005]] },
  tram: { cham: 0.0007, vang: 0.24, ban: [[250, 0.5, 0.06], [400, 0.9, 0.05], [620, 1, 0.038], [960, 0.85, 0.027], [1500, 0.6, 0.017], [2350, 0.4, 0.01]], quan: [[1080, 1, 0.024], [1760, 0.9, 0.016], [2700, 0.5, 0.01]], nut: [[1650, 1, 0.02], [2700, 0.9, 0.014], [4000, 0.55, 0.009]] },
  vang: { cham: 0.00022, vang: 0.3, ban: [[640, 0.6, 0.075], [1090, 1, 0.07], [1780, 0.85, 0.05], [2860, 0.6, 0.03], [4300, 0.35, 0.016]], quan: [[2250, 1, 0.03], [3500, 0.9, 0.02], [5200, 0.6, 0.012], [7100, 0.3, 0.007]] },
};
const TRONG = [[185, 1, 0.1], [282, 0.7, 0.075]]; // mặt bàn dội trầm khi nện mạnh
// Chuông đồng: tỉ lệ các tần số rung của một quả chuông thật
const CHUONG = [[0.5, 0.25, 0.5], [1, 1, 0.4], [1.19, 0.4, 0.32], [1.5, 0.3, 0.25], [2, 0.7, 0.26], [2.74, 0.3, 0.15], [3.76, 0.18, 0.09], [5.1, 0.1, 0.05]];
const near = (v, r) => v * (1 + (Math.random() * 2 - 1) * r); // lệch nhẹ để không tiếng nào giống hệt tiếng nào

// Một cú gõ vào mảng mẫu y, bắt đầu ở giây thứ at
function hit(y, sr, at, modes, cham, gain, pitch = 1, lech = 0.012) {
  const s0 = (at * sr) | 0, w = Math.max(2, Math.round(cham * sr)), nx = Math.round(0.006 * sr), x = new Float32Array(nx);
  for (let i = 0; i < w; i++) x[i] = Math.sin(Math.PI * (i + 0.5) / w) * Math.PI / 2 / w;
  for (let i = 0; i < nx; i++) x[i] += (Math.random() * 2 - 1) * 0.05 * Math.exp(-i / sr / 0.0012); // mặt gỗ cọ vào nhau
  for (const [f0, amp, tau] of modes) {
    const th = 2 * Math.PI * near(f0 * pitch, lech) / sr, r = Math.exp(-1 / (near(tau, 0.1) * sr)), a = 2 * r * Math.cos(th), b = r * r, g = near(amp, 0.12) * gain * Math.sin(th);
    const n = Math.min(y.length - s0, (tau * 9 * sr) | 0);
    let y1 = 0, y2 = 0;
    for (let i = 0; i < n; i++) { const v = a * y1 - b * y2 + (i < nx ? x[i] * g : 0); y2 = y1; y1 = v; y[s0 + i] += v; }
  }
}
// Tiếng dội ngắn của căn phòng, cho tiếng gõ bớt khô
function room(y, sr, wet) {
  const out = y.slice();
  for (const [ms, sign] of [[11.3, 1], [14.9, -1], [19.7, 1], [26.1, -1]]) {
    const d = (ms / 1000 * sr) | 0, line = new Float32Array(d);
    let p = 0, lp = 0;
    for (let i = 0; i < y.length; i++) { const v = line[p]; lp += (v - lp) * 0.45; line[p] = y[i] + lp * 0.62; p = (p + 1) % d; out[i] += v * wet * sign; }
  }
  return out;
}
// side: bên vừa đi; quân Đỏ trầm hơn, quân Đen thanh hơn một chút
export function make(sr, kind, side, tone) {
  const T = TONES[tone] || TONES.tram, k = side === 'w' ? 0.94 : 1.08, eat = kind === 'capture', bell = kind === 'check', nut = T.nut || T.quan;
  let y = new Float32Array((sr * (bell ? 1.7 : eat ? 0.75 : 0.5)) | 0);
  if (bell) { // hai tiếng chuông đồng, tiếng sau cao hơn
    hit(y, sr, 0, CHUONG, 0.0006, 0.8, 659, 0.0008);
    hit(y, sr, 0.15, CHUONG, 0.0005, 1, 988, 0.0008);
  } else if (!eat) {
    hit(y, sr, 0, T.ban, T.cham, 1, k);
    hit(y, sr, 0, T.quan, T.cham, 0.55, k);
    hit(y, sr, near(0.043, 0.15), T.quan, T.cham, 0.13, k * 1.05); // quân nảy khẽ rồi nằm yên
  } else {
    hit(y, sr, 0, nut, Math.min(T.cham, 0.00025), 1.25, k); // quân đập vào quân
    const t = near(0.058, 0.08);
    hit(y, sr, t, T.ban, T.cham * 0.8, 1.15, k * 0.84); // rồi nện mạnh xuống bàn
    hit(y, sr, t, TRONG, 0.0012, 0.5, k);
    hit(y, sr, t, T.quan, T.cham * 0.8, 0.5, k * 0.95);
    let at = t + 0.105, g = 0.34; // quân bị ăn lăn ra ngoài
    for (const gap of [0.072, 0.05, 0]) { hit(y, sr, at, nut, Math.min(T.cham, 0.0003), g, k * near(1.1, 0.06)); at += near(gap, 0.15); g *= 0.6; }
  }
  y = room(y, sr, T.vang);
  let top = 0; for (const v of y) top = Math.max(top, Math.abs(v));
  // Nén nhẹ cho thân tiếng dày lên, nghe rõ cả trên loa laptop
  const drive = bell ? 1.2 : eat ? 2.4 : 1.9, peak = (bell ? 0.62 : eat ? 0.95 : 0.8) / Math.tanh(drive), fade = (sr * 0.02) | 0;
  for (let i = 0; i < y.length; i++) y[i] = Math.tanh(y[i] / top * drive) * peak * Math.min(1, (y.length - i) / fade);
  return y;
}

// Tiếng hô khi chiếu Tướng. Tải sẵn để tới lúc cần là kêu ngay; chưa có file thì dùng tiếng chuông
const calls = {};
for (const k of ['shi', 'chieu', 'tuong']) fetch(new URL(`tieng/${k}.wav`, import.meta.url)).then(r => (r.ok ? r.arrayBuffer() : null)).then(b => { calls[k] = b; if (ctx) decode(k); }).catch(() => {});
async function decode(k) { const b = calls[k]; if (b instanceof ArrayBuffer) { calls[k] = null; calls[k] = await ctx.decodeAudioData(b).catch(() => null); } }

function open() {
  if (!ctx) {
    ctx = new AudioContext();
    bus = ctx.createDynamicsCompressor(); bus.threshold.value = -8; bus.ratio.value = 6; bus.connect(ctx.destination);
    for (const k in calls) decode(k);
  }
  if (ctx.state === 'suspended') ctx.resume();
}
// Trình duyệt chỉ cho phát tiếng sau khi người dùng bấm vào trang
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { if (sound.on) open(); }, { capture: true });

const bank = new Map(); // mỗi loại tiếng dựng 4 bản khác nhau, phát xoay vòng
function wood(t, kind, side) {
  const key = `${sound.tone}/${kind}/${side}`, set = bank.get(key) || bank.set(key, { list: [], next: 0 }).get(key);
  if (set.list.length < 4) { const d = make(ctx.sampleRate, kind, side, sound.tone), b = ctx.createBuffer(1, d.length, ctx.sampleRate); b.copyToChannel(d, 0); set.list.push(b); set.next = set.list.length - 1; }
  const s = ctx.createBufferSource();
  s.buffer = set.list[set.next++ % set.list.length]; s.connect(ctx.destination); s.start(t);
}
function bell(t, f, vol, len, type = 'triangle') {
  const o = ctx.createOscillator(), g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.type = type; o.frequency.value = f; o.connect(g); g.connect(bus); o.start(t); o.stop(t + len + 0.02);
}

const KINDS = {
  move: (t, side) => wood(t, 'move', side),
  capture: (t, side) => wood(t, 'capture', side),
  check: t => {
    const b = calls[sound.call];
    if (!(b instanceof AudioBuffer)) return wood(t, 'check', 'w');
    const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(t);
  },
  end: t => [523, 659, 784, 1047].forEach((f, i) => bell(t + i * 0.13, f, 0.3, 0.55)),
  draw: t => [523, 440].forEach((f, i) => bell(t + i * 0.2, f, 0.28, 0.45)),
  photo: t => [988, 1319].forEach((f, i) => bell(t + i * 0.09, f, 0.18, 0.25, 'sine')),
  wrong: t => bell(t, 150, 0.35, 0.14, 'square'),
};

// Nút tắt, bật tiếng đặt ở mọi trang: b là nút, save(on) để nhớ lựa chọn
export function muter(b, save) {
  const draw = () => { b.innerHTML = `<i aria-hidden="true">${sound.on ? '🔊' : '🔇'}</i><span>${sound.on ? 'Tắt tiếng' : 'Bật tiếng'}</span>`; b.title = sound.on ? 'Tắt tiếng' : 'Bật tiếng'; b.setAttribute('aria-label', b.title); b.classList.toggle('off', !sound.on); };
  b.onclick = () => { sound.on = !sound.on; if (sound.on) play('move'); else ctx?.suspend(); save(sound.on); draw(); };
  draw();
  return draw;
}

// delay: số giây chờ trước khi kêu
export function play(kind, side = 'w', delay = 0) {
  if (!sound.on) return;
  sound.played.push(kind); if (sound.played.length > 20) sound.played.shift();
  try { open(); KINDS[kind](ctx.currentTime + 0.005 + delay, side); } catch { /* máy không có loa thì thôi */ }
}
// Tiếng của một nước cờ. land: số giây quân trượt tới nơi; over: 'end' hoặc 'draw' khi ván vừa xong
export function strike(side, { capture, check, over, land = 0 }) {
  play(capture ? 'capture' : 'move', side, land);
  if (over) play(over, side, land + 0.35); else if (check) play('check', side, land + (capture ? 0.3 : 0.12));
}
