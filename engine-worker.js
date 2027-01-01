// Chạy Pikafish (WebAssembly) ở luồng riêng. Nhận từng khối lệnh UCI, trả về từng dòng kết quả.
// Mạng NNUE được cắt thành nhiều phần vì trang GitHub chỉ nhận file dưới 25 MB khi tải lên bằng trình duyệt.
const say = m => self.postMessage(m);
const early = [];
let command = null;

self.onmessage = e => { if (command) run(e.data); else early.push(e.data); };
const run = s => { for (const c of s.split('\n')) if (c.trim()) command(c.trim()); };

const sha = async b => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', b)), x => x.toString(16).padStart(2, '0')).join('');

async function network() {
  const { parts, bytes, sha256 } = await (await fetch('engine/net.json')).json();
  const name = 'cotuong-net-' + sha256.slice(0, 16), store = await caches.open(name).catch(() => null);
  const old = await store?.match('net');
  if (old) { const b = new Uint8Array(await old.arrayBuffer()); if (b.length === bytes) return b; }
  const net = new Uint8Array(bytes);
  let at = 0, last = -1;
  for (const p of parts) {
    const r = await fetch('engine/' + p);
    if (!r.ok) throw new Error('Không tải được engine (lỗi ' + r.status + ')');
    const rd = r.body.getReader();
    for (;;) {
      const { done, value } = await rd.read();
      if (done) break;
      if (at + value.length > bytes) throw new Error('File engine bị hỏng');
      net.set(value, at); at += value.length;
      const pc = Math.floor(at / bytes * 100);
      if (pc !== last) say({ load: last = pc });
    }
  }
  if (at !== bytes || await sha(net) !== sha256) throw new Error('File engine tải về bị thiếu. Hãy tải lại trang');
  // Giữ lại trên máy để lần sau mở ngay; hết chỗ thì thôi
  for (const k of await caches.keys().catch(() => [])) if (k.startsWith('cotuong-net-') && k !== name) await caches.delete(k);
  await store?.put('net', new Response(net)).catch(() => {});
  return net;
}

(async () => {
  try {
    const url = new URL('engine/pikafish.js', location.href).href, wait = network();
    wait.catch(() => {});
    importScripts(url);
    const m = await self.Pikafish({
      locateFile: f => new URL('engine/' + f, location.href).href, mainScriptUrlOrBlob: url,
      print: l => say({ line: String(l) }), printErr: () => {}, onAbort: () => say({ error: 'Engine bị dừng đột ngột' }),
    });
    m.FS.writeFile('/pikafish.nnue', await wait);
    m.cwrap('pikafish_initialize', null, [])();
    command = m.cwrap('pikafish_command', null, ['string']);
    say({ ready: true });
    early.splice(0).forEach(run);
  } catch (e) { say({ error: navigator.onLine === false ? 'Không có mạng để tải engine' : e instanceof TypeError ? 'Không tải được engine, hãy kiểm tra mạng rồi tải lại trang' : e.message || String(e) }); }
})();
