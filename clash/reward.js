// 싸우기 전 장수 고르기와, 이긴 뒤 보물 상자에서 나오는 유물 카드와 뽑기. 뽑는 화면은 clash/gacha.js. 자료는 growth.js(저장)와 game/relics.js(유물)
const REWARD = (() => {
  const C = CLASH.C, W = 'concept/web/', HARD = ['쉬움', '보통', '어려움'], METAL = ['', '동', '은', '금'], place = id => C.stages[id].name;
  const ROLE = { yi: '앞에서 넓게 베기', eo: '적을 멀리 밀어내기', na: '다친 배 고치기', gwak: '빠르게 휩쓸기', gwon: '멀리서 신기전 쏘기', samyeong: '적을 느리게 하기', jeongun: '맨 앞에서 버티기', gwonjun: '멀리서 하나씩 맞히기', jeonggeol: '우리 편 도와주기', simin: '성 지키기', deok: '적을 멈춰 세우기', munbu: '길 막고 의병 부르기', heojun: '다친 병사 고치기' };
  const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#1a2140" stroke-width="3"/><rect x="4" y="10.5" width="16" height="11" rx="3" fill="#ffc42e" stroke="#1a2140" stroke-width="2.4"/></svg>', TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5 9-11" fill="none" stroke="#1a2140" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 13l5 5 9-11" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const BAG = '<canvas class="bag" width="128" height="142" aria-hidden="true"></canvas>', bags = box => box.querySelectorAll('.bag').forEach(b => GACHA.pouch(b.getContext('2d'), 64, 88, 48, '#e8433f')); let jump = false;   // jump: 이긴 화면에서 바로 뽑으러 왔다
  const star = (on, n = '') => `<svg class="st" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z" fill="${on ? '#ffc42e' : '#e3e8f0'}" stroke="#1a2140" stroke-width="3.5" stroke-linejoin="round"/></svg>${n}`;
  const CHEST = '<svg class="chest" viewBox="0 0 200 170" aria-hidden="true"><g stroke="#1a2140" stroke-width="7" stroke-linejoin="round"><path class="glow" d="M30 84L4 10h192l-26 74z" fill="#ffe39a" stroke="none"/><path d="M22 82h156v66a12 12 0 0 1-12 12H34a12 12 0 0 1-12-12z" fill="#b5652e"/><path d="M22 118h156" fill="none" stroke-width="5"/><path d="M46 82h20v78H46zM134 82h20v78h-20z" fill="#ffc42e"/><g class="lid"><path d="M18 86V62a42 42 0 0 1 42-42h80a42 42 0 0 1 42 42v24z" fill="#d27c3b"/><path d="M44 86V26q10-6 22-6v66zM134 86V20q12 0 22 6v60z" fill="#ffc42e"/><path d="M84 74h32v30a10 10 0 0 1-10 10H94a10 10 0 0 1-10-10z" fill="#ffe39a"/><circle cx="100" cy="92" r="4" fill="#1a2140" stroke-width="4"/></g></g></svg>';
  const card = (r, cls = '') => { const d = relic(r.id); return `<figure class="rc mt${r.grade} ${cls}"><img src="${W}${d.img}.webp" alt="${d.name} 사진"><figcaption><b>${d.name}</b><span>${d.kid}</span><small>${d.credit}</small></figcaption></figure>`; };

  const info = id => (typeof BATTLES !== 'undefined' && BATTLES[id]) || { name: C.stages[id].name, date: '' }, relic = id => RELICS[id] || { img: '', name: '유물', kid: '', credit: '' };
  // ---------- 장수 고르기: 셋까지. 고른 수만큼 일본 장수도 나온다. go: 싸우러, back: 전투 지도로(없으면 단추도 없다)
  function pick(box, id, go, back) {
    let L = GROWTH.roster(id), sel = [...GROWTH.team(id)], fresh = []; const sea = id.startsWith('sea'), b = info(id), bonus = typeof MARCH !== 'undefined' ? MARCH.bonus : 0, keep = () => GROWTH.team(id, L.map(r => r.h).filter(h => sel.includes(h)));
    const pull = () => { keep(); GACHA.open(box, id, l => { fresh = l; L = GROWTH.roster(id); sel = [...GROWTH.team(id)]; draw(); }); };
    const one = ({ h, open, lead, lend }) => { const d = C.heroes[h]; return open || lend ? `<button type="button" class="ct-one${lead ? ' ours' : ''}" data-g="${h}" aria-pressed="${sel.includes(h)}"><img src="${W}face_${h}.webp" alt=""><em>${TICK}</em>${fresh.includes(h) ? '<span class="new">새로 왔어요</span>' : ''}<b>${d.name}</b><small>${ROLE[h]}</small><i>${lead ? `이 전투의 장수${lend ? ', 함께 싸워요' : ''}` : d.sk.map(k => k.name.replace(/^.+! /, '')).join(' · ')}</i></button>` : `<div class="ct-one shut"><span class="who" aria-hidden="true">?</span><b>${LOCK}누구지?</b><small>${ROLE[h]}</small><i>뽑으면 와요</i></div>`; };
    const draw = focus => {
      const hard = GROWTH.own.hard, n = GROWTH.pulls(id), more = L.some(r => !r.open), m = GROWTH.metal(id), d = relic(id);
      box.innerHTML = `<div class="cl-panel ct"><div class="ct-top">${back ? '<button type="button" class="btn ct-back">지도</button>' : ''}<h3>${b.name}</h3><span class="ct-w">${b.date.replace(/ \d+일.*$/, '')}</span><span class="ct-n">장수 ${sel.length} / ${GROWTH.MAX}</span>${n ? `<button type="button" class="btn on ct-pull">${BAG}장수 뽑기<b>${n}</b></button>` : `<span class="ct-s">${more ? '이기면 장수를 뽑아요' : `${sea ? '바다' : '육지'} 장수를 모두 모았어요`}</span>`}</div>
        <div class="ct-list" style="--n:${L.length}">${L.map(one).join('')}</div>
        <div class="ct-foot"><div class="ct-hard" role="group" aria-label="적의 힘">${[1, 2, 3].map(k => `<button type="button" data-k="${k}" aria-pressed="${k === hard}"><b>${HARD[k - 1]}</b><u role="img" aria-label="별 ${GROWTH.best(id, k)}개">${[1, 2, 3].map(q => star(q <= GROWTH.best(id, k))).join('')}</u></button>`).join('')}</div>
        <div class="ct-relic mt${m}">${m && d.img ? `<img src="${W}${d.img}.webp" alt="">` : CHEST}<span><b>${d.name}</b><small>${m >= hard ? `${METAL[m]}테두리로 모았어요` : `${HARD[hard - 1]}에서 이기면 ${METAL[hard]}테두리`}</small></span></div>
        <div class="ct-go"><p>${bonus ? `<b>시작 군량 +${bonus}</b> · ` : ''}일본 장수도 <b>${sel.length}명</b></p><button type="button" class="btn on">싸우기</button></div></div></div>`;
      bags(box); const p = box.querySelector('.ct-pull'), q = box.querySelector('.ct-back'); if (p) p.onclick = () => { SOUND.play('pick'); pull(); }; if (q) q.onclick = () => { keep(); SOUND.play('close'); back(); };
      box.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const h = b.dataset.g, i = sel.indexOf(h); if (i >= 0 ? sel.length < 2 : sel.length >= GROWTH.MAX) { SOUND.play('no'); return; } i >= 0 ? sel.splice(i, 1) : sel.push(h); SOUND.play('pick'); draw(`[data-g="${h}"]`); });
      box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { GROWTH.hard(+b.dataset.k); SOUND.play('pick'); draw(`[data-k="${b.dataset.k}"]`); });
      box.querySelector('.ct-go .btn').onclick = () => { keep(); if (bonus) MARCH.spend(); SOUND.play('drum'); box.hidden = true; go(); }; box.querySelector(focus || '.ct-go .btn').focus({ preventScroll: true });
    }; box.hidden = false; draw(); if (jump) { jump = false; if (GROWTH.pulls(id)) pull(); }
  }

  // ---------- 이긴 뒤: 상자가 흔들리다 열리고 유물 카드가 나온다. 진짜 역사 한 줄과 다음 전투로 가는 단추가 있다
  function win(box, g, r, act) {
    const id = g.id, b = info(id), next = ROAD[ROAD.indexOf(id) + 1], R = r.relic, up = R.grade > r.had, n = GROWTH.pulls(id), all = GROWTH.RELIC.length, btn = (a, t, on) => `<button type="button" class="btn${on ? ' on' : ''}" data-a="${a}">${t}</button>`;
    box.innerHTML = `<div class="cl-panel cr"><div class="cr-l"><h3>${b.name}에서 이겼다!</h3><p class="cl-stars" role="img" aria-label="별 ${g.stars}개">${[1, 2, 3].map(i => star(i <= g.stars)).join('')}</p><p>${g.stars === 3 ? '성도 지키고 일본 장수의 스킬도 막았어요.' : g.log.cut ? '성이 덜 다치면 별을 하나 더 받아요.' : '일본 장수의 스킬을 막으면 별을 하나 더 받아요.'}</p>
      ${b.after ? `<div class="cr-real"><b>진짜로는?</b><p>${b.after}</p></div>` : ''}
      ${n ? `<div class="cr-pull">${BAG}<span><b>장수 뽑기 ${n}번</b>${r.pulls > 1 ? '<small>별 셋이라 한 번 더!</small>' : ''}</span>${btn('team', '장수 뽑기')}</div>` : ''}
      <div class="cr-b">${next ? btn('next', '다음 전투로', 1) : ''}${btn('map', '지도 보기', !next)}${btn('again', '다시 하기')}</div></div>
      <div class="cr-r${up ? '' : ' got'}">${up ? `<button type="button" class="cr-box" aria-label="보물 상자 열기">${CHEST}</button>` : ''}<div class="cr-card"><p>${!up ? '이미 모은 유물이에요' : r.had ? `${METAL[R.grade]}테두리로 바뀌었어요!` : `${METAL[R.grade]}테두리 유물 카드를 받았어요!`}</p>${card(R)}<p class="cr-s">${GROWTH.relics === all ? `유물 ${all}장을 모두 모았어요!` : `모은 유물 ${GROWTH.relics} / ${all}`}</p></div></div></div>`;
    box.hidden = false; bags(box); box.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { jump = b.dataset.a === 'team' && n > 0; act(b.dataset.a); }); for (let i = 0; i < g.stars; i++) setTimeout(() => SOUND.play('star', { lv: i + 1 }), 500 + i * 260); box.querySelector('.cr-b .on').focus({ preventScroll: true });
    const side = box.querySelector('.cr-r'), open = () => { if (side.classList.contains('got') || !side.isConnected) return; side.classList.add('got', 'pop'); SOUND.play('evolve', { lv: R.grade }); }; if (up) { box.querySelector('.cr-box').onclick = open; setTimeout(open, 2300); }
  }
  return { ROLE, HARD, METAL, CHEST, LOCK, star, card, pick, win, place };
})();
