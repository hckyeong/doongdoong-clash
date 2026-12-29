// 도감: 게임 속 모습과 진짜 자료 사진을 나란히 보여 주고, 진짜로는 어떤 사람과 물건이었는지 알려 준다. 장수의 사진과 글은 clash/people.js, 병사와 배와 성은 clash/things.js, 유물은 game/relics.js에 있다. UNIT과 TREE의 글은 싸움 화면의 강화 창에서도 쓴다.
const CAMP = (() => {
  const { snap } = STAGE3D, C = CLASH.C, W = 'concept/web/', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const UNIT = { boat: ['불화살을 더 자주 쏴요', '맞은 배에 불이 붙어요'], panok: ['더 튼튼해지고 포탄이 넓게 터져요', '포탄이 가장 넓게 터져요'], gunboat: ['포탄이 배 한 척을 더 꿰뚫어요', '모두 다섯 척을 꿰뚫어요'], bombboat: ['비격진천뢰가 더 넓게 터져요', '한 번에 세 개를 던져요'], foot: ['방패가 커져서 더 오래 버텨요', '가장 단단한 방패를 들어요'], archer: ['불화살을 더 자주 쏴요', '맞은 적에게 불이 붙어요'], cannon: ['포탄이 한 명을 더 꿰뚫어요', '모두 다섯 명을 꿰뚫어요'], bomb: ['비격진천뢰가 더 넓게 터져요', '한 번에 세 개를 던져요'], rider: ['더 튼튼해지고 창이 세져요', '가장 세게 찌르며 달려요'], hwacha: ['한 번에 열한 곳에 쏟아져요', '한 번에 열네 곳에 쏟아져요'], pojak: ['그물이 커지고 더 오래 묶어요', '그물이 가장 크고 오래 묶어요'], joun: ['한 번에 두 척에 밥을 던져요', '한 번에 세 척에 밥을 던져요'], hwajeon: ['옆 배 한 척도 함께 태워요', '옆 배 두 척까지 함께 태워요'] };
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
    munbu: [['깃발 창 찌르기', '긴 창으로 멀리 찔러요', '더 멀리 찔러요', '세 번째에 크게 휘둘러요'], ['비석 쿵', '북관대첩비가 떨어져 길을 막아요', '비석이 더 단단해요', '비석이 가장 단단해요'], ['의병 모여라', '의병 다섯 명이 달려와요', '여섯 명이 달려와요', '일곱 명이 달려와요']],
    heojun: [['탕약 던지기', '뒤에 서서 가장 다친 병사를 한 명씩 고쳐요', '한 번에 더 많이 고쳐요', '한 번에 가장 많이 고쳐요'], ['침 놓기', '앞에 선 적 셋을 따끔하게 해 멈춰 세워요', '네 명을 멈춰 세워요', '다섯 명을 멈춰 세워요'], ['동의보감 펼치기', '모두 고치고 쓰러진 병사 셋을 일으켜요', '네 명을 일으켜요', '다섯 명을 일으켜요']]
  };
  // 가위바위보에서 이겼을 때만 나오는 맞대결 스킬: 하는 일, 어디에서 온 이야기인가
  const DUEL = {
    yi: ['판옥선 열두 척이 나타나 한꺼번에 포를 쏴요', '1597년 이순신이 “아직 열두 척의 배가 있습니다”라고 임금께 올린 글에서 왔어요'],
    eo: ['큰 물살이 싸움터를 덮쳐 적을 모두 밀어내요', '남해의 물길을 잘 알아 함대를 이끌던 일에서 왔어요'],
    jeongun: ['통나무만 한 화살 한 발로 일본 장수를 맞혀요', '천자총통으로 쏘던 아주 큰 화살, 대장군전에서 왔어요'],
    gwonjun: ['소리 나는 화살로 신호하면 우리 배가 모두 함께 쏴요', '날아가며 소리를 내던 조선의 신호 화살, 우는살(효시)에서 왔어요'],
    jeonggeol: ['쇠깃을 단 화살이 세 번 쏟아져요', '행주산성에 화살을 실어 나른 일과, 총통으로 쏘던 쇠깃 화살에서 왔어요'],
    gwak: ['산마다 횃불이 타올라 적이 놀라 달아나요', '다섯 갈래 횃불을 산 위에서 들어 군사가 많아 보이게 했다는 이야기에서 왔어요'],
    gwon: ['바위가 다섯 줄로 우르르 굴러가요', '행주산성에서 화살이 떨어지자 돌을 던지며 싸운 일에서 왔어요'],
    samyeong: ['호통 한 번에 적이 모두 얼어붙어요', '적의 장수 가토를 여러 번 만나 당당히 따진 일에서 왔어요. “그대의 머리가 조선의 보배”라고 했다는 이야기가 전해져요'],
    simin: ['짚으로 만든 군사 여덟이 나타나 활을 쏴요', '진주성에서 허수아비를 세워 적을 속인 꾀에서 왔어요'],
    deok: ['일본 장수를 번쩍 들어 메쳐요', '힘이 아주 세서 씨름과 힘겨루기 이야기가 많이 전해져요'],
    munbu: ['눈 속에 숨은 의병이 말을 타고 덮쳐요', '눈 내리는 추운 함경도에서 싸워 이긴 북관대첩에서 왔어요']
  };
  const FOE = { kobaya: '빠르게 몰려와 뱃머리로 들이받아요', seki: '가까이 와서 포를 쏴요', atake: '가장 크고 튼튼한 배예요', teppo: '겨눈 뒤 줄지어 선 배를 꿰뚫어요', horoku: '불단지를 던져 넓게 태워요', spear: '긴 창을 들고 떼 지어 와요', runner: '가장 빨라요', jochong: '셋이 함께 쏴 여럿을 꿰뚫어요', ozutsu: '큰 포탄이 넓게 터져요', armor: '갑옷이 두꺼워 화살이 튕겨요', kiba: '말을 달려 뒤쪽 병사까지 찔러요', kikko: '단단한 지붕을 쓰고 성벽까지 밀고 와요', grapple: '갈고리를 걸어 배를 못 움직이게 해요', bamboat: '뒤에 숨은 배까지 대나무로 막아 줘요' };
  const FORT = { keep: ['우리 성', '성벽 궁수가 가까운 적을 쏴요', '성 화포가 넓게 쾅 터져요', '신기전 일곱 발이 한꺼번에 날아가요'], fort: ['일본 바다 진영', '조총 망루가 가까운 배를 쏴요', '큰 통 대포가 넓게 터져요', '불화살이 네 곳에 떨어져요'], camp: ['일본 육지 진영', '조총 망루가 가까운 병사를 쏴요', '큰 통 대포가 넓게 터져요', '불화살이 네 곳에 떨어져요'] };
  const root = document.querySelector('#camp'), el = (tag, cls, html, parent) => { const e = document.createElement(tag); if (tag === 'button') e.type = 'button'; if (cls) e.className = cls; if (html) e.innerHTML = html; parent && parent.append(e); return e; };
  const has = m => [M3_UNITS, M3_HEROES, M3_FOES, M3_BOSSES].some(l => l.size[m]), our = id => !!(C.heroes[id] || C.units[id]) || id === 'keep', name = (id, lv) => { const m = C.heroes[id] ? lv > 1 ? id + lv : id + 'A' : FORT[id] ? id + lv : lv > 1 ? id + lv : id; return has(m) ? m : has(id) ? id : 'foot'; }, shot = (id, lv, ...a) => FORT[id] ? snap('@' + name(id, lv), false, ...a) : snap(name(id, lv), our(id), ...a), big = (id, lv) => shot(id, lv, {}, '큰', 960);
  const JSK = { waki: [['뱃길 돌격', '배들이 한꺼번에 돌진해요', '판옥선 둘'], ['불화살 비', '배가 많이 모인 세 곳에 불이 떨어져요']], todo: [['찰떡 세례', '떡이 붙은 배는 못 움직여요', '궁수 배 셋'], ['토끼 뜀', '폴짝 뛰어 우리 배 한가운데에 내려앉아요']], kuki: [['쇠배 변신', '쇠판 세 장을 둘러요', '화포 배 둘'], ['갈고리 낚시', '뒤쪽 배 세 척을 앞으로 끌어가요']], kuru: [['문어 먹물', '먹물을 뒤집어쓴 배는 느리게 쏴요', '진천뢰 배 둘'], ['소용돌이', '배를 가운데로 빨아들였다가 튕겨 내요']], shima: [['털실 공 굴리기', '털실에 감긴 배는 못 움직여요', '궁수 배 셋'], ['고양이 일곱 마리', '고양이들이 배 일곱 척을 덮쳐요']], kame: [['등딱지 뱅글뱅글', '등딱지에 숨어 빙글빙글 부딪혀요', '판옥선 둘'], ['물기둥 퐁퐁', '물기둥 네 개가 배를 띄워요']], kuroda: [['물소 뿔 돌진', '뿔로 밀고 들어와요', '보병 둘'], ['땅 가르기', '갈라진 땅 위의 병사가 다쳐요']], kato: [['호랑이 부르기', '호랑이가 성문까지 달려요', '궁수 셋'], ['가지창 찌르기', '한 줄로 길게 세 번 찔러요']], hide: [['황금 부채', '병사 다섯을 더 불러요', '화포 둘'], ['황금 나막신', '커다란 나막신이 세 곳을 쿵쿵 밟아요']], koni: [['졸음 가루', '모여 있는 병사가 쿨쿨 자요', '비격진천뢰 둘'], ['왕주판 쓸기', '병사를 튕겨 내고 군량도 조금 가져가요']], uki: [['대장 북 둥둥둥', '일본군이 힘을 얻어 빨리 때려요', '화포 둘'], ['왕팽이', '커다란 팽이가 다섯 곳을 통통 튀어요']], tachi: [['귤 굴리기', '귤을 밟은 병사가 넘어져요', '궁수 셋'], ['번개 여섯 갈래', '가까운 병사부터 여섯 명에게 옮겨 붙어요']] };
  // 여덟 전투에 나오는 것을 바다와 육지로 모은다. 진짜 자료가 있는 것만 보여 준다
  const of = side => { const L = ROAD.filter(i => i.startsWith(side)).map(i => C.stages[i]), all = f => [...new Set(L.flatMap(f))].filter(q => PEOPLE[q] || THINGS[q]); return { cards: all(S => S.cards).sort((a, b) => C.units[a].cost - C.units[b].cost), heroes: L[0].heroes, gens: all(S => S.gens), foes: all(S => [...S.waves.map(w => w[1]), ...S.loop[2].flat().map(w => w[0])]) }; }, S1 = of('sea'), S2 = of('land'), label = id => (C.heroes[id] || C.units[id] || C.foes[id])?.name || FORT[id][0], shorten = id => label(id).replace('비격진천뢰', '진천뢰').replace('일본 ', '');
  const TABS = [['조선 장수', [['바다 장수', S1.heroes], ['육지 장수', S2.heroes]]], ['일본 장수', [['바다 장수', S1.gens], ['육지 장수', S2.gens], ['전쟁을 일으킨 사람', ['hide']]]], ['병사와 성', [['조선군', [...S1.cards, ...S2.cards]], ['일본군', [...S1.foes, ...S2.foes]], ['성과 진영', ['keep', 'fort', 'camp']]]], ['유물 카드', [['1592년', ROAD.slice(0, 4)], ['1593년', ROAD.slice(4, 6)], ['1597~1598년', ROAD.slice(6)]]]];
  const last4 = ['yi', 'waki', 'panok', 'sea1'], tabOf = u => TABS.findIndex(t => t[1].some(g => g[1].includes(u))), $ = q => root.querySelector(q);
  let id = 'yi', lv = 1, tab = -1, tale = true, cv, c, raf = 0, fx = null, now = 0, last = 0, img = null, built = false;

  function build() {
    built = true; root.innerHTML = `<div class="cp-tabs" role="group" aria-label="도감 갈래">${TABS.map((t, i) => `<button type="button" data-t="${i}">${t[0]}</button>`).join('')}</div><div class="cp-pick"></div>
      <div class="cp-main"><div class="cp-head"></div><div class="cp-show"><canvas width="720" height="600" aria-hidden="true"></canvas><div class="cp-forms"></div></div><figure class="cp-real"></figure><div class="cp-info"></div></div><div class="cp-rel" hidden></div>`;
    for (const b of root.querySelectorAll('[data-t]')) b.onclick = () => { SOUND.play('pick'); turn(+b.dataset.t); }; cv = $('canvas'); c = cv.getContext('2d');
  }
  // 갈래를 바꾸면 왼쪽 목록을 다시 채우고, 그 갈래에서 마지막으로 보던 것을 연다
  function turn(n, u) {
    tab = n; for (const b of root.querySelectorAll('[data-t]')) b.setAttribute('aria-pressed', +b.dataset.t === n); const box = $('.cp-pick'); box.textContent = ''; box.scrollTop = 0;
    for (const [t, l] of TABS[n][1]) {
      const row = el('div', 'cp-row', '', el('div', '', `<h3>${t}</h3>`, box));
      if (n === 3) for (const k of l) { const r = GROWTH.relic(k), d = RELICS[k], b = el('button', `cp-one rel mt${r.grade}${r.grade ? '' : ' shut'}`, `${r.grade ? `<img src="${W}${d.img}.webp" alt="">` : REWARD.CHEST}<span>${REWARD.place(k).split(' ')[0]}</span>`, row); b.dataset.u = k; b.onclick = () => { SOUND.play('pick'); relic(k); }; }
      else for (const q of l) { const face = PEOPLE[q], b = el('button', `cp-one${our(q) ? '' : ' jp'}${face ? ' face' : ''}`, `<img src="${face ? `${W}face_${q}.webp` : shot(q, 1).toDataURL()}" alt=""><span>${shorten(q)}</span>`, row); b.dataset.u = q; b.onclick = () => { SOUND.play('pick'); pick(q); }; }
    }
    n === 3 ? relic(last4[3]) : pick(u || last4[n]);
  }
  const mark = u => { for (const b of root.querySelectorAll('.cp-one')) { const on = b.dataset.u === u; b.setAttribute('aria-pressed', on); if (on) { const p = $('.cp-pick'), y = b.offsetTop - p.offsetTop; if (p.scrollHeight > p.clientHeight + 4 && (y < p.scrollTop || y + b.offsetHeight > p.scrollTop + p.clientHeight)) p.scrollTop = y - 40; } } };
  const only = rel => { $('.cp-main').hidden = rel; $('.cp-rel').hidden = !rel; };
  // 유물 카드: 받은 것은 사진과 이야기, 못 받은 것은 상자와 받는 방법
  function relic(k) {
    last4[3] = k; const r = GROWTH.relic(k), d = RELICS[k], box = $('.cp-rel'), at = REWARD.place(k), n = GROWTH.stars3(k); only(true); mark(k); box.scrollTop = 0;
    const st = `<p role="img" aria-label="별 ${n}개">${[1, 2, 3].map(i => REWARD.star(i <= n)).join('')}</p>`;
    box.innerHTML = r.grade ? `${REWARD.card(r)}<div><h2>${d.name}</h2>${st}<h3>진짜는 언제 만들었을까요?</h3><p>${d.when}</p><h3>지금은 어디에 있을까요?</h3><p>${d.where}</p>${r.grade < 3 ? `<h3>${REWARD.METAL[r.grade + 1]}테두리로 바꾸려면</h3><p>${at}에서 적의 힘을 ‘${REWARD.HARD[r.grade]}’으로 놓고 이겨요.</p>` : ''}</div>` : `<div class="cp-back">${REWARD.CHEST}</div><div><h2>${d.name}</h2>${st}<p>${at}에서 이기면 받아요. 적의 힘이 셀수록 테두리가 동, 은, 금으로 바뀌어요.</p></div>`;
  }
  function pick(u) { id = last4[tab] = u; lv = 1; img = big(id, 1); fx = null; only(false); mark(u); draw(); $('.cp-main').scrollTop = 0; }
  function grade(n) { if (n === lv) return; const up = n > lv; lv = n; SOUND.play(up ? 'evolve' : 'pick', { lv }); if (up) fx = { b: now, lv: n, img: big(id, n) }; else { fx = null; img = big(id, n); } draw(); }
  const link = (u, t) => u ? `<a href="${u}" target="_blank" rel="noopener">${t}</a>` : t, steps = l => `<ol>${l.map((s, k) => `<li class="${k < lv ? 'on' : ''}"><i>${k + 1}</i><span>${s}</span></li>`).join('')}</ol>`;
  // 사진 밑에는 만든 사람, 소장처, 이용 조건을 늘 함께 적는다
  const credit = p => [link(p.page, p.title), !(p.holder || '').includes(p.author) && p.author, p.holder && `${p.holder.replace(/ 소장$/, '')} 소장`, link(p.licenseUrl, p.license), /commons\.wikimedia/.test(p.page) && '위키미디어 공용', /^CC BY/.test(p.license) && (p.crop ? '크기를 줄이고 일부를 잘랐음' : '크기를 줄였음')].filter(Boolean).join(', ');
  // 장수는 사람, 병사와 배와 성은 물건으로 묻는다. 틀은 똑같다
  const ASK = { man: ['어떤 사람이었을까요?', '임진왜란 때 무엇을 했을까요?', '게임에서는 왜 이렇게 생겼을까요?', '지금은 어디에서 볼 수 있을까요?'], thing: ['진짜로는 무엇일까요?', '임진왜란 때는 어떻게 썼을까요?', '게임에서는 왜 이렇게 생겼을까요?', '지금은 어디에서 볼 수 있을까요?'] };
  const grow = (n, l) => l.map(k => Math.round(n * k)).join(' → '), dl = l => `<dl>${l.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl>`;
  function draw() {
    const man = PEOPLE[id], P = man || THINGS[id], h = C.heroes[id], u = C.units[id], f = C.foes[id], jo = our(id), full = man ? P.full : label(id);
    $('.cp-head').innerHTML = `<h2>${full}</h2><p class="cp-life">${!man && P.real !== full ? `<span>진짜 이름 <b>${P.real}</b></span>` : ''}${P.hanja ? `<b>${P.hanja}</b>` : ''}<span>${P.life}</span><span class="${jo ? 'jo' : 'jp'}">${jo ? '조선' : '일본'}${man ? ' 사람' : FORT[id] ? '' : '군'}</span></p><p>${P.one}</p>`;
    const F = $('.cp-forms'); F.textContent = ''; [1, 2, 3].forEach(i => { const b = el('button', '', `<img src="${shot(id, i).toDataURL()}" alt=""><b>${i}단계</b>`, F); b.setAttribute('aria-pressed', i === lv); b.onclick = () => grade(i); });
    const R = $('.cp-real'); if (R.dataset.u !== id) { R.dataset.u = id; R.classList.remove('big'); R.innerHTML = `<button type="button" aria-label="사진 크게 보기"><img src="${W}real_${id}.webp" alt="${P.pic.alt}"></button><figcaption><span>${P.pic.cap}</span><small>${credit(P.pic)}</small></figcaption>`; const b = R.querySelector('button'); b.onclick = () => { b.ariaLabel = R.classList.toggle('big') ? '사진 작게 보기' : '사진 크게 보기'; R.scrollIntoView({ block: 'nearest' }); }; }
    const box = $('.cp-info'); box.innerHTML = ''; const v = el('div', 'cp-view', '', box); [['진짜 이야기', true], [man ? '게임 속 스킬' : '게임 속 능력', false]].forEach(([t, k]) => { const b = el('button', '', t, v); b.setAttribute('aria-pressed', tale === k); b.onclick = () => { if (tale === k) return; tale = k; SOUND.play('pick'); draw(); }; });
    if (tale) { const T = el('div', 'cp-tale', ASK[man ? 'man' : 'thing'].map((q, i) => `<div><h3>${q}</h3><p>${[P.who, P.war, P.look, P.see][i]}</p></div>`).join(''), box); el('p', 'cp-src', `<b>더 읽어 보기</b> ${P.src.map(([t, a]) => link(a, t)).join(' · ')}`, T); return; }
    const S = el('div', 'cp-skill', '', box), part = (n, kind, name, more) => el('div', `cp-branch b${n}`, `<div class="cp-kind">${kind}</div>${name ? `<h3>${name}</h3>` : ''}${more}`, S), K = C.foe;
    if (h) { TREE[id].forEach((n, i) => part(i, ['기본 공격', '스킬', '필살기'][i], n[0], steps(n.slice(1)))); const D = DUEL[id]; part(3, '맞대결 스킬', D ? h.duel.name : '', D ? `<p>${D[0]}. 가위바위보에서 이겼을 때만 나와요.</p><p>${D[1]}.</p>` : '<p>뒤에서 고치는 장수라 맞대결을 하지 않아요.</p>'); el('p', 'cp-src', '싸움 중에 군량으로 스킬과 필살기를 차례로 해방하고 3단계까지 강화해요. 해방과 강화를 두 번 하면 2단계, 다섯 번 하면 3단계 모습이 돼요.', box); return; }
    if (FORT[id]) { part(0, '단계마다 느는 무기', '', steps(FORT[id].slice(1))); part(1, '단계가 오르면', '', '<p>체력과 공격력이 오르고 무기가 하나씩 늘어요.</p>'); return; }
    if (u) { part(0, '하는 일', u.job, steps(['기본 모습이에요', ...UNIT[id]])); part(1, '단계마다 세지는 힘', '', dl([['체력', grow(u.hp, C.grow.unit)], ['공격', grow(u.dmg, C.grow.unit)]])); return; }
    if (man) JSK[id].forEach((n, i) => part(i + 1, i ? '두 번째 스킬' : '첫 번째 스킬', n[0], `<p>${n[1]}.</p>${n[2] ? `<p>막는 방법: <em>${n[2]}</em></p>` : ''}`)); else part(1, '싸우는 방법', '', `<p>${FOE[id]}.</p>${f.best ? `<p>잘 통하는 병사: <em>${C.units[f.best].name}</em></p>` : ''}`);
    part(0, '단계마다 세지는 힘', '', dl([['물리치면', `군량 ${grow(f.food, K.food)}`], ['체력', grow(f.hp, K.unit)], ['공격', grow(f.dmg, K.unit)]]));
  }
  function loop(t) {
    raf = requestAnimationFrame(loop); const dt = last ? Math.min(0.1, (t - last) / 1000) : 0; last = t; now += dt; paint();
  }
  function paint() {
    const w = 720, h = 600, sea = [S1.cards, S1.heroes, S1.foes, [...S1.gens, 'fort']].some(l => l.includes(id)), foe = !our(id); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = foe ? '#f28c78' : sea ? '#2cc0f2' : '#8fd4a0'; c.fillRect(0, 0, w, h); c.fillStyle = foe ? '#f8b4a6' : sea ? '#7ddcf8' : '#c2ecc0'; c.beginPath(); if (foe) { c.arc(360, 330, 270, 0, 7); c.fill(); c.fillStyle = '#fcd3ca'; c.beginPath(); c.arc(360, 330, 180, 0, 7); } else for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + (calm ? 0 : now * 0.12); c.moveTo(360, 330); c.lineTo(360 + Math.cos(a) * 720, 330 + Math.sin(a) * 720); c.lineTo(360 + Math.cos(a + 0.22) * 720, 330 + Math.sin(a + 0.22) * 720); } c.fill();
    c.fillStyle = foe ? '#c9584a' : sea ? '#1f9fd6' : '#5fae6d'; c.strokeStyle = '#1a2140'; c.lineWidth = 7; c.beginPath(); c.ellipse(360, 520, 230, 46, 0, 0, 7); c.fill(); c.stroke();
    const q = fx ? now - fx.b : 9; if (fx && q > 0.55 && img !== fx.img) img = fx.img; if (!img) return; const s = Math.min(430 / img.height, 560 / img.width), k = q > 0.55 && q < 0.8 ? 1 + 0.12 * Math.sin((q - 0.55) / 0.25 * Math.PI) : 1, bob = calm ? 0 : Math.sin(now * 2) * 4, iw = img.width * s * k, ih = img.height * s * k; c.imageSmoothingQuality = 'high'; c.drawImage(img, 360 - iw / 2, 528 - ih + bob, iw, ih);
    if (fx) { if (q > FXH.evolve.dur) fx = null; else { c.save(); FXH.evolve.draw(c, q, { x: 360, y: 524, w: 210, h: Math.min(330, ih * 0.8), lv: fx.lv, calm }); c.restore(); } }
  }
  return { UNIT, TREE, big, open(u) { root.hidden = false; if (!built) build(); u = u || id; turn(tab === 3 ? 3 : tabOf(u), u); last = 0; if (!raf) raf = requestAnimationFrame(loop); }, close() { root.hidden = true; cancelAnimationFrame(raf); raf = 0; }, step(d) { now += d; paint(); }, grade, get id() { return id; } };
})();
