// 도감: 양쪽 병사, 장수, 대장, 성의 1·2·3단계 모습을 돌려 본다. 강화는 싸움 중에 한다. UNIT과 TREE의 글은 싸움 화면의 강화 창에서도 쓴다.
const CAMP = (() => {
  const { snap } = STAGE3D, C = CLASH.C, W = 'concept/web/', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const UNIT = { boat: ['불화살을 더 자주 쏴요', '맞은 배에 불이 붙어요'], panok: ['더 튼튼해지고 포탄이 넓게 터져요', '포탄이 가장 넓게 터져요'], gunboat: ['포탄이 배 한 척을 더 꿰뚫어요', '모두 다섯 척을 꿰뚫어요'], bombboat: ['비격진천뢰가 더 넓게 터져요', '한 번에 세 개를 던져요'], foot: ['방패가 커져서 더 오래 버텨요', '가장 단단한 방패를 들어요'], archer: ['불화살을 더 자주 쏴요', '맞은 적에게 불이 붙어요'], cannon: ['포탄이 한 명을 더 꿰뚫어요', '모두 다섯 명을 꿰뚫어요'], bomb: ['비격진천뢰가 더 넓게 터져요', '한 번에 세 개를 던져요'] };
  const TREE = {
    yi: [['물결 베기', '긴 칼로 앞을 넓게 베어요', '더 멀리 베어요', '세 번째 베기가 가장 커져요'], ['학익진', '판옥선이 날개처럼 늘어서 여덟 발을 쏴요', '열 발을 쏴요', '열두 발을 쏴요'], ['거북선 돌격', '불을 뿜는 거북선이 적진까지 밀고 가요', '더 넓게 밀어요', '가장 넓게 밀어요']],
    eo: [['큰 노 철썩', '노를 휘둘러 적을 밀어내요', '더 멀리 밀어내요', '큰 물결이 덮쳐요'], ['밀물', '파도가 앞의 배를 모두 밀어요', '더 멀리 밀어요', '가장 멀리 밀어요'], ['물길 소용돌이', '적의 배를 한곳으로 끌어모아요', '소용돌이가 커져요', '가장 넓게 끌어모아요']],
    na: [['뚝딱 고치기', '뒤에 서서 가장 다친 배를 한 척씩 고쳐요', '한 번에 더 많이 고쳐요', '한 번에 가장 많이 고쳐요'], ['뚝딱 수리', '나와 있는 배를 모두 고치고 방패를 씌워요', '더 많이 고쳐요', '방패가 더 오래가요'], ['거북선 변신', '판옥선이 모두 거북선이 돼요', '더 오래 변해요', '불을 더 크게 뿜어요']],
    gwak: [['백마의 옷자락', '말을 달리며 붉은 옷자락으로 휩쓸어요', '더 넓게 휩쓸어요', '흰 말이 앞으로 튀어나가요'], ['붉은 돌진', '적 사이를 뚫고 갔다가 돌아와요', '붉은 그림자가 함께 달려요', '가장 멀리 달려요'], ['붉은 옷 분신', '분신 셋이 적을 꾀어낸 뒤 펑 터져요', '분신이 넷이 돼요', '분신이 다섯이 돼요']],
    gwon: [['신기전 발사', '깃발을 내리면 신기전 세 발이 날아가요', '네 발이 날아가요', '다섯 발이 날아가요'], ['목책 세우기', '앞에 나무 울타리를 세워요', '울타리가 더 단단해요', '쇠를 두른 울타리가 돼요'], ['신기전 소나기', '하늘에서 신기전이 쏟아져요', '더 세게 쏟아져요', '가장 세게 쏟아져요']],
    samyeong: [['얼음 붓질', '붓으로 적을 느리게 해요', '더 넓게 그어요', '얼음 꽃이 크게 피어요'], ['염주 굴리기', '큰 염주 세 알이 굴러가요', '네 알이 굴러가요', '다섯 알이 굴러가요'], ['얼음 글씨', '적을 모두 얼려요', '더 오래 얼려요', '가장 오래 얼려요']],
    jeongun: [['방패 밀치기', '도깨비 방패로 적을 툭툭 밀어요', '방패가 더 넓게 닿아요', '세 번째 밀치기가 쾅 터져요'], ['앞장서라', '방패를 들고 내달려 적의 배를 밀어내요', '더 넓게 밀어요', '가장 넓게 밀고 방패가 오래가요'], ['총통 일제히', '총통 여섯 발을 잇달아 쏴요', '여덟 발을 쏴요', '열 발을 쏴요']],
    gwonjun: [['각궁 쏘기', '멀리 있는 적을 하나씩 맞혀요', '세 번째 화살이 더 많이 꿰뚫어요', '세 번째 화살이 가장 많이 꿰뚫어요'], ['한 발 명중', '가장 센 적 하나를 겨눠 맞혀요', '더 세게 맞혀요', '가장 세게 맞혀요'], ['편전 꿰뚫기', '작은 화살 셋이 세 줄을 꿰뚫어요', '네 줄을 꿰뚫어요', '다섯 줄을 꿰뚫어요']],
    jeonggeol: [['화살 다발 던지기', '화살 다발을 던지면 우수수 쏟아져요', '더 많이 던져요', '가장 많이 던져요'], ['화살 배달', '우리 배가 모두 빨리 쏴요', '더 오래 빨리 쏴요', '가장 오래 빨리 쏴요'], ['판옥선 부르기', '판옥선 두 척이 도우러 와요', '세 척이 와요', '네 척이 와요']],
    simin: [['뜨거운 물 끼얹기', '바가지로 물을 끼얹어 적을 느리게 해요', '더 멀리 끼얹어요', '세 번째가 가장 크게 퍼져요'], ['끓는 물 붓기', '가마솥을 엎어 앞의 적을 멈칫하게 해요', '더 넓게 부어요', '가장 넓게 부어요'], ['진주성 지키기', '성을 고치고 잠깐 다치지 않게 해요', '더 많이 고쳐요', '가장 많이 고치고 오래 지켜요']],
    deok: [['철퇴 내려치기', '쇠뭉치로 둘레의 적을 쿵 내려쳐요', '더 넓게 울려요', '세 번째가 가장 크게 울려요'], ['철퇴 쿵', '뛰어올라 내려쳐 적을 어질어질하게 해요', '더 넓게 울려요', '가장 넓게 울려요'], ['쌍철퇴 회오리', '팽이처럼 돌며 앞으로 나아가요', '회오리가 커져요', '회오리가 가장 커져요']],
    munbu: [['깃발 창 찌르기', '긴 창으로 멀리 찔러요', '더 멀리 찔러요', '세 번째에 크게 휘둘러요'], ['비석 쿵', '북관대첩비가 떨어져 길을 막아요', '비석이 더 단단해요', '비석이 가장 단단해요'], ['의병 모여라', '의병 다섯 명이 달려와요', '여섯 명이 달려와요', '일곱 명이 달려와요']]
  };
  const FOE = { kobaya: '빠르게 몰려와 뱃머리로 들이받아요', seki: '가까이 와서 포를 쏴요', atake: '가장 크고 튼튼한 배예요', teppo: '겨눈 뒤 줄지어 선 배를 꿰뚫어요', horoku: '불단지를 던져 넓게 태워요', spear: '긴 창을 들고 떼 지어 와요', runner: '가장 빨라요', jochong: '셋이 함께 쏴 여럿을 꿰뚫어요', ozutsu: '큰 포탄이 넓게 터져요', armor: '갑옷이 두꺼워 화살이 튕겨요', waki: '뱃길 돌격과 불화살 비를 써요', todo: '찰떡 세례와 토끼 뜀을 써요', kuki: '쇠배 변신과 갈고리 낚시를 써요', kuroda: '물소 뿔 돌진과 땅 가르기를 써요', kato: '호랑이 부르기와 가지창 찌르기를 써요', hide: '황금 부채와 황금 나막신을 써요' };
  const FORT = { keep: ['우리 성', '성벽 궁수가 가까운 적을 쏴요', '성 화포가 넓게 쾅 터져요', '신기전 일곱 발이 한꺼번에 날아가요'], fort: ['일본 바다 진영', '조총 망루가 가까운 배를 쏴요', '큰 통 대포가 넓게 터져요', '불화살이 네 곳에 떨어져요'], camp: ['일본 육지 진영', '조총 망루가 가까운 병사를 쏴요', '큰 통 대포가 넓게 터져요', '불화살이 네 곳에 떨어져요'] };
  const root = document.querySelector('#camp'), el = (tag, cls, html, parent) => { const e = document.createElement(tag); if (tag === 'button') e.type = 'button'; if (cls) e.className = cls; if (html) e.innerHTML = html; parent && parent.append(e); return e; };
  const has = m => [M3_UNITS, M3_HEROES, M3_FOES, M3_BOSSES].some(l => l.size[m]), our = id => !!(C.heroes[id] || C.units[id]) || id === 'keep', name = (id, lv) => { const m = C.heroes[id] ? lv > 1 ? id + lv : id + 'A' : FORT[id] ? id + lv : lv > 1 ? id + lv : id; return has(m) ? m : has(id) ? id : 'foot'; }, shot = (id, lv, ...a) => FORT[id] ? snap('@' + name(id, lv), false, ...a) : snap(name(id, lv), our(id), ...a), big = (id, lv) => shot(id, lv, {}, '큰', 960);
  const S1 = C.stages.sea1, S2 = C.stages.land1, uniq = S => [...new Set([...S.waves.map(w => w[1]), ...S.loop[2].flat().map(w => w[0])])], ROWS = [['바다 장수', S1.heroes], ['육지 장수', S2.heroes], ['조선 병사', [...S1.cards, ...S2.cards]], ['일본군', [...uniq(S1), ...uniq(S2)]], ['일본 장수', [...S1.gens, ...S2.gens]], ['성과 진영', ['keep', 'fort', 'camp']]], label = id => (C.heroes[id] || C.units[id] || C.foes[id])?.name || FORT[id][0], shorten = id => label(id).replace('비격진천뢰', '진천뢰').replace('일본 ', '');
  let id = 'keep', lv = 1, cv, c, raf = 0, fx = null, now = 0, last = 0, img = null, built = false;

  function build() {
    built = true; root.innerHTML = `<div class="cp-pick">${ROWS.map(r => `<div><h3>${r[0]}</h3><div class="cp-row"></div></div>`).join('')}</div><div class="cp-main"><div class="cp-show"><canvas width="720" height="600" aria-hidden="true"></canvas><div class="cp-forms"></div></div><div class="cp-tree"></div></div><div class="cp-rel" hidden></div>`;
    const P = el('div', '', '<h3>유물 카드</h3><div class="cp-row" data-rel></div>'); root.querySelector('.cp-pick').prepend(P);
    const R = root.querySelectorAll('.cp-row:not([data-rel])'); ROWS.forEach((r, i) => r[1].forEach(u => { const b = el('button', 'cp-one' + (our(u) ? '' : ' jp'), `<img src="${C.heroes[u] || C.foes[u]?.boss ? `${W}face_${u}.webp` : shot(u, 1).toDataURL()}" alt=""><span>${shorten(u)}</span>`, R[i]); b.dataset.u = u; b.onclick = () => { SOUND.play('pick'); pick(u); }; }));
    cv = root.querySelector('canvas'); c = cv.getContext('2d');
  }
  // 유물 카드: 받은 것은 사진과 이야기, 못 받은 것은 상자와 받는 방법
  function relics() {
    const row = root.querySelector('[data-rel]'); row.textContent = ''; for (const s of ['sea1', 'land1']) for (const k of [1, 2, 3]) { const r = GROWTH.relic(s, k), d = RELICS[r.key], b = el('button', `cp-one rel mt${r.grade}${r.grade ? '' : ' shut'}`, `${r.grade ? `<img src="${W}${d.img}.webp" alt="">` : REWARD.CHEST}<span>${d.name.replace(' 옛 그림', '').replace(' 화차', '')}</span>`, row); b.dataset.r = s + k; b.onclick = () => { SOUND.play('pick'); relic(s, k); }; }
  }
  function relic(s, k) {
    const r = GROWTH.relic(s, k), d = RELICS[r.key], box = root.querySelector('.cp-rel'), at = `${REWARD.place(s)} ${REWARD.HARD[k - 1]}`; root.querySelector('.cp-main').hidden = true; box.hidden = false; for (const b of root.querySelectorAll('.cp-one')) b.setAttribute('aria-pressed', b.dataset.r === s + k);
    const st = `<p role="img" aria-label="별 ${r.grade}개">${[1, 2, 3].map(i => REWARD.star(i <= r.grade)).join('')}</p>`;
    box.innerHTML = r.grade ? `${REWARD.card(r)}<div><h2>${d.name}</h2>${st}<h3>진짜는 언제 만들었을까요?</h3><p>${d.when}</p><h3>지금은 어디에 있을까요?</h3><p>${d.where}</p>${r.grade < 3 ? `<h3>금테두리로 바꾸려면</h3><p>${at}에서 별 세 개로 이겨요.</p>` : ''}</div>` : `<div class="cp-back">${REWARD.CHEST}</div><div><h2>${d.name}</h2>${st}<p>${at}에서 이기면 받아요. 별이 많을수록 테두리가 동, 은, 금으로 바뀌어요.</p></div>`;
  }
  function pick(u) { root.querySelector('.cp-main').hidden = false; root.querySelector('.cp-rel').hidden = true; id = u; lv = 1; img = big(id, 1); fx = null; draw(); }
  function grade(n) { if (n === lv) return; const up = n > lv; lv = n; SOUND.play(up ? 'evolve' : 'pick', { lv }); if (up) fx = { b: now, lv: n, img: big(id, n) }; else { fx = null; img = big(id, n); } draw(); }
  function draw() {
    for (const b of root.querySelectorAll('.cp-one')) b.setAttribute('aria-pressed', b.dataset.u === id);
    const F = root.querySelector('.cp-forms'); F.textContent = ''; [1, 2, 3].forEach(i => { const b = el('button', '', `<img src="${shot(id, i).toDataURL()}" alt=""><b>${i}단계</b>`, F); b.setAttribute('aria-pressed', i === lv); b.onclick = () => grade(i); });
    const box = root.querySelector('.cp-tree'), h = C.heroes[id], u = C.units[id], f = C.foes[id], steps = l => `<ol>${l.map((s, k) => `<li class="${k < lv ? 'on' : ''}"><i>${k + 1}</i><span>${s}</span></li>`).join('')}</ol>`; box.innerHTML = `<h2>${label(id)}</h2>`;
    if (h) { el('p', '', '싸움 중에 군량으로 스킬과 필살기를 차례로 해방하고 3단계까지 강화해요. 해방과 강화를 두 번 하면 2단계, 다섯 번 하면 3단계 모습이 돼요.', box); TREE[id].forEach((n, i) => el('div', `cp-branch b${i}`, `<div class="cp-kind">${['기본 공격', '스킬', '필살기'][i]}</div><h3>${n[0]}</h3>${steps(n.slice(1))}`, box)); return; }
    if (FORT[id]) { el('p', '', '단계가 오르면 체력과 공격력이 오르고 무기가 하나씩 늘어요.', box); el('div', 'cp-branch', steps(FORT[id].slice(1)), box); return; }
    if (u) { const G = C.grow.unit; el('p', '', u.job, box); el('div', 'cp-branch', steps(['기본 모습이에요', ...UNIT[id]]) + `<dl><dt>체력</dt><dd>${G.map(k => Math.round(u.hp * k)).join(' → ')}</dd><dt>공격</dt><dd>${G.map(k => Math.round(u.dmg * k)).join(' → ')}</dd></dl>`, box); return; }
    const K = C.foe; el('p', '', FOE[id], box); el('div', 'cp-branch', `<dl><dt>물리치면</dt><dd>군량 ${K.food.map(k => Math.round(f.food * k)).join(' → ')}</dd><dt>체력</dt><dd>${K.unit.map(k => Math.round(f.hp * k)).join(' → ')}</dd><dt>공격</dt><dd>${K.unit.map(k => Math.round(f.dmg * k)).join(' → ')}</dd>${f.best ? `<dt>잘 통하는 병사</dt><dd><em>${C.units[f.best].name}</em></dd>` : ''}</dl>`, box);
  }
  function loop(t) {
    raf = requestAnimationFrame(loop); const dt = last ? Math.min(0.1, (t - last) / 1000) : 0; last = t; now += dt; paint();
  }
  function paint() {
    const w = 720, h = 600, sea = [S1.cards, S1.heroes, uniq(S1), [...S1.gens, 'fort']].some(l => l.includes(id)), foe = !our(id); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = foe ? '#f28c78' : sea ? '#2cc0f2' : '#8fd4a0'; c.fillRect(0, 0, w, h); c.fillStyle = foe ? '#f8b4a6' : sea ? '#7ddcf8' : '#c2ecc0'; c.beginPath(); if (foe) { c.arc(360, 330, 270, 0, 7); c.fill(); c.fillStyle = '#fcd3ca'; c.beginPath(); c.arc(360, 330, 180, 0, 7); } else for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + (calm ? 0 : now * 0.12); c.moveTo(360, 330); c.lineTo(360 + Math.cos(a) * 720, 330 + Math.sin(a) * 720); c.lineTo(360 + Math.cos(a + 0.22) * 720, 330 + Math.sin(a + 0.22) * 720); } c.fill();
    c.fillStyle = foe ? '#c9584a' : sea ? '#1f9fd6' : '#5fae6d'; c.strokeStyle = '#1a2140'; c.lineWidth = 7; c.beginPath(); c.ellipse(360, 520, 230, 46, 0, 0, 7); c.fill(); c.stroke();
    const q = fx ? now - fx.b : 9; if (fx && q > 0.55 && img !== fx.img) img = fx.img; if (!img) return; const s = Math.min(430 / img.height, 560 / img.width), k = q > 0.55 && q < 0.8 ? 1 + 0.12 * Math.sin((q - 0.55) / 0.25 * Math.PI) : 1, bob = calm ? 0 : Math.sin(now * 2) * 4, iw = img.width * s * k, ih = img.height * s * k; c.imageSmoothingQuality = 'high'; c.drawImage(img, 360 - iw / 2, 528 - ih + bob, iw, ih);
    if (fx) { if (q > FXH.evolve.dur) fx = null; else { c.save(); FXH.evolve.draw(c, q, { x: 360, y: 524, w: 210, h: Math.min(330, ih * 0.8), lv: fx.lv, calm }); c.restore(); } }
  }
  return { UNIT, TREE, big, open(u) { root.hidden = false; if (!built) build(); relics(); pick(u || id); last = 0; if (!raf) raf = requestAnimationFrame(loop); }, close() { root.hidden = true; cancelAnimationFrame(raf); raf = 0; }, step(d) { now += d; paint(); }, grade, get id() { return id; } };
})();
