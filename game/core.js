'use strict';
// 둥둥 쾅! 조선 수비대 - 규칙 계산. 화면과 완전히 나뉘어 있어서 그대로 Three.js 게임에 붙일 수 있다.
// 지도 좌표(MAPS)는 maps.js에 있다. 길이 단위는 칸, 시간 단위는 초.
const CFG = {
  food: { start: 10, perSec: 0.55, cap: 10 },
  level: [1, 1.7, 2.6],                                     // 같은 카드를 같은 자리에 다시 놓으면 강화
  drum: { every: 6, dur: 3, haste: 0.3 },
  mix: { kinds: 2, haste: 0.65 },                         // 배우는 판을 지나 서로 다른 두 종류를 놓으면 부대 공격 속도가 65% 오른다
  heart: 10, stars: [9, 5, 1],
  retry: { free: 1, hp: 0.85, max: 3 },                     // 지고 다시 하면 첫 카드(두 번째부터는 두 장, 세 장)가 공짜, 적 체력은 15%씩 낮아진다
  helpHeart: 3, helpSlow: 0.75,                             // 하트가 3 이하면 백성들이 돌을 던져 적이 느려진다
  fire: { max: 2 },                                         // 적을 정해진 수만큼(스테이지의 need) 막으면 불꽃 하나, 2개까지 모은다
  grab: 1.5, high: 1.25,
  hero: { dmg: 11, every: 0.9, range: 4.6 },                // 성문 앞 장수의 기본 공격
  units: {
    panok: { name: '판옥선', k: ['sea'], cost: 4, dmg: 24, every: 1.2, range: 5.2, type: 'cannon', splash: 1.2, cling: 3.0, clingSlow: 0.65 },
    archer: { name: '궁수', k: ['isle', 'land', 'high'], cost: 2, dmg: 7, every: 0.7, range: 4.8, type: 'arrow', nth: 5, nthMult: 2 },
    foot: { name: '보병', k: ['land'], cost: 3, dmg: 10, every: 0.9, range: 1.4, type: 'melee', hp: 240, hold: 3, back: 6 },
    cannon: { name: '화포', k: ['isle', 'land', 'high'], cost: 5, dmg: 70, every: 2.6, range: 7.2, type: 'heavy', line: [1, 0.55, 0.3], lineW: 0.9, knock: 0.6 },
    bomb: { name: '비격진천뢰', k: ['isle', 'land', 'high'], cost: 4, dmg: 62, every: 6, range: 7.5, type: 'blast', splash: 2.3, fuse: 1.6, lure: 2.8, lureMax: 3 }
  },
  foes: {
    kobaya: { name: '작은 배', hp: 45, speed: 2.3, heart: 1, res: { arrow: 1.7, heavy: 0.25, cannon: 0.8 } },
    seki: { name: '중간 배', hp: 95, speed: 1.55, heart: 1, res: { arrow: 0.6 } },
    atake: { name: '큰 배', hp: 330, speed: 1.05, heart: 3, res: { arrow: 0.25, pierce: 0.7, heavy: 1.5, cannon: 0.4 } },
    spear: { name: '창병', hp: 42, speed: 1.6, atk: 8, heart: 1, res: { arrow: 0.55, pierce: 0.8 } },
    runner: { name: '돌격병', hp: 30, speed: 2.6, atk: 5, heart: 1, rush: true, res: { arrow: 1.7, heavy: 0.2, blast: 0.1, melee: 1.6 } },
    gunner: { name: '조총병', hp: 38, speed: 1.4, atk: 32, reach: 4, volley: 3, heart: 1, res: { arrow: 1.6, blast: 0.7 } },
    armor: { name: '갑옷 무사', hp: 140, speed: 1.1, atk: 24, heart: 2, res: { arrow: 0.1, pierce: 0.35, melee: 0.5, heavy: 1.5, blast: 0.2 } },
    waki: { name: '와키자카', boss: 1, hp: 520, speed: 1.3, heart: 4, res: { arrow: 0.5 }, skill: 'dash' },
    todo: { name: '도도', boss: 1, hp: 700, speed: 1.3, heart: 4, res: { arrow: 0.5, cannon: 0.38 }, skill: 'mochi' },
    kuki: { name: '구키', boss: 1, hp: 800, speed: 1.3, heart: 5, res: { arrow: 0.4, cannon: 0.38 }, skill: 'iron' },
    kuroda: { name: '구로다', boss: 1, hp: 520, speed: 1.3, atk: 30, heart: 4, res: { arrow: 0.6, pierce: 0.8, melee: 0.2, heavy: 0.45, blast: 0.4 }, skill: 'horn' },
    kato: { name: '가토', boss: 1, hp: 800, speed: 1.4, atk: 30, heart: 5, res: { arrow: 0.5, pierce: 0.8, melee: 0.2, blast: 0.18, heavy: 0.12 }, skill: 'tiger' },
    hide: { name: '히데요시', boss: 1, hp: 1000, speed: 1.4, atk: 20, heart: 5, res: { arrow: 0.5, pierce: 0.8, melee: 0.2, blast: 0.3, heavy: 0.24 }, skill: 'fan' }
  },
  // 일본 장수 스킬: 1.4초 예고(이때 북을 치면 끊긴다) → 효과. 끊기면 3초 동안 멈추고 2.5배 아프게 맞는다
  boss: { pre: 1.4, first: 3, every: 8, fail: 3, failDmg: 2.5 },
  bossSkill: {
    dash: { name: '뱃길 돌격', dur: 3.5, mult: 2.2 },
    mochi: { name: '찰떡 세례', n: 3, dur: 5, reach: 11 },
    iron: { name: '쇠배 변신', dur: 4.5, take: 0.25, plates: 3 },        // 쇠판 3장. 화포에 맞을 때마다 한 장씩 떨어진다
    horn: { name: '물소 뿔 돌진', len: 6, time: 0.7, wide: 2.6, dur: 3 },
    tiger: { name: '호랑이 부르기', n: 4, wide: 4, time: 1.55, dur: 4 },
    fan: { name: '황금 부채', dur: 5, n: 5, gap: 0.5, foe: 'spear' }     // 병사가 하나씩 나온다. 그동안 북을 쳐도 남은 병사가 취소된다
  },
  // 조선 장수 스킬: 불꽃 하나를 쓴다. pre초 뒤에 효과가 시작된다
  heroes: {
    yi: { name: '이순신', skill: '거북선 돌격', pre: 0.55, dur: 2.8, sweep: 1.45, dmg: 160, push: 4 },
    eo: { name: '어영담', skill: '물길 소용돌이', pre: 0.5, dur: 3.9, time: 2.7, r: 4.2, pull: 2.6, dps: 34 },
    na: { name: '나대용', skill: '뚝딱! 거북선 변신', pre: 0.6, dur: 2.4, time: 7, mult: 2.2, range: 0.8, heal: 2 },
    gwak: { name: '곽재우', skill: '붉은 옷 분신', pre: 0.6, dur: 5.2, from: 1.3, to: 4.6, n: 3, r: 3.2, dmg: 160 },
    gwon: { name: '권율', skill: '신기전 소나기', pre: 1.3, dur: 3.0, volleys: 3, gap: 0.45, dmg: 25 },
    samyeong: { name: '사명대사', skill: '얼음 글씨', pre: 0.7, dur: 4.9, time: 3.5, mult: 1.5, shatter: 160 }
  },
  bossPush: 0.35,                                           // 대장은 밀침을 35%만 받는다
  order: ['sea1', 'sea2', 'sea3', 'land1', 'land2', 'land3'],
  // hp 적 체력 배율, boss 대장 체력 배율, need 불꽃 하나에 필요한 수
  // spawns: [적, 몇 명, 처음 나오는 시각, 간격, 길(0/1, 'x'는 번갈아)]
  stages: {
    sea1: { cards: ['panok', 'archer'], heroes: ['yi'], need: 6, hp: 2.4, boss: 2.6, waitFirst: true, spawns: [['kobaya', 5, 1, 1.4, 0], ['seki', 5, 10, 1.8, 0], ['kobaya', 6, 18, 0.9, 0], ['waki', 1, 26, 0, 0], ['seki', 7, 27, 1.6, 0]] },
    sea2: { cards: ['panok', 'archer', 'cannon'], heroes: ['yi', 'eo'], need: 6, hp: 2, boss: 2.9, spawns: [['seki', 6, 1, 1.6, 0], ['kobaya', 8, 12.5, 0.8, 0], ['atake', 2, 16, 3, 0], ['seki', 4, 18, 1.3, 0], ['todo', 1, 25.5, 0, 0], ['kobaya', 18, 26, 0.5, 0]] },
    sea3: { cards: ['panok', 'archer', 'cannon'], heroes: ['yi', 'eo', 'na'], need: 7, hp: 1.35, boss: 1.8, spawns: [['seki', 8, 1, 1.4, 'x'], ['kobaya', 12, 14, 0.7, 'x'], ['atake', 4, 16, 1.5, 'x'], ['kuki', 1, 25, 0, 0], ['seki', 8, 26, 1.3, 'x'], ['kobaya', 6, 29, 0.8, 'x']] },
    land1: { cards: ['foot', 'archer', 'cannon'], heroes: ['gwak'], need: 9, hp: 3.2, boss: 3.5, spawns: [['spear', 10, 1, 1.1, 0], ['armor', 3, 14, 2.5, 0], ['runner', 10, 14, 0.6, 0], ['gunner', 4, 16, 1.4, 0], ['spear', 8, 16, 0.9, 0], ['kuroda', 1, 26, 0, 0], ['armor', 3, 27, 1.8, 0]] },
    land2: { cards: ['foot', 'archer', 'cannon', 'bomb'], heroes: ['gwak', 'gwon'], need: 10, hp: 2.55, boss: 1.8, spawns: [['spear', 14, 1, 0.8, 0], ['gunner', 5, 15, 1.5, 0], ['armor', 6, 15, 1.8, 0], ['runner', 21, 30, 0.45, 0], ['kato', 1, 27.5, 0, 0], ['spear', 12, 28, 0.7, 0], ['armor', 3, 30, 1.5, 0]] },
    land3: { cards: ['foot', 'archer', 'cannon', 'bomb'], heroes: ['gwak', 'gwon', 'samyeong'], need: 12, hp: 2.6, boss: 2.4, spawns: [['spear', 16, 1, 0.7, 'x'], ['gunner', 6, 15, 1.3, 'x'], ['runner', 20, 15, 0.45, 'x'], ['armor', 8, 15, 1.4, 'x'], ['hide', 1, 28, 0, 0], ['spear', 14, 29, 0.6, 'x']] }
  }
};

