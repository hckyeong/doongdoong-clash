// 맞붙기 조작: 전투 지도와 이야기에서 들어오기, 병사 카드, 병사 하나씩과 우리 성 강화, 장수 부르기와 강화, 큰북, 추천 병사, 장수끼리 만났을 때의 가위바위보
{
  const root = document.querySelector('#cl'), $ = s => root.querySelector(s), $D = s => document.querySelector(s), cv = $('.cl-cv'), W = 'concept/web/', { snap } = STAGE3D, C = CLASH.C, SK = CLASH.SK, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let loading = true;   // 무대가 준비될 때까지 지도와 이야기만 조작하고 전투 시계는 멈춘다.
  let cover = $('.cl-cover'), live = false, V = null, g, id = GROWTH.next?.() || 'sea1', bot, auto = true, seed = 1 + Math.floor(Math.random() * 1e5), raf = 0, last = 0, acc = 0, seen = false, cards = {}, shut = {}, slots = [], gens = {}, ended = 0, map = false, bonus = 0, scale = 1, pace = PACE(), sum = 0, cnt = 0, after = [], camp = false, warned = 0, rps = null, tip = null, queue = [], pick = false;
  const el = (tag, cls, html, parent) => { const e = document.createElement(tag); if (tag === 'button') e.type = 'button'; if (cls) e.className = cls; if (html) e.innerHTML = html; parent && parent.append(e); return e; };
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, txt = (e, s) => { if (e.textContent !== s) e.textContent = s; }, urls = {}, url = (m, left = true) => urls[m + left] ||= snap(m, left).toDataURL(), size1 = m => [M3_UNITS, M3_HEROES, M3_FOES, M3_BOSSES].some(l => l.size[m]);
  const unitPic = (u, lv) => { const m = u + (lv > 1 ? lv : ''); return STAGE3D.dead ? `${W}m3_${u}.webp` : url(size1(m) ? m : u); }, keepPic = lv => STAGE3D.dead ? '' : url('@keep' + lv, false);
  // keep: 자동사냥을 켜 두었나. 지도에 갔다 와도 그대로 이어 간다. turn: 싸움을 끊지 않고 자동과 직접을 바꾼다
  let keep = false; const turn = v => { auto = keep = v; ui(); };
  // touch: 자동사냥 중에 내가 눌러도 자동은 켜진 채다. 누른 뒤 2.5초는 자동이 손을 멈춰 군량을 먼저 써 버리지 않게 한다. mine: 방금(s초 안에) 내가 눌렀나
  let hit = {}; const touch = () => { hit = { g, t: g.t }; }, mine = s => hit.g === g && g.t - hit.t < s;
  // aim: 병사 강화를 누르면 AIM초 동안 병사 카드가 강화 카드로 바뀐다. 하나를 고르면 그 병사만 한 단계 올라가고 바로 돌아온다. 안 고르면 저절로 돌아온다
  const AIM = 3; let aim = 0; const aiming = () => aim > g.t && !g.over && !rps;
  const pips = [], say = (n, o) => SOUND.play(n, o), pan = x => cl(x / 12, -1, 1), tell = (s, why) => { const h = $('.cl-hint'); put(h, s && `<span>${ic('spark')}<span class="cl-say">${s}</span>${ic('spark')}</span>${why ? `<small>${why}</small>` : ''}`); h.hidden = !s; }, act = (ok, ...a) => { ok ? a[0] && say(...a) : say('no'); ui(); };
  // 그림 표식. 카드, 군량, 북과 후퇴, 추천 글이 함께 쓴다
  const SVG = { lock: '<path fill="#f2fbff" d="M7 17V11a9 9 0 0 1 18 0v6h-5v-6a4 4 0 0 0-8 0v6Z"/><rect x="4" y="13" width="24" height="17" rx="4" fill="#ee991a"/><rect x="5.5" y="14.3" width="21" height="11.8" rx="3" stroke="none" fill="#ffd649"/><circle cx="16" cy="20" r="2" fill="#1a2140" stroke-width="1.5"/><path d="M16 21v3"/>', clock: '<circle cx="16" cy="16" r="14" fill="#43c7ff"/><circle cx="16" cy="16" r="10.6" fill="#fff" stroke-width="1.5"/><path d="M16 9v7l5 3" stroke-width="3"/>', up: '<path d="m16 2 14 14h-8v13H10V16H2Z" fill="#59d469"/><path d="m9 13 7-7 7 7" stroke="#e7ffbf" stroke-width="2.5"/>',
    rice: '<path d="m12 10-4-6 6 1 3-3 3 3 6-1-5 7C32 21 32 30 16 30S1 20 12 10Z" fill="#e58d30"/><path d="M12 12c-4 6-9 15 2 15 10 0 10-8 4-15Z" stroke="none" fill="#ffcc62"/><path d="M10 11h12" stroke-width="3.5"/><path d="M10 11h12" stroke="#ca3925" stroke-width="1.7"/><path d="M10 19c2-5 8-7 11-3l1 4q-8 5-12-1Z" fill="#fff" stroke-width="1.6"/><path d="M9 19h14q-2 7-7 7t-7-7Z" fill="#dd4b37" stroke-width="1.6"/>', drum: '<path d="m4 18 1 8q11 8 22 0l1-8Z" fill="#fa5030"/><ellipse cx="16" cy="17" rx="13.5" ry="8" fill="#fff2ae"/><path d="m5 3 7 12m15-12-7 12" stroke-width="5"/><path d="m5 3 7 12m15-12-7 12" stroke-width="2" stroke="#ffbd4b"/>', back: '<path d="m2 16 11-9v5h3v8h-3v5Zm12 0L25 7v5h5v8h-5v5Z" fill="#fff2ac" transform="translate(32 0) scale(-1 1)"/>',
    spark: '<path d="M16 0C19 12 20 13 32 16 20 19 19 20 16 32 13 20 12 19 0 16 12 13 13 12 16 0Z" fill="#fffad6" stroke="none"/>', star: '<path fill="#ffac10" d="m16 2 4.4 9.1L30 12.5l-7 6.7 1.6 10L16 24.5l-8.6 4.7 1.6-10-7-6.7 9.6-1.4Z"/><path fill="#ffe756" stroke="none" d="m16 5 3.2 7.1 7.6 1.2-6 5 .8 5.4-5.6-3.3-5.6 3.3.8-5.4-6-5 7.6-1.2Z"/>' };
  const ic = (k, c = '') => `<svg class="ic ${k} ${c}" viewBox="0 0 32 32" aria-hidden="true" stroke="#1a2140" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" fill="none">${SVG[k]}</svg>`; root.querySelectorAll('[data-ic]').forEach(e => { e.outerHTML = ic(e.dataset.ic); });
  const put = (e, s) => { if (e.s !== s) { e.s = s; e.innerHTML = s; } }, eul = s => (s.charCodeAt(s.length - 1) - 44032) % 28 ? '을' : '를', short = s => s.replace(/^[^ ]+! /, ''), SHORT = { bombboat: '진천뢰 배', bomb: '진천뢰', hwajeon: '불화살 배' };
  // 카드 맨 아래 띠: 모자란 군량(밤색) 또는 남은 시간(시계). 좁은 폰에서는 '군량'을 빼고 '3 부족'만 보인다
  const lack = c => `<span><s>군량 </s>${Math.max(1, c - Math.floor(g.food))} 부족</span>`, soon = t => `${ic('clock')}<span>${Math.ceil(t)}초 뒤</span>`, band = (b, s) => put(b.querySelector('.cl-why'), s), mark = (b, o) => { for (const k in o) b.classList.toggle(k, !!o[k]); };

  // 전투마다 병사 카드와 장수의 자개 틀을 한 번만 만든다.
  function build() {
    const row = $('.cl-cards'), hr = $('.cl-gens'); row.textContent = hr.textContent = ''; cards = {}; shut = {}; gens = {}; pips.length = 0; $('.cl-pips').textContent = '';
    // 병사 카드는 값이 싼 것부터 비싼 것 차례로 놓는다. 이 전투에서 아직 못 쓰는 병사도 제자리에 잠긴 카드로 보여 주고, 처음 쓸 수 있는 전투를 적는다. 모두 여섯 칸까지
    const mine = C.stages[id].cards, side = ROAD.filter(s => s.startsWith(id.slice(0, -1))), rest = [...new Set(side.flatMap(s => C.stages[s].cards))].filter(u => !mine.includes(u)).slice(0, 6 - mine.length);
    slots = [...mine, ...rest].sort((a, b) => C.units[a].cost - C.units[b].cost); slots.forEach((u, i) => {
      const d = C.units[u], n = SHORT[u] || d.name; if (rest.includes(u)) { const at = C.stages[side.find(s => C.stages[s].cards.includes(u))].name.replace(/ ?(해전|전투|대첩|탈환)$/, ''), b = el('button', 'cl-card shut', `${ic('lock', 'cl-lock')}<span class="cl-art"><img alt=""></span><b class="cl-nm">${n}</b><span class="cl-why">${at}부터</span><kbd>${i + 1}</kbd>`, row); b.title = `${n}: ${at}부터 쓸 수 있어요`; b.setAttribute('aria-disabled', 'true'); b.onclick = () => say('no'); shut[u] = b; return; }
      const b = el('button', 'cl-card', `<span class="cl-art"><img alt=""></span><span class="cl-cool"></span><i class="cl-cost">${d.cost}</i><em>추천</em>${ic('spark', 's1')}${ic('spark', 's2')}<span class="cl-next">${ic('up')}<b></b></span><b class="cl-lv"></b><b class="cl-nm">${n}</b><span class="cl-why"></span><kbd>${i + 1}</kbd>`, row); cards[u] = { b, lv: 0 };
      b.title = `${d.name}: ${d.job} (${i + 1}번 키)`; b.onclick = () => { touch(); if (!aiming()) return act(g.send(u), 'place', { x: 0.8 }); const ok = g.growUnit(u); aim = ok ? 0 : g.t + AIM; act(ok); }; });
    // 장수 카드: 군량으로 부른다. 나와 있거나 쉬는 동안에는 체력, 스킬 차오름, 남은 시간만 보인다. 강화는 싸움 밖에서 모은 별로 한다
    g.team.forEach((h, i) => { const d = C.heroes[h], b = el('button', 'cl-card cl-gen', `<span class="cl-face"><img src="${W}face_${h}.webp" alt=""></span>${TIER.frame(h, 'fight')}<i class="cl-cost">${d.cost}</i><span class="cl-pw"><i>${ic('lock')}</i><i>${ic('lock')}</i></span><b class="cl-nm">${d.name}</b><span class="cl-skn">${short(d.sk[0].name)}</span><span class="cl-why"></span><span class="cl-hp"></span><kbd>${slots.length + i + 1}</kbd>`, hr); gens[h] = { b };
      b.title = `${d.name} (${slots.length + i + 1}번 키)`; b.onclick = () => { touch(); aim = 0; const s = g.hs[h]; if (!s.u) act(!(s.cool > 0) && g.call(h), 'cast', { x: 0.8 }); }; });
    root.style.setProperty('--n', 2 + slots.length + g.team.length); root.style.setProperty('--g', g.team.length);
    for (const b of root.querySelectorAll('[data-s]')) b.setAttribute('aria-pressed', b.dataset.s === (camp ? 'camp' : map ? 'map' : '')); for (const b of root.querySelectorAll('[data-h]')) b.setAttribute('aria-pressed', +b.dataset.h === GROWTH.own.hard); fortLv = troopLv = 0; txt($('.cl-where'), C.stages[id].name);
  }
  let fortLv = 0, troopLv = 0; $('.cl-fort').onclick = () => { touch(); act(g.growFort()); }; $('.cl-troop').onclick = () => { const on = !aiming(), ok = !on || g.S.cards.some(u => g.upCost(u) <= g.food); touch(); aim = on && ok ? g.t + AIM : 0; act(ok, on ? 'open' : 'place', { x: 0.8 }); };
  const beat = () => { touch(); if (g.fire()) { say('drum'); after.push([V.T + 0.12, () => say('gun', { x: 0.7 })]); ui(); } else act(false); }; $('.cl-drum').onclick = beat;
  const gong = $('.cl-gong'); gong.onclick = () => { const back = !(g.fall > 0); touch(); act(g.retreat(), back ? 'retreat' : 'drum', { x: 0.7 }); };
  for (const b of root.querySelectorAll('[data-s]')) b.onclick = () => b.dataset.s === 'camp' ? toCamp() : toMap();
  for (const b of root.querySelectorAll('[data-h]')) b.onclick = () => { GROWTH.hard(+b.dataset.h); if (cover) build(); else start(id, camp ? false : auto); };   // 첫 화면에서는 힘만 고른다. 자동사냥 중이면 그대로 이어 간다
  const busy = () => g.over || camp || cover || pick;   // 싸우는 중이 아니면 새로 시작한다
  $D('.cl-self').onclick = () => { if (busy()) { keep = false; start(id, false); } else turn(false); }; $D('.cl-auto').onclick = () => { if (busy()) start(id, true); else turn(true); };
  $D('.wd-auto').onclick = () => { if (auto && !g.over) turn(false); else $D('.cl-auto').click(); };   // 메뉴를 열지 않고 켜고 끈다. 컴퓨터에서는 A 키
  // 첫 화면(표지). 싸움터, 도감, 단추 가운데 무엇이든 고르면 걷힌다
  // 표지를 걷어도 무대를 짓는 중에는 병사 단추를 잠가 둔다.
  const uncover = () => { if (!cover) return; const c = cover; cover = null; c.classList.add('off'); setTimeout(() => c.remove(), 360); root.classList.remove('cl-covered'); $('.cl-bar').inert = loading; run(seen && !document.hidden); };
  $('.cl-bar').inert = true; for (const b of cover.querySelectorAll('[data-go]')) b.onclick = () => { say('drum'); toMap(); };
  // 소리는 켜짐이 기본. 브라우저가 첫 누르기 전에는 소리를 막으므로, 어디든 처음 누를 때 켠다. 끄기를 고르면 다시 켜지 않는다
  let want = true; const label = () => { const s = SOUND.on ? '소리 끄기' : '소리 켜기', b = $D('.wd-snd'); $D('.cl-snd').textContent = s; b.setAttribute('aria-label', s); b.title = s; b.classList.toggle('off', !SOUND.on); }, bgm = () => SOUND.loop(!seen || hold > 1 || film ? null : cover || camp || map || pick || g?.over ? 'map' : id.startsWith('sea') ? 'sea' : 'land');   // 첫 화면, 지도, 이야기, 도감에서는 느긋한 곡, 싸움터에서는 바다와 육지의 곡
  const wake = e => { if (want && !SOUND.on && !document.hidden && navigator.userActivation?.hasBeenActive !== false && !e?.target.closest?.('.cl-snd,.wd-snd')) SOUND.set(true); label(); };
  $D('.cl-snd').onclick = $D('.wd-snd').onclick = () => { want = SOUND.set(!SOUND.on); label(); if (want) say('drum'); };
  for (const t of ['pointerup', 'keydown', 'click']) addEventListener(t, wake, t !== 'click');
  // 단축키: 병사는 1번부터, 장수는 그다음 번호, 강화는 Q와 W, 후퇴는 R, 북은 스페이스 바. 카드를 누른 뒤에도 스페이스 바는 늘 북을 친다
  // 전투가 준비된 뒤에만 단축키를 받는다.
  const free = e => !(loading || hold || camp || cover || pick || g.over || root.inert || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,select,textarea,[role=dialog],.wd-menu'));
  addEventListener('keyup', e => { if (e.code === 'Space' && free(e)) e.preventDefault(); });
  addEventListener('keydown', e => { if (!free(e)) return; if (e.code === 'Space') e.preventDefault(); if (e.repeat) return; const n = +e.code.replace(/^(Digit|Numpad)/, ''); if (rps) { if (rps.phase === 'pick' && n > 0 && n < 4) throwHand(n - 1); return; }
    const c = (cards[slots[n - 1]] || Object.values(gens)[n - 1 - slots.length])?.b || shut[slots[n - 1]] || { KeyQ: $('.cl-troop'), KeyW: $('.cl-fort'), KeyR: gong, KeyA: $D('.wd-auto'), Space: $('.cl-drum') }[e.code]; if (c) c.click(); });

  // ---------- 가위바위보: 장수끼리 만나면 시간이 멈춘다. 고르는 시간에는 끝이 없고, 비기면 다시 고른다
  const HANDS = ['가위', '바위', '보']; $('.cl-rps').querySelectorAll('button').forEach((b, i) => { b.onclick = () => throwHand(i); });
  function duel(e) {
    const u = e.u, b = e.e; rps = { phase: 'pick', b: V.T, a: { phase: 'pick', hero: u.id, form: u.lv, boss: b.id, lvL: b.lv, imgL: snap(bossPic(b), false, {}, '큰', 960), imgR: face(u.id, u.lv), nameL: b.d.name, nameR: u.hero.name, prize: u.hero.duel.name, loss: b.d.duel?.name, calm } }; V.event = { F: FXR, d: 1e9, a: rps.a, b: V.T, hold: true }; say('rps_in'); SOUND.duck(1.2); after.push([V.T + 0.6, () => rps?.phase === 'pick' && say('rps_beat')]);
  }
  const bossPic = b => size1(b.id + b.lv) ? b.id + b.lv : b.id, pads = () => $('.cl-rps');
  function throwHand(me) {
    if (!rps || rps.phase !== 'pick' || V.T - rps.b < 0.35) return; const foe = Math.floor(Math.random() * 3), result = me === foe ? 'draw' : (me - foe + 3) % 3 === 1 ? 'win' : 'lose'; Object.assign(rps, { phase: 'show', b: V.T, a: { ...rps.a, phase: 'show', me, foe, result } }); V.event = { F: FXR, d: 1e9, a: rps.a, b: V.T, hold: true };
    say('rps_show');
  }
  function duelStep() {
    const q = V.T - rps.b, slow = !auto || mine(20);   // 자동이면 둘이 맞서자마자 낸다. 20초 안에 내가 누른 적이 있으면 단추를 띄우고 3초 기다린다
    pads().hidden = !(rps.phase === 'pick' && q > 0.35 && slow); if (rps.phase === 'pick') { if (auto && q > (slow ? 3 : 0.6)) throwHand(Math.floor(Math.random() * 3)); return; }
    if (rps.phase === 'show' && q > FXR.show) { rps.phase = 'end'; rps.b = V.T; rps.a = { ...rps.a, phase: 'end' }; V.event = { F: FXR, d: 1e9, a: rps.a, b: V.T, hold: true }; say('rps_' + rps.a.result); }
    else if (rps.phase === 'end' && q > FXR.end) { if (rps.a.result === 'draw') { rps.phase = 'pick'; rps.b = V.T; rps.a = { ...rps.a, phase: 'pick' }; V.event = { F: FXR, d: 1e9, a: rps.a, b: V.T, hold: true }; return; } const win = rps.a.result === 'win'; rps = null; V.event = null; pads().hidden = true; g.judge(win); }
  }

  function toCamp(u) { uncover(); camp = true; $('.cl-field').hidden = true; run(false); bgm(); SOUND.mood(0); say('open'); CAMP.open(u); build(); }
  // 전투 지도 → 전투 이야기(교육 자료와 퀴즈) → 장수 고르기 → 싸움
  const leave = () => { if (camp) { camp = false; CAMP.close(); $('.cl-field').hidden = false; run(seen && !document.hidden); } };
  function toMap() { uncover(); leave(); $('.cl-end').hidden = true; auto = false; map = pick = true; rps = null; pads().hidden = true; if (V) V.event = null; build(); ui(); say('open'); bgm(); SOUND.mood(0); MARCH.open($('.cl-team'), { go: story, camp: () => toCamp(), film: ending }); }
  function story(s) { map = pick = true; ahead(s); if (s === ROAD[ROAD.length - 1]) EPILOGUE.load().catch(() => { }); MARCH.brief($('.cl-team'), s, { go: b => { bonus = b || 0; start(s, false); }, back: toMap }); }
  // again: 장수를 다시 고르지 않고 바로 싸운다. 자동사냥은 골라 둔 장수로 싸운다
  function start(s, a, again, sync = false) {
    if (s !== id) $('.cl-team').textContent = ''; id = s; auto = a; if (a && live) keep = true; map = false; leave(); g = new CLASH.Fight(id, seed++, { ...GROWTH.own, team: GROWTH.team(id), hero: GROWTH.HERO.team(GROWTH.team(id)) }); pick = false; $('.cl-team').hidden = true; g.hand = true; g.food += bonus; if (again) bonus = 0; bot = CLASH.late('think', C.stages[id].hand[GROWTH.own.hard - 1]); ended = aim = 0; after = []; warned = 0; rps = tip = null; pads().hidden = $('.cl-end').hidden = true; build(); bgm(); SOUND.mood(seen ? 1 : 0); size();
    if (V) prepare(sync || (!loading && V.id === id));
    if (live && !a && !again) { pick = true; REWARD.pick($('.cl-team'), id, () => start(id, keep, true), toMap); } else if (live && V && !loading) hint(); ui(); last = 0; if (live) uncover();
  }
  // 장수의 큰 전신 그림을 한 번 찍어 재사용한다.
  const face = (h, lv) => snap(CLASHVIEW.model({ hero: C.heroes[h], id: h, lv, d: C.heroes[h] }), true, {}, '큰', 960);
  const cast = (id, team, gens, own = {}) => { const S = C.stages[id], sea = id.startsWith('sea'), foes = [...new Set([...gens, ...S.waves.map(w => w[1]), ...S.loop[2].flat().map(w => w[0])])], at = lv => [...S.cards.map(u => CLASHVIEW.model({ id: u, lv, d: C.units[u] })), ...team.map(h => CLASHVIEW.model({ hero: 1, id: h, lv: own[h] || lv, d: C.heroes[h] }) + (sea ? '_sea' : '')), ...foes.flatMap(f => (C.foes[f].fig || [0]).map((_, i) => CLASHVIEW.model({ id: f, lv: own[f] || lv, d: C.foes[f] }, i))), CLASHVIEW.model(sea ? { id: 'panok', lv: 1, turtle: 1, tlv: lv, d: C.units.panok } : { id: 'fence', lv, d: C.fence })];
    return { S, foes, at, more: [2, 3].flatMap(lv => [...new Set([...at(lv), (sea ? 'skeep' : 'keep') + lv, (sea ? 'fort' : 'camp') + lv])].filter(size1)) }; };
  // 같은 모형이 대기 중이면 다시 만들지 않는다.
  const stock = m => () => { if (!V.pool[m]?.length) V.free(V.actor(m)); };
  // 전투 시작 때만 안내를 띄운다. 이기는 방법이 다른 전투는 그것부터 크게 보여 주고 도움말은 그다음에 띄운다.
  const RULE = 4.6; function hint() { if (C.stages[id].tip) V.shout = { s: C.stages[id].tip, b: C.stages[id].big ? RULE : 0.2, col: '#fff', d: 3.4, tip: true }; }
  // 첫 그리기와 카드 촬영 사이에 다음 작업을 넘길 수 있게 한다.
  function* warm(cold) {
    const gens = g.gens.map(q => q.id), { S, foes, at, more } = cast(id, g.team, gens, Object.fromEntries([...g.team.map(h => [h, g.form(h)]), ...gens.map(h => [h, g.genLv])]));
    const first = [...new Set(at(1))];
    if (cold) {
      yield; for (const m of first) { stock(m)(); yield; }
      V.scenery(); yield true;
    }
    const A = first.map(i => V.actor(i)); A.forEach(a => a.o.position.set(0, 0, 1)); for (const m of ['base', 'flash']) { A.forEach(a => TK.setMat(a.o, m)); V.draw(g); } A.forEach(a => V.free(a));
    if (cold) yield true;
    for (const h of g.team) { face(h, g.form(h)); yield; }
    for (const h of gens) { snap(bossPic({ id: h, lv: g.genLv }), false, {}, '큰', 960); yield; }
    for (const f of foes) { snap(f, false); yield; }
    if (cold) {
      for (const u of slots) { unitPic(u, g.lvOf(u)); yield; }
      keepPic(Math.min(3, g.own.fort + 1)); yield; unitPic(S.cards[1], 2);
    }
    queue = [...S.cards.map(u => () => unitPic(u, 2)), ...V.rehearse(id, g.own, g.team), ...more.flatMap(m => [stock(m), () => snap(m, S.cards.some(u => m.startsWith(u)) || g.team.some(h => m.startsWith(h)))])]; prep();
  }
  // 앞서 보낸 그리기가 끝났는지 기다리는 동안에도 입력과 화면 갱신을 받는다.
  async function painted() {
    const gl = STAGE3D.renderer().getContext(), fence = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!fence) return pause();
    try { gl.flush(); do { await new Promise(r => setTimeout(r, 4)); } while (gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED); }
    finally { gl.deleteSync(fence); }
  }
  // 다음 브라우저 작업으로 넘긴다. 사파리 구버전에서도 같은 순서로 진행한다.
  const pause = () => window.scheduler?.yield ? scheduler.yield() : new Promise(r => setTimeout(r, 0));
  // 준비 도중 전투가 바뀌면 새 전투가 이어받는다. 지도와 도감은 닫지 않는다.
  async function prepare(sync) {
    const round = g, cold = loading || V.id !== id; let t = performance.now();
    clearTimeout(timer); queue = [];
    if (!sync) {
      loading = true; run(false); root.classList.add('cl-wait'); $('.cl-bar').inert = true;
      await pause(); if (g !== round) return; t = performance.now();
      while (!V.ahead(id, true)) if (performance.now() - t >= 12) { await pause(); if (g !== round) return; t = performance.now(); }
    }
    V.stage(id); V.reset(); V.fall = V.event = null;
    for (const wait of warm(cold)) {
      if (sync || (!wait && performance.now() - t < 12)) continue;
      if (wait) await painted(); else await pause();
      if (g !== round) return; t = performance.now();
    }
    const stopped = loading; loading = false; root.classList.remove('cl-wait');
    if (!sync) { if (!pick && !camp && !cover) hint(); ui(); last = 0; }
    if (stopped) run(seen && !document.hidden);
  }
  // 싸우지 않는 동안(첫 화면, 전투 지도, 이야기, 장수 고르기)에 남은 준비를 몰아서 한다. 싸움이 시작되면 idle이 한가한 장면에서만 하나씩 이어서 한다
  let timer = 0; const prep = () => { clearTimeout(timer); timer = setTimeout(function work() { if (!queue.length || !V || document.hidden || camp || film || (raf && !pick)) return; const t = performance.now(); do queue.shift()(); while (queue.length && performance.now() - t < 8); timer = setTimeout(work, 20); }, 80); };
  // 엔딩: 보는 동안 싸움과 남은 준비, 배경음악을 멈춘다(그리는 장치를 함께 쓴다). 다 보면 지도로 간다
  let film = false; const ending = () => { if (film) return; film = true; run(false); SOUND.mood(0); bgm(); EPILOGUE.open({ team: g.team, done: () => { film = false; toMap(); run(seen && !document.hidden); } }); };
  let since = 0; const idle = dt => { since++; if (queue.length && raf && !pick && !g.over && since > (dt < 0.019 ? 8 : 40)) { since = 0; queue.shift()(); } };
  // 고른 전투의 풍경과 모형을, 이야기를 읽는 동안 미리 만든다
  const ahead = s => { if (!V || loading || s === id) return; const team = GROWTH.team(s), form = GROWTH.HERO.form, { foes, at, more } = cast(s, team, [], Object.fromEntries(team.map(h => [h, form(h)]))); const land = () => { if (!V.ahead(s, true)) queue.unshift(land); }; queue = [land, ...at(1).map(stock), ...team.map(h => () => face(h, form(h))), ...foes.map(f => () => snap(f, false)), ...more.map(stock)]; prep(); };

  // ---------- 추천 병사: 까닭이 바뀌어도 너무 자주 깜빡이지 않게 잠깐 붙잡아 둔다
  const WHY = { grapple: '갈고리 배를 그물로 묶어요', bamboat: '대나무 방패를 태워요', kiba: '기마 무사를 막아요', kikko: '귀갑차를 부숴요', kobaya: '작은 배가 몰려와요', seki: '싸움배가 다가와요', atake: '큰 배를 꿰뚫어요', teppo: '조총 배가 모여 있어요', horoku: '불단지 배를 먼저 맞혀요', spear: '창병이 몰려와요', runner: '칼잡이가 달려와요', jochong: '조총병이 모여 있어요', ozutsu: '대통병을 먼저 맞혀요', armor: '갑옷 무사를 꿰뚫어요', wall: '앞을 막을 병사가 모자라요', boss: '장수의 스킬을 막아요', far: '뒤에서 쏠 병사가 모자라요', hurt: '다친 배가 많아요' };
  function advice() { const a = CLASH.advise(g), t = V ? V.T : 0; if (!tip || t < tip.t) tip = { ...a, t, s: t }; else if (a.id === tip.id) tip.why = t - tip.t > 1 ? a.why : tip.why; else if (t - tip.t > 1.4 || g.cool[tip.id] > 0) { const loud = t - tip.s > 5; if (loud) say('advice'); tip = { ...a, t, s: loud ? t : tip.s }; } return tip; }

  // 준비 중에도 글자와 비용은 갱신하고 카드 그림은 촬영 뒤에 붙인다.
  function ui() {
    if (!g || camp) return; const up = aiming(); mark(root, { 'cl-duel': rps, 'cl-scene': !rps && V?.event, 'cl-aim': up }); $('.cl-bar').inert = !!(loading || cover || rps); const cap = g.cap; if (pips.length !== cap) { $('.cl-pips').textContent = ''; pips.length = 0; for (let i = 0; i < cap; i++) pips.push(el('i', '', '', $('.cl-pips'))); } pips.forEach((p, i) => p.style.setProperty('--f', cl(g.food - i))); put($('.cl-num'), `${Math.floor(g.food)}<small> / ${cap}</small>`); put($('.cl-men b'), `${g.army}<small> / ${C.crowd}</small>`); $('.cl-men').classList.toggle('full', g.full);
    const best = g.over ? null : advice(), upBtn = (b, cost, lv) => { txt(b.querySelector('.cl-cost'), `${cost || ''}`); txt(b.querySelector('.cl-next b'), `${lv}`); band(b, !cost ? '최고 단계' : cost > g.food ? lack(cost) : ''); mark(b, { can: cost && cost <= g.food, short: cost > g.food, max: !cost }); };
    const art = !loading && (V || STAGE3D.dead);
    if (art) for (const u in shut) { shut[u].querySelector('img').src = unitPic(u, 1); delete shut[u]; }
    for (const u in cards) {
      const d = C.units[u], c = cards[u], b = c.b, lv = g.lvOf(u), see = up ? Math.min(3, lv + 1) : lv, t = Math.max(0, g.cool[u] || 0), less = !t && g.food < d.cost;
      if (c.lv !== see) { if (art) b.querySelector('img').src = unitPic(u, see); c.lv = art ? see : 0; } txt(b.querySelector('.cl-lv'), lv > 1 ? `${lv}단계` : '');
      if (up) { mark(b, { wait: 0, best: 0 }); upBtn(b, g.upCost(u), lv + 1); continue; }   // 강화할 병사를 고르는 중: 다음 단계의 모습과 값
      txt(b.querySelector('.cl-cost'), `${d.cost}`); b.style.setProperty('--w', (t / d.cool).toFixed(3)); mark(b, { wait: t, short: less || g.full, best: best && !g.full && u === best.id, can: 0, max: 0 }); band(b, t ? soon(t) : g.full ? '꽉 찼어요' : less ? lack(d.cost) : '');
    }
    for (const h in gens) { const s = g.hs[h], { b } = gens[h], u = s.u, d = C.heroes[h], t = u ? 0 : Math.max(0, s.cool || 0), less = !u && !t && g.food < d.cost; mark(b, { here: u, wait: t, short: less, hot: g.canHero(h) }); band(b, u ? '' : t ? soon(t) : less ? lack(d.cost) : '부르기'); b.style.setProperty('--hp', u ? cl(u.hp / u.max).toFixed(3) : 0);
      b.querySelectorAll('.cl-pw>i').forEach((e, i) => { const shut = !g.heroLv(h)[i + 1], k = u && !shut ? cl(1 - u.sk[i] / u.hero.sk[i].cool) : 0; e.style.setProperty('--k', k.toFixed(3)); mark(e, { full: k >= 1, shut }); }); }
    // 우리 성: 단추에 다음 단계의 모습과 값이 보인다. 병사 강화: 하나라도 강화할 수 있으면 켜지고, 고르는 동안에는 취소 단추가 된다
    const fb = $('.cl-fort'), f = g.own.fort, tb = $('.cl-troop'), costs = g.S.cards.map(u => g.upCost(u)).filter(Boolean), low = Math.min(...costs), ready = low <= g.food; if (fortLv !== f && V && !loading) { fortLv = f; fb.querySelector('img').src = keepPic(Math.min(3, f + 1)); } if (!troopLv && V && !loading) { troopLv = 1; tb.querySelector('img').src = unitPic(C.stages[id].cards[1], 2); } upBtn(fb, g.fortCost, f + 1);
    txt(tb.querySelector('.cl-nm'), up ? '취소' : '병사 강화'); band(tb, up || ready ? '' : costs.length ? lack(low) : '최고 단계'); mark(tb, { on: up, can: !up && ready, short: !up && costs.length && !ready, max: !up && !costs.length });
    const dr = $('.cl-drum'); dr.style.setProperty('--k', g.gun); dr.classList.toggle('full', g.gun >= 1); txt(dr.querySelector('span'), g.gun >= 1 ? '둥둥 쾅!' : '북'); { const on = g.fall > 0; gong.style.setProperty('--k', on ? cl(g.fall / C.fall.time).toFixed(3) : cl(1 - g.fallCd / C.fall.cool).toFixed(3)); gong.classList.toggle('full', g.canFall); gong.classList.toggle('on', on); txt(gong.querySelector('span'), on ? '전진!' : '후퇴'); } $D('.cl-auto').classList.toggle('on', auto); $D('.cl-self').classList.toggle('on', !auto); $D('.wd-auto').setAttribute('aria-pressed', auto);
    { const R = g.S.big && g.S.rule, e = $('.cl-rule'); if (R) put(e, `<small>이기는 방법</small><b>${R[0]}</b><span>${R[1]}</span>`); e.hidden = !R || g.t > RULE || g.over || !!rps || pick || camp || !!cover || loading; }
    const b = g.boss, near = b && !(b.pre > 0) && !(b.fail > 0) && b.sk < 5, wide = near && !!C.boss2[b.skill] && !C.boss2[b.skill].stop, name = best && (SHORT[best.id] || C.units[best.id].name);
    const many = best?.why === 'boss' ? ['', ' 두 번', ' 세 번'][Math.max(1, ...g.bosses.filter(q => q.d.need[0] === best.id).map(q => q.d.need[1])) - 1] || '' : '';
    // 강화할 때가 되면 지금 가장 많이 나와 싸우는 병사를 강화하라고 알려 준다
    const crowd = u => g.men.reduce((n, m) => n + (m.id === u), 0), fav = g.t > C.ai.up[0] && (g.t - C.ai.up[0]) / C.ai.up[1] > g.log.up && g.S.cards.filter(u => g.upCost(u) <= g.food && crowd(u) > 1).sort((a, b) => crowd(b) - crowd(a))[0], nm = fav && (SHORT[fav] || C.units[fav].name);
    tell(...g.over || rps || pick || V?.event || V?.shout?.tip ? [''] : up ? ['강화할 <b>병사를</b> 골라요!', '고른 병사만 한 단계 올라가요'] : wide && !g.men.some(m => m.hero) ? ['<b>장수를</b> 불러요!', '일본 장수가 넓게 공격하려고 해요'] : g.rally[-1] > C.tide.rally.time - 4 ? ['<b>병사를</b> 몰아 보내요!', '기세가 올랐어요'] : g.rally[1] > C.tide.rally.time - 4 ? ['<b>막을 병사를</b> 보내요!', '적이 몰려와요'] : g.rout && g.t % 9 < 4 ? [g.S.trick === 'nine' ? '<b>남은 적을</b> 막아요!' : '<b>총공격</b>이에요!', g.S.trick === 'nine' ? '일본 장수를 모두 물리쳤어요' : '일본 장수가 모두 쉬고 있어요'] : g.remain && g.t % 9 < 6 ? ['<b>남은 적을</b> 모두 물리쳐요!', '더는 오지 않아요. 다 물리치면 이겨요'] : fav && g.t % 9 < 5 ? [`<b>${nm}${eul(nm)}</b> 강화해요!`, '지금 가장 많이 싸우는 병사예요'] : g.full ? ['병사가 <b>꽉 찼어요!</b>', '군량을 모아 강화하거나 장수를 불러요'] : best ? [`<b>${name}${eul(name)}</b>${many} 보내요!`, WHY[best.why]] : ['']);
  }
  // 자동사냥이면 결과를 잠깐 보여 준 뒤 이어서 싸운다. 이기면 다음 전투로(마지막이면 처음에는 엔딩, 그다음에는 다시), 지면 같은 전투를 다시. 곧 누를 단추에 남은 시간을 붙인다. 화면을 누르거나 자판을 쓰면 멈추고 기다린다
  let going = 0;
  function follow(box, act, won, fresh) {
    clearInterval(going); let left = won ? fresh ? 9 : 6 : 5, to = null; const f = g, e = el('span', 'cl-follow'), tell = () => put(e, `자동 ${left}초 뒤`), stop = () => { clearInterval(going); e.remove(); box.removeEventListener('pointerdown', stop, true); removeEventListener('keydown', stop, true); };
    setTimeout(() => { if (g !== f || box.hidden) return; to = box.querySelector(won ? fresh ? '[data-a="next"],[data-a="end"]' : '[data-a="next"]' : '[data-a="again"]') || box.querySelector('[data-a="again"]'); tell(); to.append(e); }); box.addEventListener('pointerdown', stop, true); addEventListener('keydown', stop, true);
    going = setInterval(() => { if (g !== f || box.hidden) return stop(); if (document.hidden || hold || !seen) return; if (--left > 0) return tell(); stop(); act(to.dataset.a); }, 1000);
  }
  function finish() {
    ended = -Infinity; const won = g.over === 'win', next = ROAD[(ROAD.indexOf(id) + 1) % ROAD.length], box = $('.cl-end'), r = GROWTH.reward(g), act = a => { box.hidden = true; if (a === 'camp') toCamp(); else if (a === 'map') toMap(); else if (a === 'end') ending(); else if (a === 'next' && keep) start(next, true); else if (a === 'next') { toMap(); story(next); } else start(id, keep && a === 'again', a === 'again'); };
    if (auto) follow(box, act, won, r.fresh);
    SOUND.mood(0); say(won ? 'win' : 'lose'); { const f = g; setTimeout(() => { if (g === f) bgm(); }, 2800); } if (won) { REWARD.win(box, g, r, act); return; }
    const lost = () => { const n = GROWTH.HERO.free; box.innerHTML = `<div class="kt-panel cl-lost"><h3 class="kt-ribbon">우리 성이 무너졌다!</h3><div class="kt-in"><p class="cl-big">추천 병사를 먼저 보내 보세요.</p><p>${GROWTH.own.hard > 2 ? '' : '다음 판은 적이 조금 약해져요. '}물리친 적에게서 군량 ${g.log.got}을 얻었어요.</p>${n ? `<p>남은 별 <span class="kt-stars">${ic('star')}${n}</span> 장수를 키우고 다시 싸울 수 있어요.</p>` : ''}<div class="cl-btns"><button type="button" class="btn on" data-a="again">다시 하기</button>${n ? '<button type="button" class="btn green" data-a="train">장수 강화</button>' : ''}<button type="button" class="btn" data-a="team">장수 고르기</button><button type="button" class="btn" data-a="map">전투 지도</button></div></div></div>`; box.hidden = false;
      box.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { if (b.dataset.a !== 'train') return act(b.dataset.a); const t = $('.cl-team'); say('open'); box.hidden = true; t.hidden = false; TRAIN.open(t, null, () => { t.textContent = ''; t.hidden = true; lost(); }); }); };   // 별로 장수를 키우고 닫으면 이 화면으로 돌아온다
    lost();
  }

  // ---------- 소리: 무슨 일이 어디서 일어났나
  const cry = {}, hear = e => {   // cry: 일본 장수가 내고 있는 스킬 소리. 막히면 멈춘다
    const u = e.e, x = pan(e.x ?? u?.x ?? 0), lv = u?.lv || 1; switch (e.k) {
      case 'shot': { const t = u.d.type; if (u.id === 'kikko' || u.id === 'bamboat') return say(u.id, { x, lv, v: 0.7 }); return say(t === 'arrow' ? e.sp ? 'firearrow' : 'archer' : t === 'heavy' ? 'cannon' : t === 'cannon' || u.d.shot ? 'panok' : u.side < 0 ? 'foot' : u.id === 'runner' || u.id === 'kobaya' ? 'sword' : 'spear', { x, lv, v: u.side < 0 ? 1 : 0.7 }); }
      case 'swing': return say(u.id + '_hit', { x, n: e.n, lv: e.lv }); case 'lob': return say('bomb', { x, lv }); case 'boom': return say('boom', { x }); case 'volley': return say('teppo', { x, lv }); case 'shell': return say('ozutsu', { x, lv }); case 'pot': return say('horoku', { x, lv }); case 'blast': say('blast', { x }); if (e.kind === 'pot') say('fire', { x }); return;
      case 'cut': SOUND.stop(cry[u.uid]); return say('cut', { x }); case 'ting': return say(u.id === 'kikko' || u.id === 'bamboat' ? 'clack' : 'ting', { x }); case 'poof': case 'bossin': case 'bossdown': return say(e.k, { x }); case 'base': return say(e.side > 0 ? 'leak' : 'base', { x: e.side > 0 ? 0.9 : -0.9 }); case 'combo': return say('combo', { n: e.n }); case 'hero': return say('open', { x: 0.8 });
      case 'charge': return say(u.id + '_go', { x, lv }); case 'lance': return say(u.id, { x, lv, v: e.big ? 1 : 0.8 }); case 'fan': return say('hwacha', { x, lv }); case 'net': case 'flame': case 'hook': return say(e.k, { x, lv }); case 'stopped': return say('clack', { x }); case 'news': return say(e.good ? 'open' : 'warn', { x: e.good ? 0.8 : -0.8 });
      case 'rout': say('rps_beat'); return say('open', { x: -0.8 });
      case 'stand': say('rps_beat'); return say(e.side < 0 ? 'open' : 'warn', { x: e.side < 0 ? 0.8 : -0.8 });
      case 'fort': return say('fort_' + e.id, { x: e.side < 0 ? 0.9 : -0.9, lv: e.lv }); case 'fortup': return say(e.side < 0 ? 'fort_up' : 'foe_fort_up', { lv: e.lv }); case 'unitup': return say('unit_up', { lv: e.lv }); case 'mend': return e.i ? 0 : say(e.e.id === 'joun' ? 'joun' : e.e.id + '_hit', { x, lv: e.lv }); case 'foeup': return say('foe_up', { lv: e.lv }); case 'grain': return say('grain', { x, n: e.n, lv: e.n > 9 ? 3 : e.n > 2 ? 2 : 1 });
      case 'alarm': say('alarm', { x, v: C.boss2[e.skill] ? 0.6 : 1 }); if (C.boss2[e.skill]) cry[u.uid] = say(e.skill === 'drum' ? 'uki_drum' : e.skill, { x }); return; case 'boss': if (e.skill) say(e.skill, { x }); return; case 'plate': return say('plate', { x });
    }
  };
  // ---------- 스킬은 싸움을 멈추지 않는다. 이름만 장수 머리 위에 짧게 뜬다(view.js). 가위바위보에서 이겼을 때만 시간을 멈추고 맞대결 스킬을 크게 보여 준다
  const scene = (F, d, a) => { V.event = { F, d, a: { ...a, calm }, b: V.T, hold: true }; };
  function show(e) {
    if (auto && e.k === 'unitup') V.told({ id: CLASHVIEW.model({ id: e.id, lv: e.lv, d: C.units[e.id] }), s: `${SHORT[e.id] || C.units[e.id].name} ${e.lv}단계!`, t: g.t });
    else if (e.k === 'duel') duel(e);
    else if (e.k === 'echo') say(e.h === 'na1' || e.h === 'heojun' ? 'rank_mend' : 'rank_echo', { x: pan(e.x), v: 0.8 });
    else if (e.k === 'finish') say(e.h + '_end', { x: pan(e.x) });
    else if (e.k === 'breath') say(e.e.id === 'goldgeo' ? 'gold_breath' : 'geo_breath', { x: pan(e.e.x), v: 0.7 });
    else if (e.k === 'cast') {
      const u = e.e, s = SK[e.c.h], x = pan(u.x), lv = e.c.lv, play = () => say(e.c.h, { x, lv }); if (!e.c.duel) { say('cast', { x, v: e.c.ult ? 0.9 : 0.6 }); play(); return; }
      if (e.c.foe) { scene(FXH.cutin, FXH.cutin.ult, { foe: true, look: FXR.look(u.id, u.lv), who: u.d.name, name: s.name, ult: true, lv, img: snap(bossPic(u), false, {}, '큰', 960) }); say('ult'); after.push([V.T + 1.5, play]); return; }
      scene(FXH.cutin, FXH.cutin.ult, { hero: u.id, who: u.hero.name, name: s.name, ult: true, lv, form: u.lv, img: face(u.id, u.lv) }); say('ult'); after.push([V.T + 1.5, play]);
    }
  }
  function step(dt) {
    for (const a of after) if (a[0] <= V.T && !a[2]) { a[2] = 1; a[1](); } after = after.filter(a => !a[2]); if (rps) { duelStep(); return; } if (pick) return; const v = V.event; if (v) { if (V.T - v.b > v.d) V.event = null; else if (v.hold) return; }
    if (auto && !mine(2.5) && !aiming()) bot(g, dt); g.step(dt); for (const e of g.fx.slice()) { hear(e); show(e); } const b = g.boss; if (b && b.sk < 3 && !(b.pre > 0) && warned !== b.uid + '/' + b.turn) { warned = b.uid + '/' + b.turn; say('warn', { x: pan(b.x) }); } SOUND.mood(g.over ? 0 : b ? 3 : g.t > 20 ? 2 : 1);
    V.tick(g, dt); if (g.over && (ended += dt) > 2.8 && $('.cl-end').hidden) finish();
  }
  // 그리는 크기: 컴퓨터는 세로 1080~1440줄, 폰은 720~1080줄(화면의 점 수보다 크게는 안 그린다). 느리면 pace.js가 scale을 낮추고, 넉넉해지면 다시 올린다
  // --z: 단추와 글자의 1칸. 폰은 1px이고 컴퓨터는 창 크기에 맞춰 커진다. cl-side: 한 줄에 다 놓으면 카드가 너무 작아지는 폭이라 장수만 오른쪽에 세운다
  // 싸움터가 놓이는 자리(V.fit)는 폰에서는 늘 같고, 컴퓨터에서는 창 크기만큼 그대로 커진다. 카드 자리를 옮겨도 유닛 크기와 성의 자리는 바뀌지 않는다
  function size() {
    const on = k => document.documentElement.classList.contains(k), full = on('wide-play'), phone = on('wide') && !on('desk'), w = cv.clientWidth || 960, h = full && cv.clientHeight || w * 9 / 16, H2 = Math.round(Math.max(360, cl(h * (devicePixelRatio || 1), ...(phone ? [720, 1080] : [1080, 1440])) * scale)), W2 = Math.round(H2 * w / h); if (cv.width !== W2 || cv.height !== H2) { cv.width = W2; cv.height = H2; fresh = true; }
    const p = getComputedStyle($('.cl-bar')), [sl, sr, sb] = ['paddingLeft', 'paddingRight', 'paddingBottom'].map(k => parseFloat(p[k]) || 0), z = phone ? 1 : cl(Math.min(w / 900, h / 562.5), 1, 2.3), n = 2 + slots.length + g.team.length; root.style.setProperty('--z', z + 'px'); root.classList.toggle('cl-side', full && ((w - sl - sr) / z - 132 - 4 * n) / n < 47);
    if (!V) return; V.soft = scale < (phone ? 0.45 : 0.65); const s = phone ? 1 : Math.min(w / 720, h / 450); full ? V.fit(w, h, { l: sl, r: w - sr - 78 * s, b: h - sb - 104 * s, t: h * 0.125 + 28 * s }) : V.fit();
  }
  // 싸움은 1초에 60번 움직이고, 움직였을 때만 그린다. 빠른 모니터에서도 초당 60장을 넘지 않는다. 화면 신호가 조금씩 어긋나니 4ms까지는 일찍 움직여도 된다
  const BEAT = 1 / 60 - 0.004; let gap = 0;
  // 시험용(폰 발열): 주소 끝에 #30을 붙이면 싸움 계산은 그대로 두고 그리기만 1초에 30번 한다
  const HALF = /\b30\b/.test(location.hash); let late = 0;
  // 자동 전투가 끝나 다음 전장을 짓기 시작하면 현재 장면 그리기도 끝낸다.
  // 폰 발열: 지도, 전투 이야기, 장수 고르기, 결과 화면이 싸움터를 덮고 있으면(veiled) 싸움터를 그리지 않는다. 카드와 단추는 세 장에 한 번만 고친다. 직접 누른 것은 그 자리에서 바로 고친다
  let fresh = true, tock = 0; const veiled = () => pick || g.over && !$('.cl-end').hidden;
  function loop(now) { raf = requestAnimationFrame(loop); if (GACHA.on) { last = 0; return; } const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; acc = Math.min(0.1, acc + dt); gap += dt; if (acc < BEAT) return; const gone = gap, off = veiled(); gap = 0; if (off) sum = cnt = 0; else sum += gone; if (!off && ++cnt === 50) { if (!queue.length) { const s = pace(sum / cnt, document.documentElement.classList.contains('desk') ? 0.55 : 0.37); if (s !== scale) { scale = s; size(); } } sum = cnt = 0; } while (acc >= BEAT) { acc -= 1 / 60; V.T += 1 / 60; step(1 / 60); if (loading) return; } late += gone; if (fresh || !off && (!HALF || late > 1 / 30 - 0.004)) { if (HALF) { V.turn = 0; V.ease = 0.48; } V.draw(g); fresh = false; late = 0; } if (++tock % (off ? 15 : 3) === 0) ui(); idle(gone); }
  let hold = 0; // 폰 가로 화면(wide.js)이 멈춘다. 1은 메뉴, 2는 게임에서 나감
  // 전장을 바꾸는 중에는 이전 장면의 반복 그리기를 멈춘다.
  const run = v => { v = v && !loading && !camp && !hold && !cover && !film; if (v && !raf) { last = 0; raf = requestAnimationFrame(loop); } else if (!v && raf) { cancelAnimationFrame(raf); raf = 0; } };
  addEventListener('resize', size); document.addEventListener('visibilitychange', () => { run(seen && !document.hidden); if (document.hidden) SOUND.set(false); else wake(); });
  { const s = [...Object.values(C.heroes), ...Object.values(C.foes), ...Object.values(C.boss2), ...Object.values(CFG.bossSkill)].map(d => d.name + (d.say || '') + [...(d.sk || []), ...(d.duel ? [d.duel] : [])].map(k => k.name).join('')).join('') + '등장해방이기면' + '적 진영우리 성공격지켜 냈다모두단계쾅!물리쳤다!성 앞으로 후퇴다시 나아가자가위바위보에서 이겼다!졌다!밀어냈다!비겼다연속기장수부터 물리쳐요일본?!잠깐 쉬어요과와콕앗휙얍펑쿵둥뚝딱안내면 진다총공격! 진영을 부숴라성문을 열고 되받아쳐라0123456789×,+'; document.fonts?.load('40px Jua', s).catch(() => { }); }
  // 표지 단추는 먼저 연결하고, 무대와 손 그림은 다음 작업에서 준비한다.
  async function boot() {
    if (STAGE3D.dead) { loading = false; root.classList.add('cl-none'); ui(); return; }
    await pause(); V = new CLASHVIEW.View(cv); size();
    HANDS.forEach((_, i) => { const c = pads().querySelectorAll('canvas')[i], q = c.getContext('2d'); FXR.hand(q, i, c.width / 2, c.height / 2, c.height * 0.94, { sleeve: '#2468dd', cuff: '#ffffff' }); });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(seen); bgm(); if (!seen) SOUND.mood(0); }, { threshold: 0.1 }).observe($('.cl-screen'));
    prepare(false); SOUND.hire();
  }
  start(id, !calm); live = true; setTimeout(boot, 0);
  // 외부에서 직접 시작할 때는 이전처럼 무대까지 준비해서 돌려준다.
  window.__clash = { get g() { return g; }, get V() { return loading ? null : V; }, get rps() { return rps; }, get pick() { return pick; }, toMap, story, finish, step, start: (s, a, again) => start(s, a, again, true), run, hold: v => { const b = hold; hold = v; run(seen && !document.hidden); if (v > 1 || b > 1) { bgm(); SOUND.mood(v || !seen ? 0 : 1); } }, toCamp, throwHand, duel, get left() { return queue.length; }, warmAll: () => { while (queue.length) queue.shift()(); }, set auto(v) { auto = v; }, draw: () => { V.draw(g); ui(); } };
}
