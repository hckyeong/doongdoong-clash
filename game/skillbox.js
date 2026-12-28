// 스킬 하나만 떼어 보여 주는 연습장. 진짜 규칙 계산(Game)에 유닛과 적을 미리 놓고 스킬을 쓴 뒤 원하는 시각까지 돌린다.
// 같은 시각이면 언제나 같은 장면이라, 시간 막대를 앞뒤로 끌어 볼 수 있다.
const SKILLBOX = (() => {
  const JO = ['yi', 'eo', 'na', 'gwak', 'gwon', 'samyeong'], JP = ['waki', 'todo', 'kuki', 'kuroda', 'kato', 'hide'], ST = { yi: 'sea1', eo: 'sea2', na: 'sea3', gwak: 'land1', gwon: 'land2', samyeong: 'land3', waki: 'sea1', todo: 'sea2', kuki: 'sea3', kuroda: 'land1', kato: 'land2', hide: 'land3' };
  const UNITS = { sea1: [['S1', 'panok', 1], ['S2', 'panok', 2], ['I1', 'archer', 1], ['I2', 'archer', 2]], sea2: [['S1', 'panok', 1], ['S2', 'panok', 2], ['I1', 'cannon', 1], ['I2', 'archer', 1], ['I3', 'archer', 2]], sea3: [['S1', 'panok', 1], ['S2', 'panok', 2], ['S3', 'panok', 1], ['I1', 'cannon', 2], ['I2', 'archer', 1], ['I3', 'archer', 1]], land1: [['L1', 'foot', 1], ['L2', 'archer', 1], ['L3', 'archer', 2], ['L4', 'cannon', 1]], land2: [['L1', 'archer', 1], ['L2', 'foot', 1], ['H1', 'cannon', 1], ['H2', 'bomb', 2], ['L3', 'archer', 2]], land3: [['L1', 'archer', 1], ['L2', 'foot', 1], ['L3', 'archer', 1], ['L4', 'cannon', 1], ['L5', 'foot', 2], ['H1', 'bomb', 1]] };
  // 적이 미리 와 있는 자리: [적, 길, 거리(칸)]
  const run = (id, n, lane, from, gap) => Array.from({ length: n }, (_, i) => [id, lane, from - i * gap]);
  const FOES = { yi: [...run('seki', 3, 0, 21, 2.7), ...run('kobaya', 4, 0, 12.5, 1.9)], eo: [...run('seki', 3, 0, 25, 2.2), ...run('kobaya', 4, 0, 18, 1.7), ['atake', 0, 9.5]], na: [...run('seki', 3, 0, 20, 2.8), ...run('kobaya', 3, 1, 19, 2.2), ['atake', 1, 11]], gwak: [...run('spear', 6, 0, 22, 1.2), ...run('runner', 3, 0, 13, 1.3), ['armor', 0, 9]], gwon: [...run('spear', 7, 0, 27, 1.3), ...run('gunner', 3, 0, 16, 1.4), ...run('armor', 2, 0, 11, 2)], samyeong: [...run('spear', 5, 0, 23, 1.7), ...run('runner', 5, 1, 24, 1.8), ['armor', 0, 13], ['armor', 1, 13]],
    waki: [...run('kobaya', 4, 0, 21, 2.0), ...run('seki', 2, 0, 9, 2.6)], todo: [...run('kobaya', 3, 0, 23, 2.0), ...run('seki', 2, 0, 11, 2.4)], kuki: [...run('kobaya', 3, 0, 20, 2.0), ...run('seki', 3, 1, 18, 2.8)], kuroda: [...run('spear', 4, 0, 24, 1.3), ...run('gunner', 2, 0, 8, 1.4)], kato: [...run('spear', 4, 0, 24, 1.4), ...run('armor', 2, 0, 9, 2)], hide: [...run('spear', 3, 0, 21, 1.6), ...run('spear', 3, 1, 21, 1.6)] };
  const AT = { waki: 15, todo: 16.5, kuki: 14, kuroda: 12.5, kato: 15.5, hide: 15.5 };                       // 대장이 스킬을 쓰는 자리(칸)
  const CUT = { hide: 2.1 }, LEAD = 0.35;                                                                    // 북을 치는 때: 히데요시는 병사가 둘 나온 뒤, 나머지는 예고 끝 무렵(1.05초)
  const make = (id, fail = false) => {
    const jo = JO.includes(id), g = new Game(CFG, MAPS, ST[id], 11, {}); g.q = [{ t: 1e9, id: 'spear', lane: 0 }]; g.go = true; g.box = true; g.food = 0; g.R = () => 0.5;
    for (const [sid, uid, lv] of UNITS[ST[id]]) { const s = g.slots.find(q => q.id === sid), d = CFG.units[uid], hp = (d.hp || 0) * CFG.level[lv - 1]; s.u = { id: uid, d, lv, cd: 0.3 + (s.x + 20) % 1, n: 0, hp, max: hp, down: 0, stun: 0, turtle: 0 }; }
    for (const [f, l, d] of FOES[id]) { const e = g.spawn(f, l, d); e.hp = e.max = e.max * (jo ? 1.1 : 3); } const cut = CUT[id] ?? 1.05; g.fx.length = 0; let started = false, done = false;
    const F = jo ? FX_JOSEON[id] : FX_JAPAN[id], tail = jo ? { yi: 0.4, eo: 0.4, na: 5.2, gwak: 0.5, gwon: 0.6, samyeong: 0.3 }[id] : { waki: 1.9, todo: 3.1, kuki: 3.2, kuroda: 1.4, kato: 1.2, hide: 2.2 }[id], dur = LEAD + (fail ? cut + CFG.boss.fail + 0.5 : F.dur + tail);
    const step = dt => {
      if (!started && g.t >= LEAD - 1e-6) { started = true; if (jo) { g.fire = 1; g.nCast = 1; g.cast(id); } else { const b = g.spawn(id, 0, AT[id]); b.pre = CFG.boss.pre; b.sk = 99; b.tn = 0; g.fx.push({ k: 'alarm', e: b }); } }
      if (fail && !done && g.t >= LEAD + cut - 1e-6) { done = true; g.haste = 0; g.drumAt = g.t; g.drum(); }
      g.step(dt); for (const e of g.en) if (e.d.boss && e.pre <= 0 && !(e.fail > 0) && e.sk < 90 && !e.fan) e.sk = 99; if (g.done) g.over = null; g.heart = 10;
    };
    return { g, step, dur, lead: LEAD, cut: LEAD + cut, pre: LEAD + F.pre, F, stage: ST[id], jo };
  };
  return { make, JO, JP, ST };
})();
