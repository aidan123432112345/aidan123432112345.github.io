// MAULED VR multiplayer server. Needs only Node 18 or newer: no packages to install.
// Start it with:  node server.js      (PORT=8080 by default)
'use strict';
const http = require('http'), crypto = require('crypto');
const PORT = +process.env.PORT || 8080, VER = 1;
// how many players fit in one room of each mode
const CAP = { lobby: 20, night: 10, endless: 12, dark: 10, hunt: 12, test: 10 };
const HZ = 20, MAXCONN = +process.env.MAXCONN || 400, PERIP = +process.env.PERIP || 12, ROUND = +process.env.ROUND || 180, REST = +process.env.REST || 9;
const rooms = new Map(), socks = new Set(), ips = new Map(), bans = new Map(), tries = new Map(), now = () => Date.now();
let nid = 1, rid = 1;
// The owner is whoever knows the owner word. Only its fingerprint is kept here, the same one as in the game's config.js.
const OWNER = process.env.OWNER || '2454a71950908391e674ddccc2c6e65fe20997beb852f46723952b7f55d59fbb', sha = t => crypto.createHash('sha256').update('id:' + t).digest('hex');
// Behind Render the real address comes in cf-connecting-ip, which players cannot fake. Addresses are only ever kept scrambled.
const ipOf = q => { const h = q.headers; let ip = process.env.RENDER ? h['cf-connecting-ip'] || h['true-client-ip'] || String(h['x-forwarded-for'] || '').split(',')[0] : process.env.TRUST_PROXY === '1' ? String(h['x-forwarded-for'] || '').split(',').pop() : ''; ip = String(ip || q.socket.remoteAddress || '').trim().replace(/^::ffff:/, ''); if (ip.includes(':')) ip = ip.split(':').slice(0, 4).join(':'); return crypto.createHash('sha256').update(OWNER + '/' + ip).digest('hex').slice(0, 16); };
const banList = () => [...bans].filter(b => b[1] - now() > 3700e3).slice(-90).map(([k, v]) => [k, Math.round(v / 1000)]);
const BANMS = (+process.env.BANHOURS || 24 * 7) * 3600e3;

/* ---- names: letters and numbers only, no rude words, no phone numbers ---- */
const BAD = ['FUCK','FUK','SHIT','CUNT','BITCH','NIGG','NIGA','FAG','DICK','COCK','PUSSY','WHORE','SLUT','RAPE','RAPIST','NAZI','HITLER','PORN','SEX','PENIS','VAGINA','RETARD','KKK','CUM','TITS','BOOB','ANUS','PEDO','KYS','JIZZ','DILDO','TWAT','WANK','HENTAI'];
const LEET = { 0:'O',1:'I',3:'E',4:'A',5:'S',7:'T',8:'B',9:'G' };
function cleanName(s) {
  s = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  const a = s.replace(/[0-9]/g, c => LEET[c] || ''), b = s.replace(/[0-9]/g, ''), c = a.replace(/(.)\1+/g, '$1');
  if (!s || BAD.some(w => a.includes(w) || b.includes(w) || c.includes(w)) || (s.match(/[0-9]/g) || []).length > 5) return '';
  return s;
}
const num = (v, a, b) => Math.min(b, Math.max(a, Number.isFinite(+v) ? +v : 0));
const cleanLook = d => ({
  lv: num(d.lv, 0, 999) | 0,
  name: cleanName(d.name), fur: Array.isArray(d.fur) ? d.fur.slice(0, 3).map(v => +num(v, 0, 1).toFixed(3)) : [.05, .04, .03],
  wear: ['head', 'face', 'body'].reduce((o, k) => { const v = d.wear && d.wear[k]; if (typeof v === 'string' && /^[a-z]{2,12}$/.test(v)) o[k] = v; return o; }, {})
});

