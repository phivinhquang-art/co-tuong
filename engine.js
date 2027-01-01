// Nói chuyện với Pikafish qua host. Mỗi lúc chỉ có một phép tính; yêu cầu mới sẽ dừng cái cũ.
import * as host from './host.js';

export class Engine {
  constructor(on) {
    this.on = on; this.cur = null; this.next = null; this.ready = false; this.multipv = 0; this.crashes = [];
    host.connect({
      hello: () => this.boot(), line: l => this.line(l), exit: () => this.died(), snip: b => on.snip(b),
      lost: t => { this.ready = false; on.state(t); }, wait: t => { if (!this.ready) on.state(t); },
    });
  }

  async boot() {
    this.ready = false; this.multipv = 0;
    if (this.cur && !this.next) this.next = this.cur;
    this.cur = null;
    try {
      const info = await host.info();
      this.on.info(info);
      await host.engineRestart();
      const th = Math.max(1, Math.min(info.most || 16, info.cpus >> 1));
      await host.engineSend(`uci\nsetoption name Threads value ${th}\nsetoption name Hash value ${info.hash || 256}\nsetoption name UCI_ShowWDL value true\nisready`);
    } catch (e) { this.on.state(e?.message && e.shown ? e.message : 'Không khởi động được engine'); }
  }

  died() {
    const now = Date.now();
    this.crashes = this.crashes.filter(t => now - t < 30000).concat(now);
    this.ready = false;
    const lost = this.next || this.cur;
    this.cur = null; this.next = null;
    // Một thế cờ làm engine thoát hai lần thì bỏ qua thế đó
    if (lost) { lost.fails = (lost.fails || 0) + 1; if (lost.fails < 2) this.next = lost; else this.on.state('Engine không tính được thế cờ này'); }
    if (this.crashes.length < 5) this.boot(); else this.on.state('Engine bị lỗi liên tục. ' + host.RETRY);
  }

  // req: {id, fen, moves:[uci], ms (0 = không giới hạn), multipv}
  go(req) {
    this.next = req;
    if (!this.ready) return;
    if (this.cur) { if (!this.cur.stopping) { this.cur.stopping = true; host.engineSend('stop'); } } else this.start();
  }

  stop() {
    this.next = null;
    if (this.cur && !this.cur.stopping) { this.cur.stopping = true; host.engineSend('stop'); }
  }

  async start() {
    const r = this.next;
    this.next = null;
    if (!r) return;
    this.cur = r; r.stopping = false; r.lines = [];
    let s = '';
    if (r.multipv !== this.multipv) { this.multipv = r.multipv; s += `setoption name MultiPV value ${r.multipv}\n`; }
    s += `position fen ${r.fen}${r.moves.length ? ' moves ' + r.moves.join(' ') : ''}\n`;
    s += r.ms ? `go movetime ${r.ms}` : 'go infinite';
    if (!await host.engineSend(s)) { if (this.cur === r) { this.cur = null; this.on.state('Engine từ chối thế cờ này'); } }
  }

  line(l) {
    if (l === 'readyok') { this.ready = true; this.on.state(''); if (this.next && !this.cur) this.start(); return; }
    const r = this.cur;
    if (l.startsWith('bestmove')) {
      this.cur = null;
      if (r && !r.stopping) this.on.done(r, l.split(' ')[1]);
      if (this.next) this.start();
      return;
    }
    if (!r || r.stopping || !l.startsWith('info depth') || !l.includes(' pv ')) return;
    if (/ (lower|upper)bound /.test(l)) return;
    const g = k => { const m = l.match(new RegExp(` ${k} (-?\\d+)`)); return m ? +m[1] : null; };
    const wdl = l.match(/ wdl (\d+) (\d+) (\d+)/);
    const k = (g('multipv') || 1) - 1;
    r.lines[k] = {
      cp: g('cp'), mate: g('mate'), depth: g('depth'), time: g('time'), nps: g('nps'),
      wdl: wdl ? wdl.slice(1).map(Number) : null, pv: l.split(' pv ')[1].trim().split(' '),
    };
    // Dòng cũ của vòng tính trước có thể trùng nước với dòng vừa cập nhật
    for (let j = k + 1; j < r.lines.length; j++) if (r.lines[j]?.pv[0] === r.lines[k].pv[0]) r.lines[j] = undefined;
    this.on.progress(r);
  }
}
