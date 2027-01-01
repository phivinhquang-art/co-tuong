// Chạy nhận diện ở luồng riêng để giao diện không bị đứng.
import { findBoards, readBoard, loadTemplates, learn, rehearse } from './vision.js';

let src = null, asked = 0;
const free = async () => { await new Promise(r => setTimeout(r)); return asked < 2; };

self.onmessage = async e => {
  asked++;
  const { id, op, a } = e.data;
  try {
    let r;
    if (op === 'image') { src?.close(); src = a.bitmap; r = { boards: findBoards(src) }; }
    else if (op === 'read') r = await readBoard(src, a.corners, a.opt || {});
    else if (op === 'learn') r = await learn(a.items);
    else if (op === 'warm') r = await rehearse(free);
    self.postMessage({ id, r });
  } catch (err) {
    self.postMessage({ id, err: String(err && err.message || err) });
  }
};
