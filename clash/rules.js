'use strict';
// 맞붙기 규칙 계산. 오른쪽 성에서 나온 조선군과 왼쪽 진영에서 나온 일본군이 넓은 싸움터에서 부딪힌다. 화면과 나뉘어 있어 컴퓨터로 따로 돌려 볼 수 있다.
// x는 왼쪽(적 진영)에서 오른쪽(우리 성)으로, z는 뒤(-)에서 앞(+)으로 커진다. 조선군은 side -1, 일본군은 side +1 쪽으로 걷는다.
const CLASH = (() => {
  const XL = -12.6, XR = 11.6, Z0 = 0.8, ZA = -5, ZB = 6.4, { abs, min, max, hypot, sign, floor, round } = Math;
  const C = {
    food: { start: 7, cap: [14, 18, 24], low: 5, slow: 0.63 },                                              // 군량은 적을 물리쳐야 생긴다. 바닥나면 카드 한 장 값(low)까지만 천천히 찬다
    gun: { every: 18, push: 3, dmg: [50, 85, 130] },                                                      // 큰북이 가득 차면 성의 대포가 쾅. 모든 적을 민다
    boss: { first: 5.5, every: 9, mult: 2, fail: 3, guard: 0.35, duel: 11 }, army: 12,                    // duel: 가위바위보가 다시 벌어지기까지 걸리는 시간
    // 싸우는 도중에 군량으로 강화한다. 병사, 장수 스킬(가지 셋), 성. 일본군도 모은 군량으로 plan 차례대로 강화한다
    grow: { unit: [1, 1.4, 1.95], hit: [1, 1.3, 1.7], skill: [1, 1.35, 1.8], cool: [1, 0.9, 0.8], unitCost: [8, 14], nodeCost: [6, 10], fortCost: [10, 18], fort: [1, 1.5, 2.2], shot: [1, 1.35, 1.8], hard: [0.84, 0.95, 1.06] },
    foe: { unit: [1, 1.25, 1.53], food: [1, 1.5, 2], unitCost: [6, 11], fortCost: [8, 14], bossCost: [9, 15], fort: [1, 1.1, 1.22], income: 0.46, loot: 0.42, hard: [0.75, 1, 1.3] },
    // 성의 공격. a는 1단계, b는 2단계, c는 3단계부터. hit: 쏜 뒤 맞기까지, gap: 여러 자리에 차례로 떨어지는 간격
    fort: {
      '-1': { a: { id: 'arrow', name: '성벽 궁수', every: 3.2, range: 8.5, n: 1, r: 1.2, dmg: 26, hit: 0.45, type: 'fort' }, b: { id: 'cannon', name: '성 화포', every: 8, range: 15, n: 1, r: 2.4, dmg: 78, hit: 0.55, type: 'fort', push: 0.8 }, c: { id: 'rocket', name: '신기전', every: 13, range: 26, n: 7, r: 1.7, dmg: 44, hit: 0.8, gap: 0.09, need: 3, type: 'fort' } },
      1: { a: { id: 'gun', name: '조총 망루', every: 3.4, range: 8.5, n: 1, r: 1, dmg: 24, hit: 0.15, type: 'foe' }, b: { id: 'mortar', name: '큰 통 대포', every: 9, range: 15, n: 1, r: 2.4, dmg: 66, hit: 1.1, type: 'foe', push: 0.8 }, c: { id: 'fire', name: '불화살', every: 14, range: 26, n: 4, r: 1.9, dmg: 46, hit: 1.3, gap: 0.18, need: 3, type: 'foe', burn: 1 } }
    },
    units: {
      foot: { name: '보병', job: '앞에서 막기', cost: 3, cool: 2.6, hp: 390, dmg: 24, every: 0.9, range: 0.9, speed: 1.9, kb: 3, type: 'melee', wall: 1, fig: [[0, 0], [0.6, -1.05], [0.65, 1]] },
      archer: { name: '궁수', job: '멀리서 쏘기', cost: 4, cool: 3.4, hp: 140, dmg: 27, every: 1, range: 6.2, speed: 1.75, kb: 2, type: 'arrow', nth: 4, fig: [[0, -0.75], [0.5, 0.75]] },
      cannon: { name: '화포', job: '갑옷 꿰뚫기', cost: 5, cool: 5.5, hp: 140, dmg: 88, every: 2.8, range: 8.2, speed: 1.2, kb: 1, type: 'heavy', line: [1, 0.6, 0.4] },
      bomb: { name: '비격진천뢰', job: '뭉친 적 날리기', cost: 5, cool: 5.5, hp: 125, dmg: 82, every: 4.4, range: 7.4, speed: 1.3, kb: 1, type: 'blast', splash: 2.5, fuse: 1.1 },
      boat: { name: '궁수 배', job: '빠른 배 쏘기', cost: 3, cool: 2.6, hp: 150, dmg: 21, every: 1, range: 6, speed: 2.1, kb: 3, type: 'arrow', nth: 4, w: 0.8 },
      panok: { name: '판옥선', job: '앞에서 막기', cost: 4, cool: 3.6, hp: 420, dmg: 22, every: 1.3, range: 3.4, speed: 1.55, kb: 2, type: 'cannon', splash: 1.4, wall: 1, w: 1.2 },
      gunboat: { name: '화포 배', job: '큰 배 꿰뚫기', cost: 5, cool: 5.5, hp: 170, dmg: 88, every: 2.8, range: 8.2, speed: 1.3, kb: 1, type: 'heavy', line: [1, 0.6, 0.4], w: 0.9 },
      bombboat: { name: '진천뢰 배', job: '뭉친 적 날리기', cost: 5, cool: 5.5, hp: 160, dmg: 82, every: 4.4, range: 7.4, speed: 1.4, kb: 1, type: 'blast', splash: 2.5, fuse: 1.1, w: 0.9 }
    },
    fence: { name: '목책', hp: 300, dmg: 0, every: 9, range: 0, speed: 0, kb: 1, type: 'none', w: 0.5 },
    // 장수: 저마다 따로 부른다. 쓰러지면 back초 뒤에 다시 부를 수 있다. 스킬 두 개는 cool초가 차면 알아서 쓴다. need는 쓸 만한 때인지 보는 적의 수
    heroes: {
      yi: { name: '이순신', cost: 10, hp: 900, dmg: 62, every: 1.1, range: 3, speed: 1.5, type: 'slash', reach: 4.4, half: 1.7, back: 22, w: 1, sk: [{ id: 'yi1', name: '학익진', cool: 13, first: 3, need: 2, pre: 0.7, dur: 2.6, dmg: 72, r: 1.9 }, { id: 'yi', name: '거북선 돌격', cool: 26, first: 9, need: 3, pre: 0.55, dur: 2.8, dmg: 210, half: 2.4 }] },
      eo: { name: '어영담', cost: 8, hp: 720, dmg: 46, every: 1.05, range: 3, speed: 1.6, type: 'slash', reach: 4.2, half: 2, push: 0.5, back: 20, w: 1, sk: [{ id: 'eo1', name: '밀물', cool: 13, first: 3, need: 3, pre: 0.45, dur: 1.9, dmg: 40, reach: 10 }, { id: 'eo', name: '물길 소용돌이', cool: 25, first: 9, need: 4, pre: 0.5, dur: 3.9, dmg: 46, r: 4, time: 2.7 }] },
      na: { name: '나대용', cost: 8, hp: 860, dmg: 74, every: 1.45, range: 1.7, speed: 1.5, type: 'slam', r: 2.3, back: 20, w: 1, sk: [{ id: 'na1', name: '뚝딱 수리', cool: 13, first: 5, need: 0, pre: 0.5, dur: 1.8, heal: 0.34, shield: 4 }, { id: 'na', name: '뚝딱! 거북선 변신', cool: 26, first: 8, need: 2, pre: 0.6, dur: 2.4, time: 8, mult: 2.2 }] },
      gwak: { name: '곽재우', cost: 9, hp: 820, dmg: 54, every: 0.9, range: 1.9, speed: 2.3, type: 'slash', reach: 3.4, half: 1.8, back: 20, w: 1, sk: [{ id: 'gwak1', name: '붉은 돌진', cool: 11, first: 2.5, need: 2, pre: 0.25, dur: 1.5, dmg: 95, reach: 9.5, half: 1.8 }, { id: 'gwak', name: '붉은 옷 분신', cool: 25, first: 9, need: 4, pre: 0.6, dur: 5.2, dmg: 150, r: 3.2, n: 3, from: 1.3, to: 4.6 }] },
      gwon: { name: '권율', cost: 9, hp: 640, dmg: 40, every: 1.5, range: 7.6, speed: 1.35, type: 'rocket', r: 1.3, back: 22, w: 1, sk: [{ id: 'gwon1', name: '목책 세우기', cool: 15, first: 3, need: 2, pre: 0.5, dur: 1.5, time: 9 }, { id: 'gwon', name: '신기전 소나기', cool: 26, first: 9, need: 4, pre: 1.3, dur: 3, dmg: 52, n: 3, gap: 0.45 }] },
      samyeong: { name: '사명대사', cost: 9, hp: 780, dmg: 50, every: 1.2, range: 2.6, speed: 1.45, type: 'slash', reach: 3.8, half: 2.1, chill: 1.6, back: 22, w: 1, sk: [{ id: 'samyeong1', name: '염주 굴리기', cool: 13, first: 3, need: 3, pre: 0.4, dur: 2.2, dmg: 58, reach: 10.5 }, { id: 'samyeong', name: '얼음 글씨', cool: 27, first: 9, need: 4, pre: 0.7, dur: 4.9, time: 3.4, dmg: 125 }] }
    },
    // res: 무기마다 통하는 정도. best: 가장 잘 통하는 카드(다음 적 미리 보기에 뜬다)
    foes: {
      kobaya: { name: '작은 배', hp: 150, dmg: 17, every: 0.9, range: 0.9, speed: 2.3, kb: 2, w: 0.8, food: 1, best: 'boat', res: { arrow: 3.2, cannon: 0.12, heavy: 0.087, blast: 0.21 } },
      seki: { name: '싸움배', hp: 390, dmg: 29, every: 1.3, range: 3, speed: 1.6, kb: 2, w: 1, food: 3, shot: 1, best: 'panok', res: { arrow: 0.14, cannon: 3.6, heavy: 0.24, blast: 0.21 } },
      atake: { name: '큰 배', hp: 1350, dmg: 70, every: 2.1, range: 3.6, speed: 0.95, kb: 2, w: 1.6, food: 8, shot: 1, splash: 1.7, best: 'gunboat', res: { arrow: 0.035, heavy: 3.9, cannon: 0.07, blast: 0.1 } },
      teppo: { name: '조총 배', hp: 330, dmg: 34, every: 3.1, range: 6.4, speed: 1.3, kb: 2, w: 1, food: 3, type: 'volley', aim: 0.6, best: 'bombboat', res: { arrow: 0.16, cannon: 0.12, heavy: 0.21, blast: 4.1 } },
      horoku: { name: '불단지 배', hp: 260, dmg: 50, every: 4.2, range: 6.8, speed: 1.35, kb: 2, w: 0.9, food: 3, type: 'pot', fly: 0.9, splash: 2.4, best: 'boat', res: { arrow: 3.3, cannon: 0.16, heavy: 0.24, blast: 0.19 } },
      spear: { name: '창병', hp: 240, dmg: 19, every: 0.9, range: 1.1, speed: 1.6, kb: 2, food: 1, best: 'archer', res: { arrow: 2.5, melee: 0.48, heavy: 0.32, blast: 1.4 } },
      runner: { name: '칼잡이', hp: 170, dmg: 25, every: 0.7, range: 0.7, speed: 3, kb: 1, food: 1, best: 'foot', res: { arrow: 0.32, melee: 3.8, heavy: 0.2, blast: 0.36 } },
      jochong: { name: '조총병', hp: 280, dmg: 32, every: 3.1, range: 6, speed: 1.35, kb: 2, food: 3, type: 'volley', aim: 0.6, fig: [[0.35, -1, 'jochong'], [0.75, 0, 'jochongK'], [0.35, 1, 'jochong']], best: 'bomb', res: { arrow: 0.36, melee: 0.48, heavy: 0.48, blast: 3.9 } },
      ozutsu: { name: '대통병', hp: 330, dmg: 62, every: 4.4, range: 7.4, speed: 1.15, kb: 2, food: 4, type: 'shell', fly: 0.7, splash: 2.3, best: 'archer', res: { arrow: 2.6, melee: 1.4, heavy: 1.7, blast: 0.36 } },
      armor: { name: '갑옷 무사', hp: 1000, dmg: 44, every: 1.4, range: 1, speed: 1.05, kb: 2, food: 8, best: 'cannon', res: { arrow: 0.08, melee: 0.24, heavy: 3.9, blast: 0.24 } },
      waki: { name: '와키자카', boss: 1, hp: 5200, dmg: 66, every: 1.7, range: 3.2, speed: 1.1, kb: 3, w: 1.7, food: 16, shot: 1, splash: 1.6, res: { arrow: 0.5, blast: 0.6 }, skills: ['dash', 'rain'], need: ['panok', 2], say: '판옥선 두 척이 막았다!' },
      kuroda: { name: '구로다', boss: 1, hp: 4600, dmg: 64, every: 1.5, range: 1.4, speed: 1.15, kb: 3, w: 1, food: 16, splash: 1.5, res: { arrow: 0.5, melee: 0.6, blast: 0.6 }, skills: ['horn', 'quake'], need: ['foot', 2], say: '보병 두 겹에 막혔다!' }
    },
    boss2: { rain: { name: '불화살 비', pre: 1.6, dur: 3.4, gap: 0.35, n: 3, r: 2.6, dmg: 92 }, quake: { name: '땅 가르기', pre: 1.3, dur: 2.6, run: 0.45, len: 12, half: 2.9, dmg: 105 } },
    // waves: [시각, 적, 몇 명]. loop: 그 뒤로 되풀이
    stages: {
      sea1: { name: '해 뜨는 포구', cards: ['boat', 'panok', 'gunboat', 'bombboat'], heroes: ['yi', 'eo', 'na'], boss: 'waki', keep: 'keep', camp: 'fort', plan: ['kobaya', 'teppo', 'fort', 'seki', 'boss', 'horoku', 'atake', 'teppo', 'kobaya', 'fort', 'seki', 'boss', 'horoku', 'atake'], base: 3400, castle: 1000, bossAt: 0.7, bossT: 46, waves: [[2, 'kobaya', 4], [9, 'seki', 2], [15, 'kobaya', 6], [21, 'teppo', 2], [27, 'atake', 1], [33, 'horoku', 2], [36, 'kobaya', 5], [42, 'seki', 3]], loop: [49, 7.5, [[['atake', 1], ['kobaya', 3]], [['teppo', 3], ['seki', 1]], [['kobaya', 6], ['horoku', 2]], [['seki', 3], ['teppo', 1]]]] },
      land1: { name: '대나무 고개', cards: ['foot', 'archer', 'cannon', 'bomb'], heroes: ['gwak', 'gwon', 'samyeong'], boss: 'kuroda', keep: 'keep', camp: 'camp', plan: ['spear', 'jochong', 'fort', 'runner', 'boss', 'ozutsu', 'armor', 'jochong', 'spear', 'fort', 'runner', 'boss', 'ozutsu', 'armor'], base: 3150, castle: 1000, bossAt: 0.7, bossT: 46, waves: [[2, 'spear', 4], [9, 'runner', 5], [15, 'spear', 6], [21, 'jochong', 2], [27, 'armor', 1], [33, 'ozutsu', 2], [36, 'runner', 6], [42, 'spear', 6]], loop: [49, 7.5, [[['armor', 1], ['spear', 3]], [['jochong', 3], ['runner', 2]], [['runner', 6], ['ozutsu', 2]], [['spear', 6], ['jochong', 1]]]] }
    }
  };
  const SK = {}; for (const h in C.heroes) C.heroes[h].sk.forEach((s, i) => { SK[s.id] = { ...s, h, i }; });
  const rng = seed => { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const ROW = [0.8, -3, 4.6, -1.1, 6.2, -4.8, 2.7], fresh = o => ({ unit: {}, hero: {}, foe: {}, fort: 1, foeFort: 1, hard: 2, help: 0, ...o });

  class Fight {
    constructor(id, seed = 1, own) {
      own = { ...fresh(own), unit: { ...own?.unit }, hero: { ...own?.hero }, foe: { ...own?.foe } }; const hard = (own.hard || 2) - 1;
      this.id = id; this.own = own; this.S = { ...C.stages[id], plan: [...C.stages[id].plan], spawns: [] }; this.c = CFG; this.K = C; this.R = rng(seed * 7919); this.t = 0; this.n = 0; this.fx = []; this.slots = []; this.men = []; this.en = []; this.bombs = []; this.casts = []; this.later = []; this.fires = []; this.haste = -9;
      this.food = C.food.start; this.gun = 0.3; this.cool = {}; this.baseMax = this.base = this.S.base * C.foe.fort[own.foeFort - 1]; this.castleMax = this.castle = this.S.castle * C.grow.fort[own.fort - 1]; this.q = this.S.waves.map(w => [...w]); this.next = this.S.loop[0]; this.round = 0; this.boss = null; this.over = null; this.row = [0, 0]; this.combo = 0; this.lastCast = -99; this.gap = 0; this.power = C.grow.hard[hard] * (1 - 0.05 * min(2, own.help || 0));
      this.foeFood = 0; this.income = C.foe.hard[hard]; this.plan = 0; this.duel = null; this.lastDuel = -99; this.forts = { '-1': { a: 1, b: 2, c: 3 }, 1: { a: 1, b: 2, c: 3 } };
      this.hs = {}; for (const h of this.S.heroes) this.hs[h] = { u: null, cool: 0 }; this.log = { cut: 0, skill: 0, clash: 0, won: 0, up: 0, foeUp: 0, got: 0, sent: {}, cast: {} };
    }
    get cap() { return C.food.cap[this.own.fort - 1]; } get army() { return this.men.reduce((n, u) => n + (C.units[u.id] ? 1 : 0), 0); }
    unitLv(id) { return this.own.unit[id] || 1; } heroLv(h) { return this.own.hero[h] || [1, 1, 1]; }
    form(h) { const n = this.heroLv(h).reduce((a, b) => a + b - 1, 0); return n >= 5 ? 3 : n >= 2 ? 2 : 1; }   // 배운 칸이 늘면 장수의 모습도 바뀐다
    add(side, id, x, z) {
      const hero = C.heroes[id], d = side < 0 ? C.units[id] || hero || C.fence : C.foes[id], i = side < 0 ? 0 : 1, lv = side < 0 ? hero ? this.form(id) : C.units[id] ? this.unitLv(id) : 1 : this.own.foe[id] || 1, k = side < 0 ? hero ? 1 + (lv - 1) * 0.35 : C.grow.unit[lv - 1] : this.power * C.foe.unit[lv - 1];
      if (z === undefined) z = d.boss ? Z0 : ROW[this.row[i]++ % ROW.length] + (this.R() - 0.5) * 0.7;
      const u = { uid: ++this.n, side, id, d, x, z, lane: 0, d0: x - XL, hp: d.hp * k, max: d.hp * k, k, cd: 0.15 + this.R() * 0.3, left: d.kb || 1, lv, down: 0, stun: 0, turtle: 0, kb: 0, born: this.t, shot: -9, hits: 0, flash: 0, slow: 0, shield: 0, ice: 0, aim: 0 };
      if (d.boss) { u.sk = u.sk0 = C.boss.first; u.pre = 0; u.fail = 0; u.turn = 0; u.skill = d.skills[0]; } if (hero) { u.hero = hero; u.hl = this.heroLv(id); u.sk = hero.sk.map(s => s.first); } (side < 0 ? this.men : this.en).push(u); return u;
    }
    // ---------- 손님이 하는 일: 병사 내보내기, 강화하기, 북, 장수 부르기. 장수 스킬은 알아서 나간다
    can(id) { return !this.over && this.food >= C.units[id].cost && !(this.cool[id] > 0) && this.army < C.army; }
    send(id) { if (!this.can(id)) return false; this.food -= C.units[id].cost; this.cool[id] = C.units[id].cool; const e = this.add(-1, id, XR); this.log.sent[id] = (this.log.sent[id] || 0) + 1; this.fx.push({ k: 'send', e }); return true; }
    // 강화: 이미 나가 있는 병사도 그 자리에서 바뀐다
    evolve(u, lv, k) { const f = k / u.k; u.lv0 = u.lv; u.lvAt = this.t + 0.4; u.lv = lv; u.k = k; u.hp = min(u.max * f, u.hp * f + u.max * f * 0.25); u.max *= f; this.fx.push({ k: 'evolve', e: u, lv }); }
    unitCost(id) { return C.grow.unitCost[this.unitLv(id) - 1]; } nodeCost(h, i) { return C.grow.nodeCost[this.heroLv(h)[i] - 1]; } get fortCost() { return C.grow.fortCost[this.own.fort - 1]; }
    pay(c) { if (this.over || c === undefined || this.food < c) return false; this.food -= c; this.log.up++; return true; }
    growUnit(id) { if (!this.pay(this.unitCost(id))) return false; const lv = this.own.unit[id] = this.unitLv(id) + 1; this.fx.push({ k: 'unitup', id, lv }); for (const m of this.men) if (m.id === id && !m.dead) this.evolve(m, lv, C.grow.unit[lv - 1]); return true; }
    learn(h, i) { if (!this.pay(this.nodeCost(h, i))) return false; const l = [...this.heroLv(h)]; l[i]++; this.own.hero[h] = l; const u = this.hs[h].u, f = this.form(h); this.fx.push({ k: 'learn', id: h, i, lv: l[i] }); if (u) { u.hl = l; if (f !== u.lv) this.evolve(u, f, 1 + (f - 1) * 0.35); } return true; }
    growFort() { if (!this.pay(this.fortCost)) return false; const a = this.castleMax, lv = ++this.own.fort; this.castleMax = this.S.castle * C.grow.fort[lv - 1]; this.castle = min(this.castleMax, this.castle + this.castleMax - a + this.castleMax * 0.2); this.forts[-1][lv > 2 ? 'c' : 'b'] = 1.5; this.fx.push({ k: 'fortup', side: -1, lv }); return true; }
    // 일본군도 모은 군량으로 차례대로 강화한다. 우리 병사가 쓰러질수록 더 빨리 강해진다
    foeGrow(dt) {
      this.foeFood += C.foe.income * this.income * dt; const P = this.S.plan; if (this.plan >= P.length) return; let id = P[this.plan]; if (id === 'boss') { if (!this.boss) { const j = P.findIndex((q, i) => i > this.plan && q !== 'boss'); if (this.came) { this.plan++; return; } if (j < 0) return; [P[this.plan], P[j]] = [P[j], P[this.plan]]; id = P[this.plan]; } }
      const F = this.own.foe, fort = id === 'fort', real = id === 'boss' ? this.S.boss : id, lv = fort ? this.own.foeFort : F[real] || 1, cost = (fort ? C.foe.fortCost : id === 'boss' ? C.foe.bossCost : C.foe.unitCost)[lv - 1]; if (cost === undefined) { this.plan++; return; } if (this.foeFood < cost) return;
      this.foeFood -= cost; this.plan++; this.log.foeUp++; if (fort) { const a = this.baseMax; this.own.foeFort++; this.baseMax = this.S.base * C.foe.fort[lv]; this.base += this.baseMax - a; this.forts[1][lv > 1 ? 'c' : 'b'] = 2.5; this.fx.push({ k: 'fortup', side: 1, lv: lv + 1 }); return; }
      F[real] = lv + 1; this.fx.push({ k: 'foeup', id: real, lv: lv + 1 }); for (const e of this.en) if (e.id === real && !e.dead) this.evolve(e, lv + 1, this.power * C.foe.unit[lv]);
    }
    fire() { if (this.over || this.gun < 1) return false; const lv = this.own.fort; this.gun = 0; this.fx.push({ k: 'gun', lv }); for (const e of this.en) { this.hurt(e, C.gun.dmg[lv - 1], 'gun'); if (e.dead) continue; this.knock(e, C.gun.push * (0.7 + 0.5 * (e.x - XL) / (XR - XL)), 0.6); if (lv > 1 && !e.d.boss) e.stun = max(e.stun, 0.8); if (lv > 2) e.burn = { t: 2, dps: 30 }; } return true; }
    canHero(h) { const s = this.hs[h]; return !this.over && !!s && !s.u && !(s.cool > 0) && this.food >= C.heroes[h].cost; }
    call(h) { if (!this.canHero(h)) return false; this.food -= C.heroes[h].cost; const u = this.add(-1, h, XR, [Z0, -3.2, 4.8][this.S.heroes.indexOf(h)]); u.wait = 0.5; u.safe = 1.2; this.hs[h].u = u; this.log.sent[h] = (this.log.sent[h] || 0) + 1; this.fx.push({ k: 'hero', e: u }); return true; }
    // 다음에 오는 적: 화면 위에 미리 보여 준다
    get ahead() { const w = this.q[0]; if (w) return { t: w[0] - this.t, id: w[1], n: w[2] }; const L = this.S.loop, r = L[2][this.round % L[2].length]; return { t: this.next - this.t, id: r[0][0], n: r[0][1] }; }

    // ---------- 맞고 밀리기
    hurt(f, dmg, type) {
      if (f.dead || f.safe > 0) return; const k = f.d.res?.[type] ?? 1; f.hp -= dmg * k * (f.fail > 0 ? C.boss.mult : 1) * (f.ice > 0 ? 1.4 : 1) * (f.shield > 0 ? 0.5 : 1); f.flash = 0.15; if (k < 0.5) this.fx.push({ k: 'ting', e: f });
      if (f.hp <= 0) { f.dead = true; if (f.side > 0) { const n = round(f.d.food * C.foe.food[f.lv - 1]); this.food = min(this.cap, this.food + n); this.log.got += n; this.fx.push({ k: 'grain', e: f, n }); } else if (f.id !== 'fence') this.foeFood += (f.d.cost || 0) * C.foe.loot * this.income; if (f.hero) { const s = this.hs[f.id]; s.u = null; s.cool = f.hero.back; } this.fx.push({ k: f.d.boss ? 'bossdown' : 'poof', e: f }); if (f.d.boss) { this.boss = null; for (const c of this.casts) if (c.e === f) c.off = 1; } return; }
      while (f.left > 1 && f.hp < f.max * (f.left - 1) / f.d.kb) { f.left--; if (!(f.pre > 0) && !(f.fail > 0) && !(f.horn > 0)) this.knock(f, 1.5, 0.42); }
    }
    knock(f, len, time) { if (f.id === 'fence' || f.turtle > 0) return; if (f.d.boss) { if (f.pre > 0 || f.horn > 0 || f.fail > 0) return; len *= 0.4; } if (f.hero) len *= 0.4; f.kb = f.kbt = time; f.kv = len / time; f.aim = 0; }
    hitBase(side, dmg) { if (side < 0) this.base = max(this.came && !this.boss ? 0 : this.baseMax * C.boss.guard, this.base - dmg); else this.castle = max(0, this.castle - dmg); this.fx.push({ k: 'base', side }); }
    // 성이 알아서 쏜다. 단계가 오르면 무기가 하나씩 늘고 더 아프다
    fortFire(side, dt) {
      const lv = side < 0 ? this.own.fort : this.own.foeFort, F = this.forts[side], foes = side < 0 ? this.en : this.men, wall = side < 0 ? XR + 1 : XL - 0.6, k = side < 0 ? C.grow.shot[lv - 1] : C.grow.shot[lv - 1] * this.power;
      ['a', 'b', 'c'].forEach((w, i) => {
        if (i >= lv) return; F[w] -= dt; if (F[w] > 0) return; const d = C.fort[side][w], l = foes.filter(e => !e.dead && e.id !== 'fence' && abs(e.x - wall) <= d.range); if (l.length < (d.need || 1)) { F[w] = 0.4; return; } F[w] = d.every;
        let spots; if (w === 'a') { const e = l.reduce((a, b) => abs(b.x - wall) < abs(a.x - wall) ? b : a); spots = [{ x: e.x, z: e.z, e }]; } else { const m = l.map(e => ({ x: e.x + (e.stop ? 0 : e.side * e.d.speed * min(0.7, d.hit) * 0.6), z: e.z, n: l.filter(q => hypot(q.x - e.x, q.z - e.z) < d.r).length })).sort((a, b) => b.n - a.n), o = []; for (const q of m) if (o.length < d.n && !o.some(p => hypot(p.x - q.x, p.z - q.z) < d.r * 0.9)) o.push(q); spots = o; while (w === 'c' && side < 0 && spots.length < d.n) { const q = m[floor(this.R() * m.length)]; spots.push({ x: q.x + (this.R() - 0.5) * 4, z: cl(q.z + (this.R() - 0.5) * 4, ZA, ZB) }); } }
        this.fx.push({ k: 'fort', side, w, id: d.id, lv, spots: spots.map(q => ({ x: q.x, z: q.z, r: d.r })) }); spots.forEach((q, j) => this.later.push({ t: this.t + d.hit + (d.gap || 0) * j, f: () => { if (q.e) { if (!q.e.dead) this.hurt(q.e, d.dmg * k, d.type); } else this.area(foes, q.x, q.z, d.r, d.dmg * k, d.type, d.push || 0); if (d.burn) this.fires.push({ x: q.x, z: q.z, r: d.r * 0.8, left: 2.2, max: 2.2, dps: 13 * this.power }); } }));
      });
    }
    // 둥근 자리에 있는 적 모두에게
    area(foes, x, z, r, dmg, type, push = 0) { let n = 0; for (const e of foes) if (!e.dead && hypot(e.x - x, (e.z - z) * 0.85) <= r + (e.d.w || 0.45) * 0.5) { this.hurt(e, dmg, type); n++; if (push && !e.dead) this.knock(e, push, 0.35); } return n; }

    attack(u, f, foes) {
      const d = u.d, s = u.side; u.shot = this.t; u.n3 = u.hits % 3; u.hits++; const T = u.turtle > 0, tx = f ? f.x : s < 0 ? XL - 0.6 : XR + 1.4, tz = f ? f.z : u.z, type = d.type || 'foe'; let dmg = d.dmg * (u.hero ? C.grow.hit[u.hl[0] - 1] : u.k) * (T ? SK.na.mult : 1); u.cd = d.every / (u.dash > 0 ? 1.6 : 1) * (u.slow > 0 ? 1.4 : 1);
      if (u.hero) return this.swing(u, f, foes, tx, tz, dmg);
      if (type === 'blast') { const n = u.lv > 2 ? 3 : 1; for (let i = 0; i < n; i++) { const X = f ? min(XR - 1, f.x + (f.stop ? 0 : f.d.speed * d.fuse * 0.7)) + [0, -1.7, 0.6][i] : tx, Z = tz + [0, 1.5, -1.9][i]; this.bombs.push({ x: X, z: Z, fuse: d.fuse + i * 0.12, d: { ...d, dmg: dmg / (n > 1 ? 2 : 1), splash: d.splash * (1 + (u.lv - 1) * 0.1) } }); this.fx.push({ k: 'lob', e: u, x: X, z: Z }); } return; }
      if (type === 'shell' || type === 'pot') { const x = f ? f.x - s * 0.2 : tx; this.fx.push({ k: type, e: u, x, z: tz, t: d.fly, r: d.splash * (1 + (u.lv - 1) * 0.12) }); const R = d.splash * (1 + (u.lv - 1) * 0.12); this.later.push({ t: this.t + d.fly, f: () => { this.fx.push({ k: 'blast', kind: type, x, z: tz, r: R }); this.area(this.men, x, tz, R, dmg, 'foe', 0.8); if (type === 'pot') this.fires.push({ x, z: tz, r: R * 0.8, left: 3, max: 3, dps: 16 * u.k }); if (x > XR - d.splash) this.hitBase(1, dmg * 0.6); } }); return; }
      if (type === 'volley') { this.fx.push({ k: 'volley', e: u, x: tx, z: tz }); if (!f) return this.hitBase(s, dmg * 2); const q = foes.filter(e => !e.dead && this.along(u, tx, tz, e, d.range + 3, 1)).sort((a, b) => (a.x - b.x) * s).slice(0, 3 + u.lv); q.forEach((e, i) => this.hurt(e, dmg * [2, 1.5, 1.2, 1, 0.9, 0.8][i], 'foe')); return; }
      const sp = d.nth && u.hits % (d.nth - (u.lv > 1 ? 1 : 0)) === 0; if (sp) dmg *= 2; this.fx.push({ k: 'shot', e: u, x: tx, z: tz, sp, f });
      if (!f) { this.hitBase(s, dmg); return; }
      if (type === 'heavy') { const l = foes.filter(e => !e.dead && this.along(u, tx, tz, e, d.range + 2.2 + u.lv * 0.6, 1.1)).sort((a, b) => (a.x - b.x) * s); [...d.line, ...(u.lv > 1 ? [0.35] : []), ...(u.lv > 2 ? [0.35] : [])].forEach((k, i) => { if (l[i]) this.hurt(l[i], dmg * k, type); }); return; }
      this.hurt(f, dmg, sp ? 'pierce' : type); if (u.lv > 2 && type === 'arrow') f.burn = { t: 2, dps: d.dmg * 0.5 }; if (d.splash) for (const e of foes) if (e !== f && !e.dead && hypot(e.x - f.x, e.z - f.z) <= d.splash * (1 + (u.lv - 1) * 0.2)) this.hurt(e, dmg * 0.6, type);
    }
    // 쏜 곳에서 겨눈 곳으로 그은 줄 가까이에 있나
    along(u, tx, tz, e, len, half) { const dx = tx - u.x, dz = tz - u.z, l = hypot(dx, dz) || 1, a = ((e.x - u.x) * dx + (e.z - u.z) * dz) / l, b = abs((e.x - u.x) * dz - (e.z - u.z) * dx) / l; return a > -0.5 && a <= len && b <= half + (e.d.w || 0.45) * 0.5; }
    // 장수의 기본 공격: 세 번이 한 묶음이고 세 번째가 가장 크다
    swing(u, f, foes, tx, tz, dmg) {
      const h = u.hero, big = u.n3 === 2, lv = u.hl[0], grow = 1 + (lv - 1) * 0.2; dmg *= big ? 1.9 : 1; this.fx.push({ k: 'swing', e: u, x: tx, z: tz, n: u.n3, lv });
      if (!f) { this.hitBase(-1, dmg); if (h.type !== 'rocket') return; }
      if (h.type === 'slash') { const reach = h.reach * grow * (big ? 1.3 : 1), half = h.half * (big ? 1.25 : 1); for (const e of foes) { const a = u.x - e.x; if (e.dead || a < -1.2 || a > reach + (e.d.w || 0.45) || abs(e.z - tz) > half + 0.3) continue; this.hurt(e, dmg, 'hero'); if (e.dead) continue; if (h.chill) e.slow = h.chill; if (big || h.push) this.knock(e, big ? 1.1 : h.push, 0.3); } }
      else if (h.type === 'slam') { const r = h.r * grow * (big ? 1.3 : 1), x = u.x - 1.7; for (const e of foes) if (!e.dead && hypot(e.x - x, (e.z - tz) * 0.8) <= r + (e.d.w || 0.45)) { this.hurt(e, dmg, 'hero'); if (!e.dead && big) { e.stun = max(e.stun, e.d.boss ? 0.3 : 1); } } }
      else { const l = foes.filter(e => !e.dead && u.x - e.x > -1.5 && u.x - e.x < h.range + 2).sort((a, b) => hypot(a.x - tx, a.z - tz) - hypot(b.x - tx, b.z - tz)), n = (big ? 5 : 3) + lv - 1, q = []; for (let i = 0; i < n; i++) { const e = l[i % max(1, min(l.length, 4))]; q.push([e ? e.x : tx, e ? e.z : tz + (i - 1) * 1.4]); } this.later.push({ t: this.t + 0.3, f: () => { for (const [x, z] of q) this.area(this.en, x, z, h.r * grow, dmg / (big ? 2.6 : 2), 'hero'); } }); }
    }

    // ---------- 장수 스킬: 쿨타임이 차고 쓸 만한 때가 되면 저절로 나간다
    ready(u, i) { // 지금 쓰면 좋은가
      const s = u.hero.sk[i], b = this.boss, near = (len, half = 99) => this.en.filter(e => !e.dead && u.x - e.x > -1.5 && u.x - e.x < len && abs(e.z - u.z) < half).length + (b && abs(b.x - u.x) < len ? 2 : 0); if (u.sk[i] > 0) return false;
      if (s.id === 'na1') return this.men.filter(m => m.hp < m.max * 0.72).length >= 2 || u.hp < u.max * 0.5; if (s.id === 'na') return near(11) >= s.need && this.men.some(m => m.id === 'panok' && !(m.turtle > 0));
      if (s.id === 'gwon1') return near(9) >= s.need && !this.men.some(m => m.id === 'fence'); if (s.id === 'gwak1') return near(8, 2.6) >= s.need; return near(i ? 13 : 9.5) >= s.need;
    }
    think(u, dt) {
      const slow = u.stun > 0 || u.ice > 0; for (let i = 0; i < 2; i++) if (u.sk[i] > 0 && !slow) u.sk[i] -= dt; if (slow || u.kb > 0 || u.wait > 0 || u.busy > 0 || this.gap > 0) return; const b = this.boss;
      if (this.ready(u, 1) && !(b && b.pre <= 0 && b.fail <= 0 && b.sk < 5)) return this.cast(u, 1); if (this.ready(u, 0)) this.cast(u, 0);   // 대장이 곧 스킬을 쓸 것 같으면 필살기를 아껴 맞대결을 노린다
    }
    cast(u, i, clash) {
      const s = u.hero.sk[i], lv = u.hl[i + 1]; u.sk[i] = s.cool * C.grow.cool[lv - 1]; u.busy = min(s.pre + 0.5, 1.2); this.gap = i ? 2 : 0.9; const near = this.t - this.lastCast < 3.6 && this.lastHero !== u.id; this.combo = near ? min(3, this.combo + 1) : 1; this.lastCast = this.t; this.lastHero = u.id;
      const c = { h: s.id, d: s, t: 0, lane: 0, u, lv, ult: i === 1, x: u.x, z: u.z, k: C.grow.skill[lv - 1] * (1 + (this.combo - 1) * 0.25), hit: new Set(), combo: this.combo }; this.aim(c); this.casts.push(c); this.log.cast[s.id] = (this.log.cast[s.id] || 0) + 1; this.fx.push({ k: 'cast', c, e: u, clash }); if (this.combo > 1) this.fx.push({ k: 'combo', e: u, n: this.combo }); return c;
    }
    aim(c) { // 스킬이 떨어질 자리 고르기
      const en = this.en.filter(e => !e.dead), lead = (e, t) => min(XR - 2, e.x + (e.stop || e.d.boss ? 0 : e.d.speed * t * 0.8)), u = c.u;
      if (c.h === 'yi1') { const l = en.slice().sort((a, b) => b.x - a.x), n = 8 + (c.lv - 1) * 2; c.spots = []; for (let i = 0; i < n; i++) { const e = l[i % max(1, l.length)]; c.spots.push(e ? { x: cl(lead(e, 0.75 + 0.16 * i) + (i >= l.length ? (this.R() - 0.5) * 2.6 : 0), XL + 0.5, XR - 1), z: cl(e.z + (i >= l.length ? (this.R() - 0.5) * 3 : 0), ZA - 0.6, ZB + 0.6) } : { x: u.x - 4 - this.R() * 6, z: ZA + this.R() * (ZB - ZA) }); } }
      if (c.h === 'eo') { let best = -1; for (const e of en) { const x = lead(e, 0.5), n = en.reduce((a, q) => a + (hypot(lead(q, 0.5) - x, (q.z - e.z) * 0.8) <= c.d.r ? (q.d.boss ? 3 : 1) : 0), 0); if (n > best) { best = n; c.at = { x: cl(x, XL + 3, XR - 3), z: cl(e.z, ZA + 1.5, ZB - 1.5) }; } } c.at ||= { x: u.x - 6, z: Z0 }; }
      if (c.h === 'gwak') { const l = en.filter(e => !e.d.boss).sort((a, b) => b.x - a.x), n = c.d.n + c.lv - 1; c.spots = []; for (let i = 0; i < n; i++) { const e = l[min(l.length - 1, round(i * (l.length - 1) / max(1, n - 1)))]; let x = cl(e ? lead(e, c.d.from) : u.x - 3 - i * 2, XL + 2, XR - 2), z = [0.8, -3, 4.4, -1, 2.8][i]; if (c.spots.some(q => hypot(q.x - x, q.z - z) < 2)) x -= 2; c.spots.push({ x: max(XL + 1.5, x), z }); } }
      if (c.h === 'gwon1') { const f = this.men.filter(m => m.id !== 'fence').reduce((a, m) => min(a, m.x), u.x), e = en.reduce((a, q) => max(a, q.x), XL); c.fx = cl(max(f - 1.4, min(e + 1.6, f + 1)), XL + 5, XR - 2.5); c.spots = [-4.2, -1.8, 0.7, 3.2, 5.7].map((z, i) => ({ x: c.fx + (i % 2 ? 0.35 : 0), z })); }
      if (c.h === 'samyeong1') { const l = c.lv > 2 ? [-4.4, -1.8, 0.8, 3.4, 5.9] : c.lv > 1 ? [-3.8, -0.8, 2.2, 5.2] : [-3, 0.8, 4.6]; c.rows = l; }
    }
    skill(c, dt) {
      const t0 = c.t; c.t += dt; const d = c.d, t = c.t, at = s => t0 < s && t >= s, en = this.en, dmg = (d.dmg || 0) * c.k; if (c.off) return; if (c.foe) return this.bossSkill(c, t, at);
      if (c.h === 'yi1') c.spots.forEach((s, i) => { if (at(0.75 + 0.16 * i)) { this.fx.push({ k: 'hitspot', x: s.x, z: s.z, r: d.r }); this.area(en, s.x, s.z, d.r * (1 + (c.lv - 1) * 0.12), dmg, 'hero', 0.6); if (s.x < XL + 2) this.hitBase(-1, 25); } });
      else if (c.h === 'yi') { const u = t - d.pre; if (u < 0) return; const x = c.x - (c.x - XL) * min(1, u / 1.4), half = d.half + (c.lv - 1) * 0.5; for (const e of en) if (!e.dead && !c.hit.has(e.uid) && e.x >= x - 3.4 && e.x <= c.x + 1 && abs(e.z - c.z) <= half) { c.hit.add(e.uid); this.hurt(e, dmg, 'ram'); e.burn = { t: 2, dps: 22 * c.k }; if (!e.dead) this.knock(e, 2.6, 0.5); } if (u >= 1.4) { c.off = 1; this.hitBase(-1, 110 * c.k); } }
      else if (c.h === 'eo1') { if (t < d.pre || t > 1.4) return; const x = c.x - d.reach * min(1, (t - d.pre) / 0.8); for (const e of en) if (!e.dead && !c.hit.has(e.uid) && e.x >= x - 0.4 && e.x <= c.x + 0.6) { c.hit.add(e.uid); this.hurt(e, dmg, 'hero'); if (!e.dead) this.knock(e, 3 + c.lv * 0.6, 0.55); } }
      else if (c.h === 'eo') { const u = t - d.pre; if (u < 0 || u > d.time) return; const r = d.r * (1 + (c.lv - 1) * 0.3); for (const e of en) { if (e.dead) continue; const dx = c.at.x - e.x, dz = c.at.z - e.z, l = hypot(dx, dz * 0.8); if (l > r) continue; this.hurt(e, dmg * dt, 'hero'); e.flash = min(e.flash, 0.05); if (e.dead || e.d.boss) continue; const v = 2.4 * dt / max(l, 0.4); if (l > 0.7) { e.x += dx * v; e.z += dz * v; } e.daze = 0.12; e.charm = 0; } }
      else if (c.h === 'na1') { if (at(d.pre)) for (const m of this.men) { m.hp = min(m.max, m.hp + m.max * d.heal * C.grow.skill[c.lv - 1]); m.shield = d.shield + c.lv - 1; } }
      else if (c.h === 'na') { if (at(d.pre)) for (const m of this.men) if (m.id === 'panok') { m.turtle = d.time + (c.lv - 1) * 1.5; m.tlv = c.lv; m.hp = min(m.max, m.hp + m.max * 0.3); } }
      else if (c.h === 'gwak1') { const k = t < 0.25 ? 0 : t < 0.7 ? (t - 0.25) / 0.45 : t < 0.85 ? 1 : max(0, 1 - (t - 0.85) / 0.4), x = c.x - d.reach * (1 + (c.lv - 1) * 0.1) * k, back = t > 0.8; c.u.safe = 0.2; c.u.busy = 0.1; for (const e of en) { const id = e.uid + (back ? 'b' : ''); if (e.dead || c.hit.has(id) || abs(e.x - x) > 1.6 || abs(e.z - c.z) > d.half + (c.lv - 1) * 0.3) continue; c.hit.add(id); this.hurt(e, dmg * (back ? 0.6 : 1), 'hero'); if (!e.dead) this.knock(e, 0.9, 0.3); } }
      else if (c.h === 'gwak') { if (t < d.from) return; if (t <= d.to) { for (const e of en) { if (e.dead) continue; const s = c.spots.find(q => hypot(q.x - e.x, (q.z - e.z) * 0.8) <= d.r); if (!s || e.d.boss) continue; const dx = s.x - e.x, dz = s.z - e.z, l = hypot(dx, dz) || 1; if (l > 0.9) { e.x += dx / l * 1.3 * dt; e.z += dz / l * 1.3 * dt; } e.daze = 0.1; e.charm = 0.15; } } else { c.off = 1; for (const e of en) if (!e.dead && c.spots.some(q => hypot(q.x - e.x, (q.z - e.z) * 0.8) <= d.r)) this.hurt(e, dmg, 'ram'); this.fx.push({ k: 'burst', l: c.spots }); } }
      else if (c.h === 'gwon1') { if (at(d.pre)) { for (const s of c.spots) { const f = this.add(-1, 'fence', s.x, s.z); f.hp = f.max = C.fence.hp * C.grow.skill[c.lv - 1]; f.lv = c.lv; f.life = d.time + c.lv; } } }
      else if (c.h === 'gwon') { for (let i = 0; i < d.n; i++) if (at(d.pre + i * d.gap)) for (const e of en) if (!e.dead) { this.hurt(e, dmg, 'hero'); if (!e.dead && !e.d.boss) this.knock(e, 0.35, 0.2); } }
      else if (c.h === 'samyeong1') { if (t < d.pre || t > 1.6) return; const x = c.x - d.reach * min(1, (t - d.pre) / 1.1); for (const e of en) if (!e.dead && !c.hit.has(e.uid) && e.x >= x - 0.4 && e.x <= c.x + 0.8 && c.rows.some(z => abs(z - e.z) <= 1.6)) { c.hit.add(e.uid); this.hurt(e, dmg, 'hero'); if (!e.dead) { this.knock(e, 1.2, 0.35); e.slow = 3; } } }
      else if (c.h === 'samyeong') { if (at(d.pre)) for (const e of en) if (!e.dead) { e.ice = (d.time + (c.lv - 1) * 0.4) * (e.d.boss ? 0.6 : 1); e.iceDmg = dmg; } }
    }
    // ---------- 한 명의 한 걸음
    act(u, dt) {
      const s = u.side, foes = s < 0 ? this.en : this.men, d = u.d; u.flash -= dt; for (const k of ['safe', 'slow', 'shield', 'turtle', 'busy', 'dash']) if (u[k] > 0) u[k] -= dt;
      if (u.burn) { u.burn.t -= dt; this.hurt(u, u.burn.dps * dt, 'fire'); u.flash = min(u.flash, 0.05); if (u.burn.t <= 0) u.burn = null; if (u.dead) return; } if (u.life !== undefined && (u.life -= dt) <= 0) { u.dead = true; this.fx.push({ k: 'poof', e: u }); return; } if (u.id === 'fence') { u.stop = true; return; }
      if (u.ice > 0) { u.ice -= dt; u.stop = true; if (u.ice <= 0) { this.hurt(u, u.iceDmg, 'hero'); this.fx.push({ k: 'shatter', e: u }); } return; }
      if (u.hero && !this.over) this.think(u, dt);
      if (u.kb > 0) { u.kb -= dt; u.x = cl(u.x - s * u.kv * dt, XL + 0.2, XR); u.stop = true; return; }
      if (u.wait > 0) { u.wait -= dt; u.stop = true; return; } if (u.busy > 0) { u.stop = true; return; }
      if (u.stun > 0) { u.stun -= dt; u.stop = true; u.aim = 0; return; }
      if (u.daze > 0) { u.daze -= dt; if (u.charm > 0) u.charm -= dt; u.stop = true; return; }
      if (d.boss && this.bossAct(u, dt)) return; if (d.boss && !(u.safe > 0) && this.t - this.lastDuel > C.boss.duel) { const h = this.men.find(m => m.hero && !m.dead && !m.met && this.free(m) && abs(m.x - u.x) < 3.6 && abs(m.z - u.z) < 3.6); if (h) { this.meet(u, h); return; } }
      let f = null, bd = 1e9, bn = 1e9, fa = 0; const reach = d.range + (d.w || 0.45) + (u.turtle > 0 ? 0.8 : 0); for (const e of foes) { if (e.dead) continue; const a = (e.x - u.x) * s; if (a < -1.8) continue; const q = hypot(max(0, a), (e.z - u.z) * 1.35) - (e.d.w || 0.45); if (q < bn) { bn = q; f = e; fa = a; } } if (f) bd = hypot(max(0, fa), max(0, abs(f.z - u.z) - 0.9) * 0.8) - (f.d.w || 0.45);
      const wall = s < 0 ? u.x - XL : XR - u.x, on = f && bd <= reach, atBase = !on && wall <= reach - (d.w || 0.45) * 0.5; u.stop = !!(on || atBase);
      if (u.aim > 0) { u.aim -= dt; u.stop = true; if (u.aim <= 0) this.attack(u, on ? f : null, foes); return; }
      if (u.stop) { u.cd -= dt; if (u.cd <= 0) { if (d.aim) { u.aim = d.aim; u.at = on ? [f.x, f.z] : [XR + 1.4, u.z]; u.cd = 1; } else this.attack(u, on ? f : null, foes); } }
      else { const v = d.speed * (u.dash > 0 ? 2.2 : 1) * (u.slow > 0 ? 0.55 : 1) * dt, see = f && fa < 7, dz = see ? f.z - u.z : u.home === undefined ? 0 : u.home - u.z, close = see && fa < 1; u.x += s * v * (close ? 0.15 : 1); if (abs(dz) > 0.15) u.z += sign(dz) * min(abs(dz), v * (close ? 1 : 0.55)); u.cd = max(u.cd - dt, 0.12); }
    }
    // 같은 편끼리 겹치지 않게 앞뒤로 벌려 선다
    spread(l, dt) {
      for (let i = 0; i < l.length; i++) { const a = l[i]; if (a.id === 'fence') continue; const wa = a.d.fig ? 1.35 : (a.d.w || 0.6) * 1.1; for (let j = i + 1; j < l.length; j++) { const b = l[j]; if (b.id === 'fence') continue; const r = wa + (b.d.fig ? 1.35 : (b.d.w || 0.6) * 1.1) + 0.3, dx = a.x - b.x, dz = a.z - b.z; if (abs(dx) > r || abs(dz) > r) continue; const q = hypot(dx, dz); if (q > r) continue; const v = (r - q) * 2.4 * dt, sz = dz === 0 ? (a.uid % 2 ? 1 : -1) : sign(dz), sx = sign(dx) || 1, ma = a.d.boss ? 0 : 1, mb = b.d.boss ? 0 : 1; a.z += sz * v * ma; b.z -= sz * v * mb; if (abs(dz) < 0.6) { a.x += sx * v * 0.6 * ma; b.x -= sx * v * 0.6 * mb; } } }
      for (const u of l) { u.z = cl(u.z, ZA - 0.4, ZB + 0.4); u.x = cl(u.x, XL - 0.2, XR + 0.4); }
    }
    // 대장: 스킬까지 남은 시간이 늘 보인다. 앞을 막는 카드 두 장, 또는 필살기가 찬 장수의 맞대결로 막는다
    have(e) { const [id] = e.d.need; return this.men.filter(u => !u.dead && u.id === id && u.x > e.x - 1.5 && u.x < e.x + 9).length; }
    bossAct(e, dt) {
      if (e.fail > 0) { e.fail -= dt; e.whirl = e.id === 'waki' && e.fail > 1.2 ? 1 : 0; e.stop = true; return true; }
      const B = CFG.bossSkill[e.skill]; if (e.pre > 0) { e.pre -= dt; e.stop = true; if (e.pre <= 0 && B) { if (this.have(e) >= e.d.need[1]) this.cut(e); else { this.log.skill++; this.fx.push({ k: 'boss', e }); if (e.skill === 'dash') for (const q of this.en) q.dash = B.dur; if (e.skill === 'horn') { e.horn = B.time; e.hitS = new Set(); } this.turn(e); } } else if (e.pre <= 0) this.turn(e); return true; }
      if (e.horn > 0) { e.horn -= dt; e.stop = false; e.x = min(XR - 0.5, e.x + B0.horn.len / B0.horn.time * dt); for (const u of this.men) if (!u.dead && !e.hitS.has(u.uid) && abs(u.x - e.x) < 1.6 && abs(u.z - e.z) < 2.6) { e.hitS.add(u.uid); this.hurt(u, 70 * e.k, 'foe'); if (!u.dead) { this.knock(u, 3.4, 0.5); u.stun = 1.2; } } return true; }
      e.sk -= dt; if (e.sk <= 0) {
        const h = this.t - this.lastDuel > C.boss.duel && this.men.find(u => u.hero && !u.dead && u.sk[1] <= 0 && this.free(u) && abs(u.x - e.x) < 15 && !(u.id === 'na' && !this.men.some(m => m.id === 'panok'))); if (h) { this.meet(e, h); return true; }
        const S = C.boss2[e.skill]; e.pre = S ? S.pre : CFG.boss.pre; if (S) { const c = { h: e.skill, d: S, t: 0, e, foe: true, hit: new Set(), x: e.x, z: e.z }; if (e.skill === 'rain') c.spots = this.clumps(S.n, S.r); this.casts.push(c); this.log.skill++; } this.fx.push({ k: 'alarm', e, skill: e.skill }); return true;
      } return false;
    }
    // 장수끼리 부딪치면 시간이 멈추고 가위바위보로 이기는 쪽을 정한다
    free(u) { return !(u.stun > 0) && !(u.kb > 0) && !(u.wait > 0) && !(u.busy > 0) && !(u.ice > 0); }
    meet(e, u) { this.lastDuel = this.t; this.duel = { e, u }; u.met = true; this.log.clash++; this.fx.push({ k: 'duel', e, u }); }
    judge(win) {
      const { e, u } = this.duel; this.duel = null; this.lastDuel = this.t; if (win) { this.log.won++; this.cut(e, true); this.cast(u, 1, true); return; }
      this.hurt(u, min(u.hp - 1, u.max * 0.3), 'foe'); u.left = 1; this.knock(u, 9, 0.6); u.stun = 2; u.sk[1] = max(u.sk[1], u.hero.sk[1].cool * 0.5); e.sk = 0; e.hp = min(e.max, e.hp + e.max * 0.05); this.fx.push({ k: 'lost', e, u });
    }
    turn(e) { e.turn++; e.skill = e.d.skills[e.turn % e.d.skills.length]; e.sk = e.sk0 = C.boss.every; }
    cut(e, clash) { e.pre = 0; e.fail = C.boss.fail; this.log.cut++; for (const c of this.casts) if (c.e === e) c.off = 1; this.fx.push({ k: 'cut', e, clash }); this.turn(e); e.sk += C.boss.fail; }
    clumps(n, r) { const l = this.men.filter(u => !u.dead), o = []; for (let i = 0; i < n; i++) { let best = null, bn = -1; for (const u of l) { if (o.some(q => hypot(q.x - u.x, q.z - u.z) < r * 1.3)) continue; const k = l.filter(q => hypot(q.x - u.x, q.z - u.z) <= r).length; if (k > bn) { bn = k; best = u; } } o.push(best ? { x: best.x - (best.stop ? 0 : 1.2), z: best.z, r } : { x: XR - 5 - i * 3.4, z: [Z0, -2.6, 4][i % 3], r }); } return o; }
    bossSkill(c, t, at) {
      const d = c.d, k = c.e.k; if (c.h === 'rain') c.spots.forEach((s, i) => { if (at(d.pre + i * d.gap)) { this.area(this.men, s.x, s.z, d.r, d.dmg * k, 'foe', 0.8); this.fires.push({ x: s.x, z: s.z, r: d.r * 0.7, left: 1.6, max: 1.6, dps: 14 * k, quiet: 1 }); if (s.x > XR - d.r) this.hitBase(1, 40 * k); } });
      if (c.h === 'quake' && t >= d.pre) { const x = c.x + d.len * min(1, (t - d.pre) / d.run); for (const u of this.men) if (!u.dead && !c.hit.has(u.uid) && u.x <= x + 0.4 && u.x >= c.x - 1 && abs(u.z - c.z) <= d.half) { c.hit.add(u.uid); this.hurt(u, d.dmg * k, 'foe'); if (!u.dead) { this.knock(u, 1.6, 0.45); u.stun = 0.8; } } if (t >= d.pre + d.run) c.off = 1; }
    }

    step(dt) {
      if (this.duel) { if (!this.hand) this.judge(this.R() < 0.5); return; } this.t += dt; if (this.over) { for (const c of this.casts) c.t += dt; this.casts = this.casts.filter(c => c.t < c.d.dur); return; }
      if (this.food < C.food.low) this.food = min(C.food.low, this.food + C.food.slow * dt); this.foeGrow(dt); this.fortFire(-1, dt); this.fortFire(1, dt); const g0 = this.gun; this.gun = min(1, this.gun + dt / C.gun.every); if (g0 < 1 && this.gun >= 1) this.fx.push({ k: 'full' }); for (const k in this.cool) this.cool[k] -= dt; for (const h in this.hs) if (this.hs[h].cool > 0) this.hs[h].cool -= dt; if (this.gap > 0) this.gap -= dt;
      while (this.q.length && this.q[0][0] <= this.t) { const [, id, n] = this.q.shift(); this.fx.push({ k: 'wave', id, n }); for (let i = 0; i < n; i++) this.line(id, i * 0.45); }
      if (this.t >= this.next) { const L = this.S.loop, r = L[2][this.round++ % L[2].length]; this.next += L[1]; this.fx.push({ k: 'wave', id: r[0][0], n: r[0][1] }); for (const [id, n] of r) for (let i = 0; i < n + (this.round > 4 ? 1 : 0); i++) this.line(id, i * 0.5); }
      if (!this.came && (this.base < this.baseMax * this.S.bossAt || this.t > this.S.bossT)) { this.came = true; this.boss = this.add(1, this.S.boss, XL + 0.4); this.fx.push({ k: 'bossin', e: this.boss }); this.boss.safe = 1.2; for (const u of this.men) if (u.x < XL + 11) { this.knock(u, 5.5 - (u.x - XL) * 0.25, 0.65); u.stun = 0.9; } }
      for (const w of (this.wait ||= [])) if ((w[1] -= dt) <= 0 && !w[2]) { w[2] = 1; this.add(1, w[0], XL); } this.wait = this.wait.filter(w => !w[2]); if (this.later.length) { const l = this.later.filter(q => q.t <= this.t); this.later = this.later.filter(q => q.t > this.t); for (const q of l) q.f(); }
      for (const u of this.men.slice()) if (!u.dead) this.act(u, dt); for (const u of this.en.slice()) if (!u.dead) this.act(u, dt); this.spread(this.men, dt); this.spread(this.en, dt);
      for (const b of this.bombs) { b.fuse -= dt; if (b.fuse <= 0) { this.fx.push({ k: 'boom', x: b.x, z: b.z, r: b.d.splash }); this.area(this.en, b.x, b.z, b.d.splash, b.d.dmg, 'blast', 1); if (b.x < XL + b.d.splash) this.hitBase(-1, b.d.dmg); } } this.bombs = this.bombs.filter(b => b.fuse > 0);
      for (const f of this.fires) { f.left -= dt; for (const u of this.men) if (!u.dead && hypot(u.x - f.x, u.z - f.z) <= f.r) { this.hurt(u, f.dps * dt, 'foe'); u.flash = min(u.flash, 0.05); } } this.fires = this.fires.filter(f => f.left > 0);
      for (const c of this.casts) this.skill(c, dt); this.casts = this.casts.filter(c => c.t < c.d.dur && !(c.foe && c.off && c.t < c.d.pre));
      this.men = this.men.filter(u => !u.dead); this.en = this.en.filter(u => !u.dead); for (const e of this.en) e.d0 = e.x - XL;
      if (this.base <= 0) { this.over = 'win'; this.fx.push({ k: 'end', side: 1 }); } else if (this.castle <= 0) { this.over = 'lose'; this.fx.push({ k: 'end', side: -1 }); }
      if (this.over) this.stars = this.over === 'win' ? 1 + (this.castle >= this.castleMax * 0.6) + (this.log.cut > 0) : 0;
    }
    line(id, w) { this.wait ||= []; this.wait.push([id, w]); }
  }
  const B0 = CFG.bossSkill;

  // ---------- 손님 흉내. think: 다음 적을 보고 맞는 카드를 고르고 강화도 한다. mash: 되는 대로 다 누른다
  const pick = g => advise(g).id;
  // 지금 상황에 가장 좋은 병사와 그 까닭
  const advise = g => {
    const S = g.S.cards, sea = g.id.startsWith('sea'), wall = sea ? 'panok' : 'foot', far = sea ? 'boat' : 'archer', need = {}, by = {}; for (const u of S) { need[u] = 0; by[u] = {}; } const put = (u, k, why) => { need[u] += k; by[u][why] = (by[u][why] || 0) + k; };
    for (const e of g.en) if (!e.d.boss) put(e.d.best, e.max / g.power * (e.x > 0 ? 1.4 : 1), e.id); const a = g.ahead; if (a.t < 5) put(C.foes[a.id].best, C.foes[a.id].hp * a.n * 0.8, a.id);
    const n = id => g.men.reduce((k, u) => k + (u.id === id), 0); for (const u of S) { const q = 1 + n(u) * (u === wall ? 0.9 : 1.1); need[u] /= q; for (const k in by[u]) by[u][k] /= q; } if (n(wall) < 2) put(wall, 420 + (g.boss ? 700 : 0), 'wall'); if (g.boss && g.have(g.boss) < 2 && g.boss.skill !== 'rain' && g.boss.skill !== 'quake') put(wall, 900, 'boss'); if (n(far) < 2) put(far, 260, 'far'); for (const u of S) if (g.cool[u] > 0.8) need[u] *= 0.35;   // 방금 내보내서 쉬는 카드는 뒤로 미룬다
    const id = S.slice().sort((x, y) => need[y] - need[x])[0], why = Object.keys(by[id]).sort((x, y) => by[id][y] - by[id][x])[0] || 'wall'; return { id, why };
  };
  const bot = kind => { let w = 0.5; return (g, dt) => {
    if ((w -= dt) > 0) return; w = 0.45; const S = g.S.cards, H = g.S.heroes, front = g.en.reduce((a, e) => max(a, e.x), XL), any = l => l[floor(g.R() * l.length)];
    const ups = () => [...S.filter(u => g.unitCost(u) <= g.food).map(u => () => g.growUnit(u)), ...H.flatMap(h => [0, 1, 2].filter(i => g.hs[h].u && g.nodeCost(h, i) <= g.food).map(i => () => g.learn(h, i))), ...(g.fortCost <= g.food ? [() => g.growFort()] : [])];
    if (kind === 'cheap') { g.send(S.slice().sort((a, b) => C.units[a].cost - C.units[b].cost)[0]); return; }
    if (kind === 'mash' || kind === 'mashAll') { g.fire(); const all = [...H.filter(h => g.canHero(h)).map(h => () => g.call(h)), ...S.filter(u => g.can(u)).map(u => () => g.send(u)), ...(kind === 'mashAll' ? ups() : [])]; if (all.length) any(all)(); return; }
    if (g.gun >= 1 && (front > 5 || g.en.length >= 7 || (g.boss && g.boss.x > 1))) { g.fire(); return; }
    const h = H.find(h => !g.hs[h].u && !(g.hs[h].cool > 0)); if (kind === 'learn' && g.R() > 0.75) { const all = [...S.filter(u => g.can(u)).map(u => () => g.send(u)), ...ups(), ...(h && g.canHero(h) ? [() => g.call(h)] : [])]; if (all.length) any(all)(); return; }
    const id = pick(g), men = g.men.length, calm = front < 5 && !(g.boss && g.boss.sk < 4); if (h && men >= 3 && g.t > 12) { if (g.call(h)) return; if (g.food >= C.heroes[h].cost - 4 && calm) return; }
    if (men >= 5 && calm && (g.ahead.t > 2.5 || g.food >= g.cap - 2)) { const num = u => g.men.filter(m => m.id === u).length, u = S.slice().sort((a, b) => num(b) - num(a))[0], c = g.unitCost(u); if (c !== undefined && num(u) >= 2 && g.food >= c + 1 && g.growUnit(u)) return; if (g.castle < g.castleMax * 0.6 && g.growFort()) return; if (g.food >= g.cap - 3) { const l = ups(); if (l.length) { any(l)(); return; } } }
    g.send(id);
  }; };
  // 사람처럼 한 번 누른 뒤 gap초를 쉰다
  const paced = (kind, gap) => { const b = bot(kind), key = g => JSON.stringify([g.log.sent, g.own, g.gun < 0.01]); let w = 0.5; return (g, dt) => { if ((w -= dt) > 0) return; const k = key(g); b(g, 99); w = key(g) !== k ? gap : 0.2; }; };
  const run = (id, kind, seed, own) => { const g = new Fight(id, seed, own), b = bot(kind); while (!g.over && g.t < 240) { b(g, 1 / 30); g.step(1 / 30); g.fx.length = 0; } return g; };
  return { C, SK, Fight, bot, paced, pick, advise, run, fresh, XL, XR, Z0, ZA, ZB };
})();
if (typeof module !== 'undefined') module.exports = CLASH;
