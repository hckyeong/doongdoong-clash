// 적의 힘, 모은 별, 별로 키운 장수, 별로 뽑은 장수, 고른 장수, 모은 유물, 열린 전투. 병사와 성 강화는 싸움 중에만 하고 판이 끝나면 사라지므로 여기에는 남기지 않는다. 저장이 막힌 곳에서는 그 자리에서만 기억한다.
const GROWTH = (() => {
  // best: '전투+힘'마다 가장 좋은 별(sea12 = 옥포 해전 보통), out: 이 전투의 장수를 일부러 뺀 전투
  const KEY = 'doongdoong-clash-3', base = () => ({ hard: 2, help: 0, best: {}, team: {}, out: {}, up: {}, got: { sea: [], land: [] }, gift: PULL * 2, paid: 0, again: 0, kit: 3 }), GO = location.hash, PULL = 3; let s = base();   // PULL: 장수 한 번 뽑는 데 드는 별. gift: 처음 온 사람에게 주는 선물 별(두 번 뽑을 만큼), paid: 뽑기에 쓴 별, again: 이미 이긴 전투를 다시 이겨서 받은 별, kit: 처음 장수가 바뀐 차례(없으면 이순신과 곽재우, 2면 정운과 사명대사, 3이면 이순신과 사명대사로 시작한 기록)
  if (/\bnew\b/.test(GO)) try { localStorage.removeItem(KEY); } catch { }   // 시연용. 주소 끝에 #new를 붙이면 열 때마다 처음부터 시작한다
  try { const v = JSON.parse(localStorage.getItem(KEY)); if (v?.best) { s = { ...base(), ...v }; if (v.gift === undefined) { if (!v.pull) s.team = {}; s.gift = PULL * (v.pull ? v.pull.sea + v.pull.land : 2 + Object.keys(v.best).length); delete s.pull; } if (v.kit !== 3) { const [k, h] = v.kit ? ['sea', 'jeongun'] : ['land', 'gwak']; s.kit = 3; if (!s.got[k].includes(h)) s.got[k].push(h); } } } catch { }   // 뽑기를 횟수로 세던 때의 기록은 남은 횟수를 별로 바꿔 준다
  // FIRST(바다와 육지에 한 명씩)는 처음부터 있고 나머지는 모은 별로 뽑아야 온다. 이순신은 바다 전투마다 나오므로 뽑기에 넣지 않고 처음부터 준다. 예전에 하던 사람은 그때 처음 장수였던 정운이나 곽재우를 그대로 갖는다. 아직 없는 장수만 똑같은 확률로 나오므로 꽝도 겹침도 없다
  const ALL = { sea: ['yi', 'eo', 'na', 'jeongun', 'gwonjun', 'jeonggeol'], land: ['gwak', 'gwon', 'samyeong', 'simin', 'deok', 'munbu', 'heojun'] }, FIRST = { sea: 'yi', land: 'samyeong' }, MAX = 3;
  const every = /\ball\b/.test(GO);   // 시연용. 주소 끝에 #all을 붙이면 전투, 장수, 장수 강화(기본 공격, 스킬, 필살기), 유물 카드가 모두 열려 있다. 저장은 바꾸지 않는다
  const side = id => id.startsWith('sea') ? 'sea' : 'land', best = k => s.best[k] || 0, lead = id => STAGES[id].lead, save = () => { if (!every) try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { } }, all = ROAD.length * (3 + 4 + 5), extra = h => h - 1, prize = (n, h, again) => again ? Math.max(1, n + extra(h) - 2) : n + extra(h), worth = k => best(k) && best(k) + extra(+k.slice(-1));   // worth: 이긴 판이 주는 별. 받은 별 셋까지에 쉬움 +0, 보통 +1, 어려움 +2
  // 전투는 차례대로 열린다. metal: 이긴 가장 센 힘(0 아직, 1 쉬움, 2 보통, 3 어려움), stars3: 그 힘에서 받은 별
  const metal = id => [3, 2, 1].find(h => best(id + h)) || 0, stars3 = id => every ? 3 : best(id + metal(id)), won = id => metal(id) > 0, open = id => { const i = ROAD.indexOf(id); return every || i === 0 || won(id) || (i > 0 && won(ROAD[i - 1])); }, next = () => ROAD.find(id => !won(id)) || ROAD[ROAD.length - 1];
  // open: 내 장수, lend: 아직 뽑지 않았지만 이 전투에서만 함께 싸우는 장수
  const mine = (id, h) => every || h === FIRST[side(id)] || s.got[side(id)].includes(h), roster = id => ALL[side(id)].map(h => { const o = mine(id, h); return { h, open: o, lead: h === lead(id), lend: !o && h === lead(id) }; }), shut = id => roster(id).filter(r => !r.open).map(r => r.h), pulls = id => Math.min(Math.floor(free() / PULL), shut(id).length);   // pulls: 남은 별로 지금 뽑을 수 있는 횟수
  // 고른 장수. 아직 고른 적이 없으면 열린 차례대로 셋까지. 이 전투의 장수는 일부러 빼지 않았으면 맨 앞에 넣는다
  function team(id, l) {
    const k = side(id), ok = roster(id).filter(r => r.open || r.lend).map(r => r.h), L = lead(id); if (l) { s.team[k] = l.slice(0, MAX); l.includes(L) ? delete s.out[id] : s.out[id] = 1; save(); }
    let t = (s.team[k] || ok).filter(h => ok.includes(h)); if (ok.includes(L) && !s.out[id] && !t.slice(0, MAX).includes(L)) t = [L, ...t.filter(h => h !== L)]; t = t.slice(0, MAX); return t.length ? t : [ok.includes(L) ? L : ok[0]];
  }
  function pull(id) {
    const k = side(id), l = shut(id); if (!pulls(id)) return null; const h = l[Math.floor(Math.random() * l.length)], t = s.team[k]; s.paid += PULL; s.got[k].push(h); if (t && t.length < MAX && !t.includes(h)) t.push(h); save(); return h;   // 빈자리가 있으면 바로 함께 간다
  }
  // 장수 강화: 모은 별을 나눠 쓴다. 별 기록은 그대로 남고, 쓴 별은 언제든 모두 돌려받는다. up: 장수마다 [기본 공격, 스킬, 필살기] 단계
  const H = CLASH.HERO, everyone = [...ALL.sea, ...ALL.land]; const most = everyone.length * H.spent([H.max, H.max, H.max]); if (every) { s.up = H.spread(everyone, most); s.again = 0; }   // 시연용 #all에서는 모든 장수를 끝까지 키워 놓는다. most: 거기에 드는 별. 돌려받으면 그 별로 다시 키워 볼 수 있다
  const lv = h => s.up[h] || H.start, record = () => every ? all : Object.keys(s.best).reduce((n, k) => n + worth(k), 0), total = () => record() + s.again, spent = () => Object.values(s.up).reduce((n, l) => n + H.spent(l), 0), free = () => Math.max(0, (every ? most + s.again : total() + s.gift - s.paid) - spent());
  if (!every) s.gift = Math.max(s.gift, s.paid + spent() - total());   // 값이 오르기 전에 키운 장수는 그대로 둔다. 모자란 만큼은 선물로 친다
  const HEROUP = {
    lv: h => [...lv(h)], form: h => H.form(lv(h)), cost: (h, i) => H.cost(lv(h), i), get free() { return free(); }, get spent() { return spent(); },
    can: (h, i) => H.cost(lv(h), i) > 0 && H.cost(lv(h), i) <= free(), ready: h => [0, 1, 2].some(i => HEROUP.can(h, i)),   // ready: 지금 남은 별로 키울 것이 있나
    up(h, i) { if (!HEROUP.can(h, i)) return false; const l = [...lv(h)]; l[i]++; s.up[h] = l; save(); return true; },
    undo(h) { const n = H.spent(lv(h)); delete s.up[h]; save(); return n; },   // 이 장수에게 쓴 별을 모두 돌려받는다
    // 싸움에 들고 갈 단계. 자동사냥도 별을 똑같이 받고 싸움 중에 바꿀 수 있으니, 늘 내가 키운 그대로 싸운다
    team: l => Object.fromEntries(l.map(h => [h, [...lv(h)]]))
  };
  // 유물 카드 여덟 장: 전투마다 한 장. 이긴 가장 센 힘이 카드 테두리(동, 은, 금)가 된다
  const RELIC = ROAD.map(id => ({ key: id, id, get grade() { return every ? 3 : metal(id); } }));
  return {
    HERO: HEROUP, MAX, PULL, RELIC, extra, prize, roster, team, pulls, pull, open, next, won, metal, stars3, best: (id, hard) => best(id + hard), relic: id => RELIC.find(r => r.id === id), get relics() { return RELIC.filter(r => r.grade).length; }, all,
    get wins() { return every ? ROAD.length : ROAD.filter(won).length; }, get done() { return every || won(ROAD[ROAD.length - 1]); },   // done: 마지막 전투를 이겨서 엔딩을 볼 수 있나
    get own() { return { hard: s.hard, help: s.help }; }, get record() { return record(); },   // record: 전투마다 가장 좋은 별만 센 것. 지도에 보여 준다
    hard(n) { s.hard = n; s.help = 0; save(); },
    // 지면 적이 조금 약해지고(두 번까지) 이기면 제자리로 돌아온다. 처음 이기면 별을 다 받고, 이미 이긴 전투를 같은 힘으로 다시 이기면 둘 적게 받는다(그래도 하나는 준다). 더 좋은 기록을 세워 늘어난 별이 그보다 많으면 그만큼 준다. had: 이기기 전의 테두리, fresh: 이 전투를 처음 이겼나
    reward(g) {
      const win = g.over === 'win', k = g.id + s.hard, had = metal(g.id), was = best(k), old = worth(k); if (win && g.stars > was) s.best[k] = g.stars; const up = worth(k) - old, again = win && was > 0, more = win ? Math.max(up, again ? prize(g.stars, s.hard, true) : 0) : 0; s.again += every ? more : more - up; s.help = win ? 0 : Math.min(2, s.help + 1);
      save(); return { more, again, extra: win && !was ? extra(s.hard) : 0, had: every ? 3 : had, fresh: win && !had, relic: win ? this.relic(g.id) : null };
    }
  };
})();