/* ---- a very small WebSocket ---- */
class Sock {
  constructor(s, ip) {
    this.s = s; this.ip = ip; this.buf = Buffer.alloc(0); this.alive = true; this.open = true; this.tok = 60; this.tt = now(); this.id = 0; this.room = null; this.look = null; this.st = null; this.rep = new Set();
    s.setNoDelay(true); s.on('data', d => this.data(d)); s.on('close', () => this.gone()); s.on('error', () => this.gone());
  }
  frame(op, p) {
    if (!this.open) return; const n = p.length, h = n < 126 ? Buffer.from([128 | op, n]) : n < 65536 ? Buffer.from([128 | op, 126, n >> 8, n & 255]) : null; if (!h) return;
    if (this.s.writableLength > 262144) { this.kill(); return; } // too far behind to catch up
    this.s.write(Buffer.concat([h, p]));
  }
  json(o) { this.frame(1, Buffer.from(JSON.stringify(o))); }
  bin(b) { if (this.s.writableLength < 65536) this.frame(2, b); }
  data(d) {
    this.buf = this.buf.length ? Buffer.concat([this.buf, d]) : d; if (this.buf.length > 20000) return this.kill();
    while (this.buf.length >= 2 && this.open) {
      const b = this.buf, op = b[0] & 15, fin = b[0] & 128, m = b[1] & 128; let n = b[1] & 127, o = 2;
      if (!m || !fin || n === 127) return this.kill(); if (n === 126) { if (b.length < 4) return; n = b.readUInt16BE(2); o = 4; } if (n > 4096) return this.kill(); if (b.length < o + 4 + n) return;
      const k = b.subarray(o, o + 4), p = Buffer.allocUnsafe(n); for (let i = 0; i < n; i++) p[i] = b[o + 4 + i] ^ k[i & 3]; this.buf = b.subarray(o + 4 + n);
      if (op === 8) return this.kill(); if (op === 9) { this.frame(10, p); continue; } if (op === 10) { this.alive = true; continue; }
      const t = now(); this.tok = Math.min(80, this.tok + (t - this.tt) * .045); this.tt = t; if (--this.tok < 0) return this.kill(); this.alive = true;
      try { op === 1 ? onText(this, JSON.parse(p.toString('utf8'))) : op === 2 && onBin(this, p); } catch (e) { return this.kill(); }
    }
  }
  kill() { if (this.open) { try { this.s.write(Buffer.from([136, 0])); } catch (e) {} this.s.destroy(); this.gone(); } }
  gone() { if (!this.open) return; this.open = false; leave(this); socks.delete(this); const k = (ips.get(this.ip) || 1) - 1; k > 0 ? ips.set(this.ip, k) : ips.delete(this.ip); }
}