function makePath(pts) {
  const seg = []; let len = 0;
  for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i], l = Math.hypot(bx - ax, bz - az); seg.push({ ax, az, dx: (bx - ax) / l, dz: (bz - az) / l, from: len, l }); len += l; }
  const at = d => { d = Math.max(0, Math.min(len, d)); let s = seg[0]; for (const k of seg) if (d >= k.from) s = k; const u = d - s.from; return [s.ax + s.dx * u, s.az + s.dz * u]; };
  const nearest = (x, z) => { let b = 0, bd = 1e9; for (const s of seg) { const u = Math.max(0, Math.min(s.l, (x - s.ax) * s.dx + (z - s.az) * s.dz)), q = Math.hypot(s.ax + s.dx * u - x, s.az + s.dz * u - z); if (q < bd - 1e-9) { bd = q; b = s.from + u; } } return [b, bd]; };
  return { len, at, nearest };
}
const rng = seed => { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// 분신 셋이 설 자리: 적이 가장 많이 모인 곳의 조금 앞
function k_spots(g, c, d) {
  c.spots = []; const al = g.en.filter(e => !e.dead && !e.d.boss);
  for (let i = 0; i < d.n; i++) { let best = 0, sp = null; for (const e of al) { const l = g.paths[e.lane], p = l.at(Math.min(l.len - 3, e.d0 + e.d.speed * d.from + 0.8)), q = { x: p[0], z: p[1] }; if (c.spots.some(o => near(o, q) < d.r)) continue; const n = al.filter(o => near(o, e) <= d.r).length + e.d0 / l.len; if (n > best) { best = n; sp = q; } }
    if (!sp) { const l = g.paths[i % g.paths.length], p = l.at(l.len * (0.42 + i * 0.14)); sp = { x: p[0], z: p[1] }; } c.spots.push(sp); }
}

class Game {
  // 한 판의 전투 상태와 출현 순서를 준비한다.
  constructor(cfg, maps, id, seed = 1, opt = {}) {
    this.c = cfg; this.id = id; this.S = cfg.stages[id]; this.map = maps[id]; this.opt = opt; this.R = rng(seed * 7919 + 13); for (let i = 0; i < 3; i++) this.R();
    this.sea = this.map.ch === 'sea'; this.paths = this.map.lanes.map(makePath);
    this.slots = this.map.slots.map(s => {
      let lane = 0, d = 0, bd = 1e9; this.paths.forEach((p, i) => { const [a, b] = p.nearest(s.x, s.z); if (b < bd - 0.01) { bd = b; d = a; lane = i; } });
      const [rx, rz] = this.paths[lane].at(d), hold = this.paths.map(p => { const [a, b] = p.nearest(rx, rz); return b < 0.5 ? a : null; });
      return { ...s, u: null, rx, rz, hold };
    });
    this.hero = { x: this.map.hero[0], z: this.map.hero[1], cd: 0, n: 0 };
    this.t = 0; const again = Math.min(cfg.retry.max, opt.again || 0); this.food = cfg.food.start; this.free = again * cfg.retry.free; this.heart = cfg.heart; this.kills = 0; this.fire = 0; this.fireK = 0; this.haste = 0; this.drumAt = 2;
    this.en = []; this.bombs = []; this.casts = []; this.fx = []; this.ease = cfg.retry.hp ** again; this.uid = 0; this.nCast = 0; this.over = null;
    this.log = { dmg: {}, use: {}, slot: {}, cast: {}, cut: 0, tele: 0, drum: 0, waste: 0, leak: 0 };
    this.q = []; for (const [f, n, s, g, l] of this.S.spawns) for (let k = 0; k < n; k++) this.q.push({ t: s + k * g, id: f, lane: l === 'x' ? k % this.paths.length : l }); this.q.sort((a, b) => a.t - b.t);
    this.total = this.q.length; this.mix = false;
  }
  get done() { return this.over !== null; }
  get stars() { return this.over === 'win' ? 3 - this.c.stars.findIndex(h => this.heart >= h) : 0; }
  get boss() { return this.en.find(e => e.d.boss && !e.dead); }
  get alarm() { return this.en.find(e => (e.pre > 0 || e.fan) && !e.dead); }    // 지금 북을 치면 끊을 수 있는 대장
  open(id) { return this.S.cards.includes(id) && !(this.opt.ban || []).includes(id); }
  cost(id) { return this.free > 0 ? 0 : this.c.units[id].cost; }
  can(id, s) { return this.open(id) && this.c.units[id].k.includes(s.k) && (!s.u || (s.u.id === id && s.u.lv < 3)); }
  // 배치나 교체 뒤 쉬는 보병까지 세어 협동 보너스를 갱신한다.
  place(id, s) {
    const d = this.c.units[id], w = this.cost(id); if (this.done || !this.can(id, s) || this.food < w) return false;
    this.food -= w; if (this.free > 0) this.free--; this.log.use[id] = (this.log.use[id] || 0) + 1; this.log.slot[s.id] = (this.log.slot[s.id] || 0) + 1;
    if (s.u) { s.u.lv++; s.u.max = (d.hp || 0) * this.c.level[s.u.lv - 1]; s.u.hp = s.u.max; s.u.down = 0; }
    else s.u = { id, d, lv: 1, cd: 0.4, n: 0, hp: d.hp || 0, max: d.hp || 0, down: 0, stun: 0, turtle: 0 };
    this.fx.push({ k: 'place', s, id });
    const active = this.id !== 'sea1' && new Set(this.slots.filter(q => q.u).map(q => q.u.id)).size >= this.c.mix.kinds;
    if (active && !this.mix) this.fx.push({ k: 'mix' });
    this.mix = active;
    return true;
  }
  swap(id, s) {                                                               // 다른 카드로 바꾸기: 쓴 군량의 절반을 돌려받는다
    const d = this.c.units[id]; if (this.done || !s.u || s.u.id === id || !this.open(id) || !d.k.includes(s.k)) return false;
    const back = Math.floor(s.u.d.cost * s.u.lv / 2); if (this.food + back < this.cost(id)) return false; this.food = Math.min(this.c.food.cap, this.food + back); s.u = null; return this.place(id, s);
  }
  drum() {
    if (this.done) return false; const b = this.alarm, gold = this.t >= this.drumAt; if (!b && !gold) return false;
    if (b) { b.pre = 0; if (b.fan) { b.fan = null; for (const q of this.en) q.gold = 0; } b.fail = this.c.boss.fail; b.cuts = (b.cuts || 0) + 1; b.sk = this.c.boss.every; this.log.cut++; this.fx.push({ k: 'cut', e: b }); }
    if (gold) { this.haste = this.t + this.c.drum.dur; this.drumAt = this.t + this.c.drum.every; for (const s of this.slots) if (s.u) s.u.stun = 0; }
    this.log.drum++; this.fx.push({ k: 'drum', gold, cut: !!b }); return true;
  }
  ready(h) { const H = this.S.heroes; return !this.done && this.fire >= 1 && H.includes(h) && (this.nCast > 0 || h === H[H.length - 1]) && !this.casts.some(c => c.h === h && !c.off); } // 첫 불꽃은 새로 온 장수 것
  cast(h) {
    if (!this.ready(h)) return false; this.nCast++;
    const d = this.c.heroes[h], c = { h, d, t: 0, hit: new Set(), n: 0 }, alive = this.en.filter(e => !e.dead); this.fire--;
    if (h === 'yi') { const w = this.paths.map((p, i) => alive.reduce((s, e) => s + (e.lane === i ? 1 + e.d0 / p.len : 0), 0)); c.lane = w.indexOf(Math.max(...w)); }
    if (h === 'gwak') { k_spots(this, c, d); }
    if (h === 'eo') { let best = -1, b = null; for (const e of alive) { const k = alive.filter(q => near(q, e) <= d.r).length + e.d0 / this.paths[e.lane].len; if (k > best) { best = k; b = e; } } c.x = b ? b.x : 0; c.z = b ? b.z : 0; }
    this.casts.push(c); this.log.cast[h] = (this.log.cast[h] || 0) + 1; this.fx.push({ k: 'cast', c }); return true;
  }
  hit(e, v, type, by) {
    if (e.dead) return 0; if (e.gold > 0) { this.fx.push({ k: 'ting', e }); return 0; }
    const m = (type === 'raw' ? 1 : ((e.d.res || {})[type] ?? 1)) * (e.grab ? this.c.grab : 1) * (e.ice > 0 ? this.c.heroes.samyeong.mult : 1) * (e.fail > 0 ? this.c.boss.failDmg : 1) * (e.iron > 0 ? this.c.bossSkill.iron.take : 1);
    const r = Math.min(e.hp, v * m); this.log.dmg[by] = (this.log.dmg[by] || 0) + r; e.hp -= v * m; e.flash = 0.12;
    if (e.iron > 0) { if (by === 'cannon') { e.plates--; this.fx.push({ k: 'plate', e }); if (e.plates <= 0) e.iron = 0; } else if (by !== 'eo') this.fx.push({ k: 'ting', e }); }
    if (e.hp <= 0) { e.dead = true; this.kills++; this.fx.push({ k: e.d.boss ? 'bossdown' : 'poof', x: e.x, z: e.z, e }); if (!e.extra && this.fire < this.c.fire.max && ++this.fireK >= this.S.need) { this.fireK = 0; this.fire++; this.fx.push({ k: 'fire' }); } }
    return r;
  }
  push(e, n) { e.d0 = Math.max(0, e.d0 - n * (e.d.boss ? this.c.bossPush : 1)); }
  spawn(id, lane, d0 = 0, extra) { const d = this.c.foes[id], p = this.paths[lane].at(d0), mh = d.hp * (d.boss ? this.S.boss : this.S.hp) * this.ease * (this.opt.hp || 1); const e = { uid: ++this.uid, id, d, lane, hp: mh, max: mh, d0, x: p[0], z: p[1], look: 0, flash: 0, pre: 0, fail: 0, ice: 0, gold: 0, iron: 0, dash: 0, daze: 0, sk: d.boss ? this.c.boss.first : 0, extra }; this.en.push(e); this.fx.push({ k: 'spawn', e }); return e; }

  bossSkill(e) {
    const k = e.d.skill, B = this.c.bossSkill[k], on = this.slots.filter(s => s.u && !(s.u.down > 0)); this.fx.push({ k: 'boss', e, id: e.id });
    if (k === 'dash') for (const q of this.en) q.dash = B.dur;
    if (k === 'mochi') on.filter(s => near(s, e) <= B.reach && !(s.u.turtle > 0)).sort((a, b) => near(a, e) - near(b, e)).slice(0, B.n).forEach(s => { s.u.stun = B.dur; s.u.why = 'mochi'; });
    if (k === 'iron') { e.iron = B.dur; e.plates = B.plates; }
    if (k === 'horn') { e.horn = B.time; e.from = e.d0; }
    if (k === 'tiger') { e.tiger = e.d0; e.tv = (this.paths[e.lane].len - e.d0) / B.time; }
    if (k === 'fan') { for (const q of this.en) q.gold = B.dur; e.fan = { t: 0, n: 0 }; }
  }

  // 전투를 한 걸음 진행하고 부대 공격에 북과 협동 효과를 함께 적용한다.
  step(dt) {
    if (this.done) return; const c = this.c; this.t += dt;
    if (this.food < c.food.cap) this.food = Math.min(c.food.cap, this.food + c.food.perSec * dt); else this.log.waste += c.food.perSec * dt;
    if (this.S.waitFirst && !this.go) { if (this.slots.some(s => s.u)) this.go = true; else this.wait = (this.wait || 0) + dt; }   // 첫 스테이지는 카드를 하나 놓아야 적이 출발한다
    while (this.q.length && this.q[0].t <= this.t - (this.wait || 0)) { const s = this.q.shift(); this.spawn(s.id, s.lane); }
    const H = this.t < this.haste ? 1 + c.drum.haste : 1, slow = this.heart <= c.helpHeart ? c.helpSlow : 1;

    // 조선 장수 스킬
    for (const k of this.casts) {
      k.t += dt; if (k.off) continue; const d = k.d, u = k.t - d.pre; if (u < 0) continue;   // 효과가 끝난 스킬은 이펙트 시간만 흐른다
      if (d.sweep) { const f = 1 - u / d.sweep; for (const e of this.en) if (!e.dead && !k.hit.has(e.uid) && (k.lane === undefined || e.lane === k.lane || e.d0 / this.paths[e.lane].len > 0.72) && e.d0 / this.paths[e.lane].len >= f) { k.hit.add(e.uid); this.hit(e, d.dmg, 'raw', k.h); if (!e.dead) { this.push(e, d.push); if (d.daze && !e.d.boss) e.daze = d.daze; } } if (f <= 0) k.off = true; }
      else if (k.h === 'eo') { if (u <= d.time) for (const e of this.en) { if (e.dead) continue; const g = Math.hypot(e.x - k.x, e.z - k.z); if (g > d.r) continue; if (!e.d.boss) { const [cd] = this.paths[e.lane].nearest(k.x, k.z); e.d0 += Math.sign(cd - e.d0) * Math.min(Math.abs(cd - e.d0), d.pull * dt); e.whirl = 0.1; } else e.whirl = 0.1; this.hit(e, d.dps * dt, 'raw', 'eo'); } else k.off = true; }
      else if (k.h === 'gwak') { if (k.t < d.from) continue; if (k.t <= d.to) { for (const e of this.en) { if (e.dead) continue; const s = k.spots.find(s => near(s, e) <= d.r); if (!s) continue; if (e.d.boss) { e.whirl = 0.1; continue; } const [cd, off] = this.paths[e.lane].nearest(s.x, s.z); if (off < 2) e.d0 += Math.sign(cd - e.d0) * Math.min(Math.abs(cd - e.d0), 1.2 * dt); e.daze = 0.1; e.charm = 0.15; } } else { for (const e of this.en) if (!e.dead && k.spots.some(s => near(s, e) <= d.r)) this.hit(e, d.dmg, 'raw', 'gwak'); k.off = true; } }
      else if (k.h === 'na') { this.heart = Math.min(c.heart, this.heart + d.heal); for (const s of this.slots) if (s.u && s.u.id === 'panok') { s.u.turtle = d.time; s.u.stun = 0; } k.off = true; this.fx.push({ k: 'heal' }); }
      else if (k.h === 'gwon') { while (k.n < d.volleys && u >= k.n * d.gap) { k.n++; for (const e of this.en) if (!e.dead) this.hit(e, d.dmg, 'raw', 'gwon'); } if (k.n >= d.volleys) k.off = true; }
      else if (k.h === 'samyeong') { for (const e of this.en) if (!e.dead) e.ice = d.time * (e.d.boss ? 0.6 : 1); k.off = true; }
    }
    this.casts = this.casts.filter(k => k.t < k.d.dur);

    // 적
    for (const s of this.slots) if (s.u) s.u.held = 0;
    for (const e of [...this.en]) {
      if (e.dead) continue; if (e.flash > 0) e.flash -= dt; if (e.gold > 0) e.gold -= dt; if (e.iron > 0) e.iron -= dt; if (e.walk > 0) e.walk -= dt; if (e.charm > 0) e.charm -= dt; e.grab = false; e.stop = false;
      const P = this.paths[e.lane]; let v = e.d.speed * slow;
      if (e.ice > 0) { e.ice -= dt; e.stop = true; if (e.ice <= 0) this.hit(e, c.heroes.samyeong.shatter, 'raw', 'samyeong'); continue; }
      if (e.fail > 0) { e.fail -= dt; e.stop = true; if (e.d.skill === 'tiger') this.push(e, (e.cuts > 1 ? 0.4 : 2.2) * dt / c.bossPush);   // 호랑이에게 쫓겨 물러난다. 처음 끊겼을 때만 멀리 달아난다
        const p = P.at(e.d0); e.x = p[0]; e.z = p[1]; continue; }
      if (e.d.boss) {
        if (e.pre > 0) { e.pre -= dt; e.stop = true; if (e.pre <= 0) { e.sk = c.boss.every; this.bossSkill(e); } else continue; }
        else if (!(e.horn > 0) && e.d0 > 3) { e.sk -= dt; if (e.sk <= 0) { e.pre = c.boss.pre; this.log.tele++; this.fx.push({ k: 'alarm', e }); continue; } }
        if (e.horn > 0) { const B = c.bossSkill.horn; e.horn -= dt; e.d0 = Math.min(P.len, e.d0 + B.len / B.time * dt); const p = P.at(e.d0); e.x = p[0]; e.z = p[1]; for (const s of this.slots) if (s.u) { if (s.u.d.hold && Math.hypot(s.rx - e.x, s.rz - e.z) < 1 && !(s.u.down > 0)) { s.u.hp = 0; } else if (!s.u.d.hold && s.k !== 'high' && near(s, e) < B.wide && s.u.stun <= 0) { s.u.stun = B.dur; s.u.why = 'horn'; } } continue; }
        if (e.fan) { const B = c.bossSkill.fan; e.fan.t += dt; e.stop = true; while (e.fan && e.fan.n < B.n && e.fan.t >= e.fan.n * B.gap) { const s = this.spawn(B.foe, this.paths.length > 1 ? e.fan.n % 2 : 0, Math.max(0, e.d0 - 1 + (e.fan.n % 3) * 0.7), true); s.gold = Math.max(0.1, e.gold); this.fx.push({ k: 'pop', e: s }); e.fan.n++; } if (e.fan.n >= B.n) e.fan = null; continue; }
        if (e.tiger !== undefined) { const B = c.bossSkill.tiger; e.tiger += e.tv * dt; const p = P.at(e.tiger), q = { x: p[0], z: p[1] }; for (const s of this.slots) if (s.u && s.u.stun <= 0 && (e.tn || 0) < B.n && near(s, q) < B.wide && !(s.u.roar > this.t)) { s.u.stun = B.dur; s.u.why = 'tiger'; s.u.roar = this.t + 4; e.tn = (e.tn || 0) + 1; } if (e.tiger >= P.len) { e.tiger = undefined; e.tn = 0; } }
      }
      if (e.daze > 0) { e.daze -= dt; e.stop = true; const p = P.at(e.d0); e.x = p[0]; e.z = p[1]; continue; }
      if (e.look > 0) { e.look -= dt; e.stop = true; const p = P.at(e.d0); e.x = p[0]; e.z = p[1]; continue; }
      if (e.dash > 0) { e.dash -= dt; v *= c.bossSkill.dash.mult; }
      if (e.whirl > 0) { e.whirl -= dt; v *= e.d.boss ? 0.4 : 0; }
      if (this.map.fast) for (const [l, a, b] of this.map.fast) if (l === e.lane && e.d0 >= a && e.d0 <= b) v *= 1.6;
      if (!this.sea) for (const s of this.slots) {
        const u = s.u, r = s.hold[e.lane]; if (!u || !u.d.hold || u.down > 0 || r === null) continue; const gap = r - e.d0;
        if (gap >= -0.3 && gap <= 0.7 && u.held < u.d.hold) { u.held++; e.stop = true; e.grab = true; u.hp -= e.d.atk * dt; u.hurt = 2; break; }
        if (e.d.reach && !(e.walk > 0) && gap > 0.7 && gap <= e.d.reach) { e.stop = true; u.hp -= e.d.atk * dt; u.hurt = 2; e.shoot = (e.shoot || 0) + dt; if (e.shoot >= e.d.volley) { e.shoot = 0; e.walk = 2; } break; }
      }
      else for (const s of this.slots) if (s.u?.d.cling && !(s.u.stun > 0) && near(s, e) <= s.u.d.cling) { v *= e.d.boss ? 1 - (1 - s.u.d.clingSlow) * 0.5 : s.u.d.clingSlow; e.cling = 0.2; break; }
      if (!e.stop) e.d0 += v * dt; const p = P.at(e.d0); e.x = p[0]; e.z = p[1];
      if (e.d0 >= P.len) { e.dead = e.gone = true; this.heart -= e.d.heart; this.log.leak += e.d.heart; this.fx.push({ k: 'leak', e }); }
    }

    // 비격진천뢰
    for (const b of this.bombs) { b.fuse -= dt; if (b.fuse <= 0) { b.done = true; this.fx.push({ k: 'boom', x: b.x, z: b.z, r: b.r }); for (const e of this.en) if (near(e, b) <= b.r) this.hit(e, b.dmg, 'blast', 'bomb'); } }
    this.bombs = this.bombs.filter(b => !b.done);

    // 조선군
    const prog = e => e.d0 / this.paths[e.lane].len, seaSlots = this.slots.filter(s => s.k === 'sea'); this.wing = seaSlots.length >= 3 && seaSlots.every(s => s.u); // 학익진: 바다 자리 셋을 다 채우면
    for (const s of this.slots) {
      const u = s.u; if (!u) continue; const d = u.d, tur = u.turtle > 0, m = c.level[u.lv - 1] * (tur ? c.heroes.na.mult : 1); if (tur) u.turtle -= dt;
      if (u.stun > 0) { u.stun -= dt; continue; }
      if (d.hold) { if (u.hp <= 0 && u.down <= 0) { u.down = d.back; this.fx.push({ k: 'rest', s }); } if (u.down > 0) { u.down -= dt; if (u.down <= 0) u.hp = u.max; continue; } if (u.hurt > 0) u.hurt -= dt; else u.hp = Math.min(u.max, u.hp + 14 * dt); }
      u.cd -= dt * H * (this.mix ? 1 + c.mix.haste : 1) * (this.wing && u.id === 'panok' ? 1.15 : 1); if (u.cd > 0) continue;
      const o = d.hold ? { x: s.rx, z: s.rz } : s, R = (d.range + (tur ? c.heroes.na.range : 0)) * (s.k === 'high' ? c.high : 1);
      const can = this.en.filter(e => !e.dead && near(e, o) <= R); if (!can.length) { u.cd = 0; continue; }
      u.cd = d.every; u.n++; let tg = can.reduce((a, b) => prog(b) > prog(a) ? b : a);
      if (d.fuse) {
        let best = -1; for (const e of can) { const k = can.filter(q => near(q, e) <= d.splash).length + prog(e); if (k > best) { best = k; tg = e; } }
        this.bombs.push({ x: tg.x, z: tg.z, r: d.splash, dmg: d.dmg * m, fuse: d.fuse });
        let k = d.lureMax; for (const e of this.en) if (k > 0 && !e.dead && !e.d.boss && !e.d.rush && !e.fooled && near(e, tg) <= d.lure) { k--; e.fooled = true; e.look = d.fuse; if (e.lane === tg.lane) e.d0 += (tg.d0 - e.d0) * 0.6; }
        this.fx.push({ k: 'lob', s, x: tg.x, z: tg.z }); continue;
      }
      this.fx.push({ k: 'shot', s, id: u.id, o: [o.x, o.z], x: tg.x, z: tg.z, sp: d.nth && u.n % d.nth === 0, tur });
      if (d.line) {                                                             // 대장군전: 곧게 날아가 최대 셋을 꿰뚫는다
        const L = Math.hypot(tg.x - o.x, tg.z - o.z) || 1, vx = (tg.x - o.x) / L, vz = (tg.z - o.z) / L;
        this.en.filter(e => !e.dead).map(e => ({ e, a: (e.x - o.x) * vx + (e.z - o.z) * vz, b: Math.abs((e.x - o.x) * vz - (e.z - o.z) * vx) })).filter(q => q.a > 0 && q.a <= R + 1.5 && q.b <= d.lineW).sort((p, q) => (p.e === tg ? -1 : q.e === tg ? 1 : p.a - q.a)).slice(0, d.line.length).forEach((q, i) => { this.hit(q.e, d.dmg * m * d.line[i], d.type, u.id); if (!q.e.dead) q.e.d0 = Math.max(0, q.e.d0 - d.knock * (q.e.d.boss ? 0.15 : 1)); });
        continue;
      }
      if (d.nth && u.n % d.nth === 0) { this.hit(tg, d.dmg * m * d.nthMult, 'pierce', u.id); continue; }   // 편전: 갑옷도 뚫는다
      this.hit(tg, d.dmg * m, d.type, u.id);
      if (d.splash) for (const e of this.en) if (e !== tg && !e.dead && near(e, tg) <= d.splash) this.hit(e, d.dmg * m * 0.6, d.type, u.id);
    }
    // 성문 앞 장수
    const h = this.hero; h.cd -= dt * H; if (h.cd <= 0) { const can = this.en.filter(e => !e.dead && near(e, h) <= c.hero.range); if (can.length) { const tg = can.reduce((a, b) => prog(b) > prog(a) ? b : a); h.cd = c.hero.every; this.hit(tg, c.hero.dmg, 'raw', 'hero'); this.fx.push({ k: 'hero', x: tg.x, z: tg.z }); } }

    this.en = this.en.filter(e => !e.dead);
    if (this.heart <= 0) { this.heart = 0; this.over = 'lose'; this.fx.push({ k: 'lose' }); }
    else if (!this.q.length && !this.en.length) { this.over = 'win'; this.fx.push({ k: 'win', stars: this.stars }); }
  }
}

// ---------- 손님 흉내 (밸런스 시험과 자동 재생에 쓴다) ----------
const pick = (R, a) => a[Math.floor(R() * a.length)];
const cover = (g, id, s) => { const d = g.c.units[id], R = d.range * (s.k === 'high' ? g.c.high : 1); if (d.hold) return 3 + (s.hold.filter(x => x !== null).length - 1) * 3; let n = 0; for (const p of g.paths) for (let k = 0; k < p.len; k += 0.5) { const q = p.at(k); if (Math.hypot(q[0] - s.x, q[1] - s.z) <= R) n += 0.5; } return n; };
const react = (p, slow) => { let seen = null, at = 0; return (g) => { const b = g.alarm; if (!b) { seen = null; return; } if (seen !== b.sk + b.uid) { seen = b.sk + b.uid; at = g.R() < p ? slow + g.R() * 0.5 : 9; } if (g.c.boss.pre - b.pre >= at) g.drum(); }; };
const Bots = {
  // 아이: 아무 카드나 아무 자리에 놓는다. 북은 가끔, 대장의 "!"에는 열에 셋쯤 반응한다
  kid: () => { let want = null, n = 0, wait = 0.8, dr = 0; const cut = react(0.3, 0.6); return (g, dt) => {
    cut(g); if (g.fire >= 1 && g.en.length && g.R() < dt * 0.35) g.cast(pick(g.R, g.S.heroes.filter(h => g.ready(h)))); 
    dr -= dt; if (dr <= 0) { dr = 1; if (g.t >= g.drumAt && g.R() < 0.18) g.drum(); }
    wait -= dt; if (wait > 0) return; const ids = g.S.cards.filter(i => g.open(i)); if (!ids.length) return;
    if (!want || n-- < 0) { want = pick(g.R, ids); n = 5; } const f = g.slots.filter(s => g.can(want, s));
    if (!f.length) { const o = g.slots.filter(s => s.u && s.u.id !== want && s.u.lv < 3 && g.c.units[want].k.includes(s.k)); if (o.length && g.R() < 0.5) g.swap(want, pick(g.R, o)); want = null; wait = 0.6; return; }
    if (g.food >= g.cost(want)) { g.place(want, pick(g.R, f)); want = null; } wait = 1 + g.R() * 1.8; }; },
  // 보통: 아직 없는 카드를 먼저 놓고, 좋은 자리를 대충 안다. "!"에는 열에 여섯 반응한다
  normal: () => Bots.human()(),
  // o.cut 끊을 확률, o.cards 쓸 카드, o.skill 스킬 사용, o.spot 좋은 자리를 고를 확률
  human: (o = {}) => () => { let want = null, n = 0, wait = 0.6; const cut = react(o.cut ?? 0.6, 0.45), spot = o.spot ?? 0.5; return (g, dt) => {
    cut(g); if (o.skill !== false && g.fire >= 1 && (g.en.length >= 4 || (g.boss && g.boss.d0 > 8) || g.heart <= 6) && g.R() < dt * 1.5) { const hs = g.S.heroes.filter(h => g.ready(h)).filter((h, i, a) => a.length === 1 || h !== 'na' || g.slots.filter(s => s.u?.id === 'panok').length >= 2 || g.heart <= 7); if (hs.length) g.cast(pick(g.R, hs)); }
    if (g.t >= g.drumAt && g.en.length >= 3 && g.R() < dt * 1.2) g.drum();
    wait -= dt; if (wait > 0) return; const ids = (o.cards || g.S.cards).filter(i => g.open(i)); if (!ids.length) return;
    if (!want || n-- < 0) { const cnt = i => g.slots.filter(s => s.u?.id === i).length, ok = ids.filter(i => g.slots.some(s => g.can(i, s))), fresh = ok.filter(i => !cnt(i)); want = pick(g.R, fresh.length && g.R() < 0.7 ? fresh : ok.length ? ok : ids); n = 8; }
    const f = g.slots.filter(s => g.can(want, s)); if (!f.length) { want = null; wait = 0.4; return; }
    if (g.food >= g.cost(want)) { const e = f.filter(s => !s.u), a = e.length && g.R() < 0.7 ? e : f; g.place(want, g.R() < Math.abs(spot) ? a.reduce((x, y) => (spot < 0 ? -1 : 1) * (cover(g, want, y) - cover(g, want, x)) > 0 ? y : x) : pick(g.R, a)); want = null; } wait = 0.7 + g.R() * 0.9; }; },
  // 규칙대로 고르는 손님. cards 쓸 카드, spot 'best'|'worst'|'random' 자리 고르기, cut 끊기 확률, skill 스킬 사용 여부
  rule: (o = {}) => () => { let wait = 0, plan = null; const cut = react(o.cut ?? 1, 0.3); return (g, dt) => {
    cut(g); if (o.skill !== false && g.fire >= 1) { const b = g.boss, n = g.en.length, sea = g.sea, pan = g.slots.filter(s => s.u?.id === 'panok' && s.u.lv > 1).length; let h = null; if (n >= 5 || (b && b.d0 > 10) || g.en.some(e => e.d0 > g.paths[e.lane].len * 0.72)) h = sea ? (g.S.heroes.includes('na') && pan >= 2 && b ? 'na' : g.S.heroes.includes('eo') && n >= 5 && !b ? 'eo' : 'yi') : (g.S.heroes.includes('samyeong') && b && b.d0 > 12 ? 'samyeong' : g.S.heroes.includes('gwon') && n >= 6 ? 'gwon' : 'gwak'); if (h) g.cast(g.ready(h) ? h : g.S.heroes[g.S.heroes.length - 1]); }
    if (g.t >= g.drumAt && g.en.length >= 3 && !(g.boss && g.boss.sk < 1.2)) g.drum(); wait -= dt; if (wait > 0) return; wait = 0.25;
    if (!plan) { const ids = (o.cards || g.S.cards).filter(i => g.open(i)); let best = null, bv = -1e9; for (const id of ids) for (const s of g.slots) { if (!g.can(id, s)) continue; const d = g.c.units[id], cv = cover(g, id, s), lv = s.u ? s.u.lv : 0, gain = g.c.level[lv] - (lv ? g.c.level[lv - 1] : 0), same = g.slots.filter(q => q.u?.id === id).length; const dps = d.hold ? 26 : d.fuse ? d.dmg / d.every * 2.4 : d.line ? d.dmg / d.every * 1.5 : d.splash ? d.dmg / d.every * 1.5 : d.dmg / d.every * 1.1; const q = o.spot === 'worst' ? 1 / (1 + cv) * 30 : o.spot === 'random' ? 6 + g.R() * 6 : cv; let v = dps * gain * q / d.cost * (o.cards ? 1 : 1 / (1 + same * 0.35)) * (d.hold && same ? 0.5 : 1); if (d.cling && !same) v *= 1.5; if (v > bv) { bv = v; best = [id, s]; } } plan = best; if (!plan) return; }
    if (!g.can(plan[0], plan[1])) { plan = null; return; } if (g.food >= g.cost(plan[0])) { g.place(plan[0], plan[1]); plan = null; } }; },
  idle: () => () => { }
};
function run(cfg, maps, id, bot, seed, opt) { const g = new Game(cfg, maps, id, seed, opt), b = bot(); while (!g.done && g.t < 150) { g.step(0.05); if (g.done) break; g.fx.length = 0; b(g, 0.05); } if (!g.done) g.over = 'lose'; return g; }
if (typeof module !== 'undefined') module.exports = { CFG, Game, Bots, run, makePath, cover };