/* ---- rooms ---- */
class Room {
  constructor(mode, code) { this.id = rid++; this.mode = mode; this.code = code; this.p = []; this.host = 0; this.pow = [0, 0, 0]; this.t0 = now(); this.rd = null; this.rt = 0; rooms.set(this.id, this); }
  all(o, not) { const b = Buffer.from(JSON.stringify(o)); for (const q of this.p) if (q !== not) q.frame(1, b); }
  time() { return Math.round((now() - this.t0) / 1000); }
}
const card = q => ({ id: q.id, ...q.look });
function join(q, d) {
  const mode = CAP[d.mode] ? d.mode : 'lobby', code = String(d.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  leave(q); q.look = cleanLook(d); if (!q.look.name) q.look.name = 'APE' + (100 + q.id % 900); q.st = null; q.rep = new Set();
  let r = null; for (const x of rooms.values()) if (x.mode === mode && x.code === code && x.p.length < CAP[mode] && (!r || x.p.length > r.p.length)) r = x;
  if (!r) { if (code && [...rooms.values()].some(x => x.mode === mode && x.code === code)) { q.json({ t: 'full' }); return; } r = new Room(mode, code); }
  r.p.push(q); q.room = r; if (!r.host) r.host = q.id;
  q.json({ t: 'in', sv: 12, v: VER, id: q.id, host: r.host, mode, code, cap: CAP[mode], p: r.p.filter(x => x !== q).map(card), pow: r.pow, time: r.time(), rd: r.rd && roundMsg(r), tg: r.tg && tagMsg(r) });
  r.all({ t: 'add', p: card(q) }, q);
}
function leave(q) {
  const r = q.room; if (!r) return; q.room = null; r.p = r.p.filter(x => x !== q); if (!r.p.length) { rooms.delete(r.id); return; }
  r.all({ t: 'bye', id: q.id }); if (r.host === q.id) { r.host = r.p[0].id; r.all({ t: 'host', id: r.host }); } if (r.rd) { r.rd.mon.delete(q.id); checkRound(r); } if (r.tg) { r.tg.it.delete(q.id); if (r.p.length < 2) endTag(r, 'none'); else if (!r.tg.it.size) { const x = r.p[Math.floor(Math.random() * r.p.length)]; r.tg.it.add(x.id); r.all({ t: 'ev', k: 'tgd', to: x.id, id: 0 }); } }
}
/* ---- tag in the lobby: up to three players pass it on, with more everybody caught is it as well ---- */
const TAGT = +process.env.TAGT || 120;
const tagMsg = r => ({ t: 'ev', k: 'tg', it: [...r.tg.it], left: Math.max(0, Math.round((r.tg.end - now()) / 1000)) });
function endTag(r, w) { r.tg = null; r.tgT = now() + 4000; r.all({ t: 'ev', k: 'tgo', win: w }); }
/* ---- BE THE MONSTER online: one player hunts, everyone caught joins in ---- */
const KINDS = ['digger', 'wither', 'gorge', 'choir']; // only the ones on two arms
// the staff room. Anybody without the owner word who is in there got in by cheating
const STAFF = [-30.2, -20.8, -21.6, -13.7];
const roundMsg = r => ({ t: 'round', mon: [...r.rd.mon], kind: r.rd.kind, left: Math.max(0, Math.round((r.rd.end - now()) / 1000)) });
function startRound(r) { const n = r.p.length > 7 ? 2 : 1, a = r.p.slice().sort(() => Math.random() - .5).slice(0, n); r.rd = { mon: new Set(a.map(q => q.id)), kind: KINDS[Math.floor(Math.random() * KINDS.length)], end: now() + ROUND * 1000 }; r.all(roundMsg(r)); }
function endRound(r, w) { r.all({ t: 'over', win: w }); r.rd = null; r.rt = now() + REST * 1000; }
function checkRound(r) { if (!r.rd) return; if (r.p.length < 2) { r.rd = null; r.all({ t: 'over', win: 'none' }); return; } if (!r.rd.mon.size) return endRound(r, 'apes'); if (r.p.every(q => r.rd.mon.has(q.id))) endRound(r, 'monsters'); }

/* ---- messages ---- */
const near = (a, b, d) => a.st && b.st && Math.hypot(...[1, 3, 5].map(i => (a.st.readInt16LE(i) - b.st.readInt16LE(i)) / 200)) < d;
function onText(q, d) {
  if (!d || typeof d !== 'object') return; const r = q.room;
  if (d.t === 'join') { if (d.v !== VER) { q.json({ t: 'old' }); return; } const t = now(); if (t - (q.jt || 0) < 400) return; q.jt = t; join(q, d); return; }
  if (!r) return;
  if (d.t === 'leave') return leave(q);
  if (d.t === 'look') { const l = cleanLook(d); if (!l.name) l.name = q.look.name; q.look = l; r.all({ t: 'look', p: card(q) }, q); return; }
  if (d.t === 'staff') { // five wrong tries from one address and that is it for an hour
    const w = q.ip, n = tries.get(w) || { n: 0, t: 0 }; if (n.n >= 5 && now() - n.t < 3600e3) { q.json({ t: 'staff', ok: false }); return; }
    q.staff = sha(String(d.code || '').slice(0, 80)) === OWNER; if (!q.staff) tries.set(w, { n: n.n + 1, t: now() }); else tries.delete(w); if (q.staff && Array.isArray(d.b)) for (const b of d.b.slice(0, 90)) if (Array.isArray(b) && /^[0-9a-f]{16}$/.test(b[0]) && b[1] * 1000 > now() && b[1] * 1000 < now() + BANMS + 6e4 && b[0] !== q.ip) { bans.set(b[0], b[1] * 1000); for (const x of [...socks]) if (x.ip === b[0]) x.kill(); } q.json({ t: 'staff', ok: q.staff, b: q.staff ? banList() : undefined }); return;
  }
  if (d.t === 'mod') { // the hammers and the mod menu
    if (!q.staff) return; const V3 = v => Array.isArray(v) ? v.slice(0, 3).map(a => +num(a, -400, 400).toFixed(2)) : undefined, W = v => /^[a-z0-9_]{1,16}$/.test(v) ? v : 'x';
    if (d.k === 'snd') { r.all({ t: 'ev', k: 'snd', n: W(d.n), p: V3(d.p), id: q.id }, q); return; }
    if (d.k === 'spn' || d.k === 'clr') { const h = r.p.find(p => p.id === r.host); if (h && h !== q) h.json({ t: 'ev', k: d.k, n: W(d.n), p: V3(d.p), y: num(d.y, -7, 7), id: q.id }); return; }
    if (d.k === 'fx') { const m = { t: 'ev', k: 'fx', e: W(d.e), v: V3(d.v), n: W(d.n), on: !!d.on, id: q.id }; for (const p of r.p) if (p !== q && !(p.staff && d.e !== 'w') && (!d.id || p.id === +d.id)) p.json(m); return; }
    const x = r.p.find(p => p.id === +d.id); if (!x || x === q || x.staff || x.out) return; if (d.k !== 'kick' && d.k !== 'ban') return; const ban = d.k === 'ban'; x.out = true;
    if (ban) { if (x.ip !== q.ip) bans.set(x.ip, now() + BANMS); q.json({ t: 'staff', ok: true, b: banList() }); } r.all({ t: 'ev', k: 'ham', to: x.id, b: ban ? 1 : 0, id: q.id }, x); setTimeout(() => { x.json({ t: 'kicked', ban, until: ban ? Math.round((now() + BANMS) / 1000) : 0 }); x.kill(); }, 900); return;
  }
  if (d.t === 'report') { // three different players in a room have to agree
    const x = r.p.find(p => p.id === +d.id); if (!x || x === q) return; x.rep.add(q.ip + '/' + q.id); const who = new Set([...x.rep].map(s => s.split('/')[0])); if (who.size >= 3) { bans.set(x.ip, now() + 3600e3); x.json({ t: 'out' }); x.kill(); } return;
  }
  if (d.t !== 'ev') return;
  if (d.k === 'brk') { const i = +d.i; if (r.mode === 'night' && (i === 0 || i === 1 || i === 2) && !r.pow[i]) { r.pow[i] = 1; r.all({ t: 'ev', k: 'brk', i, id: q.id }); } return; }
  if (d.k === 'done') { if (r.mode === 'night' && r.pow.every(v => v)) { r.pow = [0, 0, 0]; r.t0 = now(); r.all({ t: 'ev', k: 'done', id: q.id }); } return; }
  if (d.k === 'kill') { if (q.id !== r.host) return; const x = r.p.find(p => p.id === +d.to); if (x) r.all({ t: 'ev', k: 'kill', to: x.id, m: num(d.m, 0, 255) | 0, ty: String(d.ty).slice(0, 10) }); return; }
  if (d.k === 'dead') { r.all({ t: 'ev', k: 'dead', id: q.id }, q); return; }
  if (d.k === 'catch') { const x = r.p.find(p => p.id === +d.to); if (r.mode !== 'hunt' || !r.rd || !x || !r.rd.mon.has(q.id) || r.rd.mon.has(x.id) || !near(q, x, 6)) return; r.rd.mon.add(x.id); r.all({ t: 'ev', k: 'caught', to: x.id, id: q.id }); checkRound(r); return; }
  if (d.k === 'spk') { if (q.id !== r.host || now() - (r.sp || 0) < 8000) return; r.sp = now(); r.all({ t: 'ev', k: 'spk', n: String(d.n).slice(0, 8), s: num(d.s, 0, 1e7) | 0 }, q); return; }
  if (d.k === 'tag0') { if (r.mode !== 'lobby' || r.tg || r.p.length < 2 || now() < (r.tgT || 0)) return; const x = r.p[Math.floor(Math.random() * r.p.length)]; r.tg = { it: new Set([x.id]), end: now() + TAGT * 1000, inf: r.p.length > 3, t: now() + 2300 }; r.all(tagMsg(r)); return; }
  if (d.k === 'tag') { const x = r.p.find(p => p.id === +d.to), g = r.tg; if (!g || !x || now() < g.t || !g.it.has(q.id) || g.it.has(x.id) || !near(q, x, 4)) return; if (!g.inf) { g.it.clear(); g.t = now() + 1200; } g.it.add(x.id); r.all({ t: 'ev', k: 'tgd', to: x.id, id: q.id, pass: g.inf ? 0 : 1 }); if (g.inf && r.p.every(p => g.it.has(p.id))) endTag(r, 'it'); return; }
  if (d.k === 'ball') { const t = now(), V3 = (v, a) => Array.isArray(v) && v.length === 3 ? v.map(x => +num(x, -a, a).toFixed(2)) : null, p = V3(d.p, 60), v = V3(d.v, 16); if (r.mode !== 'lobby' || !p || !v || t - (q.bt || 0) < 45) return; q.bt = t; r.all({ t: 'ev', k: 'ball', p, v, h: d.h === 0 || d.h === 1 ? d.h : -1, s: d.s && t - (r.hs || 0) > 900 ? ((r.hs = t), 1) : 0, id: q.id }, q); return; }
  if (d.k === 'gst') { if (q.id !== r.host || r.mode === 'lobby' || now() - (r.gs || 0) < 60) return; const v = (x, n, b) => Array.isArray(x) && x.length === n && x.every(Number.isFinite) ? x.map(e => +num(e, -b, b).toFixed(2)) : null, p = v(d.p, 3, 200), h = v(d.h, 3, 7); if (!p || !h) return; r.gs = now(); r.all({ t: 'ev', k: 'gst', p, h, y: num(d.y, -7, 7), s: num(d.s, 0, 6) | 0, o: d.o ? 1 : 0, m: num(d.m, 0, 1) }, q); return; }
  if (d.k === 'toll') { if (r.mode === 'lobby' || now() < (r.tl || 0)) return; r.tl = now() + 30000; r.all({ t: 'ev', k: 'toll', id: q.id }); return; }
  if (d.k === 'horn') { r.all({ t: 'ev', k: 'horn', id: q.id }, q); return; }
  if (d.k === 'wave') { r.all({ t: 'ev', k: 'wave', id: q.id }, q); return; }
}
const PL = 34; // bytes in one player's state
function onBin(q, b) {
  const r = q.room; if (!r) return;
  if (b[0] === 1 && b.length === PL) { if (!q.staff) { if (b[11] > 0 && b[11] < 9 || b[11] === 12) b[11] = 0; // the ones with legs are not for players
    const x = b.readInt16LE(1) / 200, y = b.readInt16LE(3) / 200, z = b.readInt16LE(5) / 200; if (x > STAFF[0] && x < STAFF[1] && z > STAFF[2] && z < STAFF[3] && y > -2 && y < 4) { q.inS = q.inS || now(); if (now() - q.inS > 5000 && !q.out) { q.out = true; q.json({ t: 'kicked', ban: false, until: 0 }); setTimeout(() => q.kill(), 300); } return; } q.inS = 0; }
    const o = q.st, t = now(); if (!o || o.compare(b, 0, PL - 1, 0, PL - 1) || t - (q.ft || 0) > 900) { q.fresh = true; q.ft = t; } q.st = Buffer.from(b); return; } // somebody standing still costs almost nothing
  if (b[0] === 2 && q.id === r.host && b.length <= 420) { for (const x of r.p) if (x !== q) x.bin(b); }
}
setInterval(() => {
  const t = now();
  for (const r of rooms.values()) {
    const f = r.p.filter(q => q.fresh && q.st); if (f.length) { const o = Buffer.allocUnsafe(2 + f.length * (PL + 3)); o[0] = 1; o[1] = f.length; f.forEach((q, i) => { const k = 2 + i * (PL + 3); o.writeUInt32LE(q.id, k); q.st.copy(o, k + 4, 1); }); const Z = PL + 3; for (const q of r.p) { const i = f.indexOf(q); if (i < 0) { q.bin(o); continue; } if (f.length < 2) continue; const e = Buffer.concat([o.subarray(0, 2 + i * Z), o.subarray(2 + (i + 1) * Z)]); e[1] = f.length - 1; q.bin(e); } f.forEach(q => { q.fresh = false; }); }
    if (r.tg && t > r.tg.end) endTag(r, 'free');
    if (r.mode === 'hunt') { if (r.rd) { if (t > r.rd.end) endRound(r, 'apes'); } else if (r.p.length > 1 && t > r.rt) startRound(r); }
  }
}, 1000 / HZ);
setInterval(() => { for (const q of socks) { if (!q.alive) q.kill(); else { q.alive = false; q.frame(9, Buffer.alloc(0)); } } const t = now(); for (const [k, v] of bans) if (v < t) bans.delete(k); }, 20000);

const srv = http.createServer((q, s) => { let n = 0; const m = {}; for (const r of rooms.values()) { n += r.p.length; m[r.mode] = (m[r.mode] || 0) + r.p.length; } s.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' }); s.end(JSON.stringify({ game: 'MAULED VR', v: 12, players: n, rooms: rooms.size, modes: m })); });
srv.on('upgrade', (q, s) => {
  const ip = ipOf(q), key = q.headers['sec-websocket-key'];
  if (!key || socks.size >= MAXCONN || (ips.get(ip) || 0) >= PERIP || (bans.get(ip) || 0) > now()) { s.end('HTTP/1.1 403 Forbidden\r\n\r\n'); return; }
  s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64') + '\r\n\r\n');
  ips.set(ip, (ips.get(ip) || 0) + 1); const k = new Sock(s, ip); k.id = nid++; socks.add(k);
});
srv.listen(PORT, () => console.log('MAULED VR server on port ' + PORT));
